from prompts.ticket_prompts import TICKET_VALIDATION_PROMPT, TICKET_PROMPT
from schemas.ticket_schemas import TicketValidationSchema, TicketSchema

class TicketPipeline:
    
    def __init__(self, agent):
        self.agent = agent
    
    def execute(self, file_path):
        result = self.ticket_validation(file_path)
        print(result)
        if result['document_type'] != 'ticket':
            return "The Document You Uploaded Is Not A Ticket, Please Upload A Ticket."
        else:
            result = self.extract_info(file_path)
            print(result)
            return 

    def ticket_validation(self, file_path):
        return self.agent.process_file(
            file_path=file_path,
            prompt=TICKET_VALIDATION_PROMPT,
            mode='json',
            schema=TicketValidationSchema
        )
    
    def extract_info(self, file_path):
        return self.agent.process_file(
            file_path=file_path,
            prompt=TICKET_PROMPT,
            mode='json',
            schema=TicketSchema
        )
    
