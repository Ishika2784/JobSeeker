import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function BlogArticle() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);

  useEffect(() => {
    api.get(`/blogs/${id}`).then((res) => setBlog(res.data));
  }, [id]);

  if (!blog) return <p className="text-white">Loading...</p>;

  return (
    <div className="min-h-screen bg-neutral-950 text-white px-10 py-20">
      <div className="max-w-3xl mx-auto bg-neutral-900/70 p-10 rounded-2xl border border-white/10 shadow-xl">
        <h1 className="text-4xl font-extrabold">{blog.title}</h1>
        <p className="mt-6 text-gray-300 leading-relaxed">{blog.content}</p>
      </div>
    </div>
  );
}
