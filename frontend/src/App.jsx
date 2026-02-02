import { Routes, Route } from "react-router-dom";
import BlogArticle from "./pages/BlogArticle";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import CreateJob from "./pages/CreateJob";
import EmployerJobs from "./pages/EmployerJobs";
import PublicJobs from "./pages/PublicJobs";
import JobSeekerJobs from "./pages/JobSeekerJobs";
import ExternalJobs from "./pages/ExternalJobs";
import JobDetails from "./pages/JobDetails";
import ProfilePage from "./pages/ProfilePage";
import ViewApplicants from "./pages/ViewApplicants";
import NotFound from "./pages/NotFound";
import MyApplications from "./pages/MyApplications";
import RoleRoute from "./components/RoleRoute";
import PublicRoute from "./components/PublicRoute";
import ChatPage from "./pages/ChatPage";
import Intro from "./pages/Intro";
import EmployerDashboard from "./pages/EmployerDashboard";
import JobSeekerProfile from "./pages/JobSeekerProfile";
import EmployerProfile from "./pages/EmployerProfile";
import SavedJobs from "./pages/SavedJobs";
import AdminVerify from "./pages/AdminVerify";

/* ✅ EXTRA PAGES IMPORTS */
import Companies from "./pages/Companies";
import Blog from "./pages/Blog";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Support from "./pages/Support";
import CompanyPage from "./pages/CompanyPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Intro />} />
      <Route path="/intro" element={<Intro />} />

      {/* 🌐 Public Landing Page */}
      <Route path="/landing" element={<Landing />} />

      {/* 🔓 Public Auth */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* 🏠 Shared Dashboard */}
      <Route
        path="/home"
        element={
          <RoleRoute allowedRoles={["employer", "jobseeker"]}>
            <Home />
          </RoleRoute>
        }
      />

      {/* 🧑‍💼 Employer only */}
      <Route
        path="/create-job"
        element={
          <RoleRoute allowedRoles={["employer"]}>
            <CreateJob />
          </RoleRoute>
        }
      />

      <Route
        path="/employer/jobs"
        element={
          <RoleRoute allowedRoles={["employer"]}>
            <EmployerJobs />
          </RoleRoute>
        }
      />

      <Route
        path="/applicants/:jobId"
        element={
          <RoleRoute allowedRoles={["employer"]}>
            <ViewApplicants />
          </RoleRoute>
        }
      />

      {/* 👨‍💻 Jobseeker Jobs (restored as main jobs route) */}
      <Route
        path="/jobs"
        element={
          <RoleRoute allowedRoles={["jobseeker"]}>
            <JobSeekerJobs />
          </RoleRoute>
        }
      />

      {/* 🌐 Public Jobs Page (alternative route) */}
      <Route path="/browse-jobs" element={<PublicJobs />} />

      {/* 👨‍💻 Jobseeker Dashboard (alternative route) */}
      <Route
        path="/jobseeker/jobs"
        element={
          <RoleRoute allowedRoles={["jobseeker"]}>
            <JobSeekerJobs />
          </RoleRoute>
        }
      />

      <Route
        path="/external-jobs"
        element={
          <RoleRoute allowedRoles={["jobseeker"]}>
            <ExternalJobs />
          </RoleRoute>
        }
      />

      {/* 📄 Job Details - accessible to both roles */}
      <Route
        path="/jobs/:id"
        element={
          <RoleRoute allowedRoles={["jobseeker", "employer"]}>
            <JobDetails />
          </RoleRoute>
        }
      />

      {/* 👤 Profile Routes */}
      <Route
        path="/profile"
        element={
          <RoleRoute allowedRoles={["jobseeker", "employer"]}>
            <ProfilePage />
          </RoleRoute>
        }
      />

      <Route
        path="/profile/:id"
        element={
          <RoleRoute allowedRoles={["jobseeker", "employer"]}>
            <ProfilePage />
          </RoleRoute>
        }
      />

      <Route
        path="/my-applications"
        element={
          <RoleRoute allowedRoles={["jobseeker"]}>
            <MyApplications />
          </RoleRoute>
        }
      />

      {/* 💬 Chat Routes */}
      <Route
        path="/chat"
        element={
          <RoleRoute allowedRoles={["employer", "jobseeker"]}>
            <ChatPage />
          </RoleRoute>
        }
      />

      <Route
        path="/chat/:chatId"
        element={
          <RoleRoute allowedRoles={["employer", "jobseeker"]}>
            <ChatPage />
          </RoleRoute>
        }
      />

      <Route
        path="/chat/application/:applicationId"
        element={
          <RoleRoute allowedRoles={["employer", "jobseeker"]}>
            <ChatPage />
          </RoleRoute>
        }
      />

      <Route
        path="/chat/conversation/:conversationId"
        element={
          <RoleRoute allowedRoles={["employer", "jobseeker"]}>
            <ChatPage />
          </RoleRoute>
        }
      />

      {/* Legacy chat routes for backward compatibility */}
      <Route
        path="/chat/job/:jobId"
        element={
          <RoleRoute allowedRoles={["employer", "jobseeker"]}>
            <ChatPage />
          </RoleRoute>
        }
      />

      <Route
        path="/chat/room/:roomId"
        element={
          <RoleRoute allowedRoles={["employer", "jobseeker"]}>
            <ChatPage />
          </RoleRoute>
        }
      />
      <Route
       path="/employer/dashboard"
       element={
        <RoleRoute allowedRoles={["employer"]}>
          <EmployerDashboard />
        </RoleRoute>
      }
     /><Route
  path="/jobseeker/profile"
  element={
    <RoleRoute allowedRoles={["jobseeker"]}>
      <JobSeekerProfile />
    </RoleRoute>
  }
/>
<Route
  path="/saved-jobs"
  element={
    <RoleRoute allowedRoles={["jobseeker"]}>
      <SavedJobs />
    </RoleRoute>
  }
/>


<Route
  path="/employer/profile"
  element={
    <RoleRoute allowedRoles={["employer"]}>
      <EmployerProfile />
    </RoleRoute>
  }
/>




      {/* 🌍 EXTRA PUBLIC PAGES */}
      <Route path="/companies" element={<Companies />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/support" element={<Support />} />
      <Route path="/blog/:id" element={<BlogArticle />} />
      <Route path="/company/:id" element={<CompanyPage />} />
      <Route path="/admin/verify" element={<AdminVerify />} />

      {/* 🚫 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
