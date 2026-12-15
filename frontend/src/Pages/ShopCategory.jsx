
import React, { useContext, useState, useEffect } from 'react';
import './CSS/ShopCategory.css';
import { ShopContext } from '../Context/ShopContext';
import Item from '../Components/Item/Item';
import NewCollections from '../Components/NewCollections/NewCollections';
import { useNavigate } from 'react-router-dom';

const ShopCategory = (props) => {
    const { all_product } = useContext(ShopContext) || {};
    const navigate = useNavigate();

    const [sortOption, setSortOption] = useState('category');
    const [sortedProductList, setSortedProductList] = useState([]);
    const [productsToShow] = useState(12);

    const handleSortChange = (e) => {
        setSortOption(e.target.value);
    };

    // Navigate to Products page and scroll to the top
    const handleExploreMore = () => {
        navigate('/products');

        // Reset scroll position after navigation
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant'
        });
    };

    useEffect(() => {
        let sorted = [...(all_product || [])];

        if (sortOption === 'priceLowToHigh') {
            sorted.sort((a, b) => a.new_price - b.new_price);
        } else if (sortOption === 'priceHighToLow') {
            sorted.sort((a, b) => b.new_price - a.new_price);
        } else if (sortOption === 'newCollections') {
            sorted.sort(
                (a, b) => new Date(b.date) - new Date(a.date)
            );
        }

        const filteredProducts = sorted.filter(
            (item) =>
                props.category === item.category ||
                props.category === 'all'
        );

        setSortedProductList(filteredProducts);

    }, [sortOption, all_product, props.category]);

    return (
        <div className='shop-category'>

            <img
                className='shopcategory-banner'
                src={props.banner}
                alt="Fashion category banner"
            />

            <div className="shopcategory-indexSort">

                <p>
                    <span>
                        Showing 1-{Math.min(
                            productsToShow,
                            sortedProductList.length
                        )}
                    </span>
                    {' '}out of {sortedProductList.length} products
                </p>

                <div className="shopcategory-sort">
                    Sort by

                    <select
                        onChange={handleSortChange}
                        value={sortOption}
                    >
                        <option value="category">Category</option>
                        <option value="priceLowToHigh">
                            Price: Low to High
                        </option>
                        <option value="priceHighToLow">
                            Price: High to Low
                        </option>
                        <option value="newCollections">
                            Latest
                        </option>
                    </select>
                </div>

            </div>

            {sortOption === 'newCollections' ? (

                <NewCollections />

            ) : (

                <div className="shopcategory-products">

                    {sortedProductList
                        .slice(0, productsToShow)
                        .map((item) => (

                            <Item
                                key={item._id || item.id}
                                id={item.id}
                                name={item.name}
                                image={item.image}
                                new_price={item.new_price}
                                old_price={item.old_price}
                            />

                        ))}

                </div>

            )}

            <div
                className="shopcategory-loadmore"
                onClick={handleExploreMore}
            >
                Explore More
            </div>

        </div>
    );
};

export default ShopCategory;