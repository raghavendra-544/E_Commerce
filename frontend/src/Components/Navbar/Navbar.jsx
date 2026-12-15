
import React, { useContext, useRef, useState, useEffect } from 'react';
import './Navbar.css';

import logo from '../Assets/logo.png';
import cart_icon from '../Assets/cart_icon.png';
import nav_dropdown from '../Assets/nav_dropdown.png';
import user_icon from '../Assets/user_1.png';

import { Link, useNavigate } from 'react-router-dom';
import { ShopContext } from '../../Context/ShopContext';

const AI_API_URL = 'http://127.0.0.1:8000';
const BACKEND_URL =
    process.env.REACT_APP_BACKEND_URL || 'https://e-commerce-backend-rp1b.onrender.com';

const Navbar = () => {
    const navigate = useNavigate();

    const [menu, setMenu] = useState("shop");
    const [showVisualSearch, setShowVisualSearch] = useState(false);

    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    const [searchExpanded, setSearchExpanded] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // Live search suggestions
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestionsLoading, setSuggestionsLoading] = useState(false);

    // Voice search
    const [voiceListening, setVoiceListening] = useState(false);
    const [voiceError, setVoiceError] = useState("");

    const [visualSearchLoading, setVisualSearchLoading] = useState(false);
    const [visualSearchError, setVisualSearchError] = useState("");

    const { getTotalCartItems } = useContext(ShopContext);

    const menuRef = useRef(null);
    const uploadRef = useRef(null);
    const cameraRef = useRef(null);
    const searchInputRef = useRef(null);
    const recognitionRef = useRef(null);

    // Mobile navigation dropdown
    const dropdown_toggle = (e) => {
        menuRef.current?.classList.toggle('nav-menu-visible');
        e.currentTarget.classList.toggle('open');
    };

    // Expand and collapse search
    const toggleSearch = () => {
        if (searchExpanded) {
            setSearchExpanded(false);
            setShowSuggestions(false);
            setSearchQuery("");
            setSuggestions([]);
            setVoiceError("");
        } else {
            setSearchExpanded(true);
        }
    };

    // Submit text search
    const handleSearchSubmit = () => {
        const query = searchQuery.trim();

        if (!query) return;

        setShowSuggestions(false);
        setSearchExpanded(false);
        setVoiceError("");

        navigate(`/search?q=${encodeURIComponent(query)}`);
    };

    // Search keyboard handling
    const handleSearchKeyDown = (e) => {
        if (e.key === 'Escape') {
            setShowSuggestions(false);
            setSearchExpanded(false);
            setSearchQuery("");
            setVoiceError("");
        }

        if (e.key === 'Enter') {
            handleSearchSubmit();
        }
    };

    // Fetch live product suggestions while typing
    useEffect(() => {
        const query = searchQuery.trim();

        if (!searchExpanded || query.length < 1) {
            setSuggestions([]);
            setShowSuggestions(false);
            setSuggestionsLoading(false);
            return;
        }

        const controller = new AbortController();

        const timer = setTimeout(async () => {
            try {
                setSuggestionsLoading(true);

                const response = await fetch(
                    `${BACKEND_URL}/search?q=${encodeURIComponent(query)}`,
                    { signal: controller.signal }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to load suggestions.');
                }

                setSuggestions(data.products || []);
                setShowSuggestions(true);

            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Search Suggestions Error:', error);
                    setSuggestions([]);
                    setShowSuggestions(false);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setSuggestionsLoading(false);
                }
            }
        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [searchQuery, searchExpanded]);

    // Select a suggested product
    const handleSuggestionClick = (product) => {
        setSearchQuery(product.name);
        setShowSuggestions(false);
        setSearchExpanded(false);
        setVoiceError("");

        navigate(`/product/${product.id}`);
    };

    // Voice search
    const handleVoiceSearch = () => {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setVoiceError(
                'Voice search is not supported. Please use Chrome or Edge.'
            );
            return;
        }

        // Stop existing recognition if active
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }

        const recognition = new SpeechRecognition();

        recognition.lang = 'en-IN';
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognitionRef.current = recognition;

        recognition.onstart = () => {
            setVoiceListening(true);
            setVoiceError("");
            setSearchExpanded(true);
            setShowSuggestions(false);
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript.trim();

            if (!transcript) return;

            setSearchQuery(transcript);
            setShowSuggestions(false);
            setSearchExpanded(false);
            setVoiceError("");

            navigate(`/search?q=${encodeURIComponent(transcript)}`);
        };

        recognition.onerror = (event) => {
            console.error('Voice Search Error:', event.error);

            if (event.error === 'not-allowed') {
                setVoiceError(
                    'Please allow microphone permission to use voice search.'
                );
            } else if (event.error === 'no-speech') {
                setVoiceError('No speech detected. Please try again.');
            } else {
                setVoiceError('Voice search failed. Please try again.');
            }

            setVoiceListening(false);
        };

        recognition.onend = () => {
            setVoiceListening(false);
        };

        try {
            recognition.start();
        } catch (error) {
            console.error('Voice Recognition Error:', error);
            setVoiceListening(false);
            setVoiceError('Unable to start voice search. Please try again.');
        }
    };

    // Stop voice recognition on component unmount
    useEffect(() => {
        return () => {
            recognitionRef.current?.abort();
        };
    }, []);

    // Select image
    const handleImage = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select a valid image.');
            e.target.value = '';
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            alert('Image size must be less than 10 MB.');
            e.target.value = '';
            return;
        }

        setSelectedImage(file);
        setVisualSearchError('');
        setShowVisualSearch(true);

        e.target.value = '';
    };

    // Close visual search modal
    const closeVisualSearch = () => {
        if (visualSearchLoading) return;

        setShowVisualSearch(false);
        setSelectedImage(null);
        setVisualSearchError('');
    };

    // Generate and clean up image preview URL
    useEffect(() => {
        if (!selectedImage) {
            setPreviewUrl(null);
            return;
        }

        const url = URL.createObjectURL(selectedImage);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [selectedImage]);

    // Focus input when search expands
    useEffect(() => {
        if (searchExpanded) {
            searchInputRef.current?.focus();
        }
    }, [searchExpanded]);

    // Change selected image
    const changeSelectedImage = () => {
        setSelectedImage(null);
        setVisualSearchError('');
    };

    // AI Visual Search API
    const handleVisualSearch = async () => {
        if (!selectedImage) {
            setVisualSearchError('Please select an image first.');
            return;
        }

        try {
            setVisualSearchLoading(true);
            setVisualSearchError('');

            const formData = new FormData();
            formData.append('file', selectedImage);

            const response = await fetch(
                `${AI_API_URL}/visual-search/upload?limit=10`,
                {
                    method: 'POST',
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || data.message || 'Visual search failed.'
                );
            }

            const products = data.products || [];

            if (products.length === 0) {
                setVisualSearchError(
                    'No similar products found. Try another image.'
                );
                return;
            }

            // Convert preview into a persistent data URL before navigation
            const imageDataUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(
                    new Error('Could not load the selected image preview.')
                );

                reader.readAsDataURL(selectedImage);
            });

            // Close modal and navigate to full-page results
            setShowVisualSearch(false);

            navigate('/visual-search-results', {
                state: {
                    products,
                    uploadedImage: imageDataUrl
                }
            });

        } catch (error) {
            console.error('Visual Search Error:', error);

            setVisualSearchError(
                error.message || 'Unable to connect to AI Visual Search.'
            );

        } finally {
            setVisualSearchLoading(false);
        }
    };

    return (
        <>
            <div className={`navbar ${searchExpanded ? "search-active" : ""}`}>

                {/* Logo */}
                <div className="nav-logo">
                    <img src={logo} alt="FashionMart Logo" />

                    <Link
                        to="/"
                        style={{ textDecoration: "none", color: "inherit" }}
                    >
                        <p>FASHIONMART</p>
                    </Link>
                </div>

                {/* Navigation menu */}
                <ul ref={menuRef} className="nav-menu">

                    <li onClick={() => setMenu("shop")}>
                        <Link style={{ textDecoration: 'none' }} to="/">
                            Shop
                        </Link>
                        {menu === "shop" && <hr />}
                    </li>

                    <li onClick={() => setMenu("mens")}>
                        <Link style={{ textDecoration: 'none' }} to="/mens">
                            Men
                        </Link>
                        {menu === "mens" && <hr />}
                    </li>

                    <li onClick={() => setMenu("womens")}>
                        <Link style={{ textDecoration: 'none' }} to="/womens">
                            Women
                        </Link>
                        {menu === "womens" && <hr />}
                    </li>

                    <li onClick={() => setMenu("kids")}>
                        <Link style={{ textDecoration: 'none' }} to="/kids">
                            Kids
                        </Link>
                        {menu === "kids" && <hr />}
                    </li>

                </ul>

                {/* Expandable Text and Visual Search */}
                <div className={`nav-search-container ${searchExpanded ? "expanded" : ""}`}>

                    {searchExpanded && (
                        <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                            onFocus={() => {
                                if (suggestions.length > 0) {
                                    setShowSuggestions(true);
                                }
                            }}
                            aria-label="Search products"
                            autoComplete="off"
                        />
                    )}

                    {/* Live suggestions dropdown */}
                    {searchExpanded && showSuggestions && (
                        <div className="search-suggestions">

                            {suggestionsLoading && (
                                <div className="search-suggestion-message">
                                    Searching products...
                                </div>
                            )}

                            {!suggestionsLoading && suggestions.length > 0 && (
                                <>
                                    <div className="search-suggestion-heading">
                                        Suggested Products
                                    </div>

                                    {suggestions.slice(0, 6).map((product) => (
                                        <button
                                            type="button"
                                            key={product._id || product.id}
                                            className="search-suggestion-item"
                                            onClick={() => handleSuggestionClick(product)}
                                        >
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                            />

                                            <span className="suggestion-details">
                                                <strong>{product.name}</strong>
                                                <small>
                                                    {product.category} · ₹{product.new_price}
                                                </small>
                                            </span>

                                            <span className="suggestion-arrow">
                                                →
                                            </span>
                                        </button>
                                    ))}
                                </>
                            )}

                            {!suggestionsLoading && suggestions.length === 0 && (
                                <div className="search-suggestion-message">
                                    No matching products found.
                                </div>
                            )}

                        </div>
                    )}

                    {/* Camera icon - Visual Search */}
                    {searchExpanded && (
                        <button
                            type="button"
                            className="nav-camera-button"
                            onClick={() => {
                                setShowSuggestions(false);
                                setShowVisualSearch(true);
                            }}
                            title="Search using an image"
                            aria-label="Visual Search"
                        >
                            <svg
                                width="21"
                                height="21"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M14 4h-4l-1.5 2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.5L14 4Z" />
                                <circle cx="12" cy="13" r="3.5" />
                            </svg>
                        </button>
                    )}

                    {/* Microphone - Voice Search */}
                    {searchExpanded && (
                        <button
                            type="button"
                            className={`nav-voice-button ${voiceListening ? "listening" : ""}`}
                            onClick={handleVoiceSearch}
                            title={voiceListening ? "Listening..." : "Voice Search"}
                            aria-label="Voice Search"
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="9" y="2" width="6" height="12" rx="3" />
                                <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
                                <path d="M12 19v3m-4 0h8" />
                            </svg>
                        </button>
                    )}

                    {/* Search toggle / Text Search submit */}
                    <button
                        type="button"
                        className="nav-search-toggle"
                        onClick={searchExpanded ? handleSearchSubmit : toggleSearch}
                        aria-label={searchExpanded ? "Search products" : "Open search"}
                        title={searchExpanded ? "Search products" : "Open search"}
                    >
                        <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-4-4" />
                        </svg>
                    </button>

                    {/* Voice error */}
                    {voiceError && searchExpanded && (
                        <div className="voice-search-error">
                            {voiceError}
                        </div>
                    )}

                </div>

                {/* Login / Cart / User */}
                <div className="nav-login-cart">

                    {localStorage.getItem('auth-token') ? (
                        <button
                            className="nav-auth-button"
                            onClick={() => {
                                localStorage.removeItem('auth-token');
                                window.location.replace('/');
                            }}
                        >
                            Logout
                        </button>
                    ) : (
                        <Link to="/login">
                            <button className="nav-auth-button">
                                Login
                            </button>
                        </Link>
                    )}

                    <Link to="/cart" className="nav-cart-link">
                        <img src={cart_icon} alt="Cart" />
                    </Link>

                    <div className="nav-cart-count">
                        {getTotalCartItems()}
                    </div>

                    <Link to="/myorders" className="nav-user-link">
                        <img
                            className="user-icon"
                            src={user_icon}
                            alt="My Orders"
                        />
                    </Link>

                </div>

                {/* Mobile dropdown */}
                <img
                    className="nav-dropdown"
                    onClick={dropdown_toggle}
                    src={nav_dropdown}
                    alt="Menu"
                />

            </div>

            {/* Visual Search Modal */}
            {showVisualSearch && (
                <div
                    className="visual-search-overlay"
                    onClick={closeVisualSearch}
                >
                    <div
                        className="visual-search-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            className="visual-search-close"
                            onClick={closeVisualSearch}
                            aria-label="Close visual search"
                            disabled={visualSearchLoading}
                        >
                            ×
                        </button>

                        <div className="visual-search-heading">

                            <div className="visual-search-camera-icon">
                                <svg
                                    width="32"
                                    height="32"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                >
                                    <path d="M14 4h-4l-1.5 2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.5L14 4Z" />
                                    <circle cx="12" cy="13" r="3.5" />
                                </svg>
                            </div>

                            <h2>Find Products by Image</h2>

                            <p>
                                Upload or capture a clothing image to discover
                                visually similar FashionMart products.
                            </p>

                        </div>

                        {previewUrl && (
                            <div className="visual-search-preview">

                                <img
                                    src={previewUrl}
                                    alt="Selected clothing"
                                />

                                <p>{selectedImage.name}</p>

                                <button
                                    className="visual-search-change"
                                    onClick={changeSelectedImage}
                                    disabled={visualSearchLoading}
                                >
                                    Change Image
                                </button>

                                <button
                                    className="visual-search-submit"
                                    onClick={handleVisualSearch}
                                    disabled={visualSearchLoading}
                                >
                                    {visualSearchLoading
                                        ? 'Finding Similar Products...'
                                        : 'Find Similar Products'}
                                </button>

                            </div>
                        )}

                        {!selectedImage && (
                            <div className="visual-search-options">

                                <button
                                    className="visual-search-option"
                                    onClick={() => uploadRef.current?.click()}
                                >
                                    <span>
                                        <svg
                                            width="28"
                                            height="28"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                        >
                                            <path d="M12 16V4m-5 5 5-5 5 5" />
                                            <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
                                        </svg>
                                    </span>

                                    <div>
                                        <strong>Upload Image</strong>
                                        <small>Choose an image from your device</small>
                                    </div>
                                </button>

                                <button
                                    className="visual-search-option"
                                    onClick={() => cameraRef.current?.click()}
                                >
                                    <span>
                                        <svg
                                            width="28"
                                            height="28"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                        >
                                            <path d="M14 4h-4l-1.5 2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.5L14 4Z" />
                                            <circle cx="12" cy="13" r="3.5" />
                                        </svg>
                                    </span>

                                    <div>
                                        <strong>Scan with Camera</strong>
                                        <small>Capture clothing using your camera</small>
                                    </div>
                                </button>

                            </div>
                        )}

                        {visualSearchLoading && (
                            <div className="visual-search-loading">
                                <p>AI is analyzing your image...</p>
                                <div className="visual-search-loader"></div>
                            </div>
                        )}

                        {visualSearchError && (
                            <p className="visual-search-error">
                                {visualSearchError}
                            </p>
                        )}

                        <input
                            ref={uploadRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            hidden
                            onChange={handleImage}
                        />

                        <input
                            ref={cameraRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            hidden
                            onChange={handleImage}
                        />

                        <p className="visual-search-note">
                            Supported formats: JPG, JPEG, PNG and WEBP.
                            Maximum size: 10 MB.
                        </p>

                    </div>
                </div>
            )}

        </>
    );
};

export default Navbar;
