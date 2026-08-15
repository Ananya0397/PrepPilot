import { useEffect, useState } from "react";

function DashboardPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resume, setResume] = useState<any>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [education, setEducation] = useState<string[]>([]);
  const [projects, setProjects] = useState<string[]>([]);
  const [experience, setExperience] = useState<string[]>([]);
  const [certifications, setCertifications] = useState<string[]>([]);
  const [score, setScore] = useState<number | null>(null);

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

    if (data.success) {
      setSkills(data.skills);
      setEducation(data.education);
      setProjects(data.projects);
      setExperience(data.experience);
      setCertifications(data.certifications);
      setScore(data.score);

      fetchResume();
    }
  }

  // Get user's resume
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

      setSkills(
        data.resume.skills
          ? data.resume.skills.split(", ")
          : []
      );

      setEducation(
        data.resume.education
          ? data.resume.education.split(", ")
          : []
      );

      setProjects(
        data.resume.projects
          ? data.resume.projects.split(", ")
          : []
      );

      setExperience(
        data.resume.experience
          ? data.resume.experience.split(", ")
          : []
      );

      setCertifications(
        data.resume.certifications
          ? data.resume.certifications.split(", ")
          : []
      );

      setScore(data.resume.score);
    }
  }

  // Check authentication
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

  // View resume
  async function handleViewResume() {
    const token = localStorage.getItem("token");

    const response = await fetch(
      "http://localhost:5000/my-resume/file",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      alert("Could not open resume");
      return;
    }

    const blob = await response.blob();

    const fileUrl = URL.createObjectURL(blob);

    window.open(fileUrl, "_blank");
  }

  return (
    <div className="dashboard">

      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>Welcome to PrepPilot 👋</h1>
          <p>Analyze your resume and prepare for your placement journey.</p>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>


      {/* Resume Upload */}
      <div className="dashboard-card upload-card">

        <h2>📄 Upload Your Resume</h2>

        <p>
          Upload your PDF resume to analyze your skills,
          education, projects and experience.
        </p>

        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
        />

        {selectedFile && (
          <p className="selected-file">
            Selected: {selectedFile.name}
          </p>
        )}

        <button
          className="primary-button"
          onClick={handleUpload}
        >
          Analyze Resume
        </button>

      </div>


      {/* Current Resume */}
      {resume && (
        <div className="dashboard-card">

          <h2>📑 My Resume</h2>

          <div className="resume-info">

            <div>
              <p className="resume-name">
                {resume.filename}
              </p>

              <p className="success-text">
                ✓ Resume uploaded successfully
              </p>
            </div>

            <button
              className="secondary-button"
              onClick={handleViewResume}
            >
              View Resume
            </button>

          </div>

        </div>
      )}


      {/* Resume Analysis */}
      {score !== null && (

        <div className="analysis-section">

          <h2 className="section-title">
            📊 Resume Analysis
          </h2>

          {/* Score */}
          <div className="score-card">

            <div className="score-circle">
              <span>{score}</span>
              <small>/100</small>
            </div>

            <div>
              <h2>
                {score >= 80
                  ? "Excellent Resume! 🎉"
                  : score >= 60
                  ? "Good Resume! 👍"
                  : "Room for Improvement 💡"}
              </h2>

              <p>
                Your resume completeness score is {score}/100.
              </p>
            </div>

          </div>


          {/* Analysis Cards */}
          <div className="analysis-grid">

            {/* Skills */}
            <div className="analysis-card">
              <h3>🧠 Skills</h3>

              <div className="skill-list">
                {skills.length > 0 ? (
                  skills.map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>None detected</p>
                )}
              </div>
            </div>


            {/* Education */}
            <div className="analysis-card">
              <h3>🎓 Education</h3>

              <p>
                {education.length > 0
                  ? education.join(", ")
                  : "None detected"}
              </p>
            </div>


            {/* Projects */}
            <div className="analysis-card">
              <h3>📁 Projects</h3>

              <p>
                {projects.length > 0
                  ? projects.join(", ")
                  : "None detected"}
              </p>
            </div>


            {/* Experience */}
            <div className="analysis-card">
              <h3>💼 Experience</h3>

              <p>
                {experience.length > 0
                  ? experience.join(", ")
                  : "None detected"}
              </p>
            </div>


            {/* Certifications */}
            <div className="analysis-card">
              <h3>📜 Certifications</h3>

              <p>
                {certifications.length > 0
                  ? certifications.join(", ")
                  : "None detected"}
              </p>
            </div>

          </div>


          {/* Suggestions */}
          <div className="suggestions-card">

            <h2>💡 Suggestions</h2>

            {score < 80 && (
              <p>
                Your resume has room for improvement.
                Consider adding more projects, certifications
                or experience.
              </p>
            )}

            {score >= 80 && (
              <p>
                Great job! Your resume has strong coverage
                across the major sections. Keep building your
                skills and experience.
              </p>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default DashboardPage;