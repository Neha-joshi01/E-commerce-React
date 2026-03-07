import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import "./signup.css";
import { AuthContext } from "../context/AuthContext";

const Signup = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showOtpPopup, setShowOtpPopup] = useState(false);
  const [otp, setOtp] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        const u = JSON.parse(savedUser);
        const role = (u?.role || "").toLowerCase();

        if (role === "admin") navigate("/admin-dashboard", { replace: true });
        else navigate("/dashboard", { replace: true });
      } catch {
        navigate("/dashboard", { replace: true });
      }
    }
  }, [navigate]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      await API.post("/auth/signup", form);
      setShowOtpPopup(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      await API.post("/auth/verify-otp", {
        email: form.email,
        otp,
      });

      const res = await API.post("/auth/login", {
        email: form.email,
        password: form.password,
      });

      const token = res.data.access_token;
      const refreshToken = res.data.refresh_token;

      const userData = {
        name: res.data.full_name || form.full_name,
        email: res.data.email || form.email,
        role: res.data.role || "user",
        profile_image: res.data.profile_image || null,
      };

      login(userData, token, refreshToken);

      setShowOtpPopup(false);

      setTimeout(() => {
        const role = (userData.role || "").toLowerCase();
        if (role === "admin") navigate("/admin-dashboard", { replace: true });
        else navigate("/dashboard", { replace: true });
      }, 100);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <form className="signup-form" onSubmit={handleSignup}>
        <h2>Signup</h2>

        {errorMsg && <p className="error-msg">{errorMsg}</p>}

        <input
          type="text"
          name="full_name"
          placeholder="Full Name"
          value={form.full_name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Loading..." : "Signup"}
        </button>

        {loading && (
          <div className="loading-overlay">
            <div className="spinner"></div>
            <p style={{ marginTop: "10px", color: "white" }}>Processing...</p>
          </div>
        )}
      </form>

      {showOtpPopup && (
        <div className="otp-popup-overlay">
          <div className="otp-popup-box">
            <h3>Enter OTP</h3>

            {errorMsg && <p className="error-msg">{errorMsg}</p>}

            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

            {/* <button onClick={handleVerifyOtp} disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button> */}
            <button
            className="verify-otp-btn"
            onClick={handleVerifyOtp}
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Signup;
