import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import pool from "./config/db";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import { PDFParse } from "pdf-parse";
import authMiddleware from "./middleware/authMiddleware";

const app = express();
const PORT = 5000;
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });
const JWT_SECRET = "preppilot_secret_key";

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("🚀 PrepPilot Backend is Running!");
});

app.get("/hello", (req, res) => {
  res.send("Hello from PrepPilot Backend!");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
      
    );
console.log(result.rows);
    if (result.rows.length === 0) {
      return res.json({
        success: false,
        message: "User not found!",
      });
    }

    const user = result.rows[0];
    console.log("User found:", user);

    const passwordMatch = await bcrypt.compare(password, user.password);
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

app.post("/register", async (req, res) => {
  console.log("Register API hit");
  console.log(req.body);
  const { name, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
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

pool.query("SELECT NOW()")
  .then((result) => {
    console.log("✅ Database Connected!");
    console.log(result.rows[0]);
  })
  .catch((err) => {
    console.error("❌ Database Error:", err);
  });
  app.get("/dashboard", authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "Welcome to your dashboard!",
  });
});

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
      await pool.query(
        "INSERT INTO resumes (user_id, filename, filepath) VALUES ($1, $2, $3)",
        [userId, req.file.originalname, req.file.path]
      );
      const fs = await import("fs/promises");

const pdfBuffer = await fs.readFile(req.file.path);

const parser = new PDFParse({
  data: pdfBuffer,
});

const pdfData = await parser.getText();

console.log("📄 Resume Text:");
console.log(pdfData.text);

await parser.destroy();
      console.log("Resume saved for user:", userId);

      res.json({
        success: true,
        message: "Resume uploaded and saved successfully!",
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to save resume information",
      });
    }
  }
);
app.get("/my-resume", authMiddleware, async (req, res) => {
  const userId = (req as any).user.userId;

  try {
    const result = await pool.query(
      "SELECT * FROM resumes WHERE user_id = $1 ORDER BY id DESC LIMIT 1",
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
      message: "Failed to fetch resume",
    });
  }
});
app.get("/my-resume/file", authMiddleware, async (req, res) => {
  const userId = (req as any).user.userId;

  try {
    const result = await pool.query(
      "SELECT filepath FROM resumes WHERE user_id = $1 ORDER BY id DESC LIMIT 1",
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No resume found",
      });
    }

    const filePath = path.resolve(result.rows[0].filepath);

    res.sendFile(filePath);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to open resume",
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});