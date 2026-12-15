
import os
import time
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai import errors


ENV_PATH = Path(__file__).resolve().parents[1] / ".env"
load_dotenv(ENV_PATH)

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing.")

# Primary model followed by fallback models.
MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-4-hydrogen",
]

client = genai.Client(api_key=API_KEY)

SYSTEM_INSTRUCTION = """
You are FashionMart's AI Shopping Assistant.

Help customers with:
- Clothing recommendations
- Fashion advice
- Outfit combinations
- Colour matching
- Shopping guidance

Never invent FashionMart products, prices,
availability, or order information.

Be friendly, concise and professional.
"""


def generate_reply(message: str) -> str:

    message = message.strip()

    if not message:
        raise ValueError("Message cannot be empty.")

    if len(message) > 4000:
        raise ValueError("Message exceeds 4000 characters.")

    last_error = None

    for model in MODELS:

        try:
            print(f"Trying Gemini model: {model}")

            response = client.models.generate_content(
                model=model,
                contents=message,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    temperature=0.7,
                    max_output_tokens=500,
                ),
            )

            if response.text:
                print(f"Successful model: {model}")
                return response.text.strip()

            raise RuntimeError(
                "Gemini returned an empty response."
            )

        except errors.ServerError as error:
            last_error = error
            print(f"Model unavailable: {model}")
            time.sleep(1)
            continue

        except Exception as error:
            last_error = error
            print(f"Model failed: {model}")
            continue

    raise RuntimeError(
        f"All Gemini models failed. Last error: {last_error}"
    )
