import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function PublicProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    api.get(`/users/public/${id}`).then((res) => {
      setProfile(res.data);
    });
  }, [id]);

  if (!profile) return <p>Loading...</p>;

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-10">
      <div className="max-w-3xl mx-auto bg-neutral-900 p-10 rounded-2xl">
        {/* Avatar */}
        <img
          src={`http://localhost:5000${profile.profile.avatar}`}
          alt="avatar"
          className="w-28 h-28 rounded-full border-4 border-blue-500"
        />

        <h1 className="text-4xl font-bold mt-4">
          {profile.name}
        </h1>

        <p className="text-gray-400 mt-2">
          {profile.profile.bio}
        </p>

        <h2 className="mt-6 font-semibold">Skills</h2>
        <p className="text-gray-300">
          {profile.profile.skills.join(", ")}
        </p>

        {/* Resume */}
        {profile.profile.resume && (
          <a
            href={`http://localhost:5000${profile.profile.resume}`}
            target="_blank"
            className="text-blue-400 underline mt-4 block"
          >
            View Resume 📄
          </a>
        )}
      </div>
    </div>
  );
}
