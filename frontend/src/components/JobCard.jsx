import { motion } from "framer-motion";

export default function JobCard({ job, onApply, onClick, showApplyButton = true, showMatchScore = true }) {
  const formatSalary = (job) => {
    if (job.salaryRange && job.salaryRange.min && job.salaryRange.max) {
      return `${job.salaryRange.min.toLocaleString()}-${job.salaryRange.max.toLocaleString()} ${job.salaryRange.currency}`;
    }
    return job.salary || "Salary not disclosed";
  };

  const getCompanyName = (job) => {
    return job.companyName || job.company || job.employer?.companyProfile?.companyName || job.employer?.name || "Company";
  };

  const getMatchScoreColor = (score) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-blue-400";
    if (score >= 40) return "text-yellow-400";
    if (score > 0) return "text-orange-400";
    return "text-red-400";
  };

  const getMatchScoreBg = (score) => {
    if (score >= 80) return "bg-green-600/20 border-green-500/30";
    if (score >= 60) return "bg-blue-600/20 border-blue-500/30";
    if (score >= 40) return "bg-yellow-600/20 border-yellow-500/30";
    if (score > 0) return "bg-orange-600/20 border-orange-500/30";
    return "bg-red-600/20 border-red-500/30";
  };

  return (
    <motion.div
      whileHover={{
        rotateX: 3,
        rotateY: -3,
        scale: 1.02
      }}
      transition={{ type: "spring", stiffness: 200, damping: 18 }}
      style={{ perspective: 1000 }}
      className="
        bg-gradient-to-br from-neutral-900 to-neutral-800
        p-6
        rounded-xl
        shadow-lg
        transform-gpu
        hover:shadow-xl hover:shadow-blue-500/10
        transition-all
        border border-neutral-700/50
        cursor-pointer
        relative
      "
      onClick={onClick}
    >
      {/* Match Score Badge */}
      {showMatchScore && job.matchScore !== undefined && (
        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium border ${getMatchScoreBg(job.matchScore)}`}>
          <span className={getMatchScoreColor(job.matchScore)}>
            {job.matchScore}% Match
          </span>
        </div>
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 pr-4">
          <h3 className="font-semibold text-lg text-white mb-1">{job.title}</h3>
          <p className="text-neutral-300 text-sm">
            {getCompanyName(job)} • {job.location}
          </p>
        </div>
        {job.employer?.profile?.avatar && (
          <img
            src={job.employer.profile.avatar}
            alt="Company logo"
            className="w-12 h-12 rounded-lg object-cover border border-neutral-600"
          />
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-xs border border-blue-500/30">
          {job.jobType || "Full-time"}
        </span>
        <span className="px-3 py-1 bg-green-600/20 text-green-300 rounded-full text-xs border border-green-500/30">
          {job.experienceLevel || "Mid Level"}
        </span>
      </div>

      <div className="mb-4">
        <p className="text-neutral-400 text-sm line-clamp-2">
          {job.description}
        </p>
      </div>

      {/* Matching Skills Display */}
      {job.matchDetails && job.matchDetails.matchedSkills && job.matchDetails.matchedSkills.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-neutral-400 mb-2">Matching Skills:</p>
          <div className="flex flex-wrap gap-1">
            {job.matchDetails.matchedSkills.slice(0, 3).map((skill, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-purple-600/20 text-purple-300 rounded text-xs border border-purple-500/30"
              >
                {skill}
              </span>
            ))}
            {job.matchDetails.matchedSkills.length > 3 && (
              <span className="px-2 py-1 bg-neutral-700 text-neutral-400 rounded text-xs">
                +{job.matchDetails.matchedSkills.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Regular Skills Display (fallback) */}
      {(!job.matchDetails || !job.matchDetails.matchedSkills || job.matchDetails.matchedSkills.length === 0) && 
       job.skillsRequired && job.skillsRequired.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-1">
            {job.skillsRequired.slice(0, 3).map((skill, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-neutral-700 text-neutral-300 rounded text-xs"
              >
                {skill}
              </span>
            ))}
            {job.skillsRequired.length > 3 && (
              <span className="px-2 py-1 bg-neutral-700 text-neutral-400 rounded text-xs">
                +{job.skillsRequired.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-green-400">
            {formatSalary(job)}
          </p>
          <p className="text-xs text-neutral-500">
            Posted {new Date(job.createdAt).toLocaleDateString()}
          </p>
        </div>
        
        {showApplyButton && onApply && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onApply(job);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Apply
          </button>
        )}
      </div>

      {/* Match Category Display */}
      {job.matchCategory && (
        <div className="mt-3 pt-3 border-t border-neutral-700">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              job.matchCategory.color === 'green' ? 'bg-green-400' :
              job.matchCategory.color === 'blue' ? 'bg-blue-400' :
              job.matchCategory.color === 'yellow' ? 'bg-yellow-400' :
              job.matchCategory.color === 'orange' ? 'bg-orange-400' :
              'bg-red-400'
            }`}></div>
            <span className="text-xs text-neutral-400">{job.matchCategory.category}</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

