const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    // Keep old company field for backward compatibility
    company: {
      type: String,
    },
    location: {
      type: String,
      required: true,
    },
    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Internship", "Remote"],
      required: true,
    },
    salaryRange: {
      min: {
        type: Number,
      },
      max: {
        type: Number,
      },
      currency: {
        type: String,
        default: "USD",
      },
    },
    // Keep old salary field for backward compatibility
    salary: {
      type: String,
    },
    experienceLevel: {
      type: String,
      enum: ["Entry Level", "Mid Level", "Senior Level", "Executive"],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    skillsRequired: {
      type: [String],
      default: [],
    },
    criteriaQuestions: [
      {
        question: {
          type: String,
          required: true,
        },
        type: {
          type: String,
          enum: ["text", "multiple-choice", "yes-no"],
          default: "text",
        },
        options: [String], // For multiple-choice questions
        required: {
          type: Boolean,
          default: false,
        },
      },
    ],
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    employerLogo: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["active", "closed", "draft"],
      default: "active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
