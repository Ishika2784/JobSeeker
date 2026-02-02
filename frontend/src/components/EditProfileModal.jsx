import { useState, useRef } from "react";
import { useUpdateProfile, useUploadProfileImage, useUploadResume } from "../hooks/useProfile";

export default function EditProfileModal({ user, onClose, onUpdate }) {
  const [formData, setFormData] = useState({
    fullName: user.profile?.fullName || user.name || "",
    headline: user.profile?.headline || "",
    summary: user.profile?.summary || user.profile?.bio || "",
    location: user.profile?.location || "",
    website: user.profile?.website || "",
    linkedin: user.profile?.linkedin || "",
    github: user.profile?.github || "",
    skills: user.profile?.skills || [],
    experience: user.profile?.experience || [],
    education: user.profile?.education || [],
  });

  const [skillInput, setSkillInput] = useState("");
  const [activeTab, setActiveTab] = useState("basic");
  const [profileImage, setProfileImage] = useState(null);
  const [resume, setResume] = useState(null);
  const fileInputRef = useRef(null);
  const resumeInputRef = useRef(null);

  // React Query mutations
  const updateProfileMutation = useUpdateProfile();
  const uploadImageMutation = useUploadProfileImage();
  const uploadResumeMutation = useUploadResume();

  const loading = updateProfileMutation.isPending || 
                 uploadImageMutation.isPending || 
                 uploadResumeMutation.isPending;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()]
      }));
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const addExperience = () => {
    setFormData(prev => ({
      ...prev,
      experience: [...prev.experience, {
        title: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: ""
      }]
    }));
  };

  const updateExperience = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      experience: prev.experience.map((exp, i) => 
        i === index ? { ...exp, [field]: value } : exp
      )
    }));
  };

  const removeExperience = (index) => {
    setFormData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const addEducation = () => {
    setFormData(prev => ({
      ...prev,
      education: [...prev.education, {
        institution: "",
        degree: "",
        fieldOfStudy: "",
        startDate: "",
        endDate: "",
        current: false,
        grade: "",
        description: ""
      }]
    }));
  };

  const updateEducation = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.map((edu, i) => 
        i === index ? { ...edu, [field]: value } : edu
      )
    }));
  };

  const removeEducation = (index) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
    }
  };

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      setResume(file);
    } else {
      alert("Please select a PDF file for your resume.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Upload files first if they exist
      const uploadPromises = [];
      
      if (profileImage) {
        uploadPromises.push(uploadImageMutation.mutateAsync(profileImage));
      }
      
      if (resume) {
        uploadPromises.push(uploadResumeMutation.mutateAsync(resume));
      }

      // Wait for file uploads to complete
      if (uploadPromises.length > 0) {
        await Promise.all(uploadPromises);
      }

      // Update profile data
      await updateProfileMutation.mutateAsync(formData);
      
      // Show success message
      alert("Profile updated successfully!");
      
      // Close modal and trigger refresh
      onUpdate();
      
    } catch (error) {
      console.error("Error updating profile:", error);
      alert(error.response?.data?.message || "Failed to update profile");
    }
  };

  const tabs = [
    { id: "basic", label: "Basic Info" },
    { id: "skills", label: "Skills" },
    { id: "experience", label: "Experience" },
    { id: "education", label: "Education" },
    { id: "files", label: "Files" },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-2xl border border-neutral-700 w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-neutral-700">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Edit Profile</h2>
            <button
              onClick={onClose}
              className="text-neutral-400 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-neutral-700 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Basic Info Tab */}
          {activeTab === "basic" && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-neutral-300">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-neutral-300">Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. San Francisco, CA"
                    className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Professional Headline</label>
                <input
                  type="text"
                  name="headline"
                  value={formData.headline}
                  onChange={handleChange}
                  placeholder="e.g. Senior Software Engineer at Tech Company"
                  className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Summary</label>
                <textarea
                  name="summary"
                  value={formData.summary}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Write a brief summary about yourself, your experience, and what you're looking for..."
                  className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white resize-none"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-neutral-300">Website</label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    placeholder="https://yourwebsite.com"
                    className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-neutral-300">LinkedIn</label>
                  <input
                    type="url"
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/yourprofile"
                    className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-neutral-300">GitHub</label>
                  <input
                    type="url"
                    name="github"
                    value={formData.github}
                    onChange={handleChange}
                    placeholder="https://github.com/yourusername"
                    className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Skills Tab */}
          {activeTab === "skills" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Add Skills</label>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addSkill(e)}
                    placeholder="e.g. JavaScript, React, Node.js"
                    className="flex-1 p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-medium transition-colors text-white"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.skills.map((skill, index) => (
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
            </div>
          )}

          {/* Experience Tab */}
          {activeTab === "experience" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Work Experience</h3>
                <button
                  type="button"
                  onClick={addExperience}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition-colors text-white"
                >
                  Add Experience
                </button>
              </div>

              {formData.experience.map((exp, index) => (
                <div key={index} className="p-4 bg-neutral-900/30 rounded-xl border border-neutral-600 space-y-4">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium text-white">Experience {index + 1}</h4>
                    <button
                      type="button"
                      onClick={() => removeExperience(index)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Job Title"
                      value={exp.title}
                      onChange={(e) => updateExperience(index, "title", e.target.value)}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                    />
                    <input
                      type="text"
                      placeholder="Company"
                      value={exp.company}
                      onChange={(e) => updateExperience(index, "company", e.target.value)}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Location"
                    value={exp.location}
                    onChange={(e) => updateExperience(index, "location", e.target.value)}
                    className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="month"
                      placeholder="Start Date"
                      value={exp.startDate ? exp.startDate.substring(0, 7) : ""}
                      onChange={(e) => updateExperience(index, "startDate", e.target.value)}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                    />
                    <input
                      type="month"
                      placeholder="End Date"
                      value={exp.endDate ? exp.endDate.substring(0, 7) : ""}
                      onChange={(e) => updateExperience(index, "endDate", e.target.value)}
                      disabled={exp.current}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white disabled:opacity-50"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-white">
                    <input
                      type="checkbox"
                      checked={exp.current}
                      onChange={(e) => updateExperience(index, "current", e.target.checked)}
                      className="rounded"
                    />
                    I currently work here
                  </label>

                  <textarea
                    placeholder="Job description..."
                    value={exp.description}
                    onChange={(e) => updateExperience(index, "description", e.target.value)}
                    rows={3}
                    className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white resize-none"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Education Tab */}
          {activeTab === "education" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Education</h3>
                <button
                  type="button"
                  onClick={addEducation}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition-colors text-white"
                >
                  Add Education
                </button>
              </div>

              {formData.education.map((edu, index) => (
                <div key={index} className="p-4 bg-neutral-900/30 rounded-xl border border-neutral-600 space-y-4">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium text-white">Education {index + 1}</h4>
                    <button
                      type="button"
                      onClick={() => removeEducation(index)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Institution"
                      value={edu.institution}
                      onChange={(e) => updateEducation(index, "institution", e.target.value)}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                    />
                    <input
                      type="text"
                      placeholder="Degree"
                      value={edu.degree}
                      onChange={(e) => updateEducation(index, "degree", e.target.value)}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Field of Study"
                      value={edu.fieldOfStudy}
                      onChange={(e) => updateEducation(index, "fieldOfStudy", e.target.value)}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                    />
                    <input
                      type="text"
                      placeholder="Grade/GPA"
                      value={edu.grade}
                      onChange={(e) => updateEducation(index, "grade", e.target.value)}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <input
                      type="month"
                      placeholder="Start Date"
                      value={edu.startDate ? edu.startDate.substring(0, 7) : ""}
                      onChange={(e) => updateEducation(index, "startDate", e.target.value)}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                    />
                    <input
                      type="month"
                      placeholder="End Date"
                      value={edu.endDate ? edu.endDate.substring(0, 7) : ""}
                      onChange={(e) => updateEducation(index, "endDate", e.target.value)}
                      disabled={edu.current}
                      className="p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white disabled:opacity-50"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-white">
                    <input
                      type="checkbox"
                      checked={edu.current}
                      onChange={(e) => updateEducation(index, "current", e.target.checked)}
                      className="rounded"
                    />
                    I currently study here
                  </label>

                  <textarea
                    placeholder="Description..."
                    value={edu.description}
                    onChange={(e) => updateEducation(index, "description", e.target.value)}
                    rows={2}
                    className="w-full p-3 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white resize-none"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Files Tab */}
          {activeTab === "files" && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Profile Image</label>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors text-white"
                  >
                    Choose Image
                  </button>
                  {profileImage && (
                    <span className="text-neutral-300 text-sm">{profileImage.name}</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-neutral-300">Resume (PDF)</label>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    ref={resumeInputRef}
                    onChange={handleResumeChange}
                    accept=".pdf"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => resumeInputRef.current?.click()}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm font-medium transition-colors text-white"
                  >
                    Choose Resume
                  </button>
                  {resume && (
                    <span className="text-neutral-300 text-sm">{resume.name}</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-neutral-700 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg font-medium transition-colors text-white"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-neutral-600 disabled:to-neutral-700 rounded-lg font-medium transition-all text-white"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}