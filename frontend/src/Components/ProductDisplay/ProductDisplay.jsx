
import React, { useState, useContext } from 'react';
import './ProductDisplay.css';
import star_icon from "../Assets/star_icon.png";
import star_dull_icon from "../Assets/star_dull_icon.png";
import { ShopContext } from '../../Context/ShopContext';
import { Link, useNavigate } from 'react-router-dom';

const ProductDisplay = (props) => {
    const { product } = props;
    const { addToCart } = useContext(ShopContext) || {};
    const navigate = useNavigate();

    const [selectedSize, setSelectedSize] = useState("");
    const [selectedAge, setSelectedAge] = useState("");
    const [showPopup, setShowPopup] = useState(false);

    const handleSizeSelect = (size) => {
        setSelectedSize(size);
    };

    const handleAgeSelect = (age) => {
        setSelectedAge(age);
    };

    const handleAddToCart = () => {
        if (
            (product && product.category === "kid" && !selectedAge) ||
            (product && product.category !== "kid" && !selectedSize)
        ) {
            alert("Please select a size or age before adding to the cart.");
            return;
        }

        const sizeOrAge = selectedAge || selectedSize;
        addToCart(product?.id, sizeOrAge);

        setShowPopup(true);
        setTimeout(() => setShowPopup(false), 3000);
    };

    const handleTryOn = () => {
        navigate('/virtual-tryon-test', {
            state: { product }
        });
    };

    const isKidsProduct = product && product.category === "kid";

    return (
        <div className='productdisplay'>
            <div className="productdisplay-left">
                <div className="productdisplay-img-list">
                    <img src={product?.image} alt="" />
                    <img src={product?.image} alt="" />
                    <img src={product?.image} alt="" />
                    <img src={product?.image} alt="" />
                </div>

                <div className="productdisplay-img">
                    <img
                        className='productdisplay-main-img'
                        src={product?.image}
                        alt={product?.name}
                    />

                    <button
                        className="product-tryon-button"
                        onClick={handleTryOn}
                    >
                        <span>✦</span> TRY ON
                    </button>
                </div>
            </div>

            <div className="productdisplay-right">
                <h1>{product?.name}</h1>

                <div className="productdisplay-right-stars">
                    <img src={star_icon} alt="" />
                    <img src={star_icon} alt="" />
                    <img src={star_icon} alt="" />
                    <img src={star_icon} alt="" />
                    <img src={star_dull_icon} alt="" />
                    <p>(122)</p>
                </div>

                <div className="productdisplay-right-prices">
                    <div className="productdisplay-right-price-old">
                        ₹{product?.old_price}
                    </div>
                    <div className="productdisplay-right-price-new">
                        ₹{product?.new_price}
                    </div>
                </div>

                {isKidsProduct ? (
                    <div className="productdisplay-right-age">
                        <h1>Select Age</h1>
                        <div className="productdisplay-right-ages">
                            {["2-4 years", "4-6 years", "6-8 years", "8-10 years", "10-12 years"].map(age => (
                                <div
                                    key={age}
                                    className={`age-option ${selectedAge === age ? "selected" : ""}`}
                                    onClick={() => handleAgeSelect(age)}
                                >
                                    {age}
                                </div>
                            ))}
                        </div>
                        <br />
                    </div>
                ) : (
                    <div className="productdisplay-right-size">
                        <h1>Select Size</h1>
                        <div className="productdisplay-right-sizes">
                            {["S", "M", "L", "XL", "XXL"].map(size => (
                                <div
                                    key={size}
                                    className={`size-option ${selectedSize === size ? "selected" : ""}`}
                                    onClick={() => handleSizeSelect(size)}
                                >
                                    {size}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <button onClick={handleAddToCart}>
                    ADD TO CART
                </button>

                {showPopup && (
                    <div className="popup-message">
                        Item added to cart&nbsp;&nbsp;&nbsp;&nbsp;
                        <Link to="/cart">Go to cart</Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductDisplay;
