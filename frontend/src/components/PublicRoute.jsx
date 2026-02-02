import { Navigate } from "react-router-dom";

export default function PublicRoute({ children }) {
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");

  // If no token or user, render the public children
  if (!token || !userStr) return children;

  // Validate stored user is valid JSON; if corrupted, clear and allow access
  try {
    const user = JSON.parse(userStr);
    if (user && token) return <Navigate to="/home" replace />;
  } catch (err) {
    localStorage.clear();
    return children;
  }

  return children;
}
