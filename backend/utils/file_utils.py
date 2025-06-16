import base64
import pandas as pd
import re
import string

def encode_file_to_base64(file_path: str) -> str:
    with open(file_path, "rb") as f:
        file_data = f.read()
    
    return base64.b64encode(file_data).decode('utf-8')


def get_file_mime_type(file_path: str) -> str:
    extension = file_path.lower().split('.')[-1]
    
    mime_types = {
        'pdf': 'application/pdf',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'txt': 'text/plain',
        'csv': 'text/csv',
        'md': 'text/markdown',
        'png': 'image/png',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
    }
    
    return mime_types.get(extension, 'application/octet-stream')

def clean_text(text):
    if pd.isna(text):
        return text
    # Ensure the input is a string
    text = str(text)
    # Replace any type of space (including newlines, tabs, and non-breaking spaces) with a standard space
    text = re.sub(r'[\s\xa0\u200b\u200c\u200d]+', ' ', text)
    # Remove punctuation
    text = text.translate(str.maketrans("", "", string.punctuation))
    # Strip leading/trailing spaces
    text = text.strip()
    # Convert to uppercase
    text = text.upper()
    # Replace any remaining double spaces with single spaces
    text = re.sub(r'\s+', ' ', text)
    return text

def clean_df_column(df, column_name):
    df[column_name] = df[column_name].apply(lambda x: clean_text(x) if pd.notna(x) and str(x).strip() != '' else x)
    return df
