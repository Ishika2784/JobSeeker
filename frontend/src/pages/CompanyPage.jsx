import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function CompanyPage() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);

  useEffect(() => {
    api.get(`/users/company/${id}`).then((res) => {
      setCompany(res.data);
    });
  }, [id]);

  if (!company) {
    return (
      <p className="text-center text-gray-400 mt-10">
        Loading company...
      </p>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-neutral-950 text-white p-10">
        <div className="max-w-4xl mx-auto bg-neutral-900 rounded-2xl p-10 border border-white/10 shadow-xl">

          {/* Logo */}
          <img
            src={
              company.profile.avatar
                ? `http://localhost:5000${company.profile.avatar}`
                : "https://cdn-icons-png.flaticon.com/512/5968/5968705.png"
            }
            alt="logo"
            className="w-28 h-28 rounded-xl border-4 border-purple-500 object-cover"
          />

          {/* Name */}
          <h1 className="text-4xl font-extrabold mt-6">
            {company.companyProfile.companyName}

            {company.companyProfile.verified && (
              <span className="ml-4 px-3 py-1 bg-blue-600 text-sm rounded-full">
                ✔ Verified
              </span>
            )}
          </h1>

          {/* About */}
          <p className="text-gray-400 mt-4">
            {company.companyProfile.details}
          </p>

          {/* Recruitment Info */}
          <h2 className="text-xl font-bold mt-8">
            Recruitment Info
          </h2>

          <p className="text-gray-300 mt-2">
            {company.companyProfile.recruitmentInfo}
          </p>
        </div>
      </div>
    </>
  );
}
