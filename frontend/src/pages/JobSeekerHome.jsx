import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import RecommendedJobs from "../components/RecommendedJobs";
import customStyles from "../custom/customStyle";

export default function JobSeekerHome() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 p-4 text-white">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Welcome Section */}
          <div className="text-center py-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Welcome Back 👋
            </h1>
            <p className="text-neutral-400 text-lg">
              Manage your job search, track applications, and connect with recruiters.
            </p>
          </div>

          {/* Recommended Jobs Section */}
          <RecommendedJobs limit={6} />

          {/* Dashboard Actions */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div 
              onClick={() => navigate("/jobs")}
              className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 p-6 rounded-2xl border border-blue-500/30 cursor-pointer hover:border-blue-400/50 transition-all transform hover:scale-105"
            >
              <div className="text-3xl mb-3">🔍</div>
              <h3 className="text-lg font-semibold mb-2">Browse Jobs</h3>
              <p className="text-neutral-400 text-sm">Discover new opportunities that match your skills</p>
            </div>

            <div 
              onClick={() => navigate("/my-applications")}
              className="bg-gradient-to-br from-green-600/20 to-green-800/20 p-6 rounded-2xl border border-green-500/30 cursor-pointer hover:border-green-400/50 transition-all transform hover:scale-105"
            >
              <div className="text-3xl mb-3">📄</div>
              <h3 className="text-lg font-semibold mb-2">My Applications</h3>
              <p className="text-neutral-400 text-sm">Track your job applications and their status</p>
            </div>

            <div 
              onClick={() => navigate("/chat")}
              className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 p-6 rounded-2xl border border-purple-500/30 cursor-pointer hover:border-purple-400/50 transition-all transform hover:scale-105"
            >
              <div className="text-3xl mb-3">💬</div>
              <h3 className="text-lg font-semibold mb-2">Messages</h3>
              <p className="text-neutral-400 text-sm">Chat with recruiters and employers</p>
            </div>

            <div 
              onClick={() => navigate("/profile")}
              className="bg-gradient-to-br from-orange-600/20 to-orange-800/20 p-6 rounded-2xl border border-orange-500/30 cursor-pointer hover:border-orange-400/50 transition-all transform hover:scale-105"
            >
              <div className="text-3xl mb-3">👤</div>
              <h3 className="text-lg font-semibold mb-2">My Profile</h3>
              <p className="text-neutral-400 text-sm">Update your professional information</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
            <h2 className="text-xl font-bold mb-4">Quick Stats</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400 mb-1">0</div>
                <div className="text-neutral-400 text-sm">Active Applications</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400 mb-1">0</div>
                <div className="text-neutral-400 text-sm">Profile Views</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400 mb-1">0</div>
                <div className="text-neutral-400 text-sm">Saved Jobs</div>
              </div>
            </div>
          </div>

          {/* Quick Tip */}
          <div className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 p-6 rounded-2xl border border-blue-500/20">
            <div className="flex items-start gap-4">
              <div className="text-2xl">🚀</div>
              <div>
                <h3 className="font-semibold mb-2">Quick Tip</h3>
                <p className="text-neutral-400 text-sm">
                  Complete your profile with skills, experience, and education to get better job recommendations and increase your chances of being shortlisted!
                </p>
                <button
                  onClick={() => navigate("/profile")}
                  className="mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
                >
                  Complete Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
