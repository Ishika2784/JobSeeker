import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function CreateJob() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    companyName: "",
    location: "",
    jobType: "Full-time",
    salaryRange: {
      min: "",
      max: "",
      currency: "USD",
    },
    experienceLevel: "Mid Level",
    description: "",
    skillsRequired: [],
    criteriaQuestions: [],
  });

  const [skillInput, setSkillInput] = useState("");
  const [questionInput, setQuestionInput] = useState("");
  const [loading, setLoading] = useState(false);

  const jobTypes = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];
  const experienceLevels = ["Entry Level", "Mid Level", "Senior Level", "Executive"];
  const currencies = ["USD", "EUR", "GBP", "INR", "CAD", "AUD"];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith("salaryRange.")) {
      const field = name.split(".")[1];
      setFormData({
        ...formData,
        salaryRange: {
          ...formData.salaryRange,
          [field]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const addSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !formData.skillsRequired.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        skillsRequired: [...formData.skillsRequired, skillInput.trim()],
      });
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skillsRequired: formData.skillsRequired.filter(skill => skill !== skillToRemove),
    });
  };

  const addQuestion = (e) => {
    e.preventDefault();
    if (questionInput.trim()) {
      setFormData({
        ...formData,
        criteriaQuestions: [
          ...formData.criteriaQuestions,
          {
            question: questionInput.trim(),
            type: "text",
            required: false,
          },
        ],
      });
      setQuestionInput("");
    }
  };

  const removeQuestion = (index) => {
    setFormData({
      ...formData,
      criteriaQuestions: formData.criteriaQuestions.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      // Clean up salary range - convert to numbers
      const cleanedData = {
        ...formData,
        salaryRange: {
          ...formData.salaryRange,
          min: formData.salaryRange.min ? Number(formData.salaryRange.min) : undefined,
          max: formData.salaryRange.max ? Number(formData.salaryRange.max) : undefined,
        },
      };

      await api.post("/jobs/create", cleanedData);

      alert("Job posted successfully!");
      navigate("/employer/jobs");
    } catch (err) {
      console.error("Create job error:", err);
      alert(
        err.response?.data?.message || "Failed to create job"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-900 p-4 text-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Post a New Job
            </h1>
            <p className="text-neutral-400">Create a compelling job posting to attract top talent</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-neutral-800/50 backdrop-blur-sm p-8 rounded-2xl border border-neutral-700/50 space-y-6">
            
            {/* Basic Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Job Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Senior Software Engineer"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full p-4 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Company Name *</label>
                <input
                  type="text"
                  name="companyName"
                  placeholder="Your company name"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                  className="w-full p-4 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Location *</label>
                <input
                  type="text"
                  name="location"
                  placeholder="e.g. San Francisco, CA"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="w-full p-4 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Job Type *</label>
                <select
                  name="jobType"
                  value={formData.jobType}
                  onChange={handleChange}
                  required
                  className="w-full p-4 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                >
                  {jobTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Experience Level *</label>
                <select
                  name="experienceLevel"
                  value={formData.experienceLevel}
                  onChange={handleChange}
                  required
                  className="w-full p-4 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                >
                  {experienceLevels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Salary Range */}
            <div>
              <label className="block text-sm font-medium mb-2 text-neutral-300">Salary Range (Optional)</label>
              <div className="grid grid-cols-3 gap-4">
                <input
                  type="number"
                  name="salaryRange.min"
                  placeholder="Min salary"
                  value={formData.salaryRange.min}
                  onChange={handleChange}
                  className="p-4 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
                <input
                  type="number"
                  name="salaryRange.max"
                  placeholder="Max salary"
                  value={formData.salaryRange.max}
                  onChange={handleChange}
                  className="p-4 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
                <select
                  name="salaryRange.currency"
                  value={formData.salaryRange.currency}
                  onChange={handleChange}
                  className="p-4 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                >
                  {currencies.map(currency => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Job Description */}
            <div>
              <label className="block text-sm font-medium mb-2 text-neutral-300">Job Description *</label>
              <textarea
                name="description"
                placeholder="Describe the role, responsibilities, and what makes this opportunity exciting..."
                value={formData.description}
                onChange={handleChange}
                rows={6}
                required
                className="w-full p-4 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none"
              />
            </div>

            {/* Skills Required */}
            <div>
              <label className="block text-sm font-medium mb-2 text-neutral-300">Required Skills</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Add a skill (e.g. React, Node.js)"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addSkill(e)}
                  className="flex-1 p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-medium transition-colors"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.skillsRequired.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-sm border border-blue-500/30"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="text-blue-300 hover:text-red-400 transition-colors"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Screening Questions */}
            <div>
              <label className="block text-sm font-medium mb-2 text-neutral-300">Screening Questions (Optional)</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="Add a screening question for candidates"
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addQuestion(e)}
                  className="flex-1 p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={addQuestion}
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 rounded-xl font-medium transition-colors"
                >
                  Add
                </button>
              </div>
              <div className="space-y-2">
                {formData.criteriaQuestions.map((question, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-xl border border-neutral-600"
                  >
                    <span className="text-sm">{question.question}</span>
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-neutral-600 disabled:to-neutral-700 p-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-[1.02] disabled:scale-100"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Posting Job...
                  </div>
                ) : (
                  "Post Job"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
