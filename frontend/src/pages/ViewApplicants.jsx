import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function ViewApplicants() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [jobDetails, setJobDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch applicants and job details
        const [applicantsRes, jobRes] = await Promise.all([
          api.get(`/applications/job/${jobId}`),
          api.get(`/jobs/${jobId}`)
        ]);
        
        setApplications(applicantsRes.data);
        setJobDetails(jobRes.data);
      } catch (err) {
        console.error("Error fetching data:", err);
        alert(err.response?.data?.message || "Failed to load applicants");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [jobId]);

  const shortlistApplicant = async (applicationId) => {
    try {
      console.log("Shortlisting application:", applicationId);
      const res = await api.put(`/applications/shortlist/${applicationId}`);
      console.log("Shortlist response:", res.data);

      alert(res.data.message);

      // Update UI without reload
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? { ...app, status: "shortlisted", chatId: res.data.chatId }
            : app
        )
      );
    } catch (err) {
      console.error("Shortlist error:", err);
      alert(err.response?.data?.message || "Failed to shortlist applicant");
    }
  };

  const updateStatus = async (applicationId, status) => {
    try {
      const res = await api.patch(
        `/applications/${applicationId}/status`,
        { status }
      );

      alert(res.data.message);

      // Update UI without reload
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? { ...app, status }
            : app
        )
      );
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status");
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

  const getStatusColor = (status) => {
    switch (status) {
      case "pending": return "bg-yellow-600/20 text-yellow-300 border-yellow-500/30";
      case "shortlisted": return "bg-green-600/20 text-green-300 border-green-500/30";
      case "rejected": return "bg-red-600/20 text-red-300 border-red-500/30";
      default: return "bg-neutral-600/20 text-neutral-300 border-neutral-500/30";
    }
  };

  const filteredApplications = applications.filter(app => {
    if (filter === "all") return true;
    return app.status === filter;
  });

  const sortedApplications = filteredApplications.sort((a, b) => {
    // Sort by match score (descending), then by application date (newest first)
    if (b.matchScore !== a.matchScore) {
      return b.matchScore - a.matchScore;
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-neutral-400">Loading applicants...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 p-4 text-white">
        <div className="max-w-6xl mx-auto">
          
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
            
            <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
              <h1 className="text-3xl font-bold mb-2">Job Applicants</h1>
              {jobDetails && (
                <div>
                  <p className="text-xl text-neutral-300 mb-2">{jobDetails.title}</p>
                  <p className="text-neutral-400">{jobDetails.companyName || jobDetails.company} • {jobDetails.location}</p>
                </div>
              )}
            </div>
          </div>

          {/* Stats and Filters */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Stats */}
            <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
              <h3 className="text-lg font-semibold mb-4">Application Stats</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">{applications.length}</div>
                  <div className="text-neutral-400 text-sm">Total</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">
                    {applications.filter(app => app.status === "shortlisted").length}
                  </div>
                  <div className="text-neutral-400 text-sm">Shortlisted</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-400">
                    {applications.filter(app => app.status === "pending").length}
                  </div>
                  <div className="text-neutral-400 text-sm">Pending</div>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
              <h3 className="text-lg font-semibold mb-4">Filter Applications</h3>
              <div className="flex flex-wrap gap-2">
                {["all", "pending", "shortlisted", "rejected"].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filter === status
                        ? "bg-blue-600 text-white"
                        : "bg-neutral-700 text-neutral-300 hover:bg-neutral-600"
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                    {status !== "all" && (
                      <span className="ml-1 text-xs">
                        ({applications.filter(app => app.status === status).length})
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Applicants List */}
          <div className="space-y-4">
            {sortedApplications.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">👥</div>
                <h3 className="text-xl font-semibold mb-2">No applicants found</h3>
                <p className="text-neutral-400">
                  {filter === "all" 
                    ? "No one has applied for this job yet." 
                    : `No applicants with status "${filter}".`
                  }
                </p>
              </div>
            ) : (
              sortedApplications.map((app) => (
                <div
                  key={app._id}
                  className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50 hover:border-neutral-600/50 transition-all"
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    
                    {/* Applicant Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          {/* Profile Image */}
                          <img
                            src={app.applicant?.profile?.profileImage || app.applicant?.profile?.avatar || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"}
                            alt="Profile"
                            className="w-16 h-16 rounded-full object-cover border-2 border-neutral-600"
                          />
                          
                          <div>
                            <h3 className="text-xl font-semibold">{app.applicant?.name}</h3>
                            <p className="text-neutral-400">{app.applicant?.email}</p>
                            {app.applicant?.profile?.headline && (
                              <p className="text-neutral-300 text-sm mt-1">{app.applicant.profile.headline}</p>
                            )}
                          </div>
                        </div>

                        {/* Match Score Badge */}
                        <div className={`px-4 py-2 rounded-full border ${getMatchScoreBg(app.matchScore)}`}>
                          <span className={`font-bold ${getMatchScoreColor(app.matchScore)}`}>
                            {app.matchScore}% Match
                          </span>
                        </div>
                      </div>

                      {/* Skills and Match Details */}
                      {app.matchDetails && (
                        <div className="mb-4">
                          <div className="grid md:grid-cols-2 gap-4 mb-3">
                            <div>
                              <p className="text-sm text-neutral-400 mb-2">Matching Skills ({app.matchDetails.skillsOverlap})</p>
                              <div className="flex flex-wrap gap-1">
                                {app.matchDetails.matchedSkills.slice(0, 5).map((skill, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-green-600/20 text-green-300 rounded text-xs border border-green-500/30"
                                  >
                                    {skill}
                                  </span>
                                ))}
                                {app.matchDetails.matchedSkills.length > 5 && (
                                  <span className="px-2 py-1 bg-neutral-700 text-neutral-400 rounded text-xs">
                                    +{app.matchDetails.matchedSkills.length - 5} more
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div>
                              <p className="text-sm text-neutral-400 mb-2">All Candidate Skills</p>
                              <div className="flex flex-wrap gap-1">
                                {app.applicant?.profile?.skills?.slice(0, 4).map((skill, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-neutral-700 text-neutral-300 rounded text-xs"
                                  >
                                    {skill}
                                  </span>
                                ))}
                                {app.applicant?.profile?.skills?.length > 4 && (
                                  <span className="px-2 py-1 bg-neutral-700 text-neutral-400 rounded text-xs">
                                    +{app.applicant.profile.skills.length - 4} more
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Application Date */}
                      <p className="text-sm text-neutral-500">
                        Applied {new Date(app.createdAt).toLocaleDateString()} at {new Date(app.createdAt).toLocaleTimeString()}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-3 min-w-[200px]">
                      {/* Status */}
                      <div className={`px-3 py-2 rounded-lg text-center border ${getStatusColor(app.status)}`}>
                        <span className="font-medium capitalize">{app.status}</span>
                      </div>

                      {/* Action Buttons */}
                      {app.status === "pending" && (
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => shortlistApplicant(app._id)}
                            className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            ✓ Shortlist
                          </button>
                          <button
                            onClick={() => updateStatus(app._id, "rejected")}
                            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            ✗ Reject
                          </button>
                        </div>
                      )}

                      {/* Chat Button for Shortlisted */}
                      {app.status === "shortlisted" && (
                        <button
                          onClick={() => {
                            console.log("Opening chat for app:", app);
                            console.log("ChatId:", app.chatId, "AppId:", app._id);
                            navigate(`/chat/${app.chatId || app._id}`);
                          }}
                          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                        >
                          💬 Open Chat
                        </button>
                      )}

                      {/* View Profile Button */}
                      <button
                        onClick={() => navigate(`/profile/${app.applicant._id}`)}
                        className="bg-neutral-700 hover:bg-neutral-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        👤 View Profile
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
