
import React, { useContext, useMemo, useState } from 'react';
import { ShopContext } from '../Context/ShopContext';
import Item from '../Components/Item/Item';

const Products = () => {
    const { all_product } = useContext(ShopContext);

    const [category, setCategory] = useState('all');
    const [search, setSearch] = useState('');

    const filteredProducts = useMemo(() => {
        if (!Array.isArray(all_product)) return [];

        return all_product.filter((product) => {
            const matchesCategory =
                category === 'all' || product.category === category;

            const matchesSearch =
                product.name?.toLowerCase().includes(search.toLowerCase());

            return matchesCategory && matchesSearch;
        });
    }, [all_product, category, search]);

    return (
        <div className="products-page">

            <div className="products-header">
                <h1>Explore Our Collection</h1>
                <p>
                    Discover the latest fashion trends at FashionMart.
                </p>
            </div>

            <div className="products-controls">

                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="product-search"
                />

                <div className="category-filters">
                    <button
                        className={category === 'all' ? 'active' : ''}
                        onClick={() => setCategory('all')}
                    >
                        All
                    </button>

                    <button
                        className={category === 'men' ? 'active' : ''}
                        onClick={() => setCategory('men')}
                    >
                        Men
                    </button>

                    <button
                        className={category === 'women' ? 'active' : ''}
                        onClick={() => setCategory('women')}
                    >
                        Women
                    </button>

                    <button
                        className={category === 'kid' ? 'active' : ''}
                        onClick={() => setCategory('kid')}
                    >
                        Kids
                    </button>
                </div>

            </div>

            <div className="products-count">
                Showing {filteredProducts.length} products
            </div>

            {filteredProducts.length > 0 ? (
                <div className="products-grid">
                    {filteredProducts.map((product) => (
                        <Item
                            key={product._id || product.id}
                            id={product.id}
                            name={product.name}
                            image={product.image}
                            new_price={product.new_price}
                            old_price={product.old_price}
                        />
                    ))}
                </div>
            ) : (
                <div className="no-products">
                    <h2>No products found</h2>
                    <p>Try another search or category.</p>
                </div>
            )}

        </div>
    );
};

export default Products;