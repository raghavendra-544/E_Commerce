
from assistant.product_retriever import search_products


if __name__ == "__main__":

    query = input("Enter a clothing search: ")

    try:
        products = search_products(query)

        print(f"\nProducts found: {len(products)}")

        for index, product in enumerate(products, start=1):

            print(f"\n{index}. {product['name']}")
            print("Category:", product["category"])
            print("Price:", product["new_price"])
            print("Image:", product["image"])
            print("Product ID:", product["_id"])

    except Exception as error:

        print("\nProduct search failed:")
        print(type(error).__name__, str(error))
