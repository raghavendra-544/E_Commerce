
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AIChatbot.css';

const AI_API_URL =
    process.env.REACT_APP_AI_API_URL || 'http://127.0.0.1:8000';

const AIChatbot = () => {

    const navigate = useNavigate();

    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content:
                "Hi! Welcome to FashionMart. I'm your AI shopping assistant. 👋\n\nLooking for a new outfit? Tell me what you need, and I'll help you find products from our collection!",
            products: []
        }
    ]);

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Automatically scroll to the latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth'
        });
    }, [messages, loading]);

    // Focus input when chat opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    const sendMessage = async (event) => {

        if (event) {
            event.preventDefault();
        }

        const userMessage = message.trim();

        if (!userMessage || loading) return;

        const userChat = {
            role: 'user',
            content: userMessage,
            products: []
        };

        setMessages(previous => [...previous, userChat]);
        setMessage('');
        setLoading(true);

        try {

            const response = await fetch(
                `${AI_API_URL}/assistant/chat`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        message: userMessage
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || 'Unable to get a response.'
                );
            }

            if (!data.success || typeof data.reply !== 'string') {
                throw new Error('Invalid response from AI assistant.');
            }

            setMessages(previous => [
                ...previous,
                {
                    role: 'assistant',
                    content: data.reply,
                    products: Array.isArray(data.products)
                        ? data.products
                        : []
                }
            ]);

        } catch (error) {

            console.error('AI Shopping Assistant Error:', error);

            setMessages(previous => [
                ...previous,
                {
                    role: 'assistant',
                    content:
                        error.message ||
                        'Sorry, something went wrong. Please try again.',
                    products: [],
                    isError: true
                }
            ]);

        } finally {
            setLoading(false);
        }
    };

    const openProduct = (productId) => {

        if (productId === undefined || productId === null) {
            return;
        }

        setIsOpen(false);

        navigate(`/product/${encodeURIComponent(productId)}`);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    return (
        <div className="ai-chatbot-container">

            {/* FLOATING CHAT BUTTON */}

            {!isOpen && (
                <button
                    className="ai-chatbot-toggle"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open AI shopping assistant"
                    title="AI Shopping Assistant"
                >
                    <span className="ai-chatbot-toggle-icon">
                        ✦
                    </span>

                    <span className="ai-chatbot-toggle-label">
                        Ask AI
                    </span>
                </button>
            )}

            {/* CHAT WINDOW */}

            {isOpen && (

                <div className="ai-chatbot-window">

                    {/* HEADER */}

                    <div className="ai-chatbot-header">

                        <div className="ai-chatbot-header-info">

                            <div className="ai-chatbot-avatar">
                                ✦
                            </div>

                            <div>
                                <h3>FashionMart AI</h3>

                                <span>
                                    <span className="ai-online-dot"></span>
                                    Your personal shopping assistant
                                </span>
                            </div>

                        </div>

                        <button
                            className="ai-chatbot-close"
                            onClick={() => setIsOpen(false)}
                            aria-label="Close chat"
                        >
                            ×
                        </button>

                    </div>

                    {/* MESSAGES */}

                    <div className="ai-chatbot-messages">

                        <div className="ai-chatbot-date">
                            FashionMart Assistant
                        </div>

                        {messages.map((chat, index) => (

                            <div
                                key={index}
                                className={`ai-message-row ${
                                    chat.role === 'user'
                                        ? 'user-message-row'
                                        : 'assistant-message-row'
                                }`}
                            >

                                {chat.role === 'assistant' && (
                                    <div className="ai-message-avatar">
                                        ✦
                                    </div>
                                )}

                                <div className="ai-message-content">

                                    <div
                                        className={`ai-message-bubble ${
                                            chat.role === 'user'
                                                ? 'user-message-bubble'
                                                : 'assistant-message-bubble'
                                        } ${
                                            chat.isError ? 'ai-error-message' : ''
                                        }`}
                                    >
                                        {chat.content}
                                    </div>

                                    {/* PRODUCT RECOMMENDATIONS */}

                                    {chat.products?.length > 0 && (

                                        <div className="ai-recommended-products">

                                            <div className="ai-products-heading">
                                                Recommended for you
                                            </div>

                                            {chat.products.map((product, productIndex) => (

                                                <div
                                                    className="ai-product-card"
                                                    key={
                                                        product._id ||
                                                        product.id ||
                                                        productIndex
                                                    }
                                                >

                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        className="ai-product-image"
                                                        loading="lazy"
                                                    />

                                                    <div className="ai-product-details">

                                                        <p className="ai-product-name">
                                                            {product.name}
                                                        </p>

                                                        <div className="ai-product-prices">

                                                            <span className="ai-new-price">
                                                                ₹{product.new_price}
                                                            </span>

                                                            {product.old_price !== undefined && (
                                                                <span className="ai-old-price">
                                                                    ₹{product.old_price}
                                                                </span>
                                                            )}

                                                        </div>

                                                        <button
                                                            className="ai-view-product"
                                                            onClick={() =>
                                                                openProduct(product.id)
                                                            }
                                                            disabled={
                                                                product.id === undefined ||
                                                                product.id === null
                                                            }
                                                        >
                                                            View Product
                                                        </button>

                                                    </div>

                                                </div>

                                            ))}

                                        </div>

                                    )}

                                </div>

                            </div>

                        ))}

                        {/* TYPING INDICATOR */}

                        {loading && (

                            <div className="ai-message-row assistant-message-row">

                                <div className="ai-message-avatar">
                                    ✦
                                </div>

                                <div className="ai-typing-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>

                            </div>

                        )}

                        <div ref={messagesEndRef} />

                    </div>

                    {/* INPUT AREA */}

                    <form
                        className="ai-chatbot-input-area"
                        onSubmit={sendMessage}
                    >

                        <input
                            ref={inputRef}
                            type="text"
                            placeholder="Ask about products, styles..."
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                            maxLength={2000}
                            disabled={loading}
                        />

                        <button
                            type="submit"
                            disabled={!message.trim() || loading}
                            aria-label="Send message"
                        >
                            ➤
                        </button>

                    </form>

                    <div className="ai-chatbot-footer">
                        Powered by FashionMart AI
                    </div>

                </div>

            )}

        </div>
    );
};

export default AIChatbot;