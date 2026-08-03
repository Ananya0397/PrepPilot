import express from "express";
import cors from "cors";
import pool from "./config/db";
const app = express();
app.use(cors());
app.use(express.json());
const PORT = 5000;

app.get("/", (req, res) => {
  res.send("🚀 PrepPilot Backend is Running!");
});

app.get("/hello", (req, res) => {
  res.send("Hello from PrepPilot Backend!");
});


app.post("/login", (req, res) => {
  console.log("Request Body:", req.body);

  res.json({
    success: true,
    message: "Login Successful!",
  });
});
pool.query("SELECT NOW()")
  .then((result) => {
    console.log("✅ Database Connected!");
    console.log(result.rows[0]);
  })
  .catch((err) => {
    console.error("❌ Database Error:", err);
  });

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
