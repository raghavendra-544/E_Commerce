import React, { createContext, useEffect, useState } from "react";

export const ShopContext = createContext(null);

const ShopContextProvider = ({ children }) => {
    const [all_product, setAll_Product] = useState([]); // Stores all product data
    const [cartItems, setCartItems] = useState([]); // Ensure cartItems is always an array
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
                if (!productResponse.ok) throw new Error('Failed to fetch products');
                const productData = await productResponse.json();
                setAll_Product(Array.isArray(productData) ? productData : []); // Ensure product data is an array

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
                    if (!cartResponse.ok) throw new Error('Failed to fetch cart');
                    const cartData = await cartResponse.json();
                    setCartItems(Array.isArray(cartData.cartItems) ? cartData.cartItems : []); // Ensure cartItems is an array
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchProductsAndCart();
    }, []);

    // Add item to cart with selected size/age
    const addToCart = async (itemId, sizeOrAge) => {
        setCartItems((prev) => {
            if (!Array.isArray(prev)) return []; // Ensure prev is an array

            const index = prev.findIndex((item) => item.itemId === itemId && item.sizeOrAge === sizeOrAge);

            if (index !== -1) {
                return prev.map((item, i) =>
                    i === index ? { ...item, quantity: item.quantity + 1 } : item
                );
            } else {
                return [...prev, { itemId, sizeOrAge, quantity: 1 }];
            }
        });

        if (localStorage.getItem("auth-token")) {
            try {
                await fetch("http://localhost:3000/addtocart", {
                    method: "POST",
                    headers: {
                        Accept: "application/json",
                        "auth-token": localStorage.getItem("auth-token"),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ itemId, sizeOrAge }),
                });
            } catch (error) {
                console.error("Error adding item to cart:", error);
            }
        }
    };

    // Remove item from cart (reduce quantity)
    const removeFromCart = async (itemId, sizeOrAge) => {
        setCartItems((prev) => {
            if (!Array.isArray(prev)) return []; // Ensure prev is an array

            return prev
                .map((item) =>
                    item.itemId === itemId && item.sizeOrAge === sizeOrAge
                        ? { ...item, quantity: Math.max(0, item.quantity - 1) }
                        : item
                )
                .filter((item) => item.quantity > 0);
        });

        if (localStorage.getItem("auth-token")) {
            try {
                await fetch("http://localhost:3000/removefromcart", {
                    method: "POST",
                    headers: {
                        Accept: "application/json",
                        "auth-token": localStorage.getItem("auth-token"),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ itemId, sizeOrAge }),
                });
            } catch (error) {
                console.error("Error removing item from cart:", error);
            }
        }
    };

    // Completely delete an item from the cart
    const deleteFromCart = async (itemId, sizeOrAge) => {
        setCartItems((prev) => {
            if (!Array.isArray(prev)) return []; // Ensure prev is an array
            return prev.filter((item) => !(item.itemId === itemId && item.sizeOrAge === sizeOrAge));
        });

        if (localStorage.getItem("auth-token")) {
            try {
                await fetch("http://localhost:3000/deletefromcart", {
                    method: "POST",
                    headers: {
                        Accept: "application/json",
                        "auth-token": localStorage.getItem("auth-token"),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ itemId, sizeOrAge }),
                });
            } catch (error) {
                console.error("Error deleting item from cart:", error);
            }
        }
    };

    // Calculate total cart amount
    const getTotalCartAmount = () => {
        if (!Array.isArray(cartItems) || !Array.isArray(all_product)) return 0; // Ensure both are arrays

        return cartItems.reduce((total, item) => {
            const product = all_product.find((p) => p.id === Number(item.itemId));
            return product ? total + product.new_price * item.quantity : total;
        }, 0);
    };

    // Get total number of cart items
    const getTotalCartItems = () => {
        if (!Array.isArray(cartItems)) return 0; // Ensure cartItems is an array
        return cartItems.reduce((total, item) => total + item.quantity, 0);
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
        deleteFromCart,
    };

    return <ShopContext.Provider value={contextValue}>{children}</ShopContext.Provider>;
};

export default ShopContextProvider;
