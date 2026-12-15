
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai

ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(ENV_PATH)

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

models = [
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-4-hydrogen",
    "gemma-4-31b-it",
    "gemma-4-26b-a4b-it",
]

print("\nFashionMart Gemini Model Test")
print("--------------------------------")

for model in models:
    print(f"\nTesting: {model}")

    try:
        response = client.models.generate_content(
            model=model,
            contents="Reply with only: FashionMart AI working"
        )

        print("STATUS: SUCCESS")
        print("RESPONSE:", response.text)

    except Exception as error:
        print("STATUS: FAILED")
        print("ERROR:", str(error)[:300])
