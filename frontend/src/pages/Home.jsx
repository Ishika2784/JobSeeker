import JobSeekerHome from "./JobSeekerHome";
import EmployerHome from "./EmployerHome";

export default function Home() {
  const userRaw = localStorage.getItem("user");

  // If something is wrong, just show nothing or a message.
  // DO NOT redirect from Home.
  if (!userRaw) {
    return (
      <div style={{ color: "white", padding: "40px" }}>
        Invalid session. Please logout and login again.
      </div>
    );
  }

  let user;
  try {
    user = JSON.parse(userRaw);
  } catch {
    return (
      <div style={{ color: "white", padding: "40px" }}>
        Invalid session data.
      </div>
    );
  }

  if (user.role === "jobseeker") {
    return <JobSeekerHome />;
  }

  if (user.role === "employer") {
    return <EmployerHome />;
  }

  return (
    <div style={{ color: "white", padding: "40px" }}>
      Unknown role
    </div>
  );
}
