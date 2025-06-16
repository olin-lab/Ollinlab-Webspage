from pydantic import BaseModel, Field
from typing import List

####################################################### Ticket Validation Schema ############################################################

class ReceiptValidationSchema(BaseModel):
    document_type: str = Field(description="The type of the document: return 'receipt' if it's a receipt, or 'not_receipt' if it's not a receipt")

####################################################### Ticket Schema ############################################################

class Transaction(BaseModel):
    price: float = Field(description="Price of the transaction")
    service: str = Field(description="The service or product of the transaction")

class ReceiptSchema(BaseModel):
    issuer: str = Field(description="The issuer of the receipt")
    issue_date: str = Field(description="The date the receipt was issued, as stated on the document. Format: YYYY-MM-DD")
    total: float = Field(description="The total of the receipt")
    transactions: List[Transaction] = Field(description="A list of transactions")
