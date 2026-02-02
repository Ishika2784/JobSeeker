import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function SavedJobs() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH SAVED JOBS ================= */
  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        const res = await api.get("/users/saved-jobs");
        setSavedJobs(res.data);
      } catch (err) {
        alert("Failed to load saved jobs");
      } finally {
        setLoading(false);
      }
    };

    fetchSavedJobs();
  }, []);

  /* ================= REMOVE JOB ================= */
  const handleRemove = async (jobId) => {
    try {
      const res = await api.delete(`/users/remove-job/${jobId}`);

      alert(res.data.message);

      // Update UI instantly
      setSavedJobs((prev) => prev.filter((job) => job._id !== jobId));
    } catch {
      alert("Failed to remove job");
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-neutral-950 text-white p-8">
        <h1 className="text-4xl font-extrabold text-center mb-10">
          ⭐ Saved Jobs
        </h1>

        {/* Loading */}
        {loading && (
          <p className="text-center text-gray-400">Loading saved jobs...</p>
        )}

        {/* No Saved Jobs */}
        {!loading && savedJobs.length === 0 && (
          <p className="text-center text-gray-400">
            You have not saved any jobs yet.
          </p>
        )}

        {/* Saved Jobs List */}
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
          {savedJobs.map((job) => (
            <div
              key={job._id}
              className="bg-neutral-900/70 border border-white/10 rounded-2xl p-6 shadow-lg hover:scale-[1.02] transition"
            >
              <h2 className="text-xl font-bold">{job.title}</h2>

              <p className="text-gray-400 text-sm mt-1">
                {job.company} • {job.location}
              </p>

              <p className="text-gray-400 text-sm mt-1">
                Salary: {job.salary}
              </p>

              {/* Remove Button */}
              <button
                onClick={() => handleRemove(job._id)}
                className="mt-5 px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 transition text-sm font-semibold"
              >
                Remove ❌
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
