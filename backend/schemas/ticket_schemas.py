from pydantic import BaseModel, Field
from typing import List, Optional
from enum import Enum

class DocumentType(Enum):
    TICKET = "ticket"

####################################################### Ticket Validation Schema ############################################################

class TicketValidationSchema(BaseModel):
    document_type: Optional[DocumentType] = Field(description="The type of the document: assign None if the document uploaded is not a ticket")

####################################################### Ticket Schema ############################################################

class Transaction(BaseModel):
    price: float = Field(description="Price of the ticket")
    service: str = Field(description="The service or product of the transaction")

class TicketSchema(BaseModel):
    issuer: str = Field(description="The issuer of the ticket")
    issue_date: str = Field(description="The date the ticket was issued, as stated on the document. Format: YYYY-MM-DD")
    total: float = Field(description="The total of the ticket")
    transactions: List[Transaction] = Field(description="A list of transactions")
