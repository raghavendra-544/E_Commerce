import React from 'react';
import './Item.css';
import { Link } from 'react-router-dom';

const Item = ({ id, name, image, new_price, old_price }) => {
  
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className='item'>
      <Link to={`/product/${encodeURIComponent(id)}`} onClick={handleScrollToTop}>
        <img src={image} alt={name} />
      </Link>
      <p>{name}</p>
      <div className="item-prices">
        <div className="item-price-new">₹{new_price}</div>
        <div className="item-price-old">₹{old_price}</div>
      </div>
    </div>
  );
};

export default Item;
