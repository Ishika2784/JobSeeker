import { useState } from "react";
import api from "../services/api"; // your axios instance

export default function Support() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async () => {
    try {
      await api.post("/support", { email, message });
      setSuccess("✅ Ticket submitted successfully!");
      setEmail("");
      setMessage("");
    } catch (err) {
      setSuccess("❌ Something went wrong!");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white px-8 py-16 flex justify-center items-center">
      <div className="max-w-xl w-full bg-neutral-900/70 border border-white/10 rounded-2xl p-10 shadow-xl">
        <h1 className="text-4xl font-extrabold text-green-400">
          Support Center
        </h1>

        <p className="mt-4 text-gray-400">
          Submit your issue and our team will contact you.
        </p>

        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your Email"
          className="w-full mt-6 px-4 py-3 rounded-xl bg-neutral-800 border border-white/10 outline-none"
        />

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your issue..."
          rows="4"
          className="w-full mt-4 px-4 py-3 rounded-xl bg-neutral-800 border border-white/10 outline-none"
        />

        <button
          onClick={handleSubmit}
          className="w-full mt-6 py-3 rounded-xl bg-green-500 hover:bg-green-600 transition font-semibold"
        >
          Submit Ticket →
        </button>

        {success && (
          <p className="mt-4 text-center text-gray-300">{success}</p>
        )}
      </div>
    </div>
  );
}
