import { useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import EditProfileModal from "../components/EditProfileModal";
import { useCurrentProfile, useProfile } from "../hooks/useProfile";

export default function ProfilePage() {
  const { id } = useParams();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const isOwnProfile = !id;

  // Use React Query hooks for data fetching
  const { 
    data: user, 
    isLoading: loading, 
    error,
    refetch 
  } = isOwnProfile ? useCurrentProfile() : useProfile(id);

  const handleProfileUpdate = () => {
    setIsEditModalOpen(false);
    // React Query will automatically update the UI with fresh data
    refetch();
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });
  };

  const getProfileImage = () => {
    return user?.profile?.profileImage || user?.profile?.avatar || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  };

  const getFullName = () => {
    return user?.profile?.fullName || user?.name || "User";
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-neutral-400">Loading profile...</p>
          </div>
        </div>
      </>
    );
  }

  if (error || !user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 text-white">
              {error?.response?.status === 404 ? "Profile not found" : "Failed to load profile"}
            </h2>
            <p className="text-neutral-400">
              {error?.response?.status === 401 
                ? "Please log in to view your profile" 
                : "There was an error loading the profile"}
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      
      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 text-white">
        <div className="max-w-4xl mx-auto p-4 space-y-6">
          
          {/* Profile Header */}
          <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl border border-neutral-700/50 overflow-hidden">
            {/* Cover Photo */}
            <div className="h-48 bg-gradient-to-r from-blue-600 to-purple-600 relative">
              <div className="absolute inset-0 bg-black/20"></div>
            </div>
            
            {/* Profile Info */}
            <div className="p-8 relative">
              {/* Profile Image */}
              <div className="absolute -top-16 left-8">
                <img
                  src={getProfileImage()}
                  alt="Profile"
                  className="w-32 h-32 rounded-full border-4 border-neutral-800 object-cover bg-neutral-700"
                />
              </div>
              
              {/* Edit Button */}
              {isOwnProfile && (
                <div className="absolute top-4 right-4">
                  <button
                    onClick={() => setIsEditModalOpen(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    Edit Profile
                  </button>
                </div>
              )}
              
              {/* Name and Headline */}
              <div className="mt-16">
                <h1 className="text-3xl font-bold mb-2">{getFullName()}</h1>
                <p className="text-xl text-neutral-300 mb-4">
                  {user.profile?.headline || "Professional seeking opportunities"}
                </p>
                
                {/* Location and Contact */}
                <div className="flex flex-wrap gap-4 text-neutral-400 text-sm mb-6">
                  {user.profile?.location && (
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      {user.profile.location}
                    </span>
                  )}
                  {user.email && (
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                      {user.email}
                    </span>
                  )}
                </div>
                
                {/* Social Links */}
                <div className="flex gap-3">
                  {user.profile?.website && (
                    <a
                      href={user.profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg text-sm transition-colors"
                    >
                      Website
                    </a>
                  )}
                  {user.profile?.linkedin && (
                    <a
                      href={user.profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm transition-colors"
                    >
                      LinkedIn
                    </a>
                  )}
                  {user.profile?.github && (
                    <a
                      href={user.profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm transition-colors"
                    >
                      GitHub
                    </a>
                  )}
                  {user.profile?.resumeUrl && (
                    <a
                      href={`http://localhost:5000${user.profile.resumeUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-sm transition-colors"
                    >
                      View Resume
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* About Section */}
          {user.profile?.summary && (
            <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
              <h2 className="text-xl font-bold mb-4">About</h2>
              <p className="text-neutral-300 leading-relaxed whitespace-pre-wrap">
                {user.profile.summary}
              </p>
            </div>
          )}

          {/* Skills Section */}
          {user.profile?.skills && user.profile.skills.length > 0 && (
            <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
              <h2 className="text-xl font-bold mb-4">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {user.profile.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-2 bg-blue-600/20 text-blue-300 rounded-full text-sm border border-blue-500/30"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Experience Section */}
          {user.profile?.experience && user.profile.experience.length > 0 && (
            <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
              <h2 className="text-xl font-bold mb-6">Experience</h2>
              <div className="space-y-6">
                {user.profile.experience.map((exp, index) => (
                  <div key={index} className="border-l-2 border-blue-500 pl-6 relative">
                    <div className="absolute -left-2 top-0 w-4 h-4 bg-blue-500 rounded-full"></div>
                    <div className="mb-2">
                      <h3 className="text-lg font-semibold">{exp.title}</h3>
                      <p className="text-blue-400 font-medium">{exp.company}</p>
                      {exp.location && (
                        <p className="text-neutral-400 text-sm">{exp.location}</p>
                      )}
                    </div>
                    <p className="text-neutral-400 text-sm mb-3">
                      {formatDate(exp.startDate)} - {exp.current ? "Present" : formatDate(exp.endDate)}
                    </p>
                    {exp.description && (
                      <p className="text-neutral-300 text-sm leading-relaxed">
                        {exp.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education Section */}
          {user.profile?.education && user.profile.education.length > 0 && (
            <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-6 rounded-2xl border border-neutral-700/50">
              <h2 className="text-xl font-bold mb-6">Education</h2>
              <div className="space-y-6">
                {user.profile.education.map((edu, index) => (
                  <div key={index} className="border-l-2 border-green-500 pl-6 relative">
                    <div className="absolute -left-2 top-0 w-4 h-4 bg-green-500 rounded-full"></div>
                    <div className="mb-2">
                      <h3 className="text-lg font-semibold">{edu.institution}</h3>
                      <p className="text-green-400 font-medium">{edu.degree}</p>
                      {edu.fieldOfStudy && (
                        <p className="text-neutral-400 text-sm">{edu.fieldOfStudy}</p>
                      )}
                    </div>
                    <p className="text-neutral-400 text-sm mb-3">
                      {formatDate(edu.startDate)} - {edu.current ? "Present" : formatDate(edu.endDate)}
                    </p>
                    {edu.grade && (
                      <p className="text-neutral-300 text-sm mb-2">Grade: {edu.grade}</p>
                    )}
                    {edu.description && (
                      <p className="text-neutral-300 text-sm leading-relaxed">
                        {edu.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State for Own Profile */}
          {isOwnProfile && (!user.profile?.summary && (!user.profile?.skills || user.profile.skills.length === 0) && (!user.profile?.experience || user.profile.experience.length === 0)) && (
            <div className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm p-8 rounded-2xl border border-neutral-700/50 text-center">
              <div className="text-6xl mb-4">👋</div>
              <h3 className="text-xl font-semibold mb-2">Complete your profile</h3>
              <p className="text-neutral-400 mb-6">
                Add your experience, skills, and summary to make a great first impression with employers.
              </p>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold transition-all transform hover:scale-105"
              >
                Complete Profile
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <EditProfileModal
          user={user}
          onClose={() => setIsEditModalOpen(false)}
          onUpdate={handleProfileUpdate}
        />
      )}
    </>
  );
}