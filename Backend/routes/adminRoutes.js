const express = require("express");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/* ================= VERIFY EMPLOYER ================= */
router.put("/verify/:id", authMiddleware, async (req, res) => {
  try {
    const admin = await User.findById(req.user.id);

    if (admin.role !== "admin") {
      return res.status(403).json({ message: "Not Authorized" });
    }

    const employer = await User.findById(req.params.id);

    employer.companyProfile.verified = true;
    await employer.save();

    res.json({ message: "Employer Verified ✅" });
  } catch {
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
