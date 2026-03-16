import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

print(f"Using API Key: {os.getenv('GOOGLE_API_KEY')[:10]}...")

try:
    print("Listing ALL models:")
    for m in genai.list_models():
        print(f"Name: {m.name}")
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
