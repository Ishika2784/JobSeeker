import { Navigate } from "react-router-dom";

export default function RoleRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");

  // Not logged in or corrupted storage
  if (!token || !userStr || userStr === "undefined") {
    localStorage.clear(); // cleanup bad state
    // Redirect to public jobs page instead of landing
    return <Navigate to="/browse-jobs" replace />;
  }

  let user;
  try {
    user = JSON.parse(userStr);
  } catch (err) {
    localStorage.clear(); // cleanup corrupted JSON
    return <Navigate to="/browse-jobs" replace />;
  }

  // Role not allowed — send to public jobs page
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/browse-jobs" replace />;
  }

  return children;
}
