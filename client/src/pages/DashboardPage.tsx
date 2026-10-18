import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";

function DashboardPage() {
  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [resume, setResume] =
    useState<any>(null);

  const [skills, setSkills] =
    useState<string[]>([]);

  const [education, setEducation] =
    useState<string[]>([]);

  const [projects, setProjects] =
    useState<string[]>([]);

  const [experience, setExperience] =
    useState<string[]>([]);

  const [certifications, setCertifications] =
    useState<string[]>([]);

  const [score, setScore] =
    useState<number | null>(null);

  const [recommendations, setRecommendations] =
    useState<string[]>([]);

  const [jobMatches, setJobMatches] =
    useState<any[]>([]);

  const [learningRecommendations, setLearningRecommendations] =
    useState<any[]>([]);

const [skillPriorities, setSkillPriorities] =
  useState<any[]>([]);
  const [aiFeedback, setAiFeedback] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);

  // ==================== LOGOUT ====================

  function handleLogout() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }


  // ==================== SELECT RESUME ====================

  function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    if (
      e.target.files &&
      e.target.files.length > 0
    ) {
      setSelectedFile(e.target.files[0]);
    }
  }


  // ==================== UPLOAD RESUME ====================

 
  async function handleUpload() {
    if (!selectedFile) {
      alert("Please select a resume first");
      return;
    }

    const formData = new FormData();
    formData.append("resume", selectedFile);

    const token = localStorage.getItem("token");

    // Show the spinner immediately
    setIsUploading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/upload-resume",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(
          data.message ||
            "Failed to upload and analyze resume"
        );
        return;
      }

      // Update resume analysis
      setSkills(data.skills || []);
      setEducation(data.education || []);
      setProjects(data.projects || []);
      setExperience(data.experience || []);
      setCertifications(data.certifications || []);
      setScore(data.score ?? null);
      setRecommendations(data.recommendations || []);
      setJobMatches(data.jobMatches || []);
      setLearningRecommendations(
        data.learningRecommendations || []
      );
      setSkillPriorities(data.skillPriorities || []);
      setAiFeedback(data.aiFeedback || "");

      // Refresh saved resume details
      await fetchResume();

      alert(
        data.message ||
          "Resume uploaded and analyzed successfully!"
      );
    } catch (error) {
      console.error("Resume upload error:", error);

      alert(
        "Failed to upload resume. Please check your backend and try again."
      );
    } finally {
      // Hide the spinner whether upload succeeds or fails
      setIsUploading(false);
    }
  }


  // ==================== GET USER RESUME ====================

  async function fetchResume() {
    const token =
      localStorage.getItem("token");

    try {

      const response = await fetch(
        "http://localhost:5000/my-resume",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data =
        await response.json();

      if (data.success) {

        setResume(
          data.resume
        );


        // Skills

        setSkills(
          data.resume.skills
            ? data.resume.skills.split(", ")
            : []
        );


        // Education

        setEducation(
          data.resume.education
            ? data.resume.education.split(", ")
            : []
        );


        // Projects

        setProjects(
          data.resume.projects
            ? data.resume.projects.split(", ")
            : []
        );


        // Experience

        setExperience(
          data.resume.experience
            ? data.resume.experience.split(", ")
            : []
        );


        // Certifications

        setCertifications(
          data.resume.certifications
            ? data.resume.certifications.split(", ")
            : []
        );


        // Score

        setScore(
          data.resume.score
        );


        // Recommendations

        setRecommendations(
          data.resume.recommendations
            ? data.resume.recommendations.split(" || ")
            : []
        );
        setAiFeedback(data.resume?.ai_feedback || "");
        
        // Job Matches

        setJobMatches(() => {

          if (!data.resume.job_matches) {
            return [];
          }

          try {

            return JSON.parse(
              data.resume.job_matches
            );

          } catch (error) {

            console.error(
              "Failed to parse saved job matches:",
              error
            );

            return [];
          }

        });

      }
      // ==================== SKILL PRIORITIES ====================

setSkillPriorities(() => {

  if (!data.resume.skill_priorities) {
    return [];
  }

  try {

    return typeof data.resume.skill_priorities === "string"
      ? JSON.parse(data.resume.skill_priorities)
      : data.resume.skill_priorities;

  } catch (error) {

    console.error(
      "Failed to parse saved skill priorities:",
      error
    );

    return [];
  }

});


// ==================== LEARNING RECOMMENDATIONS ====================

setLearningRecommendations(() => {

  if (!data.resume.learning_recommendations) {
    return [];
  }

  try {

    return typeof data.resume.learning_recommendations === "string"
      ? JSON.parse(data.resume.learning_recommendations)
      : data.resume.learning_recommendations;

  } catch (error) {

    console.error(
      "Failed to parse saved learning recommendations:",
      error
    );

    return [];
  }

});

    } catch (error) {

      console.error(
        "Failed to fetch resume:",
        error
      );

    }
  }


  // ==================== CHECK AUTHENTICATION ====================

  useEffect(() => {

    const token =
      localStorage.getItem("token");

    fetch(
      "http://localhost:5000/dashboard",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
      .then((response) =>
        response.json()
      )
      .then((data) => {

        if (!data.success) {

          localStorage.removeItem(
            "token"
          );

          window.location.href =
            "/login";
        }

      })
      .catch((error) => {

        console.error(
          "Authentication error:",
          error
        );

      });


    fetchResume();

  }, []);


  // ==================== VIEW RESUME ====================

  async function handleViewResume() {

    const token =
      localStorage.getItem("token");

    try {

      const response = await fetch(
        "http://localhost:5000/my-resume/file",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {

        alert(
          "Could not open resume"
        );

        return;
      }

      const blob =
        await response.blob();

      const fileUrl =
        URL.createObjectURL(blob);

      window.open(
        fileUrl,
        "_blank"
      );

    } catch (error) {

      console.error(
        "Error opening resume:",
        error
      );

      alert(
        "Could not open resume"
      );
    }
  }


  // ==================== DASHBOARD ====================

  return (

    <div className="dashboard">


      {/* ==================== HEADER ==================== */}

      <div className="dashboard-header">

        <div>

          <h1>
            Welcome to PrepPilot 👋
          </h1>

          <p>
            Analyze your resume and prepare
            for your placement journey.
          </p>

        </div>


        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>


      {/* ==================== RESUME UPLOAD ==================== */}

      <div className="dashboard-card upload-card">

        <h2>
          📄 Upload Your Resume
        </h2>

        <p>
          Upload your PDF resume to analyze
          your skills, education, projects
          and experience.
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
  disabled={isUploading || !selectedFile}
>
  {isUploading ? (
    <>
      <span className="upload-spinner"></span>
      Analyzing Resume...
    </>
  ) : (
    "Analyze Resume"
  )}
</button>

{isUploading && (
  <p className="upload-status">
    Your resume is being analyzed. This may take a little
    while while we generate your personalized AI feedback.
  </p>
)}


      </div>


      {/* ==================== CURRENT RESUME ==================== */}

      {resume && (

        <div className="dashboard-card">

          <h2>
            📑 My Resume
          </h2>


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


      {/* ==================== RESUME ANALYSIS ==================== */}

      {score !== null && (

        <div className="analysis-section">


          <h2 className="section-title">
            📊 Resume Analysis
          </h2>


          {/* ==================== SCORE ==================== */}

          <div className="score-card">

            <div
              className="score-circle"
              style={
                {
                  "--score": score,
                } as React.CSSProperties
              }
            >

              <div className="score-inner">

                <span>
                  {score}
                </span>

                <small>
                  /100
                </small>

              </div>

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
                Your resume completeness
                score is {score}/100.
              </p>

            </div>

          </div>


          {/* ==================== ANALYSIS CARDS ==================== */}

          <div className="analysis-grid">


            {/* SKILLS */}

            <div className="analysis-card">

              <h3>
                🧠 Skills
              </h3>


              <div className="skill-list">

                {skills.length > 0 ? (

                  skills.map(
                    (skill, index) => (

                      <span
                        key={index}
                        className="skill-tag"
                      >
                        {skill}
                      </span>

                    )
                  )

                ) : (

                  <p>
                    None detected
                  </p>

                )}

              </div>

            </div>


            {/* EDUCATION */}

            <div className="analysis-card">

              <h3>
                🎓 Education
              </h3>

              <p>

                {education.length > 0
                  ? education.join(", ")
                  : "None detected"}

              </p>

            </div>


            {/* PROJECTS */}

            <div className="analysis-card">

              <h3>
                📁 Projects
              </h3>

              <p>

                {projects.length > 0
                  ? projects.join(", ")
                  : "None detected"}

              </p>

            </div>


            {/* EXPERIENCE */}

            <div className="analysis-card">

              <h3>
                💼 Experience
              </h3>

              <p>

                {experience.length > 0
                  ? experience.join(", ")
                  : "None detected"}

              </p>

            </div>


            {/* CERTIFICATIONS */}

            <div className="analysis-card">

              <h3>
                📜 Certifications
              </h3>

              <p>

                {certifications.length > 0
                  ? certifications.join(", ")
                  : "None detected"}

              </p>

            </div>

          </div>
          

{/* ==================== AI RESUME FEEDBACK ==================== */}


{aiFeedback && (
  <section className="ai-review-section">
    {/* Report heading */}
    <div className="ai-review-header">
      <div className="ai-review-brand">
        <div className="ai-review-icon">
          <span>✦</span>
        </div>

        <div className="ai-review-heading-text">
          <span className="ai-review-eyebrow">
            PREPPILOT / INTELLIGENCE
          </span>

          <h2>Resume Intelligence</h2>

          <p>
            Your personalized resume analysis and improvement roadmap.
          </p>
        </div>
      </div>

      <div className="ai-review-status">
        <span className="ai-status-dot"></span>
        Analysis complete
      </div>
    </div>

    {/* AI report */}
    <div className="ai-review-card">
      <div className="ai-review-card-header">
        <div className="ai-report-label">
          <span className="ai-report-number">01</span>

          <div>
            <h3>Resume assessment</h3>
            <p>Strengths, gaps and actionable insights</p>
          </div>
        </div>

        <span className="ai-powered-label">
          ✦ Gemini powered
        </span>
      </div>

      <div className="ai-review-content">
        <ReactMarkdown>
          {aiFeedback}
        </ReactMarkdown>
      </div>

      <div className="ai-review-footer">
        <span className="ai-footer-icon">✦</span>

        <p>
          Your next opportunity starts with your next improvement.
        </p>

        <span className="ai-footer-label">
          YOUR ACTION PLAN
        </span>
      </div>
    </div>
  </section>
)}




          {/* ==================== RECOMMENDATIONS ==================== */}

          <div className="recommendations-section">

            <div className="section-header">

              <div>

                <h2>
                  Resume Recommendations
                </h2>

                <p>
                  Suggestions to improve your resume
                </p>

              </div>

            </div>


            <div className="recommendations-list">

              {recommendations.length > 0 ? (

                recommendations.map(
                  (recommendation, index) => {

                    const isWarning =
                      recommendation
                        .toLowerCase()
                        .includes("no ") ||

                      recommendation
                        .toLowerCase()
                        .includes("consider") ||

                      recommendation
                        .toLowerCase()
                        .includes("only a few");


                    return (

                      <div
                        key={index}
                        className={`recommendation-card ${
                          isWarning
                            ? "warning"
                            : "success"
                        }`}
                      >

                        <div className="recommendation-icon">

                          {isWarning
                            ? "!"
                            : "✓"}

                        </div>


                        <div className="recommendation-content">

                          <p>
                            {recommendation}
                          </p>

                        </div>

                      </div>

                    );

                  }

                )

              ) : (

                <div className="recommendation-card">

                  <div className="recommendation-content">

                    <p>
                      No recommendations available.
                    </p>

                  </div>

                </div>

              )}

            </div>

          </div>


          {/* ==================== SUGGESTIONS ==================== */}

          <div className="suggestions-card">

            <h2>
              💡 Suggestions
            </h2>


            {score < 80 && (

              <p>
                Your resume has room for improvement.
                Consider adding more projects,
                certifications or experience.
              </p>

            )}


            {score >= 80 && (

              <p>
                Great job! Your resume has strong
                coverage across the major sections.
                Keep building your skills and experience.
              </p>

            )}

          </div>


          {/* ================================================== */}
          {/*                 JOB ROLE MATCHING                  */}
          {/* ================================================== */}

          {jobMatches.length > 0 && (

            <div className="job-matching-section">


              <div className="section-header">

                <h2>
                  🎯 Recommended Job Roles
                </h2>

                <p>
                  Based on the skills detected in your resume
                </p>

              </div>


              {/* ================= JOB ROLES ================= */}

              <div className="job-matches-grid">

                {jobMatches.map(
                  (job, index) => (

                    <div
                      className={`job-match-card role-${job.role
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                      key={job.role}
                    >


                      {/* Job Header */}

                      <div className="job-match-header">

                        <div>

                          <span className="job-rank">
                            #{index + 1}
                          </span>

                          <h3>
                            {job.role}
                          </h3>

                        </div>


                        <span className="match-percentage">
                          {job.matchPercentage}%
                        </span>

                      </div>


                      {/* Progress Bar */}

                      <div className="match-bar">

                        <div
                          className="match-progress"
                          style={{
                            width: `${job.matchPercentage}%`,
                          }}
                        />

                      </div>


                      {/* Matched Skills */}

                      <div className="job-skills">

                        <h4>
                          Matched Skills
                        </h4>

                        <div className="skill-tags">

                          {job.matchedSkills.length > 0 ? (

                            job.matchedSkills.map(
                              (skill: string) => (

                                <span
                                  className="matched-skill"
                                  key={skill}
                                >
                                  {skill}
                                </span>

                              )
                            )

                          ) : (

                            <span>
                              None
                            </span>

                          )}

                        </div>

                      </div>


                      {/* Missing Skills */}

                      <div className="job-skills">

                        <h4>
                          Skills to Improve
                        </h4>

                        <div className="skill-tags">

                          {job.missingSkills.length > 0 ? (

                            job.missingSkills.map(
                              (skill: string) => (

                                <span
                                  className="missing-skill"
                                  key={skill}
                                >
                                  {skill}
                                </span>

                              )
                            )

                          ) : (

                            <span className="all-skills">
                              ✓ All required skills detected
                            </span>

                          )}

                        </div>

                      </div>


                    </div>

                  )
                )}

              </div>

{/* ================================================= */}
{/*                 SKILL PRIORITIES                  */}
{/* ================================================= */}

{skillPriorities.length > 0 && (

  <div className="skill-priority-section">

    <div className="section-header">

      <h2>
        🔥 Your Top Skill Gaps
      </h2>

      <p>
        Focus on these skills to improve your
        job-role matches.
      </p>

    </div>


    <div className="skill-priority-grid">

      {skillPriorities.map((item) => (

        <div
          className={`priority-card priority-${item.priority.toLowerCase()}`}
          key={item.skill}
        >

          <div className="priority-header">

            <h3>
              {item.skill}
            </h3>

            <span className="priority-badge">
              {item.priority}
            </span>

          </div>


          <p className="priority-roles">

            Needed for:

            <strong>
              {" "}
              {item.roles.join(", ")}
            </strong>

          </p>


          <p className="priority-count">

            Required by {item.roleCount} job role
            {item.roleCount > 1 ? "s" : ""}

          </p>

        </div>

      ))}

    </div>

  </div>

)}

              {/* ================================================= */}
              {/*              LEARNING RECOMMENDATIONS              */}
              {/* ================================================= */}

              {learningRecommendations.length > 0 && (

                <div className="learning-section">


                  <div className="section-header">

                    <h2>
                      📚 What You Should Learn Next
                    </h2>

                    <p>
                      Build the skills you're missing for your
                      recommended job roles.
                    </p>

                  </div>


                  <div className="learning-grid">

                    {learningRecommendations.map(
                      (item) => (

                        <div
                          className="learning-card"
                          key={item.skill}
                        >


                          <div className="learning-icon">
  {item.skill === "React"
    ? "⚛️"
    : item.skill === "Node.js"
    ? "🟢"
    : item.skill === "REST APIs"
    ? "🔗"
    : item.skill === "Statistics"
    ? "📊"
    : item.skill === "Data Analysis"
    ? "📈"
    : item.skill === "Docker"
    ? "🐳"
    : item.skill === "AWS"
    ? "☁️"
    : item.skill === "CI/CD"
    ? "⚙️"
    : item.skill === "Excel"
    ? "📗"
    : item.skill === "Power BI"
    ? "📊"
    : item.skill === "Tableau"
    ? "📉"
    : "📚"}
</div>


                          <div className="learning-content">

                            <h3>
                              {item.skill}
                            </h3>


                            <p>
                              {item.description}
                            </p>


                            <a
                              href={item.resource}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="learning-button"
                            >
                              Start Learning →
                            </a>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                </div>

              )}

            </div>

          )}

        </div>

      )}

    </div>

  );
}

export default DashboardPage;