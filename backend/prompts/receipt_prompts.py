RECEIPT_VALIDATION_PROMPT = """
You are an expert receipt analyzer.

Analyze this document and evaluate if the type of document is indeed a receipt. 

Return your response as a JSON object with the structure defined in the pydantic schema.
"""

RECEIPT_PROMPT = """
You are an expert receipt analyzer.

Analyze this image and identify all transactions present on the receipt.

- Identify the shop name or the issuer of the receipt
- The date the treceipt was issued
- The total price of the receipt

For each transaction found, extract:
- The price of the transaction 
- The service or product of the transaction

Return your response as a JSON object with the structure defined in the Pydantic schema.
"""