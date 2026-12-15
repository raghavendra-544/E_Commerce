
import React from 'react';
import './Item.css';
import { Link } from 'react-router-dom';
import BACKEND_URL from '../config';

const Item = ({ id, name, image, new_price, old_price }) => {

    // Record product click activity
    const handleProductClick = () => {
        const token = localStorage.getItem('auth-token');

        if (token) {
            fetch(`${BACKEND_URL}/ai/activity`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': token
                },
                body: JSON.stringify({
                    productId: Number(id),
                    event: 'click'
                })
            })
            .then(response => {
                if (!response.ok) {
                    console.error('Failed to record product click');
                }
            })
            .catch(error => {
                console.error('Product click tracking error:', error);
            });
        }

        // Scroll to the top
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    return (
        <div className='item'>

            <Link
                to={`/product/${encodeURIComponent(id)}`}
                onClick={handleProductClick}
            >
                <img src={image} alt={name} />
            </Link>

            <p>{name}</p>

            <div className="item-prices">
                <div className="item-price-new">
                    ₹{new_price}
                </div>

                <div className="item-price-old">
                    ₹{old_price}
                </div>
            </div>

        </div>
    );
};

export default Item;