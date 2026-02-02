import { useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function EmployerProfile() {
  const storedUser = JSON.parse(localStorage.getItem("user"));

  const [user, setUser] = useState(storedUser);

  const [companyName, setCompanyName] = useState(
    user?.companyProfile?.companyName || ""
  );

  const [details, setDetails] = useState(
    user?.companyProfile?.details || ""
  );

  const [recruitmentInfo, setRecruitmentInfo] = useState(
    user?.companyProfile?.recruitmentInfo || ""
  );

  const verified = user?.companyProfile?.verified;

  /* Upload Logo */
  const [logoFile, setLogoFile] = useState(null);

  /* ================= SAVE COMPANY PROFILE ================= */
  const handleSave = async () => {
    try {
      const res = await api.put("/users/profile", {
        companyName,
        details,
        recruitmentInfo,
      });

      alert("✅ Employer Profile Updated!");

      localStorage.setItem("user", JSON.stringify(res.data.user));
      setUser(res.data.user);
    } catch {
      alert("❌ Failed to update employer profile");
    }
  };

  /* ================= UPLOAD COMPANY LOGO ================= */
  const handleUploadLogo = async () => {
    try {
      const formData = new FormData();

      if (logoFile) formData.append("avatar", logoFile);

      const res = await api.post("/users/upload", formData);

      alert("✅ Company Logo Uploaded!");

      localStorage.setItem("user", JSON.stringify(res.data.user));
      setUser(res.data.user);
    } catch {
      alert("❌ Logo upload failed");
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-neutral-950 text-white p-10">
        <div className="max-w-4xl mx-auto bg-neutral-900/70 border border-white/10 rounded-2xl p-10 shadow-xl">

          {/* ================= HEADER PREVIEW ================= */}
          <div className="flex items-center gap-6 mb-10">
            {/* Company Logo Preview */}
            <img
              src={
                user?.profile?.avatar
                  ? `http://localhost:5000${user.profile.avatar}`
                  : "https://cdn-icons-png.flaticon.com/512/5968/5968705.png"
              }
              alt="company-logo"
              className="w-24 h-24 rounded-2xl border-4 border-purple-500 object-cover"
            />

            <div>
              <h1 className="text-3xl font-extrabold flex items-center gap-3">
                {companyName || "Your Company"}

                {/* Verified Badge */}
                {verified && (
                  <span className="px-3 py-1 bg-blue-600 rounded-full text-xs">
                    ✔ Verified Employer
                  </span>
                )}
              </h1>

              <p className="text-gray-400 text-sm mt-1">
                Employer Recruitment Dashboard
              </p>
            </div>
          </div>

          {/* ================= COMPANY NAME ================= */}
          <label className="text-sm text-gray-300">
            Company Name
          </label>

          <input
            className="w-full mt-2 p-4 rounded-xl bg-neutral-800 border border-white/10"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Amazon, Google..."
          />

          {/* ================= COMPANY DETAILS ================= */}
          <label className="block mt-6 text-sm text-gray-300">
            About Company
          </label>

          <textarea
            className="w-full mt-2 p-4 rounded-xl bg-neutral-800 border border-white/10"
            rows="4"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe your company..."
          />

          {/* ================= RECRUITMENT INFO ================= */}
          <label className="block mt-6 text-sm text-gray-300">
            Recruitment Requirements
          </label>

          <textarea
            className="w-full mt-2 p-4 rounded-xl bg-neutral-800 border border-white/10"
            rows="3"
            value={recruitmentInfo}
            onChange={(e) => setRecruitmentInfo(e.target.value)}
            placeholder="Hiring process, job requirements..."
          />

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="w-full mt-8 py-4 rounded-xl bg-purple-600 hover:bg-purple-700 transition font-semibold"
          >
            Save Company Profile ✅
          </button>

          {/* ================= LOGO UPLOAD SECTION ================= */}
          <div className="mt-12 border-t border-white/10 pt-8">
            <h2 className="text-xl font-bold mb-6">
              Upload Company Logo
            </h2>

            <label className="block text-sm text-gray-300">
              Choose Logo Image
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files[0])}
              className="mt-2"
            />

            <button
              onClick={handleUploadLogo}
              className="w-full mt-6 py-4 rounded-xl bg-green-600 hover:bg-green-700 transition font-semibold"
            >
              Upload Logo 🏢
            </button>
          </div>

          {/* ================= COMPANY PROFILE PREVIEW CARD ================= */}
          <div className="mt-14 bg-neutral-950/60 border border-white/10 rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold mb-4">
              Public Company Preview 🌍
            </h2>

            <p className="text-gray-400 text-sm mb-3">
              This is how job seekers will see your company:
            </p>

            <div className="p-6 rounded-xl bg-neutral-900 border border-white/10">
              <h3 className="text-xl font-semibold">
                {companyName || "Company Name"}
              </h3>

              <p className="text-gray-400 mt-2">
                {details || "Company description will appear here..."}
              </p>

              <p className="text-purple-400 mt-4 text-sm font-semibold">
                Hiring Info:
              </p>

              <p className="text-gray-300 text-sm">
                {recruitmentInfo ||
                  "Recruitment requirements will appear here..."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
