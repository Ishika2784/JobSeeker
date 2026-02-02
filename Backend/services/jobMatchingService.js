const Job = require("../models/Job");
const User = require("../models/User");

/**
 * Calculate match score between user skills and job requirements
 * @param {Array} userSkills - Array of user's skills
 * @param {Array} jobSkills - Array of job's required skills
 * @returns {Object} - Match score and details
 */
const calculateMatchScore = (userSkills = [], jobSkills = []) => {
  // Normalize skills to lowercase for case-insensitive matching
  const normalizedUserSkills = userSkills.map(skill => skill.toLowerCase().trim());
  const normalizedJobSkills = jobSkills.map(skill => skill.toLowerCase().trim());

  // Find matching skills
  const matchedSkills = normalizedUserSkills.filter(userSkill =>
    normalizedJobSkills.includes(userSkill)
  );

  // Calculate match score
  let matchScore = 0;
  if (normalizedJobSkills.length > 0) {
    matchScore = Math.round((matchedSkills.length / normalizedJobSkills.length) * 100);
  }

  // Return original case skills for display
  const originalMatchedSkills = userSkills.filter(userSkill =>
    normalizedJobSkills.includes(userSkill.toLowerCase().trim())
  );

  return {
    matchScore,
    matchDetails: {
      matchedSkills: originalMatchedSkills,
      totalUserSkills: userSkills.length,
      totalJobSkills: jobSkills.length,
      skillsOverlap: matchedSkills.length,
    },
  };
};

/**
 * Get recommended jobs for a user based on skill matching
 * @param {String} userId - User ID
 * @param {Number} limit - Number of jobs to return (default: 10)
 * @returns {Array} - Array of jobs with match scores
 */
const getRecommendedJobs = async (userId, limit = 10) => {
  try {
    // Get user's skills
    const user = await User.findById(userId);
    if (!user || user.role !== "jobseeker") {
      throw new Error("User not found or not a jobseeker");
    }

    const userSkills = user.profile?.skills || [];

    // Get all active jobs
    const jobs = await Job.find({ status: "active" })
      .populate("employer", "name companyProfile.companyName profile.avatar")
      .lean();

    // Calculate match scores for each job
    const jobsWithScores = jobs.map(job => {
      const jobSkills = job.skillsRequired || [];
      const matchResult = calculateMatchScore(userSkills, jobSkills);

      return {
        ...job,
        ...matchResult,
      };
    });

    // Sort by match score (descending) and then by creation date (newest first)
    const sortedJobs = jobsWithScores.sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    // Return top jobs
    return sortedJobs.slice(0, limit);
  } catch (error) {
    console.error("Error getting recommended jobs:", error);
    throw error;
  }
};

/**
 * Get jobs with match scores for a specific user
 * @param {String} userId - User ID
 * @param {Object} filter - MongoDB filter object (optional)
 * @param {Number} limit - Number of jobs to return (optional)
 * @returns {Array} - Array of all jobs with match scores
 */
const getAllJobsWithMatchScores = async (userId, filter = {}, limit = null) => {
  try {
    // Get user's skills
    const user = await User.findById(userId);
    if (!user || user.role !== "jobseeker") {
      throw new Error("User not found or not a jobseeker");
    }

    const userSkills = user.profile?.skills || [];

    // Build query with default filter and additional filters
    const queryFilter = { status: "active", ...filter };

    // Get jobs with optional limit
    let query = Job.find(queryFilter)
      .populate("employer", "name companyProfile.companyName profile.avatar")
      .sort({ createdAt: -1 })
      .lean();

    if (limit) {
      query = query.limit(parseInt(limit));
    }

    const jobs = await query;

    // Calculate match scores for each job
    const jobsWithScores = jobs.map(job => {
      const jobSkills = job.skillsRequired || [];
      const matchResult = calculateMatchScore(userSkills, jobSkills);

      return {
        ...job,
        ...matchResult,
      };
    });

    return jobsWithScores;
  } catch (error) {
    console.error("Error getting jobs with match scores:", error);
    throw error;
  }
};

/**
 * Calculate and store match score when user applies for a job
 * @param {String} userId - User ID
 * @param {String} jobId - Job ID
 * @returns {Object} - Match score and details
 */
const calculateApplicationMatchScore = async (userId, jobId) => {
  try {
    // Get user's skills
    const user = await User.findById(userId);
    if (!user || user.role !== "jobseeker") {
      throw new Error("User not found or not a jobseeker");
    }

    // Get job's required skills
    const job = await Job.findById(jobId);
    if (!job) {
      throw new Error("Job not found");
    }

    const userSkills = user.profile?.skills || [];
    const jobSkills = job.skillsRequired || [];

    // Calculate match score
    const matchResult = calculateMatchScore(userSkills, jobSkills);

    return matchResult;
  } catch (error) {
    console.error("Error calculating application match score:", error);
    throw error;
  }
};

/**
 * Get match score categories for better UX
 * @param {Number} score - Match score (0-100)
 * @returns {Object} - Category info
 */
const getMatchScoreCategory = (score) => {
  if (score >= 80) {
    return {
      category: "Excellent Match",
      color: "green",
      description: "Your skills are a great fit for this role!",
    };
  } else if (score >= 60) {
    return {
      category: "Good Match",
      color: "blue",
      description: "You have most of the required skills.",
    };
  } else if (score >= 40) {
    return {
      category: "Partial Match",
      color: "yellow",
      description: "You have some of the required skills.",
    };
  } else if (score > 0) {
    return {
      category: "Low Match",
      color: "orange",
      description: "Limited skill overlap, but still worth considering.",
    };
  } else {
    return {
      category: "No Match",
      color: "red",
      description: "No skill overlap found.",
    };
  }
};

module.exports = {
  calculateMatchScore,
  getRecommendedJobs,
  getAllJobsWithMatchScores,
  calculateApplicationMatchScore,
  getMatchScoreCategory,
};