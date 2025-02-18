import React, { useEffect, useState } from 'react';
import './Popular.css';
import Item from '../Item/Item';
import { Link } from 'react-router-dom';

export const Popular = () => {
  const [menu, setMenu] = useState("women");
  const [womenProducts, setWomenProducts] = useState([]);
  const [menProducts, setMenProducts] = useState([]);
  const [kidsProducts, setKidsProducts] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3000/popularinwomen')
      .then((response) => response.json())
      .then((data) => setWomenProducts(data))
      .catch((error) => console.error('Error fetching popular women products:', error));

    fetch('http://localhost:3000/popularinmen')
      .then((response) => response.json())
      .then((data) => setMenProducts(data))
      .catch((error) => console.error('Error fetching popular men products:', error));

    fetch('http://localhost:3000/popularinkids')
      .then((response) => response.json())
      .then((data) => setKidsProducts(data))
      .catch((error) => console.error('Error fetching popular kids products:', error));
  }, []);

  return (
    <div className='popular'>
      <h1>POPULAR PRODUCTS</h1>
      <hr />

      {/* Category Navigation Links */}
      <ul className="popular-menu">
        <li onClick={() => setMenu("women")}>
          <Link style={{ textDecoration: 'none', color: menu === "women" ? "black" : "gray" }} to="#">
            Women
          </Link>
          {menu === "women" ? <hr /> : null}
        </li>
        <li onClick={() => setMenu("men")}>
          <Link style={{ textDecoration: 'none', color: menu === "men" ? "black" : "gray" }} to="#">
            Men
          </Link>
          {menu === "men" ? <hr /> : null}
        </li>
        <li onClick={() => setMenu("kids")}>
          <Link style={{ textDecoration: 'none', color: menu === "kids" ? "black" : "gray" }} to="#">
            Kids
          </Link>
          {menu === "kids" ? <hr /> : null}
        </li>
      </ul>

      {/* Conditionally Render Products Based on Selected Category */}
      {menu === "women" && (
        <div className="category">
          <div className="popular-item">
            {womenProducts.map((item, i) => (
              <div className="product-row" key={i}>
                <Item 
                  id={item.id} 
                  name={item.name} 
                  image={item.image} 
                  new_price={item.new_price} 
                  old_price={item.old_price} 
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {menu === "men" && (
        <div className="category">
          <div className="popular-item">
            {menProducts.map((item, i) => (
              <div className="product-row" key={i}>
                <Item 
                  id={item.id} 
                  name={item.name} 
                  image={item.image} 
                  new_price={item.new_price} 
                  old_price={item.old_price} 
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {menu === "kids" && (
        <div className="category">
          <div className="popular-item">
            {kidsProducts.map((item, i) => (
              <div className="product-row" key={i}>
                <Item 
                  id={item.id} 
                  name={item.name} 
                  image={item.image} 
                  new_price={item.new_price} 
                  old_price={item.old_price} 
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
