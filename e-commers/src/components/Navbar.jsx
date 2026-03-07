import React from "react";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      navigate("/");
      return;
    }

    try {
      const user = JSON.parse(savedUser);
      const role = (user?.role || "").toLowerCase();

      if (role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch {
      navigate("/");
    }
  };

  return (
    <nav className="navbar">

      <img
        src="/logo.svg"
        alt="logo"
        onClick={handleLogoClick}
        className="navbar-logo"
      />

      <div className="navbar-buttons">

        <button
          className="navbar-btn signup-btn"
          onClick={() => navigate("/signup")}
        >
          Signup
        </button>

        <button
          className="navbar-btn login-btn"
          onClick={() => navigate("/login")}
        >
          Login
        </button>

      </div>

    </nav>
  );
};

export default Navbar;
