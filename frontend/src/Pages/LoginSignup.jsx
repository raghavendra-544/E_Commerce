import React, { useState } from 'react';
import './CSS/LoginSignup.css';
import BACKEND_URL from '../Components/config';

const LoginSignup = () => {
  const [state, setState] = useState("Login");
  const [isChecked, setIsChecked] = useState(false);
  const [error, setError] = useState(""); // General error state
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: ""
  });

  const changeHandler = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (e) => {
    setIsChecked(e.target.checked);
    if (e.target.checked) {
      setError(""); // Clear error when checked
    }
  };

  const validateForm = () => {
    if (!formData.email || !formData.password || (state === "Sign Up" && !formData.username)) {
      setError("All fields are required.");
      return false;
    }

    // Ensure email ends with @gmail.com
    const emailRegex = /^[^\s@]+@gmail\.com$/;
    if (!emailRegex.test(formData.email)) {
      setError("Email must be a valid Gmail address (ending with @gmail.com).");
      return false;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return false;
    }

    if (!isChecked) {
      setError("You must accept the terms before proceeding.");
      return false;
    }

    setError(""); // Clear error if everything is valid
    return true;
  };

  const login = async () => {
    if (!validateForm()) return;

    try {
      const response = await fetch(`${BACKEND_URL}/login`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const responseData = await response.json();

      if (response.ok && responseData.success) {
        localStorage.setItem('auth-token', responseData.token);
        window.location.replace("/");
      } else {
        if (responseData.error === "User not found") {
          setError("No account found. Redirecting to sign-up...");
          setState("Sign Up");
          setFormData({ email: formData.email, username: "", password: "" }); // Retain email, reset other fields
          setError(""); // Clear error after switching state
        } else if (responseData.error === "Wrong password") {
          setError("Incorrect password. Please try again.");
        } else {
          setError(responseData.error || "Login failed. Please check your credentials.");
        }
      }
    } catch (error) {
      setError("Server error. Please try again later.");
    }
  };
  
  const signup = async () => {
    if (!validateForm()) return;

    try {
      const response = await fetch(`${BACKEND_URL}/signup`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const responseData = await response.json();

      if (response.ok && responseData.success) {
        localStorage.setItem('auth-token', responseData.token);
        window.location.replace("/");
      } else {
        if (responseData.error === "User already exists") {
          setError("This email is already registered. Redirecting to login...");
          setTimeout(() => {
            setState("Login");
            setFormData({ ...formData, password: "" }); // Clear password
            setError(""); // Clear error
          }, 1500);
        } else {
          setError(responseData.error || "Sign-up failed. Please check your details.");
        }
      }
    } catch (error) {
      setError("Server error. Please try again later.");
    }
  };

  return (
    <div className='loginsignup'>
      <div className="loginsignup-container">
        <h1>{state}</h1>
        <div className="loginsignup-fields">
          {state === "Sign Up" && (
            <input
              name='username'
              value={formData.username}
              onChange={changeHandler}
              type="text"
              placeholder='Your Name'
              required
            />
          )}
          <input
            name='email'
            value={formData.email}
            onChange={changeHandler}
            type="email"
            placeholder='Email Address'
            required
          />
          <input
            name='password'
            value={formData.password}
            onChange={changeHandler}
            type="password"
            placeholder='Password'
            required
          />
        </div>

        {/* Terms Agreement Checkbox */}
        <div className="loginsignup-agree">
          <input
            type="checkbox"
            id="termsCheckbox"
            checked={isChecked}
            onChange={handleCheckboxChange}
          />
          <label htmlFor="termsCheckbox">
            By continuing, I agree to the terms of use & privacy policy.
          </label>
        </div>

        {/* Error Message */}
        {error && <p className="error-message" style={{ color: "red" }}>{error}</p>}

        <button onClick={() => { state === "Login" ? login() : signup(); }}>
          Continue
        </button>

        {state === "Sign Up" ? (
          <p className="loginsignup-login">
            Already have an account? <span onClick={() => setState("Login")}>Login here</span>
          </p>
        ) : (
          <p className="loginsignup-login">
            Create an account? <span onClick={() => setState("Sign Up")}>Click here</span>
          </p>
        )}
      </div>
    </div>
  );
};

export default LoginSignup;
