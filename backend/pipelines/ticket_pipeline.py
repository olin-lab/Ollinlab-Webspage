from prompts.ticket_prompts import TICKET_VALIDATION_PROMPT, TICKET_PROMPT
from schemas.ticket_schemas import TicketValidationSchema, TicketSchema

class TicketPipeline:
    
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
            print(f"✅ Successfully uploaded file with URI: {file_uri}")
            
            # Validate ticket
            result = self.ticket_validation(file_uri)
            print(result)
            
            if result['document_type'] != 'ticket':
                return "The Document You Uploaded Is Not A Ticket, Please Upload A Ticket."
            else:
                result = self.extract_info(file_uri)
                print(result)
                return result
                
        finally:
            # Clean up session like your working example
            self.agent.end_session()

    def ticket_validation(self, file_uri):
        return self.agent.process_with_session(
            prompt=TICKET_VALIDATION_PROMPT,
            file_uris=[file_uri],
            mode='json',
            schema=TicketValidationSchema
        )
    
    def extract_info(self, file_uri):
        return self.agent.process_with_session(
            prompt=TICKET_PROMPT,
            file_uris=[file_uri],
            mode='json',
            schema=TicketSchema
        )
    
