import { useEffect, useState } from "react";
import api from "../services/api";

export default function AdminVerify() {
  const [employers, setEmployers] = useState([]);

  useEffect(() => {
    api.get("/admin/employers").then((res) => {
      setEmployers(res.data);
    });
  }, []);

  const verifyEmployer = async (id) => {
    await api.put(`/admin/verify/${id}`);
    alert("Employer Verified!");
  };

  return (
    <div className="p-10 text-white">
      <h1 className="text-3xl font-bold">Verify Employers</h1>

      {employers.map((e) => (
        <div key={e._id} className="p-4 bg-neutral-900 mt-4 rounded-xl">
          <p>{e.companyProfile.companyName}</p>

          <button
            onClick={() => verifyEmployer(e._id)}
            className="bg-blue-600 px-4 py-2 mt-2 rounded-lg"
          >
            Verify ✅
          </button>
        </div>
      ))}
    </div>
  );
}
