const Application = require("../models/Application");
const Chat = require("../models/Chat");
const Job = require("../models/Job");
const User = require("../models/User");
const { calculateApplicationMatchScore } = require("../services/jobMatchingService");

// APPLY JOB - Enhanced with match score calculation and criteria validation
exports.applyJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const userId = req.user.id;
    const role = req.user.role;

    if (role !== "jobseeker") {
      return res.status(403).json({
        message: "Only job seekers can apply for jobs",
      });
    }

    // Get job details to get employerId
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const alreadyApplied = await Application.findOne({
      job: jobId,
      applicant: userId,
    });

    if (alreadyApplied) {
      return res.status(400).json({
        message: "You have already applied for this job",
      });
    }

    // Calculate match score
    let matchResult;
    try {
      matchResult = await calculateApplicationMatchScore(userId, jobId);
    } catch (matchError) {
      console.error("Match score calculation error:", matchError);
      // If match score calculation fails, allow application with 0 score
      matchResult = {
        matchScore: 0,
        matchDetails: {
          matchedSkills: [],
          totalUserSkills: 0,
          totalJobSkills: 0,
          skillsOverlap: 0,
        }
      };
    }

    // Validate minimum match score requirement (40%)
    const MINIMUM_MATCH_SCORE = 40;
    if (matchResult.matchScore < MINIMUM_MATCH_SCORE) {
      return res.status(400).json({
        message: `Your skill match score (${matchResult.matchScore}%) is below the minimum requirement of ${MINIMUM_MATCH_SCORE}%. Please improve your skills or consider other opportunities.`,
        matchScore: matchResult.matchScore,
        matchDetails: matchResult.matchDetails,
        minimumRequired: MINIMUM_MATCH_SCORE,
        canApply: false,
        suggestions: [
          "Add more relevant skills to your profile",
          "Consider taking courses in the required technologies",
          "Look for jobs that better match your current skill set"
        ]
      });
    }

    const application = await Application.create({
      job: jobId,
      applicant: userId,
      employerId: job.employer,
      status: "pending",
      matchScore: matchResult.matchScore,
      matchDetails: matchResult.matchDetails,
    });

    // Populate the application for response
    const populatedApplication = await Application.findById(application._id)
      .populate("job", "title companyName location")
      .populate("applicant", "name email");

    res.status(201).json({
      message: "Job application submitted successfully!",
      application: populatedApplication,
      matchScore: matchResult.matchScore,
      matchDetails: matchResult.matchDetails,
      canApply: true,
    });
  } catch (error) {
    console.error("APPLY JOB ERROR 👉", error);
    res.status(500).json({ 
      message: "Failed to submit application",
      error: error.message 
    });
  }
};

// VIEW APPLICANTS (EMPLOYER) - Enhanced with match scores
exports.getApplicantsByJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;

    const applications = await Application.find({ job: jobId })
      .populate("applicant", "name email profile.skills profile.profileImage profile.avatar profile.headline")
      .populate("job", "title skillsRequired")
      .sort({ matchScore: -1, createdAt: -1 }); // Sort by match score first, then by application date

    res.status(200).json(applications);
  } catch (error) {
    console.error("GET APPLICANTS ERROR 👉", error);
    res.status(500).json({ message: error.message });
  }
};

// SHORTLIST APPLICATION - New dedicated endpoint
exports.shortlistApplication = async (req, res) => {
  try {
    const applicationId = req.params.applicationId;
    const userId = req.user.id;

    // Find application and populate necessary fields
    const application = await Application.findById(applicationId)
      .populate("job", "title companyName company employer")
      .populate("applicant", "name email");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Verify employer owns this job
    if (application.job.employer.toString() !== userId) {
      return res.status(403).json({ message: "Unauthorized to shortlist this application" });
    }

    // Update application status
    application.status = "shortlisted";
    await application.save();

    // Check if chat already exists
    let chat = await Chat.findOne({ applicationId: application._id });

    if (!chat) {
      // Create new chat
      chat = await Chat.create({
        participants: [application.job.employer, application.applicant._id],
        employerId: application.job.employer,
        applicantId: application.applicant._id,
        applicationId: application._id,
        jobTitle: application.job.title,
        companyName: application.job.companyName || application.job.company || "Company",
        applicantName: application.applicant.name,
      });

      // Update application with chatId
      application.chatId = chat._id;
      await application.save();

    }

    res.json({
      message: "Application shortlisted successfully",
      application: {
        ...application.toObject(),
        chatId: chat._id,
      },
      chatId: chat._id,
    });
  } catch (error) {
    console.error("SHORTLIST APPLICATION ERROR:", error);
    res.status(500).json({ 
      message: "Failed to shortlist application",
      error: error.message 
    });
  }
};

// GET USER'S APPLICATIONS - Enhanced with match scores
exports.getUserApplications = async (req, res) => {
  try {
    const userId = req.user.id;

    const applications = await Application.find({ applicant: userId })
      .populate("job", "title companyName location jobType salaryRange skillsRequired")
      .populate("job.employer", "name companyProfile.companyName")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    console.error("GET USER APPLICATIONS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// CHECK APPLICATION ELIGIBILITY - New endpoint
exports.checkApplicationEligibility = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const userId = req.user.id;
    const role = req.user.role;

    if (role !== "jobseeker") {
      return res.status(403).json({
        message: "Only job seekers can check application eligibility",
      });
    }

    // Check if already applied
    const alreadyApplied = await Application.findOne({
      job: jobId,
      applicant: userId,
    });

    if (alreadyApplied) {
      return res.json({
        canApply: false,
        reason: "already_applied",
        message: "You have already applied for this job",
        application: alreadyApplied,
      });
    }

    // Calculate match score
    const matchResult = await calculateApplicationMatchScore(userId, jobId);
    const MINIMUM_MATCH_SCORE = 40;

    if (matchResult.matchScore < MINIMUM_MATCH_SCORE) {
      return res.json({
        canApply: false,
        reason: "low_match_score",
        message: `Your skill match score (${matchResult.matchScore}%) is below the minimum requirement of ${MINIMUM_MATCH_SCORE}%`,
        matchScore: matchResult.matchScore,
        matchDetails: matchResult.matchDetails,
        minimumRequired: MINIMUM_MATCH_SCORE,
        suggestions: [
          "Add more relevant skills to your profile",
          "Consider taking courses in the required technologies",
          "Look for jobs that better match your current skill set"
        ]
      });
    }

    res.json({
      canApply: true,
      reason: "eligible",
      message: "You are eligible to apply for this job",
      matchScore: matchResult.matchScore,
      matchDetails: matchResult.matchDetails,
    });
  } catch (error) {
    console.error("CHECK ELIGIBILITY ERROR:", error);
    res.status(500).json({ 
      message: "Failed to check application eligibility",
      error: error.message 
    });
  }
};

// UPDATE APPLICATION STATUS (Generic)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const applicationId = req.params.applicationId;

    const application = await Application.findById(applicationId)
      .populate("job")
      .populate("applicant");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.status = status;
    await application.save();

    res.json({ message: "Status updated", application });
  } catch (err) {
    console.error("UPDATE APPLICATION STATUS ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};