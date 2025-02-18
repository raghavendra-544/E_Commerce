import React, { useState, useContext } from 'react';
import './ProductDisplay.css';
import star_icon from "../Assets/star_icon.png";
import star_dull_icon from "../Assets/star_dull_icon.png";
import { ShopContext } from '../../Context/ShopContext';

const ProductDisplay = (props) => {
    const { product } = props;
    const { addToCart } = useContext(ShopContext) || {};
    
    const [selectedSize, setSelectedSize] = useState(""); // Manage selected size
    const [selectedAge, setSelectedAge] = useState(""); // Manage selected age for Kids section

    // Handle size selection
    const handleSizeSelect = (size) => {
        setSelectedSize(size); // Set selected size
    };

    // Handle age selection for kids
    const handleAgeSelect = (age) => {
        setSelectedAge(age); // Set selected age
    };

    const handleAddToCart = () => {
        if ((product && product.category === "kid" && !selectedAge) || (product && product.category !== "kid" && !selectedSize)) {
            alert("Please select a size or age before adding to the cart.");
            return;
        }
        const sizeOrAge = selectedAge || selectedSize; // Choose either size or age
        addToCart(product?.id, sizeOrAge); // Add to cart with selected size/age
    };

    // Check if the product is a kid's product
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
                    <img className='productdisplay-main-img' src={product?.image} alt="" />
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
                    <div className="productdisplay-right-price-old">₹{product?.old_price}</div>
                    <div className="productdisplay-right-price-new">₹{product?.new_price}</div>
                </div>

                {isKidsProduct ? (
                    <div className="productdisplay-right-age">
                        <h1>Select Age</h1>
                        <div className="productdisplay-right-ages">
                            {["2-4 years", "4-6 years", "6-8 years", "8-10 years", "10-12 years"].map(age => (
                                <div key={age} className={`age-option ${selectedAge === age ? "selected" : ""}`} onClick={() => handleAgeSelect(age)}>
                                    {age}
                                </div>
                            ))}
                        </div><br />
                    </div>
                ) : (
                    <div className="productdisplay-right-size">
                        <h1>Select Size</h1>
                        <div className="productdisplay-right-sizes">
                            {["S", "M", "L", "XL", "XXL"].map(size => (
                                <div key={size} className={`size-option ${selectedSize === size ? "selected" : ""}`} onClick={() => handleSizeSelect(size)}>
                                    {size}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <button onClick={handleAddToCart}>ADD TO CART</button>
            </div>
        </div>
    );
};

export default ProductDisplay;
