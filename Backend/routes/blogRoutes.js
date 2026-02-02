const express = require("express");
const Blog = require("../models/Blog");

const router = express.Router();

/* GET ALL BLOGS */
router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ message: "Failed to load blogs" });
  }
});

module.exports = router;
