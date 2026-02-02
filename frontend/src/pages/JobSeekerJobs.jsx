import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import JobCard from "../components/JobCard";
import ExternalJobSearch from "../components/ExternalJobSearch";
import ExternalJobCard from "../components/ExternalJobCard";
import { useExternalJobSearch } from "../hooks/useExternalJobs";
import api from "../services/api";

export default function JobSeekerJobs() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState({});
  const [savedJobs, setSavedJobs] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("internal"); // "internal" or "external"
  const [externalFilters, setExternalFilters] = useState({
    query: "",
    location: "",
    remote: false,
  });
  const [filters, setFilters] = useState({
    jobType: "",
    experienceLevel: "",
    location: "",
    skills: "",
    category: searchParams.get('category') || "",
    search: searchParams.get('search') || "",
  });

  // External jobs search
  const { 
    data: externalJobsData, 
    isLoading: externalLoading, 
    error: externalError 
  } = useExternalJobSearch(
    { ...externalFilters, page: 1, limit: 12 }, 
    { enabled: activeTab === "external" }
  );

  /* ================= FETCH JOBS ================= */
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        // Build query parameters
        const params = new URLSearchParams();
        if (filters.category) params.append('category', filters.category);
        if (filters.search) params.append('search', filters.search);
        
        const queryString = params.toString();
        const endpoint = queryString ? `/jobs/all?${queryString}` : '/jobs/all';
        
        const jobsRes = await api.get(endpoint);
        setJobs(jobsRes.data);
        setApplications({});
      } catch (err) {
        console.error("Fetch jobs error:", err);
        alert(err.response?.data?.message || "Failed to load jobs");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [filters.category, filters.search]);

  // Handle URL parameter changes
  useEffect(() => {
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    
    setFilters(prev => ({
      ...prev,
      category: category || "",
      search: search || "",
    }));
  }, [searchParams]);

  /* ================= APPLY JOB ================= */
  const handleApply = async (job) => {
    try {
      const res = await api.post(`/applications/apply/${job._id}`);

      alert(res.data.message);

      setApplications((prev) => ({
        ...prev,
        [job._id]: "applied",
      }));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to apply");
    }
  };

  /* ================= SAVE JOB ⭐ ================= */
  const handleSaveJob = async (jobId) => {
    try {
      const res = await api.post(`/users/save-job/${jobId}`);

      alert(res.data.message);

      setSavedJobs((prev) => ({
        ...prev,
        [jobId]: true,
      }));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save job");
    }
  };

  /* ================= VIEW JOB DETAILS ================= */
  const handleJobClick = (job) => {
    navigate(`/jobs/${job._id}`);
  };

  /* ================= FILTER JOBS ================= */
  const filteredJobs = jobs.filter((job) => {
    if (filters.jobType && job.jobType !== filters.jobType) return false;
    if (filters.experienceLevel && job.experienceLevel !== filters.experienceLevel) return false;
    if (filters.location && !job.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
    if (filters.skills && job.skillsRequired && !job.skillsRequired.some(skill => 
      skill.toLowerCase().includes(filters.skills.toLowerCase())
    )) return false;
    return true;
  });

  const handleExternalJobSearch = (newFilters) => {
    setExternalFilters(newFilters);
  };

  const handleExternalJobApply = (job) => {
    // Analytics tracking for external job applications
    console.log('User applied to external job:', job.title, 'at', job.company);
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-neutral-400">Loading jobs...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 p-4 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Discover Your Next Opportunity
            </h1>
            <p className="text-neutral-400">Find jobs that match your skills and aspirations</p>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="bg-neutral-800/50 backdrop-blur-sm p-1 rounded-2xl border border-neutral-700/50">
              <button
                onClick={() => setActiveTab("internal")}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "internal"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-700/50"
                }`}
              >
                Company Jobs ({jobs.length})
              </button>
              <button
                onClick={() => setActiveTab("external")}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === "external"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-neutral-400 hover:text-white hover:bg-neutral-700/50"
                }`}
              >
                Jobs from Web
              </button>
            </div>
          </div>

          {/* Internal Jobs Tab */}
          {activeTab === "internal" && (
            <>
              {/* Filters */}
              <div className="bg-neutral-800/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <select
                    value={filters.jobType}
                    onChange={(e) => setFilters({ ...filters, jobType: e.target.value })}
                    className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option value="">All Job Types</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                    <option value="Remote">Remote</option>
                  </select>

                  <select
                    value={filters.experienceLevel}
                    onChange={(e) => setFilters({ ...filters, experienceLevel: e.target.value })}
                    className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  >
                    <option value="">All Experience Levels</option>
                    <option value="Entry Level">Entry Level</option>
                    <option value="Mid Level">Mid Level</option>
                    <option value="Senior Level">Senior Level</option>
                    <option value="Executive">Executive</option>
                  </select>

                  <input
                    type="text"
                    placeholder="Location"
                    value={filters.location}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                    className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />

                  <input
                    type="text"
                    placeholder="Skills (e.g. React, Node.js)"
                    value={filters.skills}
                    onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
                    className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Job Results */}
              <div className="mb-6">
                <p className="text-neutral-400">
                  Showing {filteredJobs.length} of {jobs.length} jobs
                </p>
              </div>

              {/* Jobs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredJobs.map((job) => {
                  const status = applications[job._id];
                  const saved = savedJobs[job._id];

                  return (
                    <div key={job._id} className="relative">
                      <JobCard
                        job={job}
                        onApply={status ? null : handleApply}
                        onClick={() => handleJobClick(job)}
                      />
                      
                      {/* Status Overlay */}
                      {status && (
                        <div className="absolute top-4 right-4 px-3 py-1 bg-green-600 text-white rounded-full text-xs font-medium">
                          Applied
                        </div>
                      )}

                      {/* Save Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSaveJob(job._id);
                        }}
                        className={`absolute top-4 left-4 p-2 rounded-full transition-colors ${
                          saved 
                            ? "bg-yellow-500 text-white" 
                            : "bg-neutral-700/80 text-neutral-300 hover:bg-yellow-500 hover:text-white"
                        }`}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                        </svg>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* No Jobs */}
              {filteredJobs.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-semibold mb-2">No jobs found</h3>
                  <p className="text-neutral-400">
                    {jobs.length === 0 
                      ? "No jobs are available right now. Check back later!" 
                      : "Try adjusting your filters to see more results."
                    }
                  </p>
                </div>
              )}
            </>
          )}

          {/* External Jobs Tab */}
          {activeTab === "external" && (
            <>
              {/* External Job Search */}
              <ExternalJobSearch 
                onSearch={handleExternalJobSearch} 
                initialFilters={externalFilters}
              />

              {/* External Jobs Results */}
              {externalLoading && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {[...Array(6)].map((_, index) => (
                    <div key={index} className="bg-neutral-800/50 rounded-2xl p-6 animate-pulse">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-12 h-12 bg-neutral-700 rounded-xl"></div>
                        <div className="flex-1">
                          <div className="h-5 bg-neutral-700 rounded mb-2"></div>
                          <div className="h-4 bg-neutral-700 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-neutral-700 rounded w-1/2"></div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 bg-neutral-700 rounded"></div>
                        <div className="h-3 bg-neutral-700 rounded w-5/6"></div>
                        <div className="h-3 bg-neutral-700 rounded w-4/6"></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {externalError && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">⚠️</div>
                  <h3 className="text-xl font-semibold mb-2">Search Failed</h3>
                  <p className="text-neutral-400 mb-4">
                    {externalError.message || 'Unable to fetch external jobs at the moment'}
                  </p>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-semibold transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {externalJobsData?.data?.jobs && (
                <>
                  <div className="mb-6">
                    <p className="text-neutral-400">
                      Showing {externalJobsData.data.jobs.length} external jobs
                      {externalJobsData.data.meta?.provider && (
                        <span className="ml-2 px-2 py-1 bg-blue-600/20 text-blue-300 rounded text-xs">
                          via {externalJobsData.data.meta.provider}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {externalJobsData.data.jobs.map((job, index) => (
                      <ExternalJobCard
                        key={`${job.id}-${index}`}
                        job={job}
                        onApply={handleExternalJobApply}
                      />
                    ))}
                  </div>

                  {/* View More External Jobs */}
                  <div className="text-center mt-8">
                    <button
                      onClick={() => navigate('/external-jobs', { 
                        state: { filters: externalFilters } 
                      })}
                      className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl font-semibold transition-all transform hover:scale-105"
                    >
                      View All External Jobs
                    </button>
                  </div>
                </>
              )}

              {!externalLoading && !externalError && (!externalJobsData?.data?.jobs || externalJobsData.data.jobs.length === 0) && (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🌐</div>
                  <h3 className="text-xl font-semibold mb-2">No External Jobs Found</h3>
                  <p className="text-neutral-400 mb-4">
                    Try searching with different keywords or locations
                  </p>
                  <div className="flex justify-center gap-4">
                    <button
                      onClick={() => handleExternalJobSearch({ query: 'software engineer', location: '', remote: false })}
                      className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg transition-colors"
                    >
                      Search Software Engineer
                    </button>
                    <button
                      onClick={() => handleExternalJobSearch({ query: 'remote', location: '', remote: true })}
                      className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg transition-colors"
                    >
                      Search Remote Jobs
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
