const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  applyJob,
  getApplicantsByJob,
  updateApplicationStatus,
  getUserApplications,
  checkApplicationEligibility,
  shortlistApplication,
} = require("../controllers/applicationController");

const Application = require("../models/Application");

/* ================================
   JOB SEEKER → CHECK APPLICATION ELIGIBILITY
================================ */
router.get(
  "/check/:jobId",
  authMiddleware,
  roleMiddleware(["jobseeker"]),
  checkApplicationEligibility
);

/* ================================
   JOB SEEKER → APPLY JOB
================================ */
router.post(
  "/apply/:jobId",
  authMiddleware,
  roleMiddleware(["jobseeker"]),
  applyJob
);

/* ================================
   JOB SEEKER → VIEW MY APPLICATIONS
================================ */
router.get(
  "/my",
  authMiddleware,
  roleMiddleware(["jobseeker"]),
  getUserApplications
);

/* ================================
   EMPLOYER → VIEW APPLICANTS
================================ */
router.get(
  "/job/:jobId",
  authMiddleware,
  roleMiddleware(["employer"]),
  getApplicantsByJob
);

/* ================================
   EMPLOYER → SHORTLIST APPLICATION
   (AUTO CREATE CHAT)
================================ */
router.put(
  "/shortlist/:applicationId",
  authMiddleware,
  roleMiddleware(["employer"]),
  shortlistApplication
);

/* ================================
   EMPLOYER → UPDATE STATUS
   (GENERIC)
================================ */
router.patch(
  "/:applicationId/status",
  authMiddleware,
  roleMiddleware(["employer"]),
  updateApplicationStatus
);

module.exports = router;
