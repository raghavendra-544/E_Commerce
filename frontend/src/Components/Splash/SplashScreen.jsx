import React, { useEffect, useState } from 'react';
import './SplashScreen.css';
import logo from '../Assets/logo_nav.png';
import innov from '../Assets/innov-removebg.png'

const SplashScreen = ({ onFinish }) => {
  const [bgChange, setBgChange] = useState(false);

  useEffect(() => {
    const logoDropTime = 1500;
    const totalTime = 3000;

    const bgTimer = setTimeout(() => {
      setBgChange(true);
    }, logoDropTime);

    const finishTimer = setTimeout(() => {
      onFinish();
    }, totalTime);

    return () => {
      clearTimeout(bgTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div className={`splash-container ${bgChange ? 'bg-transition' : ''}`}>
      <img src={logo} alt="FashionMart Logo" className="splash-logo" />
      <h1 className="splash-title">FashionMart</h1>
      <p className="splash-tagline">
        Where <span>Fashion</span> Meets <span>Innovation <img src={innov} alt="Innovation Icon" className="innovation-icon" /> </span>
      </p>
    </div>
  );
};

export default SplashScreen;
