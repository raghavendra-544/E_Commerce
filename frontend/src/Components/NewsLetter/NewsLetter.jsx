import React, { useState } from 'react';
import './NewsLetter.css';
import notifyIcon from '../Assets/notify.png';
import notificationsIcon from '../Assets/notifications.png';
import BACKEND_URL from '../config';

const NewsLetter = () => {
    const [email, setEmail] = useState('');
    const [showInput, setShowInput] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

    const handleSubscribe = async () => {
        if (!email) {
            setError('Email is required');
            setTimeout(() => setError(''), 3000);
            return;
        } else if (!validateEmail(email)) {
            setError('Please enter a valid email address');
            setTimeout(() => setError(''), 3000);
            return;
        }

        setError('');
        setMessage("You'll be notified!");
        setShowInput(false);
        setSubscribed(true);

        try {
            const response = await fetch(`${BACKEND_URL}/subscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            if (!response.ok) throw new Error('Failed to subscribe');
        } catch (error) {
            setMessage('Failed to subscribe. Please try again.');
        }

        setTimeout(() => {
            setShowInput(true);
            setMessage('');
            setEmail('');
            setSubscribed(false);
        }, 3000);
    };

    return (
        <div className={`newsletter ${subscribed ? 'show-notification' : ''}`}>
            <h1>Get Exclusive Offers On Your Email</h1>
            <p>Subscribe to our newsletter and stay updated</p>
            {subscribed && <img src={notificationsIcon} alt="Notification" className="notification-icon" />}
            <div className="newsletter-input-container" style={{ left: '40px' }}>
                {showInput && (
                    <>
                        <input type="email" placeholder='Your Email id' value={email} onChange={(e) => setEmail(e.target.value)} />
                        <button onClick={handleSubscribe}>Subscribe</button>
                        {!subscribed && <img src={notifyIcon} alt="Notify" className="notify-icon" />}
                    </>
                )}
            </div>
            {message && <p className="subscription-message" style={{ margin: '5px 0' }}>{message}</p>}
            {error && <p className="error-message" style={{ margin: '5px 0' }}>{error}</p>}
        </div>
    );
};

export default NewsLetter;
