import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const port = process.env.SERVER_PORT || 3000;

app.use(cors());
app.use(express.json());

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "movie_app",
  waitForConnections: true,
  connectionLimit: 10,
});

// Simple in-memory sessions map
const sessions = new Map();

// Admin login route
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password required" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT * FROM admin_users WHERE username = ? LIMIT 1",
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid username or password" });
    }

    const admin = rows[0];

    if (admin.password !== password) {
      return res.status(401).json({ success: false, message: "Invalid username or password" });
    }

    const token = crypto.randomUUID();
    sessions.set(token, { id: admin.admin_id || admin.id, username: admin.username });

    return res.json({
      success: true,
      message: "Login successful",
      token,
      admin: { id: admin.admin_id || admin.id, username: admin.username },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
