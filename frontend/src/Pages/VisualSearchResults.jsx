
import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './CSS/VisualSearchResults.css';

const VisualSearchResults = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const products = location.state?.products || [];
    const uploadedImage = location.state?.uploadedImage || null;

    // Scroll to top whenever results page opens
    useEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: 'instant'
        });
    }, []);

    // Handle direct access or page refresh without search data
    if (!location.state?.products) {
        return (
            <div className="visual-results-empty">
                <h2>No Visual Search Results</h2>
                <p>Please upload an image to find visually similar products.</p>
                <Link to="/" className="visual-results-back">
                    Continue Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="visual-results-page">

            {/* Page heading */}
            <div className="visual-results-header">

                <div>
                    <span className="visual-results-label">
                        FASHIONMART AI VISUAL SEARCH
                    </span>

                    <h1>Visually Similar Products</h1>

                    <p>
                        Discover fashion items that closely match your uploaded image.
                    </p>
                </div>

                <button
                    className="visual-results-back-button"
                    onClick={() => navigate('/')}
                >
                    Continue Shopping
                </button>

            </div>

            {/* Uploaded image */}
            {uploadedImage && (
                <div className="visual-results-uploaded">

                    <div className="visual-results-uploaded-image">
                        <img
                            src={uploadedImage}
                            alt="Your uploaded clothing"
                        />
                    </div>

                    <div className="visual-results-uploaded-info">
                        <span>YOUR UPLOADED IMAGE</span>
                        <h3>Search reference</h3>
                        <p>
                            AI has analyzed your image and found
                            {` ${products.length} `}visually similar products.
                        </p>
                    </div>

                </div>
            )}

            {/* Results count */}
            <div className="visual-results-section-heading">
                <div>
                    <h2>Matching Products</h2>
                    <p>{products.length} products found</p>
                </div>
            </div>

            {/* Product grid */}
            {products.length > 0 ? (
                <div className="visual-results-grid">

                    {products.map((product, index) => (

                        <Link
                            key={
                                product.mongoId ||
                                product._id ||
                                product.id ||
                                index
                            }
                            to={`/product/${product.id}`}
                            className="visual-results-card"
                        >

                            <div className="visual-results-image">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    loading="lazy"
                                />

                                <span className="visual-results-score">
                                    {(Number(product.similarity_score) * 100).toFixed(1)}% Match
                                </span>
                            </div>

                            <div className="visual-results-product-info">

                                <p className="visual-results-product-name">
                                    {product.name}
                                </p>

                                <div className="visual-results-price">
                                    <strong>
                                        ₹{product.new_price}
                                    </strong>

                                    {product.old_price !== undefined &&
                                        product.old_price !== null && (
                                            <del>₹{product.old_price}</del>
                                        )}
                                </div>

                                <span className="visual-results-view">
                                    View Product
                                </span>

                            </div>

                        </Link>

                    ))}

                </div>
            ) : (
                <div className="visual-results-empty">
                    <h3>No matching products found</h3>
                    <p>Try uploading a different clothing image.</p>
                </div>
            )}

            {/* Bottom action */}
            <div className="visual-results-bottom">
                <button
                    onClick={() => navigate('/')}
                >
                    Back to Shopping
                </button>
            </div>

        </div>
    );
};

export default VisualSearchResults;
