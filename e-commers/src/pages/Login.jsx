import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import { AuthContext } from "../context/AuthContext";
import "./login.css";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  // NEW: error state
  const [error, setError] = useState("");

  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const role = (user?.role || "").toLowerCase();
      if (role === "admin") navigate("/admin-dashboard", { replace: true });
      else navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });

    // clear error while typing
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError(""); // clear old error

    try {
      const res = await API.post("/auth/login", form);

      const token = res.data.access_token;
      const refreshToken = res.data.refresh_token;

      const userData = {
        name: res.data.full_name || "User",
        email: res.data.email || form.email,
        role: res.data.role || "user",
        profile_image: res.data.profile_image || null,
      };

      login(userData, token, refreshToken);

      const role = (userData.role || "").toLowerCase();

      if (role === "admin")
        navigate("/admin-dashboard", { replace: true });
      else
        navigate("/dashboard", { replace: true });

    } catch (err) {

      // SHOW ERROR IN BOX INSTEAD OF ALERT
      setError(err.response?.data?.detail || "Invalid email or password");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>

        <h2>Login</h2>

        {/* ERROR MESSAGE BOX */}
        {error && (
          <div className="error-box">
            {error}
          </div>
        )}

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
          {loading ? "Logging in..." : "Login"}
        </button>

        <div style={{ marginTop: "12px", textAlign: "center" }}>
          <button
            type="button"
            onClick={() => navigate("/forgot-password")}
            style={{
              background: "none",
              border: "none",
              color: "#00c2ff",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Forgot Password?
          </button>
        </div>

        {loading && (
          <div className="loading-overlay">
            <div className="spinner"></div>
            <p style={{ marginTop: "10px", color: "white" }}>
              Logging in...
            </p>
          </div>
        )}

      </form>
    </div>
  );
};

export default Login;
