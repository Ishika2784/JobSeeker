import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Blog() {
  const [blogs, setBlogs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/blogs").then((res) => setBlogs(res.data));
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-white px-8 py-16">
      <h1 className="text-5xl font-extrabold text-center">
        Career <span className="text-purple-400">Blog</span>
      </h1>

      <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 mt-14">
        {blogs.map((b) => (
          <div
            key={b._id}
            onClick={() => navigate(`/blog/${b._id}`)}
            className="bg-neutral-900/70 p-8 rounded-2xl border border-white/10 shadow-lg hover:scale-105 transition cursor-pointer"
          >
            <h2 className="font-bold text-xl">{b.title}</h2>
            <p className="mt-3 text-gray-400">{b.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
