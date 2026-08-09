import { useEffect } from "react";
function DashboardPage() {
  function handleLogout() {
  localStorage.removeItem("token");
  window.location.href = "/login";
}
  useEffect(() => {
  const token = localStorage.getItem("token");

  fetch("http://localhost:5000/dashboard", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => response.json())
    .then((data) => {
     if (!data.success) {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }
    });
}, []);
return (
  <div>
    <h1>Dashboard Page</h1>
    <button onClick={handleLogout}>Logout</button>
  </div>
);
}

export default DashboardPage;