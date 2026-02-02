import { useState } from 'react';
import { formatExternalJobSalary, formatExternalJobDate, getJobTypeBadgeColor } from '../hooks/useExternalJobs';

export default function ExternalJobCard({ job, onApply }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleApply = () => {
    // Open external URL in new tab
    window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
    
    // Call callback if provided (for analytics)
    if (onApply) {
      onApply(job);
    }
  };

  const truncateText = (text, maxLength = 150) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const stripHtml = (html) => {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ');
  };

  return (
    <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl border border-neutral-700/50 p-6 hover:border-blue-500/30 transition-all duration-300 group">
      
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-4 flex-1">
          {/* Company Logo */}
          <div className="w-12 h-12 rounded-xl bg-neutral-700 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {job.companyLogo ? (
              <img 
                src={job.companyLogo} 
                alt={job.company}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div className={`w-full h-full flex items-center justify-center text-neutral-400 text-sm font-bold ${job.companyLogo ? 'hidden' : ''}`}>
              {job.company?.charAt(0)?.toUpperCase() || '?'}
            </div>
          </div>

          {/* Job Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-white mb-1 group-hover:text-blue-400 transition-colors">
              {job.title}
            </h3>
            <p className="text-neutral-300 font-medium mb-1">{job.company}</p>
            <div className="flex items-center gap-2 text-sm text-neutral-400 mb-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              <span>{job.location}</span>
              {job.remote && (
                <>
                  <span>•</span>
                  <span className="text-green-400">Remote</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* External Source Badge */}
        <div className="flex flex-col items-end gap-2">
          <div className="px-2 py-1 bg-blue-600/20 text-blue-300 rounded-full text-xs border border-blue-500/30">
            {job.source}
          </div>
          <div className="text-xs text-neutral-500">
            {formatExternalJobDate(job.postedDate)}
          </div>
        </div>
      </div>

      {/* Job Details */}
      <div className="space-y-3 mb-4">
        
        {/* Job Type and Salary */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getJobTypeBadgeColor(job.jobType)}`}>
              {job.jobType?.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Full Time'}
            </span>
            {job.benefits && job.benefits.length > 0 && (
              <span className="px-2 py-1 bg-green-600/20 text-green-300 rounded-full text-xs border border-green-500/30">
                Benefits
              </span>
            )}
          </div>
          <div className="text-sm font-semibold text-green-400">
            {formatExternalJobSalary(job)}
          </div>
        </div>

        {/* Description */}
        <div className="text-neutral-300 text-sm leading-relaxed">
          <p>
            {isExpanded 
              ? stripHtml(job.description) 
              : truncateText(stripHtml(job.description), 200)
            }
          </p>
          {job.description && stripHtml(job.description).length > 200 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-blue-400 hover:text-blue-300 text-sm mt-2 transition-colors"
            >
              {isExpanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>

        {/* Requirements/Skills */}
        {job.requirements && job.requirements.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-neutral-300 mb-2">Requirements:</h4>
            <div className="flex flex-wrap gap-1">
              {job.requirements.slice(0, 5).map((req, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-neutral-700/50 text-neutral-300 rounded text-xs"
                >
                  {req}
                </span>
              ))}
              {job.requirements.length > 5 && (
                <span className="px-2 py-1 bg-neutral-700/50 text-neutral-400 rounded text-xs">
                  +{job.requirements.length - 5} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Highlights */}
        {job.highlights && (job.highlights.qualifications?.length > 0 || job.highlights.responsibilities?.length > 0) && (
          <div className="space-y-2">
            {job.highlights.qualifications?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-neutral-300 mb-1">Qualifications:</h4>
                <ul className="text-xs text-neutral-400 space-y-1">
                  {job.highlights.qualifications.slice(0, 3).map((qual, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-400 mt-1">•</span>
                      <span>{qual}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-neutral-700/50">
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <span>via {job.publisher}</span>
          {job.googleJobId && (
            <>
              <span>•</span>
              <a 
                href={job.googleJobId}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 transition-colors"
              >
                View on Google
              </a>
            </>
          )}
        </div>

        <button
          onClick={handleApply}
          className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold transition-all transform hover:scale-105 text-white text-sm"
        >
          Apply Now
        </button>
      </div>
    </div>
  );
}