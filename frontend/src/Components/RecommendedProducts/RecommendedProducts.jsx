
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BACKEND_URL from "../config";
import Item from "../Item/Item";
import "./RecommendedProducts.css";

const RecommendedProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchRecommendations = async () => {
            const token = localStorage.getItem("auth-token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `${BACKEND_URL}/ai/recommendations`,
                    {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                            "auth-token": token
                        }
                    }
                );

                if (response.status === 401) {
                    setError("Please log in to view personalized recommendations.");
                    return;
                }

                if (!response.ok) {
                    throw new Error("Unable to fetch recommendations.");
                }

                const data = await response.json();

                if (data.success && Array.isArray(data.recommendations)) {
                    setProducts(data.recommendations);
                } else {
                    setProducts([]);
                }

            } catch (err) {
                console.error("Recommendation error:", err);
                setError("Recommendations are temporarily unavailable.");
            } finally {
                setLoading(false);
            }
        };

        fetchRecommendations();
    }, []);

    const handleLogin = () => {
        navigate("/login");
    };

    // Do not display this section for logged-out users
    if (!localStorage.getItem("auth-token")) {
        return null;
    }

    if (loading) {
        return (
            <section className="recommended-products">
                <h2>Recommended For You</h2>
                <p className="recommendation-message">
                    Finding products that match your interests...
                </p>
            </section>
        );
    }

    if (error) {
        return (
            <section className="recommended-products">
                <h2>Recommended For You</h2>
                <p className="recommendation-message">{error}</p>
                {error.includes("log in") && (
                    <button onClick={handleLogin}>
                        Login
                    </button>
                )}
            </section>
        );
    }

    if (products.length === 0) {
        return null;
    }

    return (
        <section className="recommended-products">
            <div className="recommended-heading">
                <div>
                    <h2>Recommended For You</h2>
                    <p>
                        Personalized fashion recommendations powered by AI
                    </p>
                </div>

                <span className="ai-label">AI PICKS</span>
            </div>

            <div className="recommended-grid">
                {products.map((product) => (
                    <Item
                        key={product.id}
                        id={product.id}
                        name={product.name}
                        image={product.image}
                        new_price={product.new_price}
                        old_price={product.old_price}
                    />
                ))}
            </div>
        </section>
    );
};

export default RecommendedProducts;