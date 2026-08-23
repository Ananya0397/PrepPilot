import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import pool from "./config/db";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import { PDFParse } from "pdf-parse";

import { skills } from "./utils/skills";
import { calculateResumeScore } from "./utils/resumeScore";
import { extractCertifications } from "./utils/certifications";
import { extractExperience } from "./utils/experience";
import { extractProjects } from "./utils/projects";
import { educationKeywords } from "./utils/education";
import { generateRecommendations } from "./utils/recommendations";
import authMiddleware from "./middleware/authMiddleware";
import { matchJobRoles } from "./utils/jobMatcher";
import { getLearningRecommendations } from "./utils/learningMatcher";
import { calculateSkillPriority } from "./utils/skillPriority";

const app = express();
const PORT = 5000;


// ==================== FILE UPLOAD ====================

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });


// ==================== JWT ====================

const JWT_SECRET = "preppilot_secret_key";


// ==================== MIDDLEWARE ====================

app.use(cors());
app.use(express.json());


// ==================== BASIC ROUTES ====================

app.get("/", (req, res) => {
  res.send("🚀 PrepPilot Backend is Running!");
});

app.get("/hello", (req, res) => {
  res.send("Hello from PrepPilot Backend!");
});


// ==================== LOGIN ====================

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.json({
        success: false,
        message: "User not found!",
      });
    }

    const user = result.rows[0];

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.json({
        success: false,
        message: "Incorrect password!",
      });
    }

    const token = jwt.sign(
      { userId: user.id },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      success: true,
      message: "Login Successful!",
      token,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error!",
    });
  }
});


// ==================== REGISTER ====================

app.post("/register", async (req, res) => {
  console.log("Register API hit");

  const { name, email, password } = req.body;

  try {

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO users (name, email, password) VALUES ($1, $2, $3)",
      [name, email, hashedPassword]
    );

    res.json({
      success: true,
      message: "Registration Successful!",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Registration Failed!",
    });
  }
});


// ==================== DATABASE CONNECTION TEST ====================

pool.query("SELECT NOW()")
  .then((result) => {
    console.log("✅ Database Connected!");
    console.log(result.rows[0]);
  })
  .catch((err) => {
    console.error("❌ Database Error:", err);
  });


// ==================== PROTECTED DASHBOARD ====================

app.get(
  "/dashboard",
  authMiddleware,
  (req, res) => {

    res.json({
      success: true,
      message: "Welcome to your dashboard!",
    });

  }
);


// ==================== UPLOAD + ANALYZE RESUME ====================

app.post(
  "/upload-resume",
  authMiddleware,
  upload.single("resume"),
  async (req, res) => {

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No resume uploaded",
      });
    }

    const userId = (req as any).user.userId;

    try {

      // ==================== READ PDF ====================

      const fs = await import("fs/promises");

      const pdfBuffer = await fs.readFile(
        req.file.path
      );


      // ==================== EXTRACT PDF TEXT ====================

      const parser = new PDFParse({
        data: pdfBuffer,
      });

      const pdfData = await parser.getText();

      console.log("📄 Resume text extracted successfully");


      // ==================== SKILL DETECTION ====================

      const resumeText = pdfData.text.toLowerCase();

      const foundSkills = skills.filter((skill) => {

        const escapedSkill = skill.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );

        const regex = new RegExp(
          `\\b${escapedSkill}\\b`,
          "i"
        );

        return regex.test(pdfData.text);

      });


      console.log("🧠 Skills Found:");
      console.log(foundSkills);
      // ==================== JOB ROLE MATCHING ====================

const jobMatches = matchJobRoles(foundSkills);

console.log("🎯 Job Role Matches:");
console.log(jobMatches);
// ==================== LEARNING RECOMMENDATIONS ====================

const allMissingSkills = [
  ...new Set(
    jobMatches.flatMap(
      (job) => job.missingSkills
    )
  ),
];

// ==================== SKILL PRIORITY ====================

const skillPriorities =
  calculateSkillPriority(jobMatches);

console.log("🔥 Skill Priorities:");
console.log(skillPriorities);


// ==================== LEARNING RECOMMENDATIONS ====================

const learningRecommendations =
  getLearningRecommendations(
    allMissingSkills,
    skillPriorities
  );

console.log("📚 Learning Recommendations:");
console.log(learningRecommendations);
      // ==================== EDUCATION DETECTION ====================

      const foundEducation =
        educationKeywords.filter((keyword) =>
          resumeText.includes(
            keyword.toLowerCase()
          )
        );

      console.log("🎓 Education Found:");
      console.log(foundEducation);


      // ==================== PROJECT DETECTION ====================

      const foundProjects =
        extractProjects(pdfData.text);

      console.log("📁 Projects Found:");
      console.log(foundProjects);


      // ==================== EXPERIENCE DETECTION ====================

      const foundExperience =
        extractExperience(pdfData.text);

      console.log("💼 Experience Found:");
      console.log(foundExperience);


      // ==================== CERTIFICATION DETECTION ====================

      const foundCertifications =
        extractCertifications(pdfData.text);

      console.log("📜 Certifications Found:");
      console.log(foundCertifications);


      // ==================== RESUME SCORE ====================

      const resumeScore =
        calculateResumeScore(
          foundSkills,
          foundEducation,
          foundProjects,
          foundExperience,
          foundCertifications
        );
      const recommendations =
  generateRecommendations(
    foundSkills,
    foundEducation,
    foundProjects,
    foundExperience,
    foundCertifications
  );

console.log("💡 Recommendations:");
console.log(recommendations);
      console.log(
        "📊 Resume Score:",
        resumeScore + "/100"
      );


      // ==================== DESTROY PDF PARSER ====================

      await parser.destroy();


      // ==================== CONVERT ARRAYS TO TEXT ====================

      const skillsText =
        foundSkills.join(", ");

      const educationText =
        foundEducation.join(", ");

      const projectsText =
        foundProjects.join(", ");

      const experienceText =
        foundExperience.join(", ");

      const certificationsText =
        foundCertifications.join(", ");
const recommendationsText =
  recommendations.join(" || ");
  const jobMatchesText =
  JSON.stringify(jobMatches);

      // ==================== SAVE TO DATABASE ====================

await pool.query(
  `INSERT INTO resumes 
  (
    user_id,
    filename,
    filepath,
    skills,
    education,
    projects,
    experience,
    certifications,
    score,
    recommendations,
    job_matches,
    skill_priorities,
    learning_recommendations
  )
  VALUES (
    $1, $2, $3, $4, $5, $6, $7,
    $8, $9, $10, $11, $12, $13
  )`,
  [
    userId,
    req.file.originalname,
    req.file.path,
    skillsText,
    educationText,
    projectsText,
    experienceText,
    certificationsText,
    resumeScore,
    recommendations.join(" || "),
    JSON.stringify(jobMatches),
    JSON.stringify(skillPriorities),
    JSON.stringify(learningRecommendations),
  ]
);


      console.log(
        "✅ Resume saved for user:",
        userId
      );


      // ==================== SEND RESULT TO FRONTEND ====================

      res.json({
        success: true,
        message:
          "Resume uploaded and analyzed successfully!",

        skills: foundSkills,

        education: foundEducation,

        projects: foundProjects,

        experience: foundExperience,

        certifications: foundCertifications,

        score: resumeScore,
        recommendations: recommendations,
        jobMatches: jobMatches,
        learningRecommendations:
  learningRecommendations,
  skillPriorities:
  skillPriorities,
      });

    } catch (error) {

      console.error(
        "❌ Resume processing error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to upload and analyze resume",
      });

    }

  }
);


// ==================== GET USER'S LATEST RESUME ====================

app.get(
  "/my-resume",
  authMiddleware,
  async (req, res) => {

    const userId =
      (req as any).user.userId;

    try {

      const result = await pool.query(
        `SELECT *
         FROM resumes
         WHERE user_id = $1
         ORDER BY id DESC
         LIMIT 1`,
        [userId]
      );


      if (result.rows.length === 0) {

        return res.json({
          success: false,
          message: "No resume found",
        });

      }


      res.json({
        success: true,
        resume: result.rows[0],
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch resume",
      });

    }

  }
);


// ==================== VIEW RESUME FILE ====================

app.get(
  "/my-resume/file",
  authMiddleware,
  async (req, res) => {

    const userId =
      (req as any).user.userId;

    try {

      const result = await pool.query(
        `SELECT filepath
         FROM resumes
         WHERE user_id = $1
         ORDER BY id DESC
         LIMIT 1`,
        [userId]
      );


      if (result.rows.length === 0) {

        return res.status(404).json({
          success: false,
          message: "No resume found",
        });

      }


      const filePath =
        path.resolve(
          result.rows[0].filepath
        );


      res.sendFile(filePath);

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to open resume",
      });

    }

  }
);


// ==================== START SERVER ====================

app.listen(PORT, () => {

  console.log(
    `🚀 Server is running on http://localhost:${PORT}`
  );

});