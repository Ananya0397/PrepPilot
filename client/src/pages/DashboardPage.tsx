import { useEffect, useState } from "react";

function DashboardPage() {
  async function handleUpload() {
  if (!selectedFile) {
    alert("Please select a resume first");
    return;
  }

  const formData = new FormData();

  formData.append("resume", selectedFile);

  const token = localStorage.getItem("token");

  const response = await fetch("http://localhost:5000/upload-resume", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  alert(data.message);
}
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  function handleLogout() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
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

      <h2>Resume Upload</h2>

      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
      />

      {selectedFile && (
        <p>
          Selected file: {selectedFile.name}
        </p>
      )}

      <button onClick={handleUpload}>Upload Resume</button>

      <br />
      <br />

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default DashboardPage;