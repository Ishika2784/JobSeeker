const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  createJob,
  getEmployerJobs,
  getAllJobs,
  getJobById,
  getRecommendedJobs,
  updateJob,
  getPublicJobs,
  getJobCategories,
} = require("../controllers/jobController");

// ✅ GET PUBLIC JOBS (no authentication required)
router.get("/public", getPublicJobs);

// ✅ GET JOB CATEGORIES (no authentication required)
router.get("/categories", getJobCategories);

// ✅ CREATE JOB (employer only)
router.post(
  "/create",
  authMiddleware,
  roleMiddleware(["employer"]),
  createJob
);

// ✅ GET ALL JOBS (public access)
router.get("/all", getAllJobs);

// ✅ GET RECOMMENDED JOBS (jobseekers only)
router.get("/recommended", authMiddleware, roleMiddleware(["jobseeker"]), getRecommendedJobs);

// ✅ VIEW ALL JOBS (both roles) - keep for backward compatibility
router.get(
  "/",
  authMiddleware,
  roleMiddleware(["jobseeker", "employer"]),
  getAllJobs
);

// ✅ EMPLOYER – view own jobs (MUST BE ABOVE /:id)
router.get(
  "/employer",
  authMiddleware,
  roleMiddleware(["employer"]),
  getEmployerJobs
);

// ✅ GET SINGLE JOB BY ID
router.get("/:id", getJobById);

// ✅ UPDATE JOB (employer only)
router.put(
  "/update/:id",
  authMiddleware,
  roleMiddleware(["employer"]),
  updateJob
);

// ✅ JOBSEEKER – view single job (keep for backward compatibility)
router.get(
  "/:id/details",
  authMiddleware,
  roleMiddleware(["jobseeker"]),
  getJobById
);

// ✅ EMPLOYER – create job (keep for backward compatibility)
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["employer"]),
  createJob
);

module.exports = router;
