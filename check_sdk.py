import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
print(f"SDK Version: {genai.__version__}")
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

try:
    model = genai.GenerativeModel('gemini-1.5-flash')
    print("Successfully initialized gemini-1.5-flash")
    # Try a dummy call
    response = model.generate_content("test")
    print("Successfully called generate_content")
except Exception as e:
    print(f"Error: {e}")
