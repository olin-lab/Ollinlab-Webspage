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
        self.client = genai.Client(api_key=self.api_key)
        
    def _make_api_call(self, contents, mode, schema) -> Dict[str, Any]:
        if mode == 'json':
            response = self.client.models.generate_content(
                model=self.model,
                contents=contents,
                config=genai.types.GenerateContentConfig(
                    temperature=self.temperature,
                    response_mime_type="application/json",
                    response_schema=schema
                )
            )
            return json.loads(response.text)
        else:
            response = self.client.models.generate_content(
                model=self.model,
                contents=contents,
                config=genai.types.GenerateContentConfig(
                    temperature=self.temperature,
                )
            )
            return response.text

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

        file_base64 = encode_file_to_base64(file_path)
        file_mime_type = get_file_mime_type(file_path)
        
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