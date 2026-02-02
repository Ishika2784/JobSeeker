const Job = require("../models/Job");
const User = require("../models/User");
const {
  getRecommendedJobs,
  getAllJobsWithMatchScores,
  getMatchScoreCategory,
} = require("../services/jobMatchingService");

// CREATE JOB
exports.createJob = async (req, res) => {
  try {
    const {
      title,
      companyName,
      location,
      jobType,
      salaryRange,
      experienceLevel,
      description,
      skillsRequired,
      criteriaQuestions,
    } = req.body;

    // Get employer info for logo
    const employer = await User.findById(req.user.id);

    const job = new Job({
      title,
      companyName: companyName || employer.companyProfile?.companyName || employer.name,
      company: companyName || employer.companyProfile?.companyName || employer.name, // Backward compatibility
      location,
      jobType,
      salaryRange,
      salary: salaryRange ? `${salaryRange.min}-${salaryRange.max} ${salaryRange.currency}` : undefined, // Backward compatibility
      experienceLevel,
      description,
      skillsRequired: skillsRequired || [],
      criteriaQuestions: criteriaQuestions || [],
      employer: req.user.id,
      employerLogo: employer.profile?.avatar || employer.companyProfile?.logo || "",
    });

    await job.save();

    res.status(201).json({
      message: "Job posted successfully",
      job,
    });
  } catch (error) {
    console.error("❌ Create job error:", error);
    res.status(500).json({ 
      message: "Job not posted",
      error: error.message 
    });
  }
};

// GET EMPLOYER JOBS
exports.getEmployerJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user.id });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET ALL JOBS (Job Seeker) - Enhanced with match scores
exports.getAllJobs = async (req, res) => {
  try {
    const { limit, category, search } = req.query;
    
    // Build filter query
    let filter = { status: "active" };
    
    if (category) {
      // Case-insensitive category search in title or skillsRequired
      filter.$or = [
        { title: { $regex: category, $options: 'i' } },
        { skillsRequired: { $in: [new RegExp(category, 'i')] } },
        { description: { $regex: category, $options: 'i' } }
      ];
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Check if user is a jobseeker and wants match scores
    if (req.user && req.user.role === "jobseeker") {
      const jobsWithScores = await getAllJobsWithMatchScores(req.user.id, filter, limit);
      
      // Add match score categories for better UX
      const enhancedJobs = jobsWithScores.map(job => ({
        ...job,
        matchCategory: getMatchScoreCategory(job.matchScore),
      }));

      return res.json(enhancedJobs);
    }

    // Fallback for non-jobseekers or unauthenticated users
    let query = Job.find(filter)
      .populate("employer", "name companyProfile.companyName profile.avatar")
      .sort({ createdAt: -1 });
    
    if (limit) {
      query = query.limit(parseInt(limit));
    }
    
    const jobs = await query;
    res.json(jobs);
  } catch (error) {
    console.error("❌ Get all jobs error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET PUBLIC JOBS (No authentication required)
exports.getPublicJobs = async (req, res) => {
  try {
    const { limit = 10, category, search } = req.query;
    
    // Build filter query
    let filter = { status: "active" };
    
    if (category) {
      filter.$or = [
        { title: { $regex: category, $options: 'i' } },
        { skillsRequired: { $in: [new RegExp(category, 'i')] } },
        { description: { $regex: category, $options: 'i' } }
      ];
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const jobs = await Job.find(filter)
      .populate("employer", "name companyProfile.companyName profile.avatar")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    res.json(jobs);
  } catch (error) {
    console.error("❌ Get public jobs error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET JOB CATEGORIES WITH COUNTS
exports.getJobCategories = async (req, res) => {
  try {
    const categories = await Job.aggregate([
      { $match: { status: "active" } },
      {
        $group: {
          _id: null,
          marketing: {
            $sum: {
              $cond: [
                { $regexMatch: { input: "$title", regex: /marketing|sales|advertising/i } },
                1,
                0
              ]
            }
          },
          softwareDevelopment: {
            $sum: {
              $cond: [
                { $regexMatch: { input: "$title", regex: /developer|software|programming|engineer/i } },
                1,
                0
              ]
            }
          },
          dataAnalyst: {
            $sum: {
              $cond: [
                { $regexMatch: { input: "$title", regex: /data|analyst|analytics|scientist/i } },
                1,
                0
              ]
            }
          },
          uiuxDesigner: {
            $sum: {
              $cond: [
                { $regexMatch: { input: "$title", regex: /design|ui|ux|graphic/i } },
                1,
                0
              ]
            }
          },
          hr: {
            $sum: {
              $cond: [
                { $regexMatch: { input: "$title", regex: /hr|human resources|recruiter|talent/i } },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    const result = categories[0] || {};
    
    const formattedCategories = [
      { name: 'Marketing', count: result.marketing || 0, slug: 'marketing' },
      { name: 'Software Development', count: result.softwareDevelopment || 0, slug: 'software-development' },
      { name: 'Data Analyst', count: result.dataAnalyst || 0, slug: 'data-analyst' },
      { name: 'UI/UX Designer', count: result.uiuxDesigner || 0, slug: 'ui-ux-designer' },
      { name: 'HR', count: result.hr || 0, slug: 'hr' },
    ];

    res.json(formattedCategories);
  } catch (error) {
    console.error("❌ Get job categories error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET RECOMMENDED JOBS (New endpoint)
exports.getRecommendedJobs = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "jobseeker") {
      return res.status(403).json({ 
        message: "Only jobseekers can access recommended jobs" 
      });
    }

    const limit = parseInt(req.query.limit) || 10;
    const recommendedJobs = await getRecommendedJobs(req.user.id, limit);

    // Add match score categories for better UX
    const enhancedJobs = recommendedJobs.map(job => ({
      ...job,
      matchCategory: getMatchScoreCategory(job.matchScore),
    }));

    res.json({
      message: "Recommended jobs retrieved successfully",
      jobs: enhancedJobs,
      totalJobs: enhancedJobs.length,
    });
  } catch (error) {
    console.error("❌ Get recommended jobs error:", error);
    res.status(500).json({ 
      message: "Failed to get recommended jobs",
      error: error.message 
    });
  }
};

// GET SINGLE JOB - Enhanced with match score for jobseekers
exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("employer", "name companyProfile.companyName companyProfile.details profile.avatar");

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Add match score if user is a jobseeker
    if (req.user && req.user.role === "jobseeker") {
      const user = await User.findById(req.user.id);
      const userSkills = user.profile?.skills || [];
      const jobSkills = job.skillsRequired || [];

      // Calculate match score
      const { calculateMatchScore } = require("../services/jobMatchingService");
      const matchResult = calculateMatchScore(userSkills, jobSkills);

      const jobWithScore = {
        ...job.toObject(),
        ...matchResult,
        matchCategory: getMatchScoreCategory(matchResult.matchScore),
      };

      return res.json(jobWithScore);
    }

    res.json(job);
  } catch (error) {
    console.error("❌ Get job by ID error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// UPDATE JOB
exports.updateJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    const {
      title,
      companyName,
      location,
      jobType,
      salaryRange,
      experienceLevel,
      description,
      skillsRequired,
      criteriaQuestions,
      status,
    } = req.body;

    // Find the job and verify ownership
    const existingJob = await Job.findById(jobId);
    if (!existingJob) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check if the user is the owner of the job
    if (existingJob.employer.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this job" });
    }

    // Get employer info for logo update
    const employer = await User.findById(req.user.id);

    // Prepare update data
    const updateData = {
      title,
      companyName: companyName || employer.companyProfile?.companyName || employer.name,
      company: companyName || employer.companyProfile?.companyName || employer.name, // Backward compatibility
      location,
      jobType,
      salaryRange,
      salary: salaryRange ? `${salaryRange.min}-${salaryRange.max} ${salaryRange.currency}` : undefined, // Backward compatibility
      experienceLevel,
      description,
      skillsRequired: skillsRequired || [],
      criteriaQuestions: criteriaQuestions || [],
      status: status || "active",
      employerLogo: employer.profile?.avatar || employer.companyProfile?.logo || existingJob.employerLogo,
      updatedAt: new Date(),
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    // Update the job and return the updated document
    const updatedJob = await Job.findByIdAndUpdate(
      jobId,
      updateData,
      { 
        new: true, // Return the updated document
        runValidators: true // Run schema validations
      }
    ).populate("employer", "name companyProfile.companyName profile.avatar");

    res.json({
      message: "Job updated successfully",
      job: updatedJob,
    });
  } catch (error) {
    console.error("❌ Update job error:", error);
    res.status(500).json({ 
      message: "Failed to update job",
      error: error.message 
    });
  }
};
