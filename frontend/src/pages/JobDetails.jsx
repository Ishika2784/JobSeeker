import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [eligibility, setEligibility] = useState(null);
  const [checkingEligibility, setCheckingEligibility] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState(null);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data);
        
        // Check application eligibility for jobseekers
        const user = JSON.parse(localStorage.getItem("user"));
        if (user && user.role === "jobseeker") {
          checkApplicationEligibility();
        }
      } catch (err) {
        console.error("Fetch job error:", err);
        alert(err.response?.data?.message || "Failed to load job");
        navigate("/jobs");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, navigate]);

  const checkApplicationEligibility = async () => {
    try {
      setCheckingEligibility(true);
      const res = await api.get(`/applications/check/${id}`);
      setEligibility(res.data);
      
      // Also check if user has an existing application and its status
      if (res.data.reason === "already_applied") {
        try {
          const statusRes = await api.get(`/applications/status/${id}`);
          setApplicationStatus(statusRes.data.status);
        } catch (err) {
          console.error("Error fetching application status:", err);
        }
      }
    } catch (err) {
      console.error("Check eligibility error:", err);
      // Don't show error for eligibility check, just disable apply button
    } finally {
      setCheckingEligibility(false);
    }
  };

  const handleApply = async () => {
    try {
      setApplying(true);
      const res = await api.post(`/applications/apply/${id}`);
      
      if (res.data.canApply) {
        alert(`Application submitted successfully! Match Score: ${res.data.matchScore}%`);
        // Update eligibility to reflect that user has applied
        setEligibility({
          canApply: false,
          reason: "already_applied",
          message: "You have already applied for this job"
        });
        setApplicationStatus("pending");
      }
    } catch (err) {
      const errorData = err.response?.data;
      if (errorData && !errorData.canApply) {
        // Show detailed error message for low match score
        alert(`${errorData.message}\n\nSuggestions:\n${errorData.suggestions?.join('\n') || ''}`);
      } else {
        alert(err.response?.data?.message || "Failed to apply");
      }
    } finally {
      setApplying(false);
    }
  };

  const handleOpenChat = async () => {
    try {
      // Find the user's application for this job
      const applicationsResponse = await api.get('/applications/user');
      const application = applicationsResponse.data.find(app => app.job._id === id);
      
      if (application) {
        navigate(`/chat/application/${application._id}`);
      } else {
        alert("No application found for this job");
      }
    } catch (error) {
      console.error("Error opening chat:", error);
      // Fallback to legacy route
      navigate(`/chat/job/${id}`);
    }
  };

  const formatSalary = (job) => {
    if (job.salaryRange && job.salaryRange.min && job.salaryRange.max) {
      return `${job.salaryRange.min.toLocaleString()}-${job.salaryRange.max.toLocaleString()} ${job.salaryRange.currency}`;
    }
    return job.salary || "Salary not disclosed";
  };

  const getCompanyName = (job) => {
    return job.companyName || job.company || job.employer?.companyProfile?.companyName || job.employer?.name || "Company";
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

  const renderApplicationButton = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    
    if (!user || user.role !== "jobseeker") {
      return null;
    }

    if (checkingEligibility) {
      return (
        <button
          disabled
          className="px-8 py-3 bg-neutral-600 rounded-xl font-semibold text-neutral-400 cursor-not-allowed"
        >
          Checking eligibility...
        </button>
      );
    }

    if (!eligibility) {
      return (
        <button
          onClick={handleApply}
          disabled={applying}
          className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-neutral-600 disabled:to-neutral-700 rounded-xl font-semibold transition-all transform hover:scale-105 disabled:scale-100"
        >
          {applying ? "Applying..." : "Apply Now"}
        </button>
      );
    }

    if (eligibility.reason === "already_applied") {
      return (
        <div className="text-center space-y-3">
          <button
            disabled
            className="px-8 py-3 bg-green-600/20 text-green-300 border border-green-500/30 rounded-xl font-semibold cursor-not-allowed"
          >
            ✓ Already Applied
          </button>
          
          {/* Show chat button if application is shortlisted */}
          {applicationStatus === "shortlisted" && (
            <div>
              <button
                onClick={handleOpenChat}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold transition-all transform hover:scale-105 flex items-center gap-2 mx-auto"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Chat with Employer
              </button>
              <p className="text-sm text-green-400 mt-2">
                🎉 Your application has been shortlisted!
              </p>
            </div>
          )}
          
          {applicationStatus === "pending" && (
            <p className="text-sm text-neutral-400">
              Application status: Pending review
            </p>
          )}
          
          {applicationStatus === "rejected" && (
            <p className="text-sm text-red-400">
              Application status: Not selected
            </p>
          )}
        </div>
      );
    }

    if (eligibility.reason === "low_match_score") {
      return (
        <div className="text-center">
          <button
            disabled
            className="px-8 py-3 bg-red-600/20 text-red-300 border border-red-500/30 rounded-xl font-semibold cursor-not-allowed mb-3"
          >
            Cannot Apply - Low Match Score
          </button>
          <div className="text-sm text-neutral-400">
            <p className="mb-2">{eligibility.message}</p>
            <div className="bg-neutral-800/50 p-4 rounded-xl">
              <p className="font-medium mb-2">Suggestions to improve your profile:</p>
              <ul className="text-left space-y-1">
                {eligibility.suggestions?.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      );
    }

    return (
      <button
        onClick={handleApply}
        disabled={applying}
        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-neutral-600 disabled:to-neutral-700 rounded-xl font-semibold transition-all transform hover:scale-105 disabled:scale-100"
      >
        {applying ? "Applying..." : "Apply Now"}
      </button>
    );
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-neutral-400">Loading job details...</p>
          </div>
        </div>
      </>
    );
  }

  if (!job) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Job not found</h2>
            <button
              onClick={() => navigate("/jobs")}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl"
            >
              Back to Jobs
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 p-4 text-white">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-neutral-400 hover:text-white mb-4 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
          </div>

          {/* Job Header */}
          <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-8 rounded-2xl border border-neutral-700/50 mb-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
                <p className="text-xl text-neutral-300 mb-4">
                  {getCompanyName(job)} • {job.location}
                </p>
                
                <div className="flex flex-wrap gap-3 mb-4">
                  <span className="px-4 py-2 bg-blue-600/20 text-blue-300 rounded-full border border-blue-500/30">
                    {job.jobType || "Full-time"}
                  </span>
                  <span className="px-4 py-2 bg-green-600/20 text-green-300 rounded-full border border-green-500/30">
                    {job.experienceLevel || "Mid Level"}
                  </span>
                  <span className="px-4 py-2 bg-purple-600/20 text-purple-300 rounded-full border border-purple-500/30">
                    {formatSalary(job)}
                  </span>
                </div>

                {/* Match Score Display */}
                {job.matchScore !== undefined && (
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${getMatchScoreBg(job.matchScore)} mb-4`}>
                    <span className={`font-bold ${getMatchScoreColor(job.matchScore)}`}>
                      {job.matchScore}% Match
                    </span>
                    {job.matchCategory && (
                      <span className="text-neutral-300 text-sm">• {job.matchCategory.category}</span>
                    )}
                  </div>
                )}
              </div>

              {job.employer?.profile?.avatar && (
                <img
                  src={job.employer.profile.avatar}
                  alt="Company logo"
                  className="w-20 h-20 rounded-xl object-cover border border-neutral-600"
                />
              )}
            </div>

            <div className="flex items-center justify-between">
              <p className="text-neutral-400">
                Posted {new Date(job.createdAt).toLocaleDateString()}
              </p>
              
              <div className="text-center">
                {renderApplicationButton()}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Job Description */}
              <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
                <h2 className="text-xl font-bold mb-4">Job Description</h2>
                <div className="text-neutral-300 whitespace-pre-wrap leading-relaxed">
                  {job.description}
                </div>
              </div>

              {/* Matching Skills */}
              {job.matchDetails && job.matchDetails.matchedSkills && job.matchDetails.matchedSkills.length > 0 && (
                <div className="bg-gradient-to-br from-green-800/20 to-green-900/20 backdrop-blur-sm p-6 rounded-2xl border border-green-700/30">
                  <h2 className="text-xl font-bold mb-4 text-green-300">Your Matching Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {job.matchDetails.matchedSkills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-2 bg-green-600/20 text-green-300 rounded-full text-sm border border-green-500/30"
                      >
                        ✓ {skill}
                      </span>
                    ))}
                  </div>
                  <p className="text-green-400 text-sm mt-3">
                    You have {job.matchDetails.skillsOverlap} out of {job.matchDetails.totalJobSkills} required skills
                  </p>
                </div>
              )}

              {/* Screening Questions */}
              {job.criteriaQuestions && job.criteriaQuestions.length > 0 && (
                <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
                  <h2 className="text-xl font-bold mb-4">Screening Questions</h2>
                  <div className="space-y-3">
                    {job.criteriaQuestions.map((question, index) => (
                      <div key={index} className="p-4 bg-neutral-900/50 rounded-xl border border-neutral-600">
                        <p className="text-neutral-300">{question.question}</p>
                        {question.required && (
                          <span className="text-red-400 text-sm">* Required</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Required Skills */}
              {job.skillsRequired && job.skillsRequired.length > 0 && (
                <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
                  <h3 className="text-lg font-bold mb-4">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skillsRequired.map((skill, index) => {
                      const isMatched = job.matchDetails?.matchedSkills?.includes(skill);
                      return (
                        <span
                          key={index}
                          className={`px-3 py-2 rounded-full text-sm border ${
                            isMatched
                              ? "bg-green-600/20 text-green-300 border-green-500/30"
                              : "bg-neutral-700/50 text-neutral-300 border-neutral-600/50"
                          }`}
                        >
                          {isMatched && "✓ "}{skill}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Company Info */}
              {job.employer && (
                <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
                  <h3 className="text-lg font-bold mb-4">About the Company</h3>
                  <div className="space-y-3">
                    <p className="text-neutral-300">{getCompanyName(job)}</p>
                    {job.employer.companyProfile?.details && (
                      <p className="text-neutral-400 text-sm">
                        {job.employer.companyProfile.details}
                      </p>
                    )}
                    <button
                      onClick={() => navigate(`/company/${job.employer._id}`)}
                      className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
                    >
                      View Company Profile →
                    </button>
                  </div>
                </div>
              )}

              {/* Job Stats */}
              <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
                <h3 className="text-lg font-bold mb-4">Job Details</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Job Type:</span>
                    <span className="text-neutral-300">{job.jobType || "Full-time"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Experience:</span>
                    <span className="text-neutral-300">{job.experienceLevel || "Mid Level"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Location:</span>
                    <span className="text-neutral-300">{job.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Salary:</span>
                    <span className="text-green-400">{formatSalary(job)}</span>
                  </div>
                  {job.matchScore !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Your Match:</span>
                      <span className={getMatchScoreColor(job.matchScore)}>{job.matchScore}%</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}