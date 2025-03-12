import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BACKEND_URL from "../../Components/config";
import PropTypes from "prop-types"; // ✅ Added PropTypes for validation
import "./AdminLogin.css"

const AdminLogin = ({ setIsAuthenticated }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const res = await axios.post(`${BACKEND_URL}/admin/login`, { email, password });
            localStorage.setItem("admin-token", res.data.token);
            setIsAuthenticated(true); // ✅ Update state to show Navbar and Admin panel
            navigate("/admin");
        } catch (err) {
            setError(err.response?.data?.error || "Login failed");
        }
    };

    return (
        <div className="login-container">
            <h2>Admin Login</h2>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Admin Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button type="submit">Login</button>
            </form>
        </div>
    );
};

// ✅ PropTypes Validation
AdminLogin.propTypes = {
    setIsAuthenticated: PropTypes.func.isRequired,
};

export default AdminLogin;
