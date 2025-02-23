import React, { createContext, useEffect, useState } from "react";

export const ShopContext = createContext(null);

const ShopContextProvider = ({ children }) => {
    const [all_product, setAll_Product] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const [shippingFee, setShippingFee] = useState(100);

    // Function to update shipping fee
    const updateShippingFee = (fee) => {
        setShippingFee(fee);
    };

    // Fetch products and cart data on component mount
    useEffect(() => {
        const fetchProductsAndCart = async () => {
            try {
                const productResponse = await fetch("process.env.REACT_APP_BACKEND_URL/allproducts");
                if (!productResponse.ok) throw new Error('Failed to fetch products');
                const productData = await productResponse.json();
                setAll_Product(Array.isArray(productData) ? productData : []);
    
                if (localStorage.getItem("auth-token")) {
                    const cartResponse = await fetch("process.env.REACT_APP_BACKEND_URL/getcart", {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                            "auth-token": localStorage.getItem("auth-token"),
                            "Content-Type": "application/json",
                        },
                    });
                    if (!cartResponse.ok) throw new Error('Failed to fetch cart');
                    const cartData = await cartResponse.json();
    
                    const uniqueCartItems = cartData.cartItems.reduce((acc, item) => {
                        const existingItem = acc.find(
                            (i) => i.itemId === item.itemId && i.sizeOrAge === item.sizeOrAge
                        );
                        if (existingItem) {
                            existingItem.quantity += item.quantity;
                        } else {
                            acc.push(item);
                        }
                        return acc;
                    }, []);
                    setCartItems(uniqueCartItems);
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
            if (!Array.isArray(prev)) return [];
    
            const existingItem = prev.find(item => item.itemId === itemId && item.sizeOrAge === sizeOrAge);
            if (existingItem) {
                return prev.map(item => 
                    item.itemId === itemId && item.sizeOrAge === sizeOrAge
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            } else {
                return [...prev, { itemId, sizeOrAge, quantity: 1 }];
            }
        });
    
        if (localStorage.getItem("auth-token")) {
            try {
                await fetch("process.env.REACT_APP_BACKEND_URL/addtocart", {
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
    
    const removeFromCart = async (itemId, sizeOrAge) => {
        setCartItems((prev) => prev.map((item) =>
            item.itemId === itemId && item.sizeOrAge === sizeOrAge
                ? { ...item, quantity: Math.max(0, item.quantity - 1) }
                : item
        ).filter((item) => item.quantity > 0));
    
        if (localStorage.getItem("auth-token")) {
            try {
                await fetch("process.env.REACT_APP_BACKEND_URL/removefromcart", {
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

    const deleteFromCart = async (itemId, sizeOrAge) => {
        setCartItems((prev) => prev.filter((item) => !(item.itemId === itemId && item.sizeOrAge === sizeOrAge)));
    
        if (localStorage.getItem("auth-token")) {
            try {
                await fetch("process.env.REACT_APP_BACKEND_URL/deletefromcart", {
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

    const clearCart = () => {
        setCartItems([]);
    };

    const getTotalCartAmount = () => {
        return cartItems.reduce((total, cartItem) => {
            const product = all_product.find(p => p.id === Number(cartItem.itemId));
            return product ? total + product.new_price * cartItem.quantity : total;
        }, 0);
    };

    const getTotalCartItems = () => {
        return cartItems.reduce((total, cartItem) => total + (Number(cartItem.quantity) || 0), 0);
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
        clearCart,
    };

    return <ShopContext.Provider value={contextValue}>{children}</ShopContext.Provider>;
};

export default ShopContextProvider;
