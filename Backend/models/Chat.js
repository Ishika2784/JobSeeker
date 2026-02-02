const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    participants: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }],
    employerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    lastMessage: {
      text: {
        type: String,
        default: "",
      },
      sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
    unreadCount: {
      employer: {
        type: Number,
        default: 0,
      },
      jobseeker: {
        type: Number,
        default: 0,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Metadata for quick access
    jobTitle: {
      type: String,
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    applicantName: {
      type: String,
      required: true,
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for efficient queries
chatSchema.index({ participants: 1 });
chatSchema.index({ employerId: 1 });
chatSchema.index({ applicantId: 1 });
chatSchema.index({ applicationId: 1 }, { unique: true });
chatSchema.index({ updatedAt: -1 });

// Virtual for getting the other participant
chatSchema.virtual('otherParticipant').get(function() {
  return function(currentUserId) {
    return this.participants.find(p => p.toString() !== currentUserId.toString());
  };
});

module.exports = mongoose.model("Chat", chatSchema);