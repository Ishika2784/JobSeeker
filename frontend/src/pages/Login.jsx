import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api"; // ✅ axios instance
import "./login.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert('Please fill in both email and password');
      return;
    }

    if (!email.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }

    try {
      const res = await api.post("/auth/login", {
        email: email.trim(),
        password: password.trim(),
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      const role = res.data.user.role;
      alert("Login Successful 🚀");

      const redirectPath = sessionStorage.getItem('redirectAfterLogin');
      if (redirectPath) {
        sessionStorage.removeItem('redirectAfterLogin');
        navigate(redirectPath);
        return;
      }

      if (role === "jobseeker") {
        navigate("/home");
      } else if (role === "employer") {
        navigate("/home");
      } else {
        alert("Unknown role!");
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || "Login Failed";
      alert(`Login Failed: ${errorMessage}`);
    }
  };

  return (
    <div className="auth-wrapper">
      {/* 🌊 Animated Background */}
      <div className="wave-bg"></div>

      {/* Glass Login Card */}
      <div className="auth-card">
        {/* Tabs */}
        <div className="auth-tabs">
          <button className="active">Sign in</button>
          <button onClick={() => navigate("/register")}>Sign up</button>
        </div>

        {/* Title */}
        <h2>Welcome Back</h2>
        <p className="subtitle">
          Sign in to continue your JobSeeker journey 🚀
        </p>

        {/* Form */}
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="main-btn">
            Sign In
          </button>
        </form>

        {/* Divider */}
        <div className="divider">
          <span>OR CONTINUE WITH</span>
        </div>

        {/* Social Buttons */}
        <div className="social-buttons">
          <button className="social google">G</button>
          <button className="social apple"></button>
        </div>

        {/* Bottom */}
        <p className="bottom-text">
          Don’t have an account?{" "}
          <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}
