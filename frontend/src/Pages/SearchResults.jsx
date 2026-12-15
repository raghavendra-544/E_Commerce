
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import './CSS/SearchResults.css';

const BACKEND_URL =
    process.env.REACT_APP_BACKEND_URL || "https://e-commerce-backend-rp1b.onrender.com";

const SearchResults = () => {
    const [searchParams] = useSearchParams();

    const query = searchParams.get("q") || "";

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");

    // Fetch text search results
    useEffect(() => {
        const searchProducts = async () => {
            if (!query.trim()) {
                setProducts([]);
                setError("Please enter a product name to search.");
                return;
            }

            try {
                setLoading(true);
                setError("");
                setSelectedCategory("all");

                const response = await fetch(
                    `${BACKEND_URL}/search?q=${encodeURIComponent(query)}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to search products."
                    );
                }

                setProducts(data.products || []);

            } catch (err) {
                console.error("Product Search Error:", err);
                setError(err.message || "Something went wrong.");
                setProducts([]);

            } finally {
                setLoading(false);
            }
        };

        searchProducts();
    }, [query]);

    // Filter products by selected category
    const filteredProducts = useMemo(() => {
        if (selectedCategory === "all") {
            return products;
        }

        return products.filter(
            product => product.category?.toLowerCase() === selectedCategory
        );
    }, [products, selectedCategory]);

    const categories = [
        { label: "All", value: "all" },
        { label: "Men", value: "men" },
        { label: "Women", value: "women" },
        { label: "Kids", value: "kid" }
    ];

    return (
        <div className="search-results-page">

            {/* Search heading */}
            <div className="search-results-heading">
                <h1>Search Results</h1>

                <p>
                    Results for: <strong>"{query}"</strong>
                </p>

                {!loading && !error && (
                    <span>
                        {filteredProducts.length} products found
                    </span>
                )}
            </div>

            {/* Category filters */}
            {!loading && !error && products.length > 0 && (
                <div className="search-category-filter">

                    <h3>Filter by Category</h3>

                    <div className="search-filter-options">
                        {categories.map(category => (
                            <button
                                key={category.value}
                                type="button"
                                className={
                                    selectedCategory === category.value
                                        ? "search-filter-button active"
                                        : "search-filter-button"
                                }
                                onClick={() =>
                                    setSelectedCategory(category.value)
                                }
                            >
                                {category.label}
                            </button>
                        ))}
                    </div>

                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="search-message">
                    <div className="search-spinner"></div>
                    <p>Searching products...</p>
                </div>
            )}

            {/* API error */}
            {!loading && error && (
                <div className="search-message">
                    <h2>Search Unavailable</h2>
                    <p>{error}</p>
                </div>
            )}

            {/* No search results */}
            {!loading && !error && products.length === 0 && (
                <div className="search-message">
                    <h2>No Products Found</h2>
                    <p>
                        We couldn't find products matching "{query}".
                        Try another product name or category.
                    </p>

                    <Link to="/" className="search-back-button">
                        Continue Shopping
                    </Link>
                </div>
            )}

            {/* No products in selected category */}
            {!loading && !error && products.length > 0 &&
                filteredProducts.length === 0 && (
                    <div className="search-message">
                        <h2>No Products in This Category</h2>
                        <p>
                            No matching products were found in this category.
                        </p>

                        <button
                            className="search-back-button"
                            onClick={() => setSelectedCategory("all")}
                        >
                            Show All Products
                        </button>
                    </div>
                )}

            {/* Filtered product grid */}
            {!loading && !error && filteredProducts.length > 0 && (
                <div className="search-products-grid">

                    {filteredProducts.map(product => (
                        <Link
                            to={`/product/${product.id}`}
                            className="search-product-card"
                            key={product._id}
                        >
                            <img
                                src={product.image}
                                alt={product.name}
                            />

                            <div className="search-product-info">
                                <h3>{product.name}</h3>

                                <div className="search-product-prices">
                                    <span>
                                        ₹{product.new_price}
                                    </span>

                                    <del>
                                        ₹{product.old_price}
                                    </del>
                                </div>
                            </div>
                        </Link>
                    ))}

                </div>
            )}

        </div>
    );
};

export default SearchResults;