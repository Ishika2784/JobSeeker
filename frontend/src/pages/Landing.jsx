import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  BriefcaseIcon, 
  MapPinIcon, 
  ClockIcon,
  BuildingOfficeIcon,
  ChevronRightIcon,
  ArrowTrendingUpIcon,
  UserGroupIcon,
  SwatchIcon,
  ChartBarIcon,
  CodeBracketIcon
} from "@heroicons/react/24/outline";

import RecruitingScene from "../components/RecruitingScene";
import Mobile3DFallback from "../components/Mobile3DFallback";
import ParticlesBackground from "../components/ParticlesBackground";
import { useFeaturedJobs, useJobCategories } from "../hooks/useFeaturedJobs";
import { useProtectedRedirect } from "../utils/protectedRedirect";
import { useUser } from "../contexts/UserContext";
// Category icons mapping
const categoryIcons = {
  'marketing': ArrowTrendingUpIcon,
  'software-development': CodeBracketIcon,
  'data-analyst': ChartBarIcon,
  'ui-ux-designer': SwatchIcon,
  'hr': UserGroupIcon,
};

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated, loading, user } = useProtectedRedirect();
  const [isDesktop, setIsDesktop] = useState(false);
  const { logout } = useUser();
  // Fetch data with error handling
  const { data: featuredJobs, isLoading: jobsLoading, error: jobsError } = useFeaturedJobs(5);
  const { data: categories, isLoading: categoriesLoading, error: categoriesError } = useJobCategories();

  // Log any errors for debugging
  if (jobsError) {
    console.error('Featured jobs error:', jobsError);
  }
  if (categoriesError) {
    console.error('Categories error:', categoriesError);
  }

  /* ================= INTRO REDIRECT (ONLY IF NOT AUTHENTICATED) ================= */
  useEffect(() => {
    // Only redirect to intro if user is not authenticated and intro hasn't been played
    if (!loading && !isAuthenticated) {
      const introPlayed = sessionStorage.getItem("introPlayed");
      if (!introPlayed) {
        sessionStorage.setItem("introPlayed", "true");
        navigate("/intro", { replace: true });
      }
    }
  }, [navigate, isAuthenticated, loading]);

  /* ================= RESPONSIVE CHECK ================= */
  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth >= 768);
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  // Handle category click - simple role-based redirect
  const handleCategoryClick = (categorySlug) => {
    if (!isAuthenticated) {
      // Not logged in → redirect to login
      navigate('/login');
      return;
    }

    if (user?.role === 'employer') {
      // Employer → redirect to home
      navigate('/home');
    } else if (user?.role === 'jobseeker') {
      // Jobseeker → redirect to jobs with category filter
      navigate(`/jobs?category=${categorySlug}`);
    }
  };

  // Handle job click - simple role-based redirect
  const handleJobClick = () => {
    if (!isAuthenticated) {
      // Not logged in → redirect to login
      navigate('/login');
      return;
    }

    if (user?.role === 'employer') {
      // Employer → redirect to home
      navigate('/home');
    } else if (user?.role === 'jobseeker') {
      // Jobseeker → redirect to jobs
      navigate('/jobs');
    }
  };

  // Handle general navigation
  const handleNavigation = () => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (user?.role === 'employer') {
      navigate('/home');
    } else if (user?.role === 'jobseeker') {
      navigate('/jobs');
    }
  };

  // Format salary
  const formatSalary = (salaryRange) => {
    if (!salaryRange) return null;
    if (typeof salaryRange === 'string') return salaryRange;
    return `${salaryRange.min}-${salaryRange.max} ${salaryRange.currency}`;
  };

  // Format time ago
  const formatTimeAgo = (date) => {
    const now = new Date();
    const jobDate = new Date(date);
    const diffTime = Math.abs(now - jobDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  return (
    <main className="relative min-h-screen text-white overflow-hidden">
      {/*Animated Particle Background */}
      <ParticlesBackground />

      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-neutral-950/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          
          {/* LOGO */}
          <h1
            className="text-2xl font-extrabold cursor-pointer"
            onClick={() => navigate("/")}
          >
            Job<span className="text-blue-500">Seeker</span>
          </h1>

          {/* MENU */}
          <nav className="hidden md:flex gap-8 text-sm text-gray-300">
            
            {/* HOME CLICKABLE */}
            <span
              onClick={() => navigate("/")}
              className="hover:text-white cursor-pointer transition"
            >
              Home
            </span>

            {/* Jobs */}
            <span
              onClick={handleNavigation}
              className="hover:text-white cursor-pointer transition"
            >
              Jobs
            </span>

            {/*Companies */}
            <span
              onClick={() => navigate("/companies")}
              className="hover:text-white cursor-pointer transition"
            >
              Companies
            </span>

            {/* Blog */}
            <span
              onClick={() => navigate("/blog")}
              className="hover:text-white cursor-pointer transition"
            >
              Blog
            </span>
          </nav>

          {/* ACTION BUTTONS */}
          <div className="flex gap-3">
  {user ? (
    <button
      onClick={logout}
      className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 transition shadow-md"
    >
      Logout
    </button>
  ) : (
    <>
      <button
        onClick={() => navigate("/login")}
        className="px-4 py-2 rounded-lg border border-white/20 hover:bg-white/10 transition"
      >
        Login
      </button>

      <button
        onClick={() => navigate("/register")}
        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition shadow-md"
      >
        Get Started
      </button>
    </>
  )}
</div>
        </div>
      </header>

      {/* ================= HERO SECTION ================= */}
      <section className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-14 items-center">
        
        {/* LEFT */}
        <div>
          <h2 className="text-5xl font-extrabold leading-tight">
            Discover Your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
              Dream Career
            </span>
            <br />
            Faster Than Ever
          </h2>

          <p className="mt-6 text-lg text-gray-400 max-w-lg">
            Explore thousands of jobs, apply instantly, and land your next
            opportunity with JobSeeker.
          </p>

          {/* SEARCH BAR */}
          <div className="mt-10 flex flex-col md:flex-row gap-4 bg-neutral-900/80 border border-white/10 rounded-2xl p-4 shadow-xl backdrop-blur">
            <input
              placeholder="Job title or company"
              className="flex-1 px-4 py-3 rounded-xl bg-neutral-800 border border-white/10 outline-none focus:ring-2 focus:ring-blue-500/30"
            />

            <input
              placeholder="Location"
              className="flex-1 px-4 py-3 rounded-xl bg-neutral-800 border border-white/10 outline-none focus:ring-2 focus:ring-blue-500/30"
            />

            <button
              onClick={handleNavigation}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 transition font-semibold"
            >
              Search Jobs →
            </button>
          </div>

          {/* LINKS */}
          <div className="flex gap-6 mt-6 text-sm">
            <button
              onClick={handleNavigation}
              className="text-blue-400 hover:underline"
            >
              Browse all jobs
            </button>

            <button
              onClick={() => navigate("/register")}
              className="text-gray-400 hover:text-white"
            >
              Hiring? Post a job
            </button>
          </div>
        </div>

        {/* RIGHT IMAGE/3D */}
        <div className="flex justify-center">
          {isDesktop ? <RecruitingScene /> : <Mobile3DFallback />}
        </div>
      </section>

      {/* TRUSTED COMPANIES  */}
      <section className="py-12 border-t border-white/10">
        <h3 className="text-center text-gray-400 text-sm mb-8">
          Trusted by top companies
        </h3>

        <div className="flex justify-center flex-wrap gap-10 text-xl font-bold text-gray-500">
          <span className="hover:text-white cursor-pointer">Google</span>
          <span className="hover:text-white cursor-pointer">Microsoft</span>
          <span className="hover:text-white cursor-pointer">Spotify</span>
          <span className="hover:text-white cursor-pointer">Amazon</span>
          <span className="hover:text-white cursor-pointer">Tesla</span>
        </div>
      </section>

      {/*CATEGORIES*/}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold mb-10 text-center">
          Popular Categories
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-6">
          {categoriesLoading ? (
            // Skeleton loading
            Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="bg-neutral-900/70 border border-white/10 p-6 rounded-2xl animate-pulse">
                <div className="w-12 h-12 bg-gray-700 rounded-lg mb-4"></div>
                <div className="h-6 bg-gray-700 rounded mb-2 w-3/4"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
              </div>
            ))
          ) : (
            (categories || [
              { name: 'Marketing', count: 32, slug: 'marketing' },
              { name: 'Software Development', count: 45, slug: 'software-development' },
              { name: 'Data Analyst', count: 28, slug: 'data-analyst' },
              { name: 'UI/UX Designer', count: 19, slug: 'ui-ux-designer' },
              { name: 'HR', count: 15, slug: 'hr' },
            ]).map((category) => {
              const IconComponent = categoryIcons[category.slug] || BriefcaseIcon;
              return (
                <motion.div
                  key={category.slug}
                  whileHover={{ 
                    scale: 1.05,
                    boxShadow: "0 20px 40px rgba(59, 130, 246, 0.15)"
                  }}
                  onClick={() => handleCategoryClick(category.slug)}
                  className="bg-neutral-900/70 border border-white/10 p-6 rounded-2xl hover:border-blue-500/30 transition-all duration-300 shadow-lg cursor-pointer backdrop-blur group"
                >
                  <div className="w-12 h-12 bg-blue-600/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-600/30 transition-colors">
                    <IconComponent className="w-6 h-6 text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2 group-hover:text-blue-300 transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-gray-400 text-sm">
                    {category.count} {category.count === 1 ? 'Job' : 'Jobs'}
                  </p>
                  <div className="mt-4 flex items-center text-blue-400 text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    View Jobs <ChevronRightIcon className="w-4 h-4 ml-1" />
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </section>

      {/*FEATURED JOBS PREVIEW  */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold mb-4">Featured Jobs</h2>
            <p className="text-gray-400 max-w-2xl">
              Discover the latest opportunities from top companies. Click on any job to learn more.
            </p>
          </div>
          <button
            onClick={handleNavigation}
            className="hidden md:flex items-center gap-2 px-6 py-3 bg-blue-600/20 border border-blue-500/30 rounded-xl hover:bg-blue-600/30 transition-colors text-blue-300"
          >
            View All Jobs <ChevronRightIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobsLoading ? (
            // Skeleton loading
            Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="bg-neutral-900/70 border border-white/10 rounded-2xl p-6 animate-pulse">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="h-6 bg-gray-700 rounded mb-2 w-3/4"></div>
                    <div className="h-4 bg-gray-700 rounded mb-2 w-1/2"></div>
                    <div className="h-4 bg-gray-700 rounded w-1/3"></div>
                  </div>
                  <div className="w-12 h-12 bg-gray-700 rounded-lg"></div>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="h-3 bg-gray-700 rounded w-full"></div>
                  <div className="h-3 bg-gray-700 rounded w-2/3"></div>
                </div>
                <div className="flex gap-2">
                  <div className="h-6 bg-gray-700 rounded-full w-16"></div>
                  <div className="h-6 bg-gray-700 rounded-full w-20"></div>
                </div>
              </div>
            ))
          ) : jobsError || !featuredJobs || featuredJobs.length === 0 ? (
            // Error fallback or no jobs message
            <div className="col-span-full text-center py-12">
              <BriefcaseIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-400 mb-2">
                {jobsError ? 'Unable to load jobs' : 'No jobs available'}
              </h3>
              <p className="text-gray-500 mb-6">
                {jobsError 
                  ? 'Please try again later or check your connection.' 
                  : 'New opportunities will appear here soon.'}
              </p>
              <button
                onClick={handleNavigation}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-semibold transition-colors"
              >
                Browse All Jobs
              </button>
            </div>
          ) : (
            featuredJobs.slice(0, 5).map((job, index) => (
              <motion.div
                key={job._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ 
                  scale: 1.02,
                  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.3)"
                }}
                onClick={() => handleJobClick()}
                className="bg-neutral-900/70 border border-white/10 rounded-2xl p-6 cursor-pointer backdrop-blur group hover:border-blue-500/30 transition-all duration-300"
              >
                {/* Job Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2 group-hover:text-blue-300 transition-colors line-clamp-2">
                      {job.title}
                    </h3>
                    <div className="flex items-center gap-2 text-gray-400 mb-1">
                      <BuildingOfficeIcon className="w-4 h-4" />
                      <span className="text-sm">{job.companyName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400">
                      <MapPinIcon className="w-4 h-4" />
                      <span className="text-sm">{job.location}</span>
                    </div>
                  </div>
                  {job.employerLogo && (
                    <img 
                      src={job.employerLogo} 
                      alt={job.companyName}
                      className="w-12 h-12 rounded-lg object-cover bg-neutral-800"
                    />
                  )}
                </div>

                {/* Job Description */}
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                  {job.description}
                </p>

                {/* Job Details */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {job.jobType && (
                    <span className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-xs">
                      {job.jobType}
                    </span>
                  )}
                  {job.experienceLevel && (
                    <span className="px-3 py-1 bg-green-600/20 text-green-300 rounded-full text-xs">
                      {job.experienceLevel}
                    </span>
                  )}
                  {formatSalary(job.salaryRange) && (
                    <span className="px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full text-xs">
                      {formatSalary(job.salaryRange)}
                    </span>
                  )}
                </div>

                {/* Job Footer */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <ClockIcon className="w-4 h-4" />
                    <span>{formatTimeAgo(job.createdAt)}</span>
                  </div>
                  {job.matchScore && (
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-green-400 text-xs font-medium">
                        {job.matchScore}% match
                      </span>
                    </div>
                  )}
                </div>

                {/* Hover Effect */}
                <div className="mt-4 flex items-center text-blue-400 text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  View Details <ChevronRightIcon className="w-4 h-4 ml-1" />
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Mobile View All Button */}
        <div className="md:hidden mt-8 text-center">
          <button
            onClick={handleNavigation}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-semibold transition-colors"
          >
            View All Jobs
          </button>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="py-20 text-center border-t border-white/10">
        <h2 className="text-4xl font-extrabold mb-6">
          Get Started on Your Job Search Today 🚀
        </h2>

        <button
          onClick={() => navigate("/register")}
          className="px-10 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 transition text-lg font-semibold shadow-lg"
        >
          Join Now — It’s Free
        </button>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-white/10 text-gray-500 text-sm">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row justify-between gap-6">
          <p>© {new Date().getFullYear()} JobSeeker. All rights reserved.</p>

          <div className="flex gap-6">
            <span
              onClick={() => navigate("/privacy")}
              className="hover:text-white cursor-pointer"
            >
              Privacy
            </span>

            <span
              onClick={() => navigate("/terms")}
              className="hover:text-white cursor-pointer"
            >
              Terms
            </span>

            <span
              onClick={() => navigate("/support")}
              className="hover:text-white cursor-pointer"
            >
              Support
            </span>
          </div>
        </div>
      </footer>
    </main>
  );
}
