import React, { useEffect, useState } from 'react';
import './Popular.css';
import Item from '../Item/Item';
import { Link } from 'react-router-dom';
import BACKEND_URL from '../config';

export const Popular = () => {
  const [menu, setMenu] = useState("women");
  const [products, setProducts] = useState([]);

  // Function to fetch products based on category
  const fetchProducts = (category) => {
    fetch(`${BACKEND_URL}/popularin${category}`)
      .then((response) => response.json())
      .then((data) => {
        setProducts(data);
      })
      .catch((error) => {
        console.error(`Error fetching ${category} products:`, error);
      });
  };

  useEffect(() => {
    fetchProducts(menu);
  }, [menu]); // Fetch data when menu changes

  // Automatically switch categories every 5 seconds
  useEffect(() => {
    const categoryList = ["women", "men", "kids"];

    const interval = setInterval(() => {
      setMenu((prevMenu) => {
        const currentIndex = categoryList.indexOf(prevMenu);
        const nextIndex = (currentIndex + 1) % categoryList.length;
        return categoryList[nextIndex];
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Free Shipping Banner */}
      <div className="free-shipping-banner">
        <p> Free Shipping on Orders Above ₹999! Shop Now &#128666;</p>
      </div>

      <div className='popular'>
        <h1>POPULAR PRODUCTS</h1>
        <hr />

        {/* Category Navigation Links */}
        <ul className="popular-menu">
          {["women", "men", "kids"].map((category) => (
            <li key={category} onClick={() => setMenu(category)}>
              <Link 
                to="#" 
                style={{ 
                  textDecoration: 'none', 
                  color: menu === category ? "black" : "gray" 
                }}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Link>
              {menu === category && <hr />}
            </li>
          ))}
        </ul>

        {/* Products Section */}
        <div className="category">
          <div className="popular-item">
            {products.length > 0 ? (
              products.map((item, i) => (
                <div className="product-row" key={i}>
                  <Item 
                    id={item.id} 
                    name={item.name} 
                    image={item.image} 
                    new_price={item.new_price} 
                    old_price={item.old_price} 
                  />
                </div>
              ))
            ) : (
              <p>No products available.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Popular;
