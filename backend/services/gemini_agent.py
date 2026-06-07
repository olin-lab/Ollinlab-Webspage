import json
import logging
import time
from typing import Dict, Any, List, Optional, Union
import concurrent.futures
from concurrent.futures import ThreadPoolExecutor
from google import genai
from config import GEMINI_API_KEY, DEFAULT_TIMEOUT, DEFAULT_MAX_RETRIES

logger = logging.getLogger(__name__)

class GeminiClient():
    
    def __init__(self, model, temperature):
        self.api_key: str = GEMINI_API_KEY
        
        if not self.api_key:
            raise ValueError("API key not found. Please provide an API key or set the GEMINI_API_KEY environment variable.")
        
        self.model = model
        self.temperature = temperature
        self.client = genai.Client(api_key=self.api_key)
        
        # Session management
        self.chat_session = None
        self.uploaded_files = {}  # Store uploaded file references {file_path: file_info}
        self.session_active = False
        
    def start_session(self, system_instruction: Optional[str] = None) -> bool:
        """
        Start a new session for persistent file management
        """
        try:
            config = genai.types.GenerateContentConfig(
                temperature=self.temperature,
            )
            
            if system_instruction:
                self.chat_session = self.client.chats.create(
                    model=self.model,
                    config=config,
                    system_instruction=system_instruction
                )
            else:
                self.chat_session = self.client.chats.create(
                    model=self.model,
                    config=config
                )
            
            self.session_active = True
            self.uploaded_files = {}
            return True
            
        except Exception as e:
            logger.debug(f"Error creating session: {str(e)}")
            return False
    
    def upload_files(self, file_paths: Union[str, List[str]], display_names: Optional[Union[str, List[str]]] = None) -> Dict[str, Any]:
        """
        Upload single or multiple files to the current session
        
        Args:
            file_paths: Single file path string or list of file paths
            display_names: Single display name string or list of display names (optional)
        
        Returns:
            Dict with success status and results
        """
        if not self.session_active:
            return {'success': False, 'error': 'No active session. Call start_session() first.'}
        
        # Convert single file to list for uniform processing
        if isinstance(file_paths, str):
            file_paths = [file_paths]
        
        if isinstance(display_names, str):
            display_names = [display_names]
        elif display_names is None:
            display_names = [None] * len(file_paths)
        elif len(display_names) != len(file_paths):
            return {'success': False, 'error': 'Number of display names must match number of files'}
        
        results = []
        uploaded_count = 0
        
        for i, file_path in enumerate(file_paths):
            try:
                # Upload file to Gemini's file service
                uploaded_file = self.client.files.upload(file=file_path)
                
                # Store the file reference
                self.uploaded_files[file_path] = {
                    'file_object': uploaded_file,
                    'file_name': uploaded_file.name,
                    'file_uri': uploaded_file.uri,
                    'display_name': uploaded_file.display_name
                }
                
                result = {
                    'success': True,
                    'file_name': uploaded_file.name,
                    'file_uri': uploaded_file.uri,
                    'display_name': uploaded_file.display_name
                }
                uploaded_count += 1
                
            except Exception as e:
                result = {'success': False, 'error': str(e)}
            
            results.append({
                'file_path': file_path,
                'result': result
            })
            
            if not result['success']:
                # Return partial results if any upload fails
                return {
                    'success': False,
                    'error': f'Failed to upload {file_path}: {result["error"]}',
                    'uploaded_count': uploaded_count,
                    'partial_results': results
                }
        
        return {
            'success': True,
            'uploaded_count': uploaded_count,
            'total_files': len(file_paths),
            'results': results
        }
    
    def process_with_session(self, prompt: str, 
                           file_paths: Optional[Union[str, List[str]]] = None,
                           file_uris: Optional[Union[str, List[str]]] = None,
                           mode: str = 'json',
                           schema = None,
                           timeout: int = DEFAULT_TIMEOUT,
                           max_retries: int = DEFAULT_MAX_RETRIES) -> Dict[str, Any]:
        """
        Process a prompt using the current session, optionally referencing uploaded files
        
        Args:
            prompt: The text prompt
            file_paths: Single file path, list of file paths, or None to reference all uploaded files
            file_uris: Alternative - use file URIs directly instead of paths
            mode: 'json' or 'normal'
            schema: JSON schema for structured output
            timeout: Timeout in seconds for the API call
            max_retries: Maximum number of retry attempts
        """
        if not self.session_active:
            return {'error': 'No active session. Call start_session() first.'}
        
        # Build message contents - start with prompt
        contents = [prompt]
        
        # Handle file references - prefer URIs if provided
        if file_uris is not None:
            # Convert single URI to list
            if isinstance(file_uris, str):
                file_uris = [file_uris]
            
            # Add file objects using URIs
            for file_uri in file_uris:
                # Find file object by URI
                file_obj = None
                for file_info in self.uploaded_files.values():
                    if file_info['file_uri'] == file_uri:
                        file_obj = file_info['file_object']
                        break
                
                if file_obj:
                    contents.append(file_obj)
                else:
                    return {'error': f'File with URI {file_uri} not found in session.'}
                    
        elif file_paths is not None:
            # Convert single file to list
            if isinstance(file_paths, str):
                file_paths = [file_paths]
            
            # Add file objects to contents
            for file_path in file_paths:
                if file_path in self.uploaded_files:
                    file_obj = self.uploaded_files[file_path]['file_object']
                    contents.append(file_obj)
                else:
                    return {'error': f'File {file_path} not found in session. Upload it first.'}
        elif self.uploaded_files:
            # If no specific files requested but files are uploaded, reference all
            for file_path, file_info in self.uploaded_files.items():
                contents.append(file_info['file_object'])
        
        # Configure response format
        if mode == 'json':
            config = genai.types.GenerateContentConfig(
                temperature=self.temperature,
                response_mime_type="application/json",
                response_schema=schema
            )
        else:
            config = genai.types.GenerateContentConfig(
                temperature=self.temperature,
            )
        
        # Retry logic with timeout
        for attempt in range(max_retries):
            try:
                with ThreadPoolExecutor() as executor:
                    future = executor.submit(
                        self._make_session_api_call,
                        contents=contents,
                        config=config,
                        mode=mode
                    )
                    
                    try:
                        result = future.result(timeout=timeout)
                        if "error" not in result:
                            return result
                    except concurrent.futures.TimeoutError:
                        future.cancel()
                        if attempt < max_retries - 1:
                            logger.debug(f"Timeout on attempt {attempt + 1}, retrying...")
                            time.sleep(2 ** attempt)  # Exponential backoff
                        else:
                            return {'error': f'Request timed out after {timeout} seconds'}
                
                if attempt < max_retries - 1:
                    wait_time = 2 ** attempt 
                    logger.debug(f"Error on attempt {attempt + 1}, retrying in {wait_time} seconds...")
                    time.sleep(wait_time)
            
            except Exception as e:
                if attempt < max_retries - 1:
                    wait_time = 2 ** attempt
                    logger.debug(f"Exception on attempt {attempt + 1}: {str(e)}, retrying in {wait_time} seconds...")
                    time.sleep(wait_time)
                else:
                    return {'error': str(e)}
        
        return {"error": f"Failed after {max_retries} attempts"}
    
    def _make_session_api_call(self, contents, config, mode) -> Dict[str, Any]:
        """
        Make the actual API call to the session
        """
        try:
            response = self.chat_session.send_message(
                contents,
                config=config
            )
            
            if mode == 'json':
                return json.loads(response.text)
            else:
                return response.text
                
        except Exception as e:
            return {"error": str(e)}
    
    def process_files(self, file_paths: Union[str, List[str]], prompt: str,
                     mode: str = 'json',
                     schema = None,
                     timeout: int = DEFAULT_TIMEOUT,
                     max_retries: int = DEFAULT_MAX_RETRIES) -> Dict[str, Any]:
        """
        Convenience method: Upload single or multiple files and process them in one call
        Creates a temporary session if none exists
        
        Args:
            file_paths: Single file path string or list of file paths (or URIs if already uploaded)
            prompt: The text prompt
            mode: 'json' or 'normal'
            schema: JSON schema for structured output
            timeout: Timeout in seconds for the API call
            max_retries: Maximum number of retry attempts
        """
        session_created = False
        
        # Create session if none exists
        if not self.session_active:
            if not self.start_session():
                return {'error': 'Failed to start session'}
            session_created = True
        
        try:
            # Convert single file to list
            if isinstance(file_paths, str):
                file_paths = [file_paths]
            
            # Check if these are URIs (already uploaded) or file paths (need uploading)
            are_uris = all(path.startswith('https://generativelanguage.googleapis.com/') for path in file_paths)
            
            if are_uris:
                # Files already uploaded - use URIs directly
                result = self.process_with_session(prompt, file_uris=file_paths, mode=mode, schema=schema, timeout=timeout, max_retries=max_retries)
            else:
                # Need to upload files first
                upload_result = self.upload_files(file_paths)
                if not upload_result['success']:
                    return {'error': f'Failed to upload files: {upload_result["error"]}'}
                
                # Process with session using file paths
                result = self.process_with_session(prompt, file_paths=file_paths, mode=mode, schema=schema, timeout=timeout, max_retries=max_retries)
            
            return result
            
        finally:
            # Clean up temporary session
            if session_created:
                self.end_session()
    
    # Add backwards compatibility method for existing code
    def process_file(self, file_path: str, prompt: str,
                    mode: str = 'json',
                    schema = None,
                    timeout: int = DEFAULT_TIMEOUT,
                    max_retries: int = DEFAULT_MAX_RETRIES) -> Dict[str, Any]:
        """
        Backwards compatibility method - processes a single file
        """
        return self.process_files(file_path, prompt, mode, schema, timeout, max_retries)
    
    def process_text(self, prompt: str,
                    mode: str = 'json',
                    schema = None,
                    timeout: int = DEFAULT_TIMEOUT,
                    max_retries: int = DEFAULT_MAX_RETRIES) -> Dict[str, Any]:
        """
        Process text-only prompt using session
        Creates a temporary session if none exists
        
        Args:
            prompt: The text prompt
            mode: 'json' or 'normal'
            schema: JSON schema for structured output
            timeout: Timeout in seconds for the API call
            max_retries: Maximum number of retry attempts
        """
        session_created = False
        
        # Create session if none exists
        if not self.session_active:
            if not self.start_session():
                return {'error': 'Failed to start session'}
            session_created = True
        
        try:
            # Process with session (no files)
            result = self.process_with_session(prompt, None, mode, schema, timeout, max_retries)
            return result
            
        finally:
            # Clean up temporary session
            if session_created:
                self.end_session()
    
    def end_session(self) -> Dict[str, Any]:
        """
        End the current session and clean up all uploaded files
        """
        if not self.session_active:
            return {'success': True, 'message': 'No active session to end'}
        
        cleanup_results = []
        
        # Delete all uploaded files
        for file_path, file_info in self.uploaded_files.items():
            try:
                self.client.files.delete(name=file_info['file_name'])
                cleanup_results.append({
                    'file': file_path,
                    'status': 'deleted'
                })
            except Exception as e:
                cleanup_results.append({
                    'file': file_path,
                    'status': 'error',
                    'error': str(e)
                })
        
        # Reset session state
        self.chat_session = None
        self.uploaded_files = {}
        self.session_active = False
        
        return {
            'success': True,
            'message': 'Session ended and files cleaned up',
            'cleanup_results': cleanup_results
        }
    
    def get_session_files(self) -> List[str]:
        """
        Get list of files uploaded to current session
        """
        return list(self.uploaded_files.keys())
    
    def get_file_uris(self) -> List[str]:
        """
        Get list of file URIs for all uploaded files
        """
        return [info['file_uri'] for info in self.uploaded_files.values()]
    
    def get_files_info(self) -> Dict[str, Dict[str, str]]:
        """
        Get mapping of file paths to URIs and other info
        """
        return {
            file_path: {
                'uri': info['file_uri'],
                'name': info['file_name'],
                'display_name': info['display_name']
            }
            for file_path, info in self.uploaded_files.items()
        }
    
    def cleanup_all_files(self) -> Dict[str, Any]:
        """
        Clean up all files from Gemini's servers (not just current session)
        Use this to clean orphaned files from previous sessions
        """
        cleanup_results = []
        total_deleted = 0
        
        try:
            # List all files on Gemini's servers
            all_files = self.client.files.list()
            
            logger.debug(f"Found {len(all_files)} files on Gemini servers")
            
            # Delete each file
            for file_obj in all_files:
                try:
                    self.client.files.delete(name=file_obj.name)
                    cleanup_results.append({
                        'file_name': file_obj.name,
                        'display_name': file_obj.display_name,
                        'status': 'deleted'
                    })
                    total_deleted += 1
                    logger.debug(f"  ✅ Deleted: {file_obj.display_name}")
                    
                except Exception as e:
                    cleanup_results.append({
                        'file_name': file_obj.name,
                        'display_name': file_obj.display_name,
                        'status': 'error',
                        'error': str(e)
                    })
                    logger.debug(f"  ❌ Failed to delete: {file_obj.display_name} - {str(e)}")
            
            return {
                'success': True,
                'total_files_found': len(all_files),
                'total_deleted': total_deleted,
                'cleanup_results': cleanup_results
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': f'Failed to list/delete files: {str(e)}',
                'cleanup_results': cleanup_results
            }
    
    def get_all_files_info(self) -> Dict[str, Any]:
        """
        Get information about all files stored on Gemini's servers
        """
        try:
            all_files = self.client.files.list()
            
            files_info = []
            for file_obj in all_files:
                files_info.append({
                    'file_name': file_obj.name,
                    'display_name': file_obj.display_name,
                    'uri': file_obj.uri,
                    'size_bytes': getattr(file_obj, 'size_bytes', 'unknown')
                })
            
            return {
                'success': True,
                'total_files': len(all_files),
                'files': files_info
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }
    
    @classmethod
    def cleanup_all_sessions(cls, api_key: str = None) -> Dict[str, Any]:
        """
        Class method to clean up all files from Gemini without needing an instance
        Useful for cleaning up orphaned files from crashed sessions
        
        Args:
            api_key: Optional API key, will use GEMINI_API_KEY from config if not provided
        """
        if api_key is None:
            api_key = GEMINI_API_KEY
        
        try:
            # Create temporary client just for cleanup
            temp_client = genai.Client(api_key=api_key)
            
            # List and delete all files
            all_files = temp_client.files.list()
            cleanup_results = []
            total_deleted = 0
            
            logger.debug(f"🧹 Found {len(all_files)} files to clean up")
            
            for file_obj in all_files:
                try:
                    temp_client.files.delete(name=file_obj.name)
                    cleanup_results.append({
                        'file_name': file_obj.name,
                        'display_name': file_obj.display_name,
                        'status': 'deleted'
                    })
                    total_deleted += 1
                    logger.debug(f"  ✅ Deleted: {file_obj.display_name}")
                    
                except Exception as e:
                    cleanup_results.append({
                        'file_name': file_obj.name,
                        'display_name': file_obj.display_name,
                        'status': 'error',
                        'error': str(e)
                    })
                    logger.debug(f"  ❌ Failed: {file_obj.display_name} - {str(e)}")
            
            return {
                'success': True,
                'total_files_found': len(all_files),
                'total_deleted': total_deleted,
                'cleanup_results': cleanup_results
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e)
            }