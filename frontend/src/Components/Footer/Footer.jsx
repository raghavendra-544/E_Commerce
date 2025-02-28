import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";
import footer_logo from "../Assets/logo_big.png";
import instagram_icon from "../Assets/instagram_icon.png";
import github_icon from "../Assets/github_icon.png";
import whatsapp_icon from "../Assets/whatsapp_icon.png";

const Footer = () => {
  return (
    <div className="footer">
      {/* Logo Section */}
      <div className="footer-logo">
        <img src={footer_logo} alt="FashionMart Logo" />
        <p>FASHIONMART</p>
      </div>

      {/* Navigation Links */}
      <ul className="footer-links">
        <li><Link to="/company">Company</Link></li>
        <li><Link to="/products">Products</Link></li>
        <li><Link to="/contact">Contact</Link></li>
      </ul>

      {/* Social Media Icons */}
      <div className="footer-social-icon">
        <div className="footer-icons-container">
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
            <img src={instagram_icon} alt="Instagram" />
          </a>
        </div>
        <div className="footer-icons-container">
          <a href="https://github.com/raghavendra-544" target="_blank" rel="noopener noreferrer">
          <img src={github_icon} alt="GitHub" />
          </a>
        </div>
        <div className="footer-icons-container">
          <a href="https://wa.me/916360952572?text=Hello,%20I%20am%20interested%20in%20FashionMart's%20latest%20clothing%20collection.%20Please%20send%20me%20updates%20on%20new%20arrivals,%20offers,%20and%20exclusive%20deals!" 
            target="_blank" rel="noopener noreferrer">
          <img src={whatsapp_icon} alt="WhatsApp" />
          </a>
        </div>
      </div>

      {/* Copyright Section */}
      <div className="footer-copyright">
        <hr />
        <p>Copyright &copy; {new Date().getFullYear()} - All Rights Reserved.</p>
      </div>
    </div>
  );
};

export default Footer;
