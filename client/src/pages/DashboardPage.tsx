import { useEffect, useState } from "react";

function DashboardPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resume, setResume] = useState<any>(null);

  // Logout
  function handleLogout() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  // Select resume
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  }

  // Upload resume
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

    // If upload was successful, fetch the latest resume
    if (data.success) {
      fetchResume();
    }
  }

  // Get user's resume from backend
  async function fetchResume() {
    const token = localStorage.getItem("token");

    const response = await fetch("http://localhost:5000/my-resume", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (data.success) {
      setResume(data.resume);
    }
  }

  // Check authentication + fetch resume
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

    fetchResume();
  }, []);
async function handleViewResume() {
  const token = localStorage.getItem("token");

  const response = await fetch("http://localhost:5000/my-resume/file", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    alert("Could not open resume");
    return;
  }

  const blob = await response.blob();

  const fileUrl = URL.createObjectURL(blob);

  window.open(fileUrl, "_blank");
}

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

      <button onClick={handleUpload}>
        Upload Resume
      </button>

      <hr />

      {/* Show saved resume */}
    {resume && (
  <div>
    <h2>My Resume</h2>

    <p>
      Filename: {resume.filename}
    </p>

    <p>Resume uploaded successfully ✅</p>

    <button onClick={handleViewResume}>
      View Resume
    </button>
  </div>
)}

      <br />

      <button onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
}

export default DashboardPage;