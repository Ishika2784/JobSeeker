import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import customStyles from "../custom/customStyle";

export default function EmployerHome() {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <div className={customStyles.layout.centerPage}>
        <div className={customStyles.card.login}>
          
          {/* ================= HEADING ================= */}
          <h1 className={customStyles.heading.title}>
            Welcome Employer 👔
          </h1>

          <p
            style={{
              color: "#9ca3af",
              marginTop: "10px",
              marginBottom: "30px",
              fontSize: "15px",
              textAlign: "center",
              lineHeight: "1.6",
            }}
          >
            Post jobs, manage applicants, and hire faster with{" "}
            <span style={{ color: "#3b82f6", fontWeight: "600" }}>
              JobSeeker Portal
            </span>
            .
          </p>

          {/* ================= DASHBOARD BUTTONS ================= */}
          <div className="flex flex-col gap-4 w-full">

            <button
              onClick={() => navigate("/create-job")}
              className={customStyles.button.primary}
            >
              📌 Post a New Job
            </button>

            <button
              onClick={() => navigate("/employer/jobs")}
              className={customStyles.button.primary}
            >
              📂 Manage Posted Jobs
            </button>

            <button
              onClick={() => navigate("/employer/jobs")}
              className={customStyles.button.primary}
            >
              👥 View Applicants
            </button>

            <button
              onClick={() => navigate("/chat")}
              className={customStyles.button.primary}
            >
              💬 Messages
            </button>

            {/* ✅ Profile Button */}
            <button
              onClick={() => navigate("/employer/profile")}
              className={customStyles.button.primary}
            >
              🏢 Company Profile
            </button>
          </div>

          {/* ================= INSIGHT BOX ================= */}
          <div
            style={{
              marginTop: "35px",
              padding: "18px",
              borderRadius: "14px",
              background: "rgba(59,130,246,0.08)",
              border: "1px solid rgba(59,130,246,0.25)",
              textAlign: "center",
            }}
          >
            <h3
              style={{
                fontSize: "14px",
                fontWeight: "700",
                color: "white",
              }}
            >
              📊 Hiring Insight
            </h3>

            <p
              style={{
                fontSize: "13px",
                color: "#9ca3af",
                marginTop: "8px",
                lineHeight: "1.5",
              }}
            >
              Employers who respond quickly receive{" "}
              <span style={{ color: "white", fontWeight: "600" }}>
                2× more quality applicants
              </span>
              .
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
