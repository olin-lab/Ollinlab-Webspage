TICKET_VALIDATION_PROMPT = """
You are an expert ticket analyzer.

Analyze this document and evaluate if the type of document is indeed a ticket. 

Return your response as a JSON object with the structure defined in the pydantic schema.
"""

TICKET_PROMPT = """
You are an expert ticket analyzer.

Analyze this image and identify all transactions present on the ticket.

- Identify the shop name or the issuer of the ticket
- The date the tticket was issued
- The total price of the ticket

For each transaction found, extract:
- The price of the transaction 
- The service or product of the transaction

Return your response as a JSON object with the structure defined in the Pydantic schema.
"""