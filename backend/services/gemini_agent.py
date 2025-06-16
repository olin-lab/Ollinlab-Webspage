import json
import time
from typing import Dict, Any
import concurrent.futures
from concurrent.futures import ThreadPoolExecutor
from google import genai
from config import GEMINI_API_KEY, DEFAULT_TIMEOUT, DEFAULT_MAX_RETRIES
from utils.file_utils import encode_file_to_base64, get_file_mime_type

class GeminiClient():
    
    def __init__(self, model, temperature):
        self.api_key: str = GEMINI_API_KEY
        
        if not self.api_key:
            raise ValueError("API key not found. Please provide an API key or set the GEMINI_API_KEY environment variable.")
        
        self.model = model
        self.temperature = temperature
        
        try:
            self.client = genai.Client(api_key=self.api_key)
            print(f"✓ Gemini client initialized successfully with model: {model}")
        except Exception as e:
            print(f"✗ Error initializing Gemini client: {e}")
            raise
        
    def _make_api_call(self, contents, mode, schema) -> Dict[str, Any]:
        try:
            print(f"Making API call with mode: {mode}, model: {self.model}")
            if mode == 'json':
                print(f"Using JSON mode with schema")
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=contents,
                    config=genai.types.GenerateContentConfig(
                        temperature=self.temperature,
                        response_mime_type="application/json",
                        response_schema=schema
                    )
                )
                result = json.loads(response.text)
                print(f"✓ API call successful, response: {result}")
                return result
            else:
                print(f"Using normal mode")
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=contents,
                    config=genai.types.GenerateContentConfig(
                        temperature=self.temperature,
                    )
                )
                result = response.text
                print(f"✓ API call successful, response length: {len(result)}")
                return result
        except Exception as e:
            print(f"✗ API call failed: {e}")
            print(f"Error type: {type(e).__name__}")
            raise

    def _call_api_with_timeout(self, contents,
                               mode = 'normal', 
                               schema = None, 
                               max_retries: int = DEFAULT_MAX_RETRIES, 
                               timeout: int = DEFAULT_TIMEOUT) -> Dict[str, Any]:

        for attempt in range(max_retries):
            try:
                with ThreadPoolExecutor() as executor:
                    future = executor.submit(
                        self._make_api_call,
                        mode = mode, 
                        contents=contents, 
                        schema=schema,
                    )
                    
                    try:
                        result = future.result(timeout=timeout)
                        if "error" not in result:
                            return result
                    except concurrent.futures.TimeoutError:
                        print(f"retrying {attempt}")
                        future.cancel()
                
                if attempt < max_retries - 1:
                    wait_time = 2 ** attempt 
                    time.sleep(wait_time)
            
            except Exception as e:
                if attempt < max_retries - 1:
                    time.sleep(2 ** attempt)
        
        return {"error": f"Failed after {max_retries} attempts. Last error was a timeout or API failure."}
    
    def process_file(self, file_path, prompt,
                    mode = 'json', 
                    schema = None,
                    timeout: int = DEFAULT_TIMEOUT, 
                    max_retries: int = DEFAULT_MAX_RETRIES) -> Dict[str, Any]:

        file_mime_type = get_file_mime_type(file_path)
        
        print(f"Processing file: {file_path}")
        print(f"MIME type: {file_mime_type}")
        
        # Upload file using File API first (better for larger images)
        try:
            uploaded_file = self.client.files.upload(file=file_path)
            file_uri = uploaded_file.uri
            print(f"File uploaded with URI: {file_uri}")
            
            # Use uploaded file directly in contents
            contents = [prompt, uploaded_file]
            
        except Exception as e:
            print(f"File API upload failed: {e}, falling back to inline_data")
            # Fallback to inline_data for smaller files
            file_base64 = encode_file_to_base64(file_path)
            print(f"Base64 length: {len(file_base64)}")
            contents = [
                {
                    "role": "user",
                    "parts": [
                        {"text": prompt},
                        {"inline_data": {"mime_type": file_mime_type, "data": file_base64}}
                    ]
                }
            ]
        
        return self._call_api_with_timeout(
            contents=contents,
            mode = mode,
            schema=schema,
            max_retries=max_retries,
            timeout=timeout,
        )
            
    def process_text(self, prompt,
                    mode = 'json',
                    schema = None,
                    timeout: int = DEFAULT_TIMEOUT, 
                    max_retries: int = DEFAULT_MAX_RETRIES) -> Dict[str, Any]:

        try:
            
            # Create contents for API call
            contents = [
                {
                    "role": "user",
                    "parts": [
                        {"text": prompt}
                    ]
                }
            ]
            
            return self._call_api_with_timeout(
                contents=contents,
                mode=mode,
                schema = schema,
                max_retries=max_retries,
                timeout=timeout
            )
        
        except Exception as e:
            return {"error": str(e)}