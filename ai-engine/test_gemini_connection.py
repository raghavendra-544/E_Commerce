
from assistant.gemini_service import generate_reply


if __name__ == "__main__":
    print("\nFashionMart AI Shopping Assistant")
    print("----------------------------------")

    message = "Suggest a casual outfit for a college student."

    print("\nCustomer:", message)

    try:
        reply = generate_reply(message)
        print("\nGemini:", reply)
        print("\nGemini connection successful!")

    except Exception as error:
        print("\nGemini connection failed:")
        print(type(error).__name__, str(error))