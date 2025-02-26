/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import './AddProduct.css';
import upload_area from '../../assets/upload_area.svg';
import BACKEND_URL from '../config';

const AddProduct = () => {
    const [image, setImage] = useState(false);
    const [productDetails, setProductDetails] = useState({
        name: "",
        image: "",
        category: "women",
        new_price: "",
        old_price: ""
    });

    // Handle Image Selection
    const imageHandler = (e) => {
        setImage(e.target.files[0]);
    };

    // Handle Input Changes
    const changeHandler = (e) => {
        setProductDetails({ ...productDetails, [e.target.name]: e.target.value });
    };

    // Upload Image to Cloudinary & Add Product
    const Add_Product = async () => {
        console.log(productDetails);
        let responseData;
        let product = productDetails;

        if (!image) {
            alert("Please upload an image");
            return;
        }

        let formData = new FormData();
        formData.append('product', image, image.name);

        // Upload Image to Cloudinary
        await fetch(`${BACKEND_URL}/upload`, {
            method: 'POST',
            body: formData,
        })
            .then((resp) => resp.json())
            .then((data) => { responseData = data });

        if (responseData.success) {
            product.image = responseData.image_url; // Cloudinary URL

            // Store Product in Database
            await fetch(`${BACKEND_URL}/addproduct`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(product),
            })
                .then((resp) => resp.json())
                .then((data) => {
                    data.success ? alert("Product Added") : alert("Failed");
                });
        } else {
            alert("Image upload failed");
        }
    };

    return (
        <div className='add-product'>
            <div className="addproduct-itemfield">
                <p>Product title</p>
                <input value={productDetails.name} onChange={changeHandler} type="text" name='name' placeholder='Type here' />
            </div>
            <div className="addproduct-price">
                <div className="addproduct-itemfield">
                    <p>Price</p>
                    <input value={productDetails.old_price} onChange={changeHandler} type="text" name='old_price' placeholder='Type here' />
                </div>
                <div className="addproduct-itemfield">
                    <p>Offer Price</p>
                    <input value={productDetails.new_price} onChange={changeHandler} type="text" name='new_price' placeholder='Type here' />
                </div>
            </div>
            <div className="addproduct-itemfield">
                <p>Product Category</p>
                <select value={productDetails.category} onChange={changeHandler} name="category" className='add-product-selector'>
                    <option value="women">Womens</option>
                    <option value="men">Mens</option>
                    <option value="kid">Kids</option>
                </select>
            </div>
            <div className="addproduct-itemfield">
                <label htmlFor="file-input"><br />
                    <img src={image ? URL.createObjectURL(image) : upload_area} className='addproduct-thumbnail-img' alt='' />
                </label><br />
                <input onChange={imageHandler} type="file" name='image' id='file-input' hidden />
            </div>
            <button onClick={Add_Product} className='addproduct-btn'>ADD</button>
        </div>
    );
};

export default AddProduct;
