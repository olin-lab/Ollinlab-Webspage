import base64
import mimetypes

def encode_file_to_base64(file_path: str) -> str:
    """Encode a file to base64 string"""
    with open(file_path, "rb") as f:
        file_data = f.read()
    
    return base64.b64encode(file_data).decode('utf-8')

def get_file_mime_type(file_path: str) -> str:
    """Get the MIME type of a file"""
    # First try using the mimetypes module
    mime_type, _ = mimetypes.guess_type(file_path)
    if mime_type:
        return mime_type
    
    # Fallback to manual mapping for common types
    extension = file_path.lower().split('.')[-1]
    mime_types = {
        'png': 'image/png',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'gif': 'image/gif',
        'webp': 'image/webp',
        'bmp': 'image/bmp',
        'svg': 'image/svg+xml',
    }
    
    return mime_types.get(extension, 'application/octet-stream')
