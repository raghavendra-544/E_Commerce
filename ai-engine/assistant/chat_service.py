
from assistant.gemini_service import generate_reply
from assistant.product_retriever import search_products


def chat_with_products(message: str):
    """
    FashionMart AI Shopping Assistant.

    Retrieves actual products from MongoDB and uses
    Gemini to generate catalogue-grounded responses.
    """

    if not isinstance(message, str) or not message.strip():
        raise ValueError("Message cannot be empty.")

    if len(message) > 2000:
        raise ValueError("Message exceeds 2000 characters.")

    # Retrieve actual FashionMart products.
    products = search_products(message, limit=8)

    if products:
        catalogue_context = []

        for index, product in enumerate(products, start=1):

            catalogue_context.append(
                f"""
PRODUCT {index}
Name: {product['name']}
Category: {product['category']}
Price: Rs. {product['new_price']}
Product ID: {product['_id']}
Available: {product['available']}
Image URL: {product['image']}
"""
            )

        product_context = "\n".join(catalogue_context)

    else:
        product_context = (
            "No matching products were found in the "
            "FashionMart catalogue."
        )

    prompt = f"""
You are FashionMart's intelligent AI Shopping Assistant.

CUSTOMER MESSAGE:
{message}

REAL FASHIONMART PRODUCT CATALOGUE:
{product_context}

IMPORTANT RULES:

1. Recommend only products listed in the catalogue.
2. Never invent product names, prices or product IDs.
3. Always use the exact product name and price.
4. Respect the customer's requested clothing category.
5. If products are available, explain why they match.
6. If no matching products exist, say so honestly.
7. You may provide general fashion advice separately.
8. Never claim that a product has a particular colour,
   material or feature unless its name or supplied data
   confirms it.
9. Be friendly, natural and concise.
10. Ask a relevant follow-up question when useful.

RESPONSE FORMAT:

- Start with a friendly response.
- Recommend relevant products using bullet points.
- Include exact prices.
- Explain briefly why each recommendation fits.
- End with a helpful shopping question when appropriate.
"""

    reply = generate_reply(prompt)

    return {
        "reply": reply,
        "products": products,
        "product_count": len(products)
    }
