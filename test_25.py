import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

try:
    print("Attempting to initialize gemini-2.5-flash...")
    model = genai.GenerativeModel('gemini-2.5-flash')
    print("Successfully initialized gemini-2.5-flash")
    response = model.generate_content("test")
    print("Successfully called generate_content with gemini-2.5-flash")
except Exception as e:
    print(f"Error with gemini-2.5-flash: {e}")
    import traceback
    traceback.print_exc()
