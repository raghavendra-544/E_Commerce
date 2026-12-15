
import React, { useState } from 'react';
import './App.css';

import Navbar from './Components/Navbar/Navbar';

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import ShopCategory from './Pages/ShopCategory';
import Shop from './Pages/Shop';
import Product from './Pages/Product';
import Cart from './Pages/Cart';
import LoginSignup from './Pages/LoginSignup';
import Footer from './Components/Footer/Footer';

import men_banner from './Components/Assets/banner_mens.png';
import women_banner from './Components/Assets/banner_women.png';
import kid_banner from './Components/Assets/banner_kids.png';

import PlaceOrder from './Components/PlaceOrder/PlaceOrder';
import MyOrders from './Pages/MyOrders';

import Company from './Pages/Company';
import Products from './Pages/Products';
import Contact from './Pages/Contact';

import SplashScreen from './Components/Splash/SplashScreen';

import VisualSearchResults from './Pages/VisualSearchResults';
import SearchResults from './Pages/SearchResults';

// AI VIRTUAL TRY-ON
import VirtualTryOn from './Components/VirtualTryOn/VirtualTryOn';

import AIChatbot from './Components/AIChatbot/AIChatbot';


function App() {

    const [showSplash, setShowSplash] = useState(true);

    const isAuthenticated =
        localStorage.getItem('auth-token') !== null;

    return (
        <div>

            {showSplash ? (

                <SplashScreen
                    onFinish={() => setShowSplash(false)}
                />

            ) : (

                <BrowserRouter>

                    <Navbar />

                    <Routes>

                        {/* HOME */}
                        <Route
                            path="/"
                            element={<Shop />}
                        />

                        {/* CATEGORY PAGES */}
                        <Route
                            path="/mens"
                            element={
                                <ShopCategory
                                    banner={men_banner}
                                    category="men"
                                />
                            }
                        />

                        <Route
                            path="/womens"
                            element={
                                <ShopCategory
                                    banner={women_banner}
                                    category="women"
                                />
                            }
                        />

                        <Route
                            path="/kids"
                            element={
                                <ShopCategory
                                    banner={kid_banner}
                                    category="kid"
                                />
                            }
                        />

                        {/* PRODUCT DETAILS */}
                        <Route
                            path="/product/:productId"
                            element={<Product />}
                        />

                        {/* CART */}
                        <Route
                            path="/cart"
                            element={<Cart />}
                        />

                        {/* LOGIN */}
                        <Route
                            path="/login"
                            element={<LoginSignup />}
                        />

                        {/* ORDER */}
                        <Route
                            path="/order"
                            element={<PlaceOrder />}
                        />

                        {/* MY ORDERS */}
                        <Route
                            path="/myorders"
                            element={
                                isAuthenticated
                                    ? <MyOrders />
                                    : <Navigate to="/login" />
                            }
                        />

                        {/* COMPANY */}
                        <Route
                            path="/company"
                            element={<Company />}
                        />

                        {/* PRODUCTS */}
                        <Route
                            path="/products"
                            element={<Products />}
                        />

                        {/* CONTACT */}
                        <Route
                            path="/contact"
                            element={<Contact />}
                        />

                        {/* AI VISUAL SEARCH RESULTS */}
                        <Route
                            path="/visual-search-results"
                            element={<VisualSearchResults />}
                        />

                        {/* TEXT PRODUCT SEARCH RESULTS */}
                        <Route
                            path="/search"
                            element={<SearchResults />}
                        />

                        {/* AI VIRTUAL TRY-ON TEST */}
                        <Route
                            path="/virtual-tryon-test"
                            element={<VirtualTryOn />}
                        />

                    </Routes>
                    
                    <AIChatbot />

                    <Footer />

                </BrowserRouter>

            )}

        </div>
    );
}

export default App;