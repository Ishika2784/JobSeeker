import { useNavigate } from "react-router-dom";

export default function Companies() {
  const navigate = useNavigate();

  const companies = [
    {
      name: "Google",
      jobs: "120 Jobs Open",
      logo: "https://logo.clearbit.com/google.com",
    },
    {
      name: "Microsoft",
      jobs: "98 Jobs Open",
      logo: "https://logo.clearbit.com/microsoft.com",
    },
    {
      name: "Amazon",
      jobs: "150 Jobs Open",
      logo: "https://logo.clearbit.com/amazon.com",
    },
    {
      name: "Tesla",
      jobs: "45 Jobs Open",
      logo: "https://logo.clearbit.com/tesla.com",
    },
    {
      name: "Spotify",
      jobs: "32 Jobs Open",
      logo: "https://logo.clearbit.com/spotify.com",
    },
    {
      name: "Meta",
      jobs: "65 Jobs Open",
      logo: "https://logo.clearbit.com/meta.com",
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white px-8 py-16">
      <div className="max-w-6xl mx-auto text-center">
        <h1 className="text-5xl font-extrabold">
          Top <span className="text-blue-500">Companies</span>
        </h1>
        <p className="mt-4 text-gray-400">
          Browse real hiring companies with verified job openings.
        </p>
      </div>

      <div className="max-w-6xl mx-auto grid sm:grid-cols-2 md:grid-cols-3 gap-8 mt-14">
        {companies.map((c) => (
          <div
            key={c.name}
            className="bg-neutral-900/70 border border-white/10 rounded-2xl p-8 shadow-lg hover:scale-105 transition cursor-pointer"
            onClick={() => navigate("/jobs")}
          >
            {/* Logo */}
            <img
              src={c.logo}
              alt={c.name}
              className="w-16 h-16 rounded-xl bg-white p-2"
            />

            <h2 className="text-2xl font-bold mt-4">{c.name}</h2>
            <p className="mt-2 text-gray-400">{c.jobs}</p>

            <button className="mt-6 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 transition font-semibold">
              View Jobs →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
