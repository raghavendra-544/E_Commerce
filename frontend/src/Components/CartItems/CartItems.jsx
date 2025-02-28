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
    <p>₹{product.new_price * quantity}</p>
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
  const [error, setError] = useState("");
  const [showCoupons, setShowCoupons] = useState(false);
  const [shippingFee, setShippingFee] = useState(100);
  const [freeShippingMessage, setFreeShippingMessage] = useState("");

  const availableCoupons = [
    { code: "DISCOUNT10", discount: 0.10, minAmount: 2000, description: "10% off on orders above ₹2000" },
    { code: "DISCOUNT15", discount: 0.15, minAmount: 5000, description: "15% off on orders above ₹5000" },
    { code: "FREESHIP", discount: 0, minAmount: 999, description: "Free shipping on orders above ₹999" },
  ];

  useEffect(() => {
    setLoading(false);
  }, []);

  if (loading) return <p>Loading your cart...</p>;
  if (!Array.isArray(cartItems) || !Array.isArray(all_product)) return <p>Cart or product data is missing!</p>;

  const handleIncreaseQuantity = (itemId, sizeOrAge) => {
    const existingItem = cartItems.find(item => item.itemId === itemId && item.sizeOrAge === sizeOrAge);
    if (existingItem) {
      addToCart(itemId, sizeOrAge); // Only increases quantity instead of adding a new entry
    }
  };

  const renderCartItems = () => {
    return cartItems.map((cartItem, index) => {
      const product = all_product.find((p) => p.id === parseInt(cartItem.itemId));
      if (!product) return null;

      const key = `${cartItem.itemId}-${cartItem.sizeOrAge || "default"}-${index}`; // Unique key

      return (
        <React.Fragment key={key}>
          <CartItem
            product={product}
            quantity={cartItem.quantity}
            size={cartItem.sizeOrAge}
            onRemove={() => deleteFromCart(cartItem.itemId, cartItem.sizeOrAge)}
            onIncrease={() => handleIncreaseQuantity(cartItem.itemId, cartItem.sizeOrAge)}
            onDecrease={() => removeFromCart(cartItem.itemId, cartItem.sizeOrAge)}
          />
          <hr />
        </React.Fragment>
      );
    });
  };

  const cartTotal = getTotalCartAmount();
  const discountedTotal = cartTotal - cartTotal * discount;
  const finalTotal = discountedTotal + shippingFee;

  const handleCouponSelect = (coupon) => {
    setError("");
    setFreeShippingMessage("");
    const defaultShippingFee = 100;
    let newShippingFee = defaultShippingFee;
    let newDiscount = 0;

    if (coupon.code === "FREESHIP" && cartTotal >= coupon.minAmount) {
      newShippingFee = 0;
      setFreeShippingMessage("Free shipping applied on orders above ₹999!");
    } else if (cartTotal >= coupon.minAmount) {
      newDiscount = coupon.discount;
    } else {
      setError("Invalid coupon or conditions not met.");
      return;
    }

    setDiscount(newDiscount);
    setShippingFee(newShippingFee);
    updateShippingFee(newShippingFee);
    setShowCoupons(false);
  };

  const handleProceedToCheckout = () => {
    navigate("/order", {
      state: {
        cartTotal: discountedTotal,
        shippingFee,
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
                <div className="discount-info">
                  <p style={{ color: "green", fontWeight: "bold" }}>
                    Discount Applied: {discount * 100}%
                  </p>
                </div>
              )}
              <hr />
              <div className="cartitems-total-item">
                <p>Shipping Fee</p>
                <p>₹{shippingFee}</p>
              </div>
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
            {discount > 0 && <p style={{ color: "green", fontWeight: "bold" }}>Discount Applied: {discount * 100}%</p>}
            {freeShippingMessage && <p>{freeShippingMessage}</p>}
          </div>
        </div>
      )}
    </div>
  );  
}  

export default CartItems;
