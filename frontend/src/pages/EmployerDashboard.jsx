import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import customStyles from "../custom/customStyle";

export default function EmployerDashboard() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <div className={customStyles.layout.centerPage}>
        <div className={customStyles.card.login}>
          
          {/* Heading */}
          <h1 className={customStyles.heading.title}>
            Employer Dashboard 📊
          </h1>

          <p
            style={{
              color: "#9ca3af",
              marginTop: "8px",
              marginBottom: "25px",
              textAlign: "center",
            }}
          >
            Manage your hiring, jobs, applicants, and communication in one place.
          </p>

          {/* Dashboard Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-neutral-900 border border-white/10 text-center">
              <h2 className="text-xl font-bold">12</h2>
              <p className="text-gray-400 text-sm">Jobs Posted</p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-900 border border-white/10 text-center">
              <h2 className="text-xl font-bold">45</h2>
              <p className="text-gray-400 text-sm">Applicants</p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-900 border border-white/10 text-center">
              <h2 className="text-xl font-bold">8</h2>
              <p className="text-gray-400 text-sm">Shortlisted</p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-900 border border-white/10 text-center">
              <h2 className="text-xl font-bold">5</h2>
              <p className="text-gray-400 text-sm">Messages</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-4">
            <button
              onClick={() => navigate("/create-job")}
              className={customStyles.button.primary}
            >
              ➕ Post New Job
            </button>

            <button
              onClick={() => navigate("/employer/jobs")}
              className={customStyles.button.primary}
            >
              📂 Manage Posted Jobs
            </button>

            <button
              onClick={() => navigate("/chat")}
              className={customStyles.button.primary}
            >
              💬 Open Messages
            </button>
          </div>

          {/* Insight Box */}
          <div
            style={{
              marginTop: "25px",
              padding: "15px",
              borderRadius: "12px",
              background: "rgba(168,85,247,0.08)",
              border: "1px solid rgba(168,85,247,0.25)",
              textAlign: "center",
            }}
          >
            <h3 style={{ fontSize: "14px", fontWeight: "600" }}>
              🚀 Hiring Tip
            </h3>
            <p style={{ fontSize: "13px", color: "#9ca3af", marginTop: "6px" }}>
              Posting jobs with detailed descriptions attracts better candidates.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
