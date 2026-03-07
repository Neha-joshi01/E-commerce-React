import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import "./forgotPassword.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await API.post("/auth/forgot-password", { email });
      alert(res.data?.message || "OTP sent to email");

      navigate("/reset-password", { replace: true, state: { email } });
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fp-container">
      <form className="fp-form" onSubmit={handleSendOtp}>
        <h2>Forgot Password</h2>

        <input
          type="email"
          placeholder="Enter registered email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Sending..." : "Send OTP"}
        </button>

        {loading && (
          <div className="loading-overlay">
            <div className="spinner"></div>
            <p style={{ marginTop: 10, color: "white" }}>Sending OTP...</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default ForgotPassword;
