import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import JobCard from "./JobCard";
import api from "../services/api";

export default function RecommendedJobs({ limit = 6 }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecommendedJobs = async () => {
      try {
        const response = await api.get(`/jobs/recommended?limit=${limit}`);
        setJobs(response.data.jobs || []);
      } catch (err) {
        console.error("Error fetching recommended jobs:", err);
        setError(err.response?.data?.message || "Failed to load recommended jobs");
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendedJobs();
  }, [limit]);

  const handleJobClick = (job) => {
    navigate(`/jobs/${job._id}`);
  };

  const handleApply = async (job) => {
    try {
      const response = await api.post(`/applications/apply/${job._id}`);
      alert(response.data.message);
      
      // Update the job in the list to reflect application status
      setJobs(prevJobs => 
        prevJobs.map(j => 
          j._id === job._id 
            ? { ...j, hasApplied: true }
            : j
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to apply for job");
    }
  };

  const getMatchScoreColor = (score) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-blue-400";
    if (score >= 40) return "text-yellow-400";
    if (score > 0) return "text-orange-400";
    return "text-red-400";
  };

  const getMatchScoreBg = (score) => {
    if (score >= 80) return "bg-green-600/20 border-green-500/30";
    if (score >= 60) return "bg-blue-600/20 border-blue-500/30";
    if (score >= 40) return "bg-yellow-600/20 border-yellow-500/30";
    if (score > 0) return "bg-orange-600/20 border-orange-500/30";
    return "bg-red-600/20 border-red-500/30";
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Recommended Jobs for You</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-neutral-800/50 p-4 rounded-xl animate-pulse">
              <div className="h-4 bg-neutral-700 rounded mb-2"></div>
              <div className="h-3 bg-neutral-700 rounded mb-2 w-3/4"></div>
              <div className="h-3 bg-neutral-700 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Recommended Jobs for You</h2>
          <p className="text-neutral-400 mb-4">{error}</p>
          <p className="text-sm text-neutral-500">
            Complete your profile with skills to get personalized job recommendations.
          </p>
        </div>
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Recommended Jobs for You</h2>
          <div className="text-6xl mb-4">🎯</div>
          <p className="text-neutral-400 mb-4">No job recommendations available yet.</p>
          <p className="text-sm text-neutral-500">
            Add skills to your profile to get personalized job recommendations based on your expertise.
          </p>
          <button
            onClick={() => navigate("/profile")}
            className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors"
          >
            Complete Your Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Recommended Jobs for You</h2>
          <p className="text-neutral-400 text-sm">Based on your skills and preferences</p>
        </div>
        <button
          onClick={() => navigate("/jobs")}
          className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
        >
          View All Jobs →
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {jobs.map((job) => (
          <div key={job._id} className="relative">
            {/* Match Score Badge */}
            <div className={`absolute top-3 right-3 z-10 px-2 py-1 rounded-full text-xs font-medium border ${getMatchScoreBg(job.matchScore)}`}>
              <span className={getMatchScoreColor(job.matchScore)}>
                {job.matchScore}% Match
              </span>
            </div>

            {/* Enhanced Job Card */}
            <div className="bg-gradient-to-br from-neutral-900/50 to-neutral-800/50 p-4 rounded-xl border border-neutral-700/50 hover:border-neutral-600/50 transition-all cursor-pointer">
              <div onClick={() => handleJobClick(job)}>
                {/* Job Header */}
                <div className="mb-3">
                  <h3 className="font-semibold text-white mb-1 line-clamp-2">{job.title}</h3>
                  <p className="text-neutral-300 text-sm">
                    {job.companyName || job.company} • {job.location}
                  </p>
                </div>

                {/* Job Details */}
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="px-2 py-1 bg-blue-600/20 text-blue-300 rounded text-xs border border-blue-500/30">
                    {job.jobType || "Full-time"}
                  </span>
                  <span className="px-2 py-1 bg-green-600/20 text-green-300 rounded text-xs border border-green-500/30">
                    {job.experienceLevel || "Mid Level"}
                  </span>
                </div>

                {/* Match Details */}
                {job.matchDetails && job.matchDetails.matchedSkills.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-neutral-400 mb-1">Matching Skills:</p>
                    <div className="flex flex-wrap gap-1">
                      {job.matchDetails.matchedSkills.slice(0, 3).map((skill, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-purple-600/20 text-purple-300 rounded text-xs border border-purple-500/30"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.matchDetails.matchedSkills.length > 3 && (
                        <span className="px-2 py-1 bg-neutral-700 text-neutral-400 rounded text-xs">
                          +{job.matchDetails.matchedSkills.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Job Description */}
                <p className="text-neutral-400 text-xs line-clamp-2 mb-3">
                  {job.description}
                </p>
              </div>

              {/* Apply Button */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-500">
                  {new Date(job.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleApply(job);
                  }}
                  disabled={job.hasApplied}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    job.hasApplied
                      ? "bg-neutral-700 text-neutral-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  {job.hasApplied ? "Applied" : "Apply"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {jobs.length >= limit && (
        <div className="text-center mt-6">
          <button
            onClick={() => navigate("/jobs")}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg text-white font-medium transition-all transform hover:scale-105"
          >
            View More Recommendations
          </button>
        </div>
      )}
    </div>
  );
}