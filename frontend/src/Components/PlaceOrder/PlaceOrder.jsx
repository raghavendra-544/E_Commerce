import { useState, useContext, useEffect } from "react";
import { ShopContext } from "../../Context/ShopContext";
import { useNavigate, useLocation } from "react-router-dom";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { v4 as uuidv4 } from "uuid";
import "./PlaceOrder.css";
import BACKEND_URL from "../config";

const PlaceOrder = () => {
  const { cartItems, clearCart } = useContext(ShopContext);
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = Boolean(localStorage.getItem("auth-token"));

  const { cartTotal = 0, shippingFee = 100, finalTotal = cartTotal + shippingFee } = location.state || {};
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [emailError, setEmailError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) navigate("/login");
  }, [isAuthenticated, navigate]);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    houseNumber: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    phone: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    if (name === "email") {
      const emailPattern = /^[a-z0-9]+@gmail\.com$/;
      setEmailError(emailPattern.test(value) ? "" : "Email must be in the format: example@gmail.com");
    }
  };

  const handlePhoneChange = (value, country, event, formattedValue) => {
    const numericPhone = formattedValue.replace(/\D/g, "");
    setFormData({ ...formData, phone: numericPhone });

    if (numericPhone.length !== 12) {
        setPhoneError("Phone number must be exactly 10 digits.");
    } else if (!/^\d{0,2}[6-9]\d{9}$/.test(numericPhone)) {
        setPhoneError("Wrong Number");
    } else {
        setPhoneError("");
    }
};

const handleSubmit = async (e) => {
    e.preventDefault();

    if (phoneError || formData.phone.length !== 12) {
        alert("Please enter a valid 10-digit phone number.");
        return;
    }

    if (!/^\d{0,2}[6-9]\d{9}$/.test(formData.phone)) {
        alert("Phone number first digit must be 6, 7, 8, or 9.");
        return;
    }

    if (emailError || !/^[a-z0-9]+@gmail\.com$/.test(formData.email)) {
      alert("Please enter a valid Gmail address.");
      return;
    }

    if (!Object.values(formData).every((field) => field.trim())) {
      alert("Please fill in all required fields.");
      return;
    }

    setPaymentLoading(true);
    const orderId = uuidv4();

    try {
      const response = await fetch(`${BACKEND_URL}/razorpay/order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: finalTotal, currency: "INR", items: cartItems }),
      });

      if (!response.ok) throw new Error("Error initiating payment");
      const data = await response.json();

      const options = {
        key: "rzp_test_4HWc8dIvl5vg8Y",
        amount: data.amount,
        currency: data.currency,
        name: "FASHIONMART",
        order_id: data.orderId,
        handler: (response) => handlePaymentSuccess(response, orderId),
        prefill: { name: `${formData.firstName} ${formData.lastName}`, email: formData.email, contact: formData.phone },
        theme: { color: "#F37254" },
      };
      new window.Razorpay(options).open();
    } catch (error) {
      console.error("Error initiating payment:", error);
      alert("Error initiating payment");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handlePaymentSuccess = async (razorpayData, orderId) => {
    const filteredItems = Object.entries(cartItems)
      .filter(([_, item]) => item && item.quantity)
      .map(([key, item]) => ({
        itemId: item.itemId,
        quantity: item.quantity,
        sizeOrAge: item.sizeOrAge || "N/A",
      }));

    const orderData = {
      orderId,
      paymentId: razorpayData.razorpay_payment_id,
      paymentDate: new Date().toISOString(),
      totalCost: finalTotal,
      items: filteredItems,
      deliveryInfo: { ...formData },
    };

    try {
      const response = await fetch(`${BACKEND_URL}/saveorder`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": localStorage.getItem("auth-token"),
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) throw new Error(await response.text());

      // ✅ Send order confirmation email
      await fetch(`${BACKEND_URL}/send-confirmation-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          orderId: orderData.orderId,
          totalCost: orderData.totalCost,
          items: filteredItems,
        }),
      });

      clearCart();
      navigate("/myorders");
    } catch (error) {
      console.error("Error saving order:", error);
      alert("Error saving order. Please try again.");
    }
  };

  return (
    <form className="place-order" onSubmit={handleSubmit}>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input type="text" name="firstName" placeholder="First name" value={formData.firstName} onChange={handleChange} required />
          <input type="text" name="lastName" placeholder="Last name" value={formData.lastName} onChange={handleChange} required />
        </div>
        <input type="email" name="email" placeholder="Email address" value={formData.email} onChange={handleChange} required />
        {emailError && <p style={{ color: "red", fontSize: "14px" }}>{emailError}</p>}
        <input type="text" name="houseNumber" placeholder="House No. / Door No." value={formData.houseNumber || ""} onChange={handleChange} required/>
        <input type="text" name="address" placeholder="Street Address" value={formData.address} onChange={handleChange} required/>
        <div className="multi-fields">
          <input type="text" name="city" placeholder="City" value={formData.city} onChange={handleChange} required />
          <input type="text" name="state" placeholder="State" value={formData.state} onChange={handleChange} required />
        </div>
        <div className="multi-fields">
          <input type="text" name="postalCode" placeholder="Postal Code" value={formData.postalCode} onChange={handleChange} required />
        </div>
        <PhoneInput name="phone" placeholder="Phone" country={'in'} onlyCountries={['in']} value={formData.phone} onChange={handlePhoneChange} required containerClass="phone-input-container"/>
        {phoneError && <p style={{ color: "red", fontSize: "14px" }}>{phoneError}</p>}
      </div>
      <div className="place-order-right">
        <div className="cartitems-total">
          <h1>Cart Summary</h1>
          <p>Total items: {Object.values(cartItems).reduce((acc, item) => acc + item.quantity, 0)}</p>
          <div>
            <div className="cartitems-total-item"><p>Subtotal</p><p>₹{cartTotal.toFixed(2)}</p></div>
            <hr />
            <div className="cartitems-total-item"><p>Shipping Fee</p><p>₹{shippingFee}</p></div>
            <hr />
            <div className="cartitems-total-item"><h3>Total</h3><h3>₹{finalTotal.toFixed(2)}</h3></div>
          </div>
          <button type="submit" disabled={cartTotal === 0 || paymentLoading || phoneError}>{paymentLoading ? 'Processing Payment...' : 'PROCEED TO PAYMENT'}</button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
