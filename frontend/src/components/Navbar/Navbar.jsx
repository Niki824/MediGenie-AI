import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <Link className="navbar-logo" to="/">
        <span className="logo-icon">✦</span>
        <span>MediGenie AI</span>
      </Link>

      <div className="navbar-links">
        <a href="#features">Features</a>
        <a href="#assistant">AI Assistant</a>
        <a href="#contact">Contact</a>
      </div>

      <div className="navbar-actions">
        <Link className="login-btn" to="/login">
          Login
        </Link>

        <Link className="register-btn" to="/register">
          Register
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;