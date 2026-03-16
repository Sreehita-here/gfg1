import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

print(f"Key: {os.getenv('GOOGLE_API_KEY')[:10]}...")

try:
    print("Listing ALL available models:")
    models = genai.list_models()
    for m in models:
        print(f"- {m.name}")
except Exception as e:
    print(f"Error listing models: {e}")
