export const getAuth = () => {
  try {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));

    if (!token || !user) return null;

    return { token, user };
  } catch {
    return null;
  }
};
