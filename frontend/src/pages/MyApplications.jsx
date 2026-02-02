import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyApplications = async () => {
      try {
        const res = await api.get("/applications/my");
        setApplications(res.data);
      } catch (err) {
        alert(
          err.response?.data?.message ||
            "Failed to load applications"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyApplications();
  }, []);

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-neutral-900 p-8 text-white">
        <h1 className="text-3xl font-bold mb-6 text-center">
          My Applications
        </h1>

        {loading && (
          <p className="text-center text-gray-400">
            Loading applications...
          </p>
        )}

        {!loading && applications.length === 0 && (
          <p className="text-center text-gray-400">
            You haven’t applied to any jobs yet.
          </p>
        )}

        <div className="max-w-4xl mx-auto space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="bg-neutral-800 p-6 rounded-xl flex justify-between items-center"
            >
              {/* LEFT SIDE JOB INFO */}
              <div>
                <h2 className="text-xl font-semibold">
                  {app.job?.title}
                </h2>

                <p className="text-gray-400 text-sm">
                  {app.job?.company} • {app.job?.location}
                </p>

                <p className="text-gray-400 text-sm">
                  Salary: {app.job?.salary}
                </p>

                <p className="mt-3 text-sm">
                  Status:{" "}
                  <span className="capitalize font-medium text-blue-400">
                    {app.status}
                  </span>
                </p>
              </div>

              {/* RIGHT SIDE ACTIONS */}
              <div>
                {/* ✅ SHOW CHAT ONLY IF SHORTLISTED */}
                {app.status === "shortlisted" && (
                  <button
                    onClick={() =>
                      navigate(`/chat/${app._id}`)
                    }
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm"
                  >
                    Open Chat 💬
                  </button>
                )}

                {/* If not shortlisted */}
                {app.status !== "shortlisted" && (
                  <p className="text-gray-500 text-sm">
                    Chat locked 🔒
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
