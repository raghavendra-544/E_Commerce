
from assistant.chat_service import chat_with_products


if __name__ == "__main__":
    print("\nFashionMart AI Shopping Assistant")
    print("----------------------------------")

    question = input("\nCustomer: ")

    try:
        result = chat_with_products(question)

        print("\nGemini:")
        print(result["reply"])

        print("\nMatching FashionMart Products:")
        print("Products found:", result["product_count"])

        for index, product in enumerate(
            result["products"], start=1
        ):
            print(f"\n{index}. {product['name']}")
            print("Category:", product["category"])
            print("Price: Rs.", product["new_price"])
            print("Product ID:", product["_id"])

    except Exception as error:
        print("\nAssistant error:")
        print(type(error).__name__, str(error))
