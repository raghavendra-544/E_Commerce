import React, { useContext, useState, useEffect } from 'react'; 
import './CSS/ShopCategory.css';
import { ShopContext } from '../Context/ShopContext';
import dropdown_icon from '../Components/Assets/dropdown_icon.png';
import Item from '../Components/Item/Item';
import NewCollections from '../Components/NewCollections/NewCollections'; // Import NewCollections component

const ShopCategory = (props) => {
  const { all_product } = useContext(ShopContext) || {}; // Assuming all_product is available in the context

  // State to manage the selected sort option
  const [sortOption, setSortOption] = useState('category'); // Default sorting by category
  const [sortedProductList, setSortedProductList] = useState([]);
  const [productsToShow, setProductsToShow] = useState(12); // Number of products to display initially

  // Function to handle sorting option change
  const handleSortChange = (e) => {
    setSortOption(e.target.value);
  };

  // Function to load more products when the "Explore More" div is clicked
  const handleExploreMore = () => {
    setProductsToShow(prev => prev + 12); // Load 12 more products when clicked
  };

  useEffect(() => {
    let sorted = [...all_product]; // Use all_product for sorting

    // Sort by price (Low to High)
    if (sortOption === 'priceLowToHigh') {
      sorted = sorted.sort((a, b) => a.new_price - b.new_price);
    }
    // Sort by price (High to Low)
    else if (sortOption === 'priceHighToLow') {
      sorted = sorted.sort((a, b) => b.new_price - a.new_price);
    }
    // Sort by Latest (New Collections)
    else if (sortOption === 'newCollections') {
      sorted = sorted.sort((a, b) => new Date(b.date) - new Date(a.date)); // Sorting based on 'date' field
    }

    // Category filter (the category is passed as a prop)
    const filteredProducts = sorted.filter((item) => props.category === item.category || props.category === 'all');

    // Set the sorted and filtered list
    setSortedProductList(filteredProducts);
  }, [sortOption, all_product, props.category]); // Re-run when sortOption or category changes

  return (
    <div className='shop-category'>
      <img className='shopcategory-banner' src={props.banner} alt="" />
      
      <div className="shopcategory-indexSort">
        <p>
          <span>Showing 1-{productsToShow}</span> out of {all_product.length} products
        </p>
        
        <div className="shopcategory-sort">
          Sort by 
          <select onChange={handleSortChange} value={sortOption}>
            <option value="category">Category</option>
            <option value="priceLowToHigh">Price: Low to High</option>
            <option value="priceHighToLow">Price: High to Low</option>
            <option value="newCollections">Latest</option>  {/* Updated value */}
          </select>
          <img src={dropdown_icon} alt="" />
        </div>
      </div>

      {/* Conditional Rendering */}
      {sortOption === 'newCollections' ? (
        <NewCollections /> // If "Latest" is selected, show the NewCollections component
      ) : (
        <div className="shopcategory-products">
          {sortedProductList.slice(0, productsToShow).map((item, i) => { // Show products based on productsToShow state
            return (
              <Item 
                key={i} 
                id={item.id} 
                name={item.name} 
                image={item.image} 
                new_price={item.new_price} 
                old_price={item.old_price} 
              />
            );
          })}
        </div>
      )}

      {/* "Explore More" functionality */}
      <div className="shopcategory-loadmore" onClick={handleExploreMore}>
        Explore More
      </div>
    </div>
  );
};

export default ShopCategory;
