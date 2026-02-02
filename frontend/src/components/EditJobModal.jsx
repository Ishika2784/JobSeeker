import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

export default function EditJobModal({ job, isOpen, onClose, onSuccess }) {
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    title: '',
    companyName: '',
    location: '',
    jobType: 'Full-time',
    salaryRange: {
      min: '',
      max: '',
      currency: 'USD'
    },
    experienceLevel: 'Mid Level',
    description: '',
    skillsRequired: [],
    criteriaQuestions: [],
    status: 'active'
  });

  const [skillInput, setSkillInput] = useState('');
  const [questionInput, setQuestionInput] = useState('');

  // Populate form when job data changes
  useEffect(() => {
    if (job && isOpen) {
      setFormData({
        title: job.title || '',
        companyName: job.companyName || job.company || '',
        location: job.location || '',
        jobType: job.jobType || 'Full-time',
        salaryRange: {
          min: job.salaryRange?.min || '',
          max: job.salaryRange?.max || '',
          currency: job.salaryRange?.currency || 'USD'
        },
        experienceLevel: job.experienceLevel || 'Mid Level',
        description: job.description || '',
        skillsRequired: job.skillsRequired || [],
        criteriaQuestions: job.criteriaQuestions || [],
        status: job.status || 'active'
      });
    }
  }, [job, isOpen]);

  // Update job mutation
  const updateJobMutation = useMutation({
    mutationFn: async (updatedData) => {
      const response = await api.put(`/jobs/update/${job._id}`, updatedData);
      return response.data;
    },
    onSuccess: (data) => {
      // Invalidate and refetch employer jobs
      queryClient.invalidateQueries({ queryKey: ['employer-jobs'] });
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      
      // Call success callback
      if (onSuccess) {
        onSuccess(data.job);
      }
      
      // Close modal
      onClose();
      
      console.log('✅ Job updated successfully');
    },
    onError: (error) => {
      console.error('❌ Update job error:', error);
      alert(error.response?.data?.message || 'Failed to update job');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.title || !formData.companyName || !formData.location || !formData.description) {
      alert('Please fill in all required fields');
      return;
    }

    // Prepare data for submission
    const submitData = {
      ...formData,
      salaryRange: {
        min: formData.salaryRange.min ? Number(formData.salaryRange.min) : undefined,
        max: formData.salaryRange.max ? Number(formData.salaryRange.max) : undefined,
        currency: formData.salaryRange.currency
      }
    };

    // Remove empty salary range if no values provided
    if (!submitData.salaryRange.min && !submitData.salaryRange.max) {
      delete submitData.salaryRange;
    }

    updateJobMutation.mutate(submitData);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('salaryRange.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        salaryRange: {
          ...prev.salaryRange,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skillsRequired.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        skillsRequired: [...prev.skillsRequired, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skillsRequired: prev.skillsRequired.filter(skill => skill !== skillToRemove)
    }));
  };

  const addQuestion = () => {
    if (questionInput.trim()) {
      setFormData(prev => ({
        ...prev,
        criteriaQuestions: [
          ...prev.criteriaQuestions,
          {
            question: questionInput.trim(),
            type: 'text',
            required: false
          }
        ]
      }));
      setQuestionInput('');
    }
  };

  const removeQuestion = (index) => {
    setFormData(prev => ({
      ...prev,
      criteriaQuestions: prev.criteriaQuestions.filter((_, i) => i !== index)
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-neutral-900 rounded-2xl border border-neutral-700 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-700">
          <h2 className="text-2xl font-bold text-white">Edit Job</h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Job Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                placeholder="e.g., Senior Software Engineer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Company Name *
              </label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleInputChange}
                required
                className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                placeholder="e.g., TechCorp Inc"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Location *
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                required
                className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                placeholder="e.g., San Francisco, CA or Remote"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Job Type *
              </label>
              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleInputChange}
                required
                className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Remote">Remote</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Experience Level *
              </label>
              <select
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleInputChange}
                required
                className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
              >
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Executive">Executive</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
              >
                <option value="active">Active</option>
                <option value="closed">Closed</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          {/* Salary Range */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">
              Salary Range (Optional)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="number"
                name="salaryRange.min"
                value={formData.salaryRange.min}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                placeholder="Min salary"
              />
              <input
                type="number"
                name="salaryRange.max"
                value={formData.salaryRange.max}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                placeholder="Max salary"
              />
              <select
                name="salaryRange.currency"
                value={formData.salaryRange.currency}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="CAD">CAD</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">
              Job Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              rows={6}
              className="w-full p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white resize-none"
              placeholder="Describe the role, responsibilities, and requirements..."
            />
          </div>

          {/* Skills Required */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">
              Required Skills
            </label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                className="flex-1 p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                placeholder="e.g., React, Node.js, Python"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-medium transition-colors text-white"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skillsRequired.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-sm border border-blue-500/30 flex items-center gap-2"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-blue-300 hover:text-white"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Screening Questions */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">
              Screening Questions (Optional)
            </label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addQuestion())}
                className="flex-1 p-3 rounded-xl bg-neutral-800 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white"
                placeholder="e.g., Do you have experience with React?"
              />
              <button
                type="button"
                onClick={addQuestion}
                className="px-4 py-3 bg-green-600 hover:bg-green-700 rounded-xl font-medium transition-colors text-white"
              >
                Add
              </button>
            </div>
            <div className="space-y-2">
              {formData.criteriaQuestions.map((question, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-neutral-800 rounded-xl border border-neutral-600"
                >
                  <span className="text-neutral-300">{question.question}</span>
                  <button
                    type="button"
                    onClick={() => removeQuestion(index)}
                    className="text-red-400 hover:text-red-300 ml-2"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-4 pt-6 border-t border-neutral-700">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-neutral-700 hover:bg-neutral-600 rounded-xl font-medium transition-colors text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateJobMutation.isPending}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-neutral-600 disabled:to-neutral-700 rounded-xl font-medium transition-all text-white"
            >
              {updateJobMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Updating...
                </div>
              ) : (
                'Update Job'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}