const express = require("express");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const {
  updateProfile,
  getProfile,
  getCurrentProfile,
  uploadProfileImage,
  uploadResume,
} = require("../controllers/userController");

const router = express.Router();

/* ================= ENHANCED PROFILE ROUTES ================= */

// Update user profile
router.put("/profile/update", authMiddleware, updateProfile);

// Get current user profile (MUST BE BEFORE /:id route)
router.get("/profile", authMiddleware, getCurrentProfile);

// Get user profile by ID
router.get("/profile/:id", getProfile);

// Upload profile image
router.post(
  "/profile/image",
  authMiddleware,
  upload.single("profileImage"),
  uploadProfileImage
);

// Upload resume
router.post(
  "/profile/resume",
  authMiddleware,
  upload.single("resume"),
  uploadResume
);

/* ================= SAVE JOB ⭐ ================= */
router.post("/save-job/:jobId", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.savedJobs.includes(req.params.jobId)) {
      user.savedJobs.push(req.params.jobId);
      await user.save();
    }

    res.json({ message: "Job Saved Successfully ⭐" });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

/* ================= GET SAVED JOBS ================= */
router.get("/saved-jobs", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("savedJobs");
    res.json(user.savedJobs);
  } catch (err) {
    res.status(500).json({ message: "Failed to load saved jobs" });
  }
});

/* ================= REMOVE SAVED JOB ================= */
router.delete("/remove-job/:jobId", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    user.savedJobs = user.savedJobs.filter(
      (id) => id.toString() !== req.params.jobId
    );

    await user.save();
    res.json({ message: "Removed from Saved Jobs ❌" });
  } catch (err) {
    res.status(500).json({ message: "Failed to remove job" });
  }
});

/* ================= LEGACY UPDATE PROFILE (BACKWARD COMPATIBILITY) ================= */
router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    /* JOB SEEKER PROFILE */
    if (user.role === "jobseeker") {
      user.profile.bio = req.body.bio || user.profile.bio;
      user.profile.skills = req.body.skills || user.profile.skills;
    }

    /* EMPLOYER PROFILE */
    if (user.role === "employer") {
      user.companyProfile.companyName =
        req.body.companyName || user.companyProfile.companyName;

      user.companyProfile.details =
        req.body.details || user.companyProfile.details;

      user.companyProfile.recruitmentInfo =
        req.body.recruitmentInfo || user.companyProfile.recruitmentInfo;
    }

    await user.save();

    res.json({
      message: "Profile Updated Successfully ✅",
      user,
    });
  } catch (err) {
    res.status(500).json({ message: "Profile Update Failed" });
  }
});

/* ================= LEGACY UPLOAD (BACKWARD COMPATIBILITY) ================= */
router.post(
  "/upload",
  authMiddleware,
  upload.fields([
    { name: "resume", maxCount: 1 },
    { name: "avatar", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const user = await User.findById(req.user.id);

      /* Resume Upload */
      if (req.files.resume) {
        user.profile.resume =
          "/uploads/" + req.files.resume[0].filename;
        user.profile.resumeUrl =
          "/uploads/" + req.files.resume[0].filename;
      }

      /* Avatar Upload */
      if (req.files.avatar) {
        user.profile.avatar =
          "/uploads/" + req.files.avatar[0].filename;
        user.profile.profileImage =
          "/uploads/" + req.files.avatar[0].filename;
      }

      await user.save();

      res.json({
        message: "Files Uploaded Successfully 📄",
        user,
      });
    } catch (err) {
      res.status(500).json({ message: "Upload Failed" });
    }
  }
);

/* ================= PUBLIC PROFILE VIEW ================= */
router.get("/public/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    res.json(user);
  } catch {
    res.status(404).json({ message: "User not found" });
  }
});

/* ================= PUBLIC COMPANY PROFILE ================= */
router.get("/company/:id", async (req, res) => {
  try {
    const employer = await User.findById(req.params.id).select("-password");

    if (!employer || employer.role !== "employer") {
      return res.status(404).json({ message: "Company not found" });
    }

    res.json(employer);
  } catch {
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
