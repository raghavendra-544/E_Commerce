import React, { useState, useEffect } from 'react';
import './RelatedProducts.css';
import Item from '../Item/Item';

const RelatedProducts = () => {
  const [womenProducts, setWomenProducts] = useState([]);
  const [menProducts, setMenProducts] = useState([]);
  const [kidsProducts, setKidsProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);

  // Function to get random 4 items from the fetched data
  const getRandomProducts = (products) => {
    const shuffled = products.sort(() => 0.5 - Math.random()); // Randomize array
    return shuffled.slice(0, 4); // Take the first 4 elements
  };

  useEffect(() => {
    fetch('http://localhost:3000/popularinwomen') // Adjust your API endpoint
      .then((response) => response.json())
      .then((data) => setWomenProducts(getRandomProducts(data)))
      .catch((error) => console.error('Error fetching related women products:', error));

    fetch('http://localhost:3000/popularinmen') // Adjust your API endpoint
      .then((response) => response.json())
      .then((data) => setMenProducts(getRandomProducts(data)))
      .catch((error) => console.error('Error fetching related men products:', error));

    fetch('http://localhost:3000/popularinkids') // Adjust your API endpoint
      .then((response) => response.json())
      .then((data) => setKidsProducts(getRandomProducts(data)))
      .catch((error) => console.error('Error fetching related kids products:', error));
  }, []);

  const handleScroll = () => {
    const sections = document.querySelectorAll('.category');
    let centerCategory = null;

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const windowCenter = window.innerHeight / 2;

      if (Math.abs(center - windowCenter) < 50) { // Adjust tolerance if needed
        centerCategory = section.getAttribute('data-category');
      }
    });

    setActiveCategory(centerCategory);
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleCategoryClick = (category) => {
    setActiveCategory(category); // Update active category when clicked
  };

  return (
    <div className='relatedproducts'>
      <h1>Related Products</h1>
      <hr className={`line ${activeCategory ? 'active' : ''}`} />

      <div className="h2">
      <h2
        className={activeCategory === 'women' ? 'active' : ''}
        data-category="women"
        onClick={() => handleCategoryClick('women')}
      >
        Women
      </h2>
      <h2
        className={activeCategory === 'men' ? 'active' : ''}
        data-category="men"
        onClick={() => handleCategoryClick('men')}
      >
        Men
      </h2>
      <h2
        className={activeCategory === 'kids' ? 'active' : ''}
        data-category="kids"
        onClick={() => handleCategoryClick('kids')}
      >
        Kids
      </h2>
    </div>

      {/* Display all categories in one row */}
      <div className="relatedproducts-items-row">
        {/* Display Random Products for Women */}
        <div className="category" data-category="women">
          <div className="relatedproducts-item">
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

        {/* Display Random Products for Men */}
        <div className="category" data-category="men">
          <div className="relatedproducts-item">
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

        {/* Display Random Products for Kids */}
        <div className="category" data-category="kids">
          <div className="relatedproducts-item">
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
      </div>
    </div>
  );
};

export default RelatedProducts;
