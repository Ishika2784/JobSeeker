import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useUser } from "../contexts/UserContext";
import customStyles from "../custom/customStyle";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const role = user?.role;

  // ✅ Notification dropdown state
  const [showNotif, setShowNotif] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // ✅ Profile Navigation
  const goToProfile = () => {
    navigate("/profile");
  };

  return (
    <nav className=" sticky top-0 z-50 w-full bg-neutral-900 text-white px-8 py-4 flex justify-between items-center shadow-lg border-b border-white/10">
      
      {/* LEFT LOGO */}
      <h1
        className="text-2xl font-extrabold cursor-pointer tracking-wide"
        onClick={() => navigate("/landing")}
      >
        Job<span className="text-blue-500">Seeker</span>
      </h1>

      {/* MIDDLE NAV LINKS */}
      <div className="flex items-center gap-6 text-sm font-medium">

        {/* Employer Links */}
        {role === "employer" && (
          <>
            <button
              onClick={() => navigate("/create-job")}
              className="hover:text-blue-400 transition"
            >
              Post Job
            </button>

            <button
              onClick={() => navigate("/employer/jobs")}
              className="hover:text-blue-400 transition"
            >
              Manage Jobs
            </button>
          </>
        )}

        {/* JobSeeker Links */}
        {role === "jobseeker" && (
          <>
            <button
              onClick={() => navigate("/jobs")}
              className="hover:text-blue-400 transition"
            >
              Browse Jobs
            </button>

            <button
              onClick={() => navigate("/my-applications")}
              className="hover:text-blue-400 transition"
            >
              Applications
            </button>

            {/* ⭐ Saved Jobs */}
            <button
              onClick={() => navigate("/saved-jobs")}
              className="hover:text-yellow-400 transition"
            >
              Saved ⭐
            </button>
          </>
        )}

        {/* Shared */}
        <button
          onClick={() => navigate("/chat")}
          className="hover:text-blue-400 transition"
        >
          Chats
        </button>

        <button
          onClick={goToProfile}
          className="hover:text-blue-400 transition"
        >
          Profile
        </button>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-5 relative">

        {/* 👤 User Name */}
        <p className="text-sm text-gray-300 hidden md:block">
          Hi, <span className="font-semibold text-white">{user?.name}</span>
        </p>

        {/* 🔔 Notification Bell */}
        <button
          onClick={() => setShowNotif(!showNotif)}
          className="relative hover:text-blue-400 transition"
        >
          🔔

          {/* Red Dot */}
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* Notification Dropdown */}
        {showNotif && (
          <div className="absolute right-16 top-12 w-64 bg-neutral-800 border border-white/10 rounded-xl shadow-xl p-4 z-50">
            <h3 className="font-semibold mb-2">Notifications</h3>

            <p className="text-sm text-gray-400">
              No new notifications yet.
            </p>

            <button
              className="mt-3 text-blue-400 text-sm hover:underline"
              onClick={() => setShowNotif(false)}
            >
              Close
            </button>
          </div>
        )}

        {/* Role Badge */}
        <span className="text-xs bg-neutral-700 px-3 py-1 rounded-full">
          {role === "employer" ? "Employer" : "Job Seeker"}
        </span>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className={customStyles.button.logout}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}