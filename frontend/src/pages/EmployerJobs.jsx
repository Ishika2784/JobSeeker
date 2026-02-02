import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import EditJobModal from "../components/EditJobModal";
import { useEmployerJobs } from "../hooks/useEmployerJobs";

export default function EmployerJobs() {
  const navigate = useNavigate();
  const [editingJob, setEditingJob] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Use React Query hook for employer jobs
  const { 
    data: jobs = [], 
    isLoading: loading, 
    error,
    refetch 
  } = useEmployerJobs();

  const formatSalary = (job) => {
    if (job.salaryRange && job.salaryRange.min && job.salaryRange.max) {
      return `${job.salaryRange.min.toLocaleString()}-${job.salaryRange.max.toLocaleString()} ${job.salaryRange.currency}`;
    }
    return job.salary || "Salary not disclosed";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active": return "bg-green-600/20 text-green-300 border-green-500/30";
      case "closed": return "bg-red-600/20 text-red-300 border-red-500/30";
      case "draft": return "bg-yellow-600/20 text-yellow-300 border-yellow-500/30";
      default: return "bg-neutral-600/20 text-neutral-300 border-neutral-500/30";
    }
  };

  const handleEditJob = (job) => {
    setEditingJob(job);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingJob(null);
  };

  const handleJobUpdateSuccess = (updatedJob) => {
    console.log('Job updated successfully:', updatedJob.title);
    // The React Query hook will automatically update the UI
    // No manual state updates needed
  };

  // Handle error state
  if (error) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 p-4 text-white">
          <div className="max-w-6xl mx-auto">
            <div className="text-center py-12">
              <div className="text-6xl mb-4">⚠️</div>
              <h3 className="text-xl font-semibold mb-2">Failed to Load Jobs</h3>
              <p className="text-neutral-400 mb-6">
                {error.response?.data?.message || "Unable to fetch your job listings"}
              </p>
              <button
                onClick={() => refetch()}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-semibold transition-colors"
              >
                Try Again
              </button>
            </div>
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
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Your Job Postings
              </h1>
              <p className="text-neutral-400">Manage and track your job listings</p>
            </div>
            <button
              onClick={() => navigate("/create-job")}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold transition-all transform hover:scale-105"
            >
              + Post New Job
            </button>
          </div>

          {loading && (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-neutral-400">Loading your jobs...</p>
            </div>
          )}

          <div className="grid gap-6">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50 hover:border-neutral-600/50 transition-all"
              >
                <div className="flex flex-col lg:flex-row justify-between gap-6">
                  {/* Job Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-2xl font-bold mb-1">{job.title}</h2>
                        <p className="text-neutral-300">
                          {job.companyName || job.company} • {job.location}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm border ${getStatusColor(job.status || "active")}`}>
                        {(job.status || "active").toUpperCase()}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-sm border border-blue-500/30">
                        {job.jobType || "Full-time"}
                      </span>
                      <span className="px-3 py-1 bg-green-600/20 text-green-300 rounded-full text-sm border border-green-500/30">
                        {job.experienceLevel || "Mid Level"}
                      </span>
                      <span className="px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full text-sm border border-purple-500/30">
                        {formatSalary(job)}
                      </span>
                    </div>

                    <p className="text-neutral-400 text-sm mb-4 line-clamp-2">
                      {job.description}
                    </p>

                    {job.skillsRequired && job.skillsRequired.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm text-neutral-300 mb-2">Required Skills:</p>
                        <div className="flex flex-wrap gap-1">
                          {job.skillsRequired.slice(0, 5).map((skill, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-neutral-700 text-neutral-300 rounded text-xs"
                            >
                              {skill}
                            </span>
                          ))}
                          {job.skillsRequired.length > 5 && (
                            <span className="px-2 py-1 bg-neutral-700 text-neutral-400 rounded text-xs">
                              +{job.skillsRequired.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-sm text-neutral-500">
                      <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                      {job.updatedAt && job.updatedAt !== job.createdAt && (
                        <span>• Updated {new Date(job.updatedAt).toLocaleDateString()}</span>
                      )}
                      {job.criteriaQuestions && job.criteriaQuestions.length > 0 && (
                        <span>• {job.criteriaQuestions.length} screening questions</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-3 min-w-[200px]">
                    <button
                      onClick={() => navigate(`/applicants/${job._id}`)}
                      className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      View Applicants
                    </button>
                    <button
                      onClick={() => navigate(`/jobs/${job._id}`)}
                      className="bg-neutral-700 hover:bg-neutral-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleEditJob(job)}
                      className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Edit Job
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {!loading && jobs.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-xl font-semibold mb-2">No jobs posted yet</h3>
              <p className="text-neutral-400 mb-6">
                Start attracting top talent by posting your first job listing.
              </p>
              <button
                onClick={() => navigate("/create-job")}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold transition-all transform hover:scale-105"
              >
                Post Your First Job
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Job Modal */}
      <EditJobModal
        job={editingJob}
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        onSuccess={handleJobUpdateSuccess}
      />
    </>
  );
}