import React, { useContext, useEffect, useState } from "react";
import "./CartItems.css";
import { ShopContext } from "../../Context/ShopContext";
import { useNavigate } from "react-router-dom";
import remove_icon from "../Assets/cart_cross_icon.png";

const CartItem = ({ product, quantity, size, onRemove, onIncrease, onDecrease }) => (
  <div className="cartitems-format cartitems-format-main">
    <img src={product.image} alt={product.name} className="carticon-product-icon" />
    <p>{product.name}</p>
    <p>₹{product.new_price}</p>
    <p>{size || "N/A"}</p>
    <div className="cartitems-quantity">
      <button onClick={onDecrease}>-</button>
      <span>{quantity}</span>
      <button onClick={onIncrease}>+</button>
    </div>
    <p>₹{(product.new_price * quantity).toFixed(2)}</p>
    <img
      className="cartitems-remove-icon"
      src={remove_icon}
      onClick={onRemove}
      alt="Remove item"
      aria-label={`Remove ${product.name} from cart`}
    />
  </div>
);

const CartItems = () => {
  const {
    getTotalCartAmount,
    cartItems,
    all_product,
    removeFromCart,
    deleteFromCart,
    addToCart,
    updateShippingFee
  } = useContext(ShopContext);

  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [discount, setDiscount] = useState(0);
  const [shippingDiscount, setShippingDiscount] = useState(0);
  const [error, setError] = useState("");
  const [showCoupons, setShowCoupons] = useState(false);
  const [shippingFee, setShippingFee] = useState(100);
  const [freeShippingMessage, setFreeShippingMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false); // Popup state
  const [removedItem, setRemovedItem] = useState(null); // Track removed item
  const [undoTimeout, setUndoTimeout] = useState(null); // Timeout for undo feature

  const availableCoupons = [
    { code: "DISCOUNT10", discount: 0.10, minAmount: 2000, description: "10% off on orders above ₹2000" },
    { code: "DISCOUNT15", discount: 0.15, minAmount: 5000, description: "15% off on orders above ₹5000" },
    { code: "FREESHIP", discount: 0, minAmount: 999, description: "Free shipping on orders above ₹999" },
  ];

  useEffect(() => setLoading(false), []);

  if (loading) return <p>Loading your cart...</p>;
  if (!Array.isArray(cartItems) || !Array.isArray(all_product)) return <p>Cart or product data is missing!</p>;

  const handleIncreaseQuantity = (itemId, sizeOrAge) => {
    const existingItem = cartItems.find(item => item.itemId === itemId && item.sizeOrAge === sizeOrAge);
    if (existingItem) {
      addToCart(itemId, sizeOrAge);
    }
  };

  const renderCartItems = () => cartItems.map((cartItem, index) => {
    const product = all_product.find((p) => p.id === parseInt(cartItem.itemId));
    if (!product) return null;

    return (
      <React.Fragment key={`${cartItem.itemId}-${cartItem.sizeOrAge || "default"}-${index}`}>
        <CartItem
          product={product}
          quantity={cartItem.quantity}
          size={cartItem.sizeOrAge}
          onRemove={() => handleRemove(cartItem.itemId, cartItem.sizeOrAge)}
          onIncrease={() => handleIncreaseQuantity(cartItem.itemId, cartItem.sizeOrAge)}
          onDecrease={() => removeFromCart(cartItem.itemId, cartItem.sizeOrAge)}
        />
        <hr />
      </React.Fragment>
    );
  });

  const handleRemove = (itemId, sizeOrAge) => {
    const itemToRemove = cartItems.find(item => item.itemId === itemId && item.sizeOrAge === sizeOrAge);
    if (itemToRemove) {
      setRemovedItem(itemToRemove); // Store the removed item
      deleteFromCart(itemId, sizeOrAge);
      setShowPopup(true); // Show the popup when an item is removed

      // Set a timeout for the undo popup and auto close it
      const timeout = setTimeout(() => setShowPopup(false), 3000);
      setUndoTimeout(timeout);
    }
  };

  const handleUndoRemove = () => {
    if (removedItem) {
      addToCart(removedItem.itemId, removedItem.sizeOrAge); // Re-add the item back
      setShowPopup(false); // Hide the popup
      clearTimeout(undoTimeout); // Clear the undo timeout
    }
  };

  const cartTotal = getTotalCartAmount();
  const discountedTotal = cartTotal - cartTotal * discount;
  const discountedShipping = shippingFee - shippingFee * shippingDiscount;
  const finalTotal = discountedTotal + discountedShipping;

  const handleCouponSelect = (coupon) => {
    setError("");
    setFreeShippingMessage("");
    let newShippingFee = 100;
    let newDiscount = 0;
    let newShippingDiscount = 0;

    if (coupon.code === "FREESHIP" && cartTotal >= coupon.minAmount) {
      newShippingFee = 0;
      newShippingDiscount = 1;
      setFreeShippingMessage("Free shipping applied on orders above ₹999!");
    } else if (cartTotal >= coupon.minAmount) {
      newDiscount = coupon.discount;
    } else {
      setError("Invalid coupon or conditions not met.");
      return;
    }

    setDiscount(newDiscount);
    setShippingDiscount(newShippingDiscount);
    setShippingFee(newShippingFee);
    updateShippingFee(newShippingFee);
    setShowCoupons(false);
  };

  const handleProceedToCheckout = () => {
    navigate("/order", {
      state: {
        cartTotal: discountedTotal,
        shippingFee: discountedShipping,
        finalTotal,
        cartItems,
      },
    });
  };

  return (
    <div className="cartitems">
      <div className="cartitems-format-main">
        <p>Products</p>
        <p>Title</p>
        <p>Price</p>
        <p>Size</p>
        <p>Quantity</p>
        <p>Total</p>
        <p>Remove</p>
      </div>
      <hr />
      {renderCartItems()}

      {showPopup && (
        <div className="popup-message">
          <p>Item removed from cart</p>
          <button onClick={handleUndoRemove}>Undo</button>
        </div>
      )}

      {cartItems.length === 0 || cartTotal === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div className="cartitems-down">
          <div className="cartitems-total">
            <h1>Cart Totals</h1>
            <div>
              <div className="cartitems-total-item">
                <p>Subtotal</p>
                <p>
                  {discount > 0 && (
                    <span style={{ textDecoration: "line-through", color: "red", marginRight: "10px" }}>
                      ₹{cartTotal.toFixed(2)}
                    </span>
                  )}
                  ₹{discountedTotal.toFixed(2)}
                </p>
              </div>

              {discount > 0 && (
                <p style={{ color: "green", fontWeight: "bold" }}>
                  Discount Applied: {discount * 100}%
                </p>
              )}

              <hr />

              <div className="cartitems-total-item">
                <p>Shipping Fee</p>
                <p>
                  {shippingDiscount > 0 && (
                    <span style={{ textDecoration: "line-through", color: "red", marginRight: "10px" }}>
                      ₹100
                    </span>
                  )}
                  ₹{discountedShipping.toFixed(2)}
                </p>
              </div>

              {shippingDiscount > 0 && (
                <p style={{ color: "green", fontWeight: "bold" }}>
                  Free Shipping Applied!
                </p>
              )}

              <hr />

              <div className="cartitems-total-item">
                <h3>Total</h3>
                <h3>₹{finalTotal.toFixed(2)}</h3>
              </div>
            </div>

            <button onClick={handleProceedToCheckout}>PROCEED TO CHECKOUT</button>
          </div>

          <div className="cartitems-promocode">
            <p>If you have a promo code, click to select one</p>
            <button onClick={() => setShowCoupons(!showCoupons)}>
              {showCoupons ? "Hide Coupons" : "Apply Coupon"}
            </button>

            {showCoupons && (
              <div className="coupon-list">
                {availableCoupons.map((coupon) => (
                  <div
                    key={coupon.code}
                    className="coupon-item"
                    onClick={() => handleCouponSelect(coupon)}
                  >
                    <p>{coupon.description}</p>
                    <p>Use Code: <strong>{coupon.code}</strong></p>
                  </div>
                ))}
              </div>
            )}

            {error && <p style={{ color: "red" }}>{error}</p>}
            {freeShippingMessage && <p>{freeShippingMessage}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default CartItems;
