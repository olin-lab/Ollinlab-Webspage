from prompts.ticket_prompts import TICKET_VALIDATION_PROMPT, TICKET_PROMPT
from schemas.ticket_schemas import TicketValidationSchema, TicketSchema
from config import MAIN_DIR
import pymupdf as fitz
from PIL import Image
import io
import os
import json

class TicketPipeline:
    
    def __init__(self, agent):
        self.agent = agent
    
    def execute(self, file_path):
        result = self.ticket_verification(file_path)
        if result['document_type'] == None:
            return "The Document You Uploaded Is Not A Ticket, Please Upload A Ticket."
        else:
            result = self.ticket_verification(file_path)

        return result
    
    def ticket_verification(self, file_path):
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
    
