import logging

from prompts.receipt_prompts import RECEIPT_VALIDATION_PROMPT, RECEIPT_PROMPT
from schemas.receipt_schemas import ReceiptValidationSchema, ReceiptSchema

logger = logging.getLogger(__name__)

class ReceiptPipeline:
    
    def __init__(self, agent):
        self.agent = agent
    
    def execute(self, file_path):
        # Start session like your working example
        self.agent.start_session()
        
        try:
            # Upload file first
            upload_result = self.agent.upload_files([file_path])
            if not upload_result['success']:
                return {'error': f'Failed to upload file: {upload_result["error"]}'}
            
            # Get file URI
            file_uri = upload_result['results'][0]['result']['file_uri']
            logger.debug(f"✅ Successfully uploaded file with URI: {file_uri}")
            
            # Validate receipt
            result = self.receipt_validation(file_uri)
            logger.debug(result)
            
            if result['document_type'] != 'receipt':
                return "The Document You Uploaded Is Not A Receipt, Please Upload A Receipt."
            else:
                result = self.extract_info(file_uri)
                logger.debug(result)
                return result
                
        finally:
            # Clean up session like your working example
            self.agent.end_session()

    def receipt_validation(self, file_uri):
        return self.agent.process_with_session(
            prompt=RECEIPT_VALIDATION_PROMPT,
            file_uris=[file_uri],
            mode='json',
            schema=ReceiptValidationSchema
        )
    
    def extract_info(self, file_uri):
        return self.agent.process_with_session(
            prompt=RECEIPT_PROMPT,
            file_uris=[file_uri],
            mode='json',
            schema=ReceiptSchema
        )
    
