
import "dotenv/config";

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
import { generateResumeFeedback } from "./services/geminiService";

// ==================== ENVIRONMENT CHECK ====================

console.log(
  "Gemini API key loaded:",
  Boolean(process.env.GEMINI_API_KEY)
);

// ==================== APP CONFIGURATION ====================

const app = express();
const PORT = 5000;
const JWT_SECRET = "preppilot_secret_key";

// ==================== FILE UPLOAD ====================

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// ==================== MIDDLEWARE ====================

app.use(cors());
app.use(express.json());

// ==================== BASIC ROUTES ====================

app.get("/", (req, res) => {
  res.send("PrepPilot Backend is Running!");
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

    return res.json({
      success: true,
      message: "Login Successful!",
      token,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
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
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)`,
      [name, email, hashedPassword]
    );

    return res.json({
      success: true,
      message: "Registration Successful!",
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration Failed!",
    });
  }
});

// ==================== DATABASE CONNECTION TEST ====================

pool
  .query("SELECT NOW()")
  .then((result) => {
    console.log("Database Connected!");
    console.log(result.rows[0]);
  })
  .catch((error) => {
    console.error("Database Error:", error);
  });

// ==================== PROTECTED DASHBOARD ====================

app.get("/dashboard", authMiddleware, (req, res) => {
  return res.json({
    success: true,
    message: "Welcome to your dashboard!",
  });
});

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

    let parser: PDFParse | undefined;

    try {
      // ==================== READ PDF ====================

      const fs = await import("fs/promises");
      const pdfBuffer = await fs.readFile(req.file.path);

      // ==================== EXTRACT PDF TEXT ====================

      parser = new PDFParse({
        data: pdfBuffer,
      });

      const pdfData = await parser.getText();
      const resumeText = pdfData.text;
      const lowerResumeText = resumeText.toLowerCase();

      console.log("Resume text extracted successfully");

      // ==================== AI RESUME FEEDBACK ====================

      const aiFeedback =
        await generateResumeFeedback(resumeText);

      console.log("AI resume feedback generated");

      // ==================== SKILL DETECTION ====================

      const foundSkills = skills.filter((skill) => {
        const escapedSkill = skill.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );

        const regex = new RegExp(
          `\\b${escapedSkill}\\b`,
          "i"
        );

        return regex.test(resumeText);
      });

      console.log("Skills Found:", foundSkills);

      // ==================== JOB ROLE MATCHING ====================

      const jobMatches = matchJobRoles(foundSkills);

      console.log("Job Role Matches:", jobMatches);

      // ==================== FIND MISSING SKILLS ====================

      const allMissingSkills = [
        ...new Set(
          jobMatches.flatMap(
            (job) => job.missingSkills
          )
        ),
      ];

      // ==================== SKILL PRIORITIES ====================

      const skillPriorities =
        calculateSkillPriority(jobMatches);

      console.log("Skill Priorities:", skillPriorities);

      // ==================== LEARNING RECOMMENDATIONS ====================

      const learningRecommendations =
        getLearningRecommendations(
          allMissingSkills,
          skillPriorities
        );

      console.log(
        "Learning Recommendations:",
        learningRecommendations
      );

      // ==================== EDUCATION DETECTION ====================

      const foundEducation =
        educationKeywords.filter((keyword) =>
          lowerResumeText.includes(keyword.toLowerCase())
        );

      console.log("Education Found:", foundEducation);

      // ==================== PROJECT DETECTION ====================

      const foundProjects = extractProjects(resumeText);

      console.log("Projects Found:", foundProjects);

      // ==================== EXPERIENCE DETECTION ====================

      const foundExperience = extractExperience(resumeText);

      console.log("Experience Found:", foundExperience);

      // ==================== CERTIFICATION DETECTION ====================

      const foundCertifications =
        extractCertifications(resumeText);

      console.log(
        "Certifications Found:",
        foundCertifications
      );

      // ==================== RESUME SCORE ====================

      const resumeScore = calculateResumeScore(
        foundSkills,
        foundEducation,
        foundProjects,
        foundExperience,
        foundCertifications
      );

      const recommendations = generateRecommendations(
        foundSkills,
        foundEducation,
        foundProjects,
        foundExperience,
        foundCertifications
      );

      console.log("Recommendations:", recommendations);
      console.log("Resume Score:", resumeScore + "/100");

      // ==================== CLEAN UP PDF PARSER ====================

      await parser.destroy();
      parser = undefined;

      // ==================== CONVERT ARRAYS TO TEXT ====================

      const skillsText = foundSkills.join(", ");
      const educationText = foundEducation.join(", ");
      const projectsText = foundProjects.join(", ");
      const experienceText = foundExperience.join(", ");
      const certificationsText =
        foundCertifications.join(", ");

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
    learning_recommendations,
    ai_feedback
  )
  VALUES (
    $1, $2, $3, $4, $5, $6, $7,
    $8, $9, $10, $11, $12, $13, $14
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
    aiFeedback,
  ]
);

      console.log("Resume saved for user:", userId);

      // ==================== SEND RESULT TO FRONTEND ====================

      return res.json({
        success: true,
        message: "Resume uploaded and analyzed successfully!",
        aiFeedback,
        skills: foundSkills,
        education: foundEducation,
        projects: foundProjects,
        experience: foundExperience,
        certifications: foundCertifications,
        score: resumeScore,
        recommendations,
        jobMatches,
        learningRecommendations,
        skillPriorities,
      });
    } catch (error) {
      console.error("Resume processing error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to upload and analyze resume",
      });
    } finally {
      if (parser) {
        try {
          await parser.destroy();
        } catch (cleanupError) {
          console.error(
            "PDF parser cleanup error:",
            cleanupError
          );
        }
      }
    }
  }
);

// ==================== GET USER'S LATEST RESUME ====================

app.get("/my-resume", authMiddleware, async (req, res) => {
  const userId = (req as any).user.userId;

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

    return res.json({
      success: true,
      resume: result.rows[0],
    });
  } catch (error) {
    console.error("Fetch resume error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch resume",
    });
  }
});

// ==================== VIEW RESUME FILE ====================

app.get(
  "/my-resume/file",
  authMiddleware,
  async (req, res) => {
    const userId = (req as any).user.userId;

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

      const filePath = path.resolve(
        result.rows[0].filepath
      );

      return res.sendFile(filePath);
    } catch (error) {
      console.error("View resume error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to open resume",
      });
    }
  }
);

// ==================== START SERVER ====================

app.listen(PORT, () => {
  console.log(
    `PrepPilot backend running on http://localhost:${PORT}`
  );
});
