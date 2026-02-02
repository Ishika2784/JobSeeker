import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import Navbar from "../components/Navbar";
import JobCard from "../components/JobCard";
import api from "../services/api";

export default function PublicJobs() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, loading } = useUser();

  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || "",
    search: searchParams.get('search') || "",
  });

  /* ================= REDIRECT AUTHENTICATED USERS ================= */
  useEffect(() => {
    // If user is authenticated and is a jobseeker, redirect to protected jobs page
    if (!loading && isAuthenticated && user?.role === 'jobseeker') {
      const currentParams = new URLSearchParams(window.location.search);
      const queryString = currentParams.toString();
      const targetUrl = queryString ? `/jobs?${queryString}` : '/jobs';
      navigate(targetUrl, { replace: true });
    }
  }, [isAuthenticated, loading, user, navigate]);

  /* ================= FETCH JOBS ================= */
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setJobsLoading(true);
        setError(null);
        
        // Build query parameters
        const params = new URLSearchParams();
        if (filters.category) params.append('category', filters.category);
        if (filters.search) params.append('search', filters.search);
        
        const queryString = params.toString();
        
        // Use public endpoint if not authenticated, otherwise use authenticated endpoint
        let endpoint;
        if (isAuthenticated) {
          endpoint = queryString ? `/jobs/all?${queryString}` : '/jobs/all';
        } else {
          endpoint = queryString ? `/jobs/public?${queryString}` : '/jobs/public';
        }
        
        const jobsRes = await api.get(endpoint);
        setJobs(jobsRes.data);
      } catch (err) {
        console.error("Fetch jobs error:", err);
        setError(err.response?.data?.message || "Failed to load jobs");
      } finally {
        setJobsLoading(false);
      }
    };

    if (!loading) {
      fetchJobs();
    }
  }, [filters.category, filters.search, isAuthenticated, loading]);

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

  /* ================= HANDLE JOB CLICK ================= */
  const handleJobClick = (jobId) => {
    if (!isAuthenticated) {
      // Store intended destination and redirect to login
      sessionStorage.setItem('redirectAfterLogin', `/jobs/${jobId}`);
      navigate('/login');
      return;
    }
    
    navigate(`/jobs/${jobId}`);
  };

  /* ================= HANDLE APPLY ================= */
  const handleApply = async (job) => {
    if (!isAuthenticated) {
      // Store intended destination and redirect to login
      sessionStorage.setItem('redirectAfterLogin', `/jobs/${job._id}`);
      navigate('/login');
      return;
    }

    if (user.role !== 'jobseeker') {
      alert('Only job seekers can apply for jobs');
      return;
    }

    try {
      const res = await api.post(`/applications/apply/${job._id}`);
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to apply");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {filters.category ? `${filters.category} Jobs` : 'Browse Jobs'}
          </h1>
          <p className="text-gray-600">
            Discover amazing job opportunities. Sign in to apply and get personalized recommendations.
          </p>
        </div>

        {/* Auth CTA for non-authenticated users */}
        {!isAuthenticated && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                  Get the Full Experience
                </h3>
                <p className="text-blue-700">
                  Sign in to apply for jobs, save favorites, and get personalized recommendations based on your skills.
                </p>
              </div>
              <div className="flex gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        {(filters.category || filters.search) && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              {filters.category && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  Category: {filters.category}
                </span>
              )}
              {filters.search && (
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                  Search: {filters.search}
                </span>
              )}
              <button
                onClick={() => {
                  setFilters({ category: "", search: "" });
                  navigate('/jobs');
                }}
                className="px-3 py-1 text-gray-600 hover:text-gray-800 text-sm underline"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}

        {/* Jobs Grid */}
        {jobsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-4 w-2/3"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="text-red-600 mb-4">
              <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-semibold">Error Loading Jobs</h3>
              <p className="text-gray-600 mt-2">{error}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4">
              <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
              </svg>
              <h3 className="text-lg font-semibold">No Jobs Found</h3>
              <p className="text-gray-600 mt-2">
                {filters.category || filters.search 
                  ? 'Try adjusting your search criteria or browse all jobs.'
                  : 'No jobs are currently available. Check back later for new opportunities.'
                }
              </p>
            </div>
            {(filters.category || filters.search) && (
              <button
                onClick={() => {
                  setFilters({ category: "", search: "" });
                  navigate('/jobs');
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Browse All Jobs
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onApply={() => handleApply(job)}
                onClick={() => handleJobClick(job._id)}
                showApplyButton={isAuthenticated && user?.role === 'jobseeker'}
                showMatchScore={isAuthenticated && user?.role === 'jobseeker'}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}