import React, { useEffect, useMemo, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import "./Dashboard.css";

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfilePopup, setShowProfilePopup] = useState(false);

  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const currentUser = user || storedUser;

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    if ((currentUser?.role || "").toLowerCase() === "admin") {
      navigate("/admin-dashboard", { replace: true });
      return;
    }

    const checkAuth = async () => {
      try {
        await API.get("/auth/dashboard");
      } catch (err) {
        console.error(err);
        if (err.response?.status === 401) logout();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, logout, currentUser?.role]);

  if (loading) {
    return (
      <div className="loading-container">
        <img src="/logo.svg" alt="Logo" className="loading-logo" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const email = (currentUser?.email || "").trim();
  const name = (currentUser?.name || "").trim();

  const displayName =
    name && email && name.toLowerCase() !== email.toLowerCase() ? name : "User";

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <img
          src="/logo.svg"
          alt="Logo"
          className="logo"
          onClick={() => (window.location.href = "/")}
        />

        <div className="profile-wrapper">
          <div className="avatar" onClick={() => setShowDropdown((s) => !s)}>
            {currentUser?.profile_image ? (
              <img
                src={currentUser.profile_image}
                alt="Profile"
                className="avatar-img"
              />
            ) : (
              <span className="avatar-letter">
                {(email.charAt(0) || "U").toUpperCase()}
              </span>
            )}
          </div>

          {showDropdown && (
            <div className="profile-dropdown fade-in">
              <button
                onClick={() => {
                  setShowProfilePopup(true);
                  setShowDropdown(false);
                }}
              >
                Profile
              </button>

              <button
                onClick={() => {
                  setShowDropdown(false);
                  logout();
                  navigate("/login", { replace: true });
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/*  Welcome Text Section */}
      <div className="dashboard-hero">
        <h1>Welcome to Stryv E-Commerce</h1>
        <h2>Your Complete Online Store Solution</h2>
        <p>
          Create and manage your online store effortlessly with Stryv. Add
          products, track orders, manage customers, and grow your business using
          our secure and scalable e-commerce platform.
        </p>
      </div>

      {/* Profile Popup */}
      {showProfilePopup && (
        <div
          className="popup-overlay"
          onClick={() => setShowProfilePopup(false)}
        >
          <div className="profile-popup" onClick={(e) => e.stopPropagation()}>
            <div className="popup-avatar">
              {currentUser?.profile_image ? (
                <img src={currentUser.profile_image} alt="Profile" />
              ) : (
                <span>{(email.charAt(0) || "U").toUpperCase()}</span>
              )}
            </div>

            <h3>{displayName}</h3>
            <p>{email || "-"}</p>

            <button
              className="logout-btn"
              onClick={() => {
                logout();
                navigate("/login", { replace: true });
              }}
            >
              Logout
            </button>

            <button
              className="close-btn"
              onClick={() => setShowProfilePopup(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
