from pydantic import BaseModel, Field
from typing import List

####################################################### Ticket Validation Schema ############################################################

class TicketValidationSchema(BaseModel):
    document_type: str = Field(description="The type of the document: return 'ticket' if it's a ticket, or 'not_ticket' if it's not a ticket")

####################################################### Ticket Schema ############################################################

class Transaction(BaseModel):
    price: float = Field(description="Price of the transaction")
    service: str = Field(description="The service or product of the transaction")

class TicketSchema(BaseModel):
    issuer: str = Field(description="The issuer of the ticket")
    issue_date: str = Field(description="The date the ticket was issued, as stated on the document. Format: YYYY-MM-DD")
    total: float = Field(description="The total of the ticket")
    transactions: List[Transaction] = Field(description="A list of transactions")
