import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import "./login.css"; // ✅ reuse same CSS

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "jobseeker", // Default to jobseeker
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/register", formData);
      
      alert("Account Created Successfully! Please login to continue.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      {/* 🌊 Animated Background Wave */}
      <div className="wave-bg"></div>

      {/* Glass Register Card */}
      <div className="auth-card">
        {/* Tabs */}
        <div className="auth-tabs">
          <button onClick={() => navigate("/login")}>Sign in</button>
          <button className="active">Sign up</button>
        </div>

        {/* Title */}
        <h2>Create Account</h2>
        <p className="subtitle">
          Join JobSeeker and start your career journey 🚀
        </p>

        {/* Form */}
        <form onSubmit={handleRegister}>
          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength="6"
          />

          {/* Role Selection */}
          <div className="role-selection">
            <label className="role-label">I am a:</label>
            <div className="role-options">
              <label className={`role-option ${formData.role === 'jobseeker' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="jobseeker"
                  checked={formData.role === 'jobseeker'}
                  onChange={handleChange}
                />
                <div className="role-content">
                  <div className="role-icon">👨‍💻</div>
                  <div className="role-text">
                    <h4>Job Seeker</h4>
                    <p>Looking for opportunities</p>
                  </div>
                </div>
              </label>

              <label className={`role-option ${formData.role === 'employer' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="employer"
                  checked={formData.role === 'employer'}
                  onChange={handleChange}
                />
                <div className="role-content">
                  <div className="role-icon">🏢</div>
                  <div className="role-text">
                    <h4>Employer</h4>
                    <p>Hiring talented people</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <button type="submit" className="main-btn" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Divider */}
        <div className="divider">
          <span>OR SIGN UP WITH</span>
        </div>

        {/* Social Buttons */}
        <div className="social-buttons">
          <button className="social google">G</button>
          <button className="social apple"></button>
        </div>

        {/* Bottom */}
        <p className="bottom-text">
          Already have an account?{" "}
          <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
