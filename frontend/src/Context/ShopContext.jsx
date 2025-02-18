import React, { createContext, useEffect, useState } from "react";

export const ShopContext = createContext(null);

const getDefaultCart = (products) => {
    let cart = {};
    products?.forEach((product) => {
        cart[product.id] = 0; // Initialize cart with each product ID set to 0
    });
    return cart;
};

const ShopContextProvider = ({ children }) => {
    const [all_product, setAll_Product] = useState([]); // Stores all product data
    const [cartItems, setCartItems] = useState({}); // Stores cart items
    const [shippingFee, setShippingFee] = useState(100); // Default shipping fee

    // Function to update shipping fee
    const updateShippingFee = (fee) => {
        setShippingFee(fee);
    };

    // Fetch products and cart data on component mount
    useEffect(() => {
        const fetchProductsAndCart = async () => {
            try {
                const productResponse = await fetch("http://localhost:3000/allproducts");
                const productData = await productResponse.json();
                setAll_Product(productData);

                // Initialize cart after fetching products
                setCartItems(getDefaultCart(productData));

                if (localStorage.getItem("auth-token")) {
                    const cartResponse = await fetch("http://localhost:3000/getcart", {
                        method: "POST",
                        headers: {
                            Accept: "application/json",
                            "auth-token": localStorage.getItem("auth-token"),
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({}),
                    });
                    const cartData = await cartResponse.json();
                    setCartItems(cartData);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchProductsAndCart();
    }, []);

    // Add item to cart
    const addToCart = async (itemId) => {
        setCartItems((prev) => ({
            ...prev,
            [itemId]: (prev[itemId] || 0) + 1,
        }));

        if (localStorage.getItem("auth-token")) {
            try {
                await fetch("http://localhost:3000/addtocart", {
                    method: "POST",
                    headers: {
                        Accept: "application/json",
                        "auth-token": localStorage.getItem("auth-token"),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ itemId }),
                });
            } catch (error) {
                console.error("Error adding item to cart:", error);
            }
        }
    };

    // Remove item from cart
    const removeFromCart = async (itemId) => {
        setCartItems((prev) => ({
            ...prev,
            [itemId]: prev[itemId] > 0 ? prev[itemId] - 1 : 0,
        }));

        if (localStorage.getItem("auth-token")) {
            try {
                await fetch("http://localhost:3000/removefromcart", {
                    method: "POST",
                    headers: {
                        Accept: "application/json",
                        "auth-token": localStorage.getItem("auth-token"),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ itemId }),
                });
            } catch (error) {
                console.error("Error removing item from cart:", error);
            }
        }
    };

    // Calculate total cart amount
    const getTotalCartAmount = () => {
        return Object.keys(cartItems).reduce((total, itemId) => {
            const product = all_product.find((p) => p.id === Number(itemId));
            return product ? total + product.new_price * cartItems[itemId] : total;
        }, 0);
    };

    // Get total number of cart items
    const getTotalCartItems = () => {
        return Object.values(cartItems).reduce((sum, qty) => sum + qty, 0);
    };

    const contextValue = {
        getTotalCartItems,
        getTotalCartAmount,
        shippingFee,
        updateShippingFee,
        all_product,
        cartItems,
        addToCart,
        removeFromCart,
    };

    return <ShopContext.Provider value={contextValue}>{children}</ShopContext.Provider>;
};

export default ShopContextProvider;
