const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["jobseeker", "employer","admin"],
      required: true,
    },

    /* ================= ENHANCED JOB SEEKER PROFILE ================= */
    profile: {
      fullName: {
        type: String,
        default: "",
      },

      headline: {
        type: String,
        default: "",
      },

      summary: {
        type: String,
        default: "",
      },

      // Keep old bio field for backward compatibility
      bio: {
        type: String,
        default: "",
      },

      skills: {
        type: [String],
        default: [],
      },

      experience: [
        {
          title: {
            type: String,
            required: function() {
              // Only require if the experience object has any fields
              return this.title || this.company || this.startDate || this.endDate || this.description;
            },
          },
          company: {
            type: String,
            required: function() {
              // Only require if the experience object has any fields
              return this.title || this.company || this.startDate || this.endDate || this.description;
            },
          },
          location: {
            type: String,
            default: "",
          },
          startDate: {
            type: Date,
            required: function() {
              // Only require if the experience object has any fields
              return this.title || this.company || this.startDate || this.endDate || this.description;
            },
          },
          endDate: {
            type: Date,
          },
          current: {
            type: Boolean,
            default: false,
          },
          description: {
            type: String,
            default: "",
          },
        },
      ],

      education: [
        {
          institution: {
            type: String,
            required: function() {
              // Only require if the education object has any fields
              return this.institution || this.degree || this.startDate || this.endDate || this.description;
            },
          },
          degree: {
            type: String,
            required: function() {
              // Only require if the education object has any fields
              return this.institution || this.degree || this.startDate || this.endDate || this.description;
            },
          },
          fieldOfStudy: {
            type: String,
            default: "",
          },
          startDate: {
            type: Date,
            required: function() {
              // Only require if the education object has any fields
              return this.institution || this.degree || this.startDate || this.endDate || this.description;
            },
          },
          endDate: {
            type: Date,
          },
          current: {
            type: Boolean,
            default: false,
          },
          grade: {
            type: String,
            default: "",
          },
          description: {
            type: String,
            default: "",
          },
        },
      ],

      resumeUrl: {
        type: String,
        default: "",
      },

      // Keep old resume field for backward compatibility
      resume: {
        type: String,
        default: "",
      },

      profileImage: {
        type: String,
        default: "",
      },

      // Keep old avatar field for backward compatibility
      avatar: {
        type: String,
        default: "",
      },

      location: {
        type: String,
        default: "",
      },

      website: {
        type: String,
        default: "",
      },

      linkedin: {
        type: String,
        default: "",
      },

      github: {
        type: String,
        default: "",
      },
    },

    /* ================= EMPLOYER COMPANY PROFILE ================= */
    companyProfile: {
      companyName: {
        type: String,
        default: "",
      },

      details: {
        type: String,
        default: "",
      },

      recruitmentInfo: {
        type: String,
        default: "",
      },

      verified: {
        type: Boolean,
        default: false,
      },
    },

    /* ================= SAVED JOBS ================= */
    savedJobs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
