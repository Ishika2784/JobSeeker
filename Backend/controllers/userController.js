const User = require("../models/User");

// UPDATE USER PROFILE
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      fullName,
      headline,
      summary,
      skills,
      experience,
      education,
      location,
      website,
      linkedin,
      github,
    } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Only allow jobseekers to update profile
    if (user.role !== "jobseeker") {
      return res.status(403).json({ message: "Only jobseekers can update profile" });
    }

    // Update profile fields
    if (fullName !== undefined) user.profile.fullName = fullName;
    if (headline !== undefined) user.profile.headline = headline;
    if (summary !== undefined) user.profile.summary = summary;
    if (skills !== undefined) user.profile.skills = skills;
    
    // Handle experience array with validation
    if (experience !== undefined) {
      // Filter out invalid experience entries (empty or incomplete)
      const validExperience = experience.filter(exp => {
        return exp && 
               exp.title && exp.title.trim() && 
               exp.company && exp.company.trim() && 
               exp.startDate && exp.startDate.trim();
      }).map(exp => ({
        title: exp.title.trim(),
        company: exp.company.trim(),
        location: exp.location ? exp.location.trim() : "",
        startDate: new Date(exp.startDate),
        endDate: exp.endDate && exp.endDate.trim() ? new Date(exp.endDate) : null,
        current: Boolean(exp.current),
        description: exp.description ? exp.description.trim() : "",
      }));
      user.profile.experience = validExperience;
    }
    
    // Handle education array with validation
    if (education !== undefined) {
      // Filter out invalid education entries (empty or incomplete)
      const validEducation = education.filter(edu => {
        return edu && 
               edu.institution && edu.institution.trim() && 
               edu.degree && edu.degree.trim() && 
               edu.startDate && edu.startDate.trim();
      }).map(edu => ({
        institution: edu.institution.trim(),
        degree: edu.degree.trim(),
        fieldOfStudy: edu.fieldOfStudy ? edu.fieldOfStudy.trim() : "",
        startDate: new Date(edu.startDate),
        endDate: edu.endDate && edu.endDate.trim() ? new Date(edu.endDate) : null,
        current: Boolean(edu.current),
        grade: edu.grade ? edu.grade.trim() : "",
        description: edu.description ? edu.description.trim() : "",
      }));
      user.profile.education = validEducation;
    }
    
    if (location !== undefined) user.profile.location = location;
    if (website !== undefined) user.profile.website = website;
    if (linkedin !== undefined) user.profile.linkedin = linkedin;
    if (github !== undefined) user.profile.github = github;

    // Update backward compatibility fields
    if (summary !== undefined) user.profile.bio = summary;

    await user.save();

    // Return the complete updated user without password
    const updatedUser = await User.findById(userId).select("-password");

    res.json({
      message: "Profile updated successfully",
      user: updatedUser,
      success: true
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ 
      message: "Failed to update profile",
      error: error.message 
    });
  }
};

// GET USER PROFILE BY ID
exports.getProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ 
      message: "Failed to get profile",
      error: error.message 
    });
  }
};

// GET CURRENT USER PROFILE
exports.getCurrentProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Get current profile error:", error);
    res.status(500).json({ 
      message: "Failed to get profile",
      error: error.message 
    });
  }
};

// UPLOAD PROFILE IMAGE
exports.uploadProfileImage = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update profile image
    user.profile.profileImage = "/uploads/" + req.file.filename;
    user.profile.avatar = "/uploads/" + req.file.filename; // Backward compatibility

    await user.save();

    res.json({
      message: "Profile image uploaded successfully",
      profileImage: user.profile.profileImage,
    });
  } catch (error) {
    console.error("Upload profile image error:", error);
    res.status(500).json({ 
      message: "Failed to upload profile image",
      error: error.message 
    });
  }
};

// UPLOAD RESUME
exports.uploadResume = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update resume URL
    user.profile.resumeUrl = "/uploads/" + req.file.filename;
    user.profile.resume = "/uploads/" + req.file.filename; // Backward compatibility

    await user.save();

    res.json({
      message: "Resume uploaded successfully",
      resumeUrl: user.profile.resumeUrl,
    });
  } catch (error) {
    console.error("Upload resume error:", error);
    res.status(500).json({ 
      message: "Failed to upload resume",
      error: error.message 
    });
  }
};