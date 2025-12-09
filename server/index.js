// index.js — Fully corrected backend for admin login

import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config(); // load environment variables from .env

const app = express();
const PORT = process.env.SERVER_PORT || 5000;

// Parse JSON requests
app.use(express.json());

// Setup CORS using ADMIN_ORIGIN from .env
const builtInOrigins = ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"];
const envOrigins = (process.env.ADMIN_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = Array.from(new Set([...builtInOrigins, ...envOrigins]));

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed by CORS"));
  }
}));

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "movie_app",
  waitForConnections: true,
  connectionLimit: 10,
});

// Simple in-memory session storage
const sessions = new Map();
const ADMIN_FALLBACK_USER = process.env.ADMIN_FALLBACK_USER || "admin";
const ADMIN_FALLBACK_PASS = process.env.ADMIN_FALLBACK_PASS || "admin123";
const ADMIN_TABLES = (process.env.ADMIN_TABLES || "admin_users,admins")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

async function findAdminByUsername(username) {
  for (const table of ADMIN_TABLES) {
    try {
      const [rows] = await pool.query(`SELECT * FROM \`${table}\` WHERE username = ? LIMIT 1`, [username]);
      if (rows.length) {
        return rows[0];
      }
    } catch (error) {
      if (error?.code === "ER_NO_SUCH_TABLE") {
        continue;
      }
      console.error(`Query failed for table ${table}`, error);
      throw error;
    }
  }
  return null;
}

// Optional: simple route to check if server is alive
app.get("/", (_req, res) => {
  res.send("Backend server is running!");
});

// Admin login route
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password required"
      });
    }

    let admin = null;
    try {
      admin = await findAdminByUsername(username);
    } catch (lookupError) {
      console.error("Admin lookup failed", lookupError);
      return res.status(500).json({ success: false, message: "Unable to verify admin" });
    }

    const fallbackAllowed =
      !admin &&
      username.trim().toLowerCase() === ADMIN_FALLBACK_USER.toLowerCase() &&
      password === ADMIN_FALLBACK_PASS;

    if (!admin && !fallbackAllowed) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password"
      });
    }

    if (admin && admin.password !== password) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password"
      });
    }

    const resolvedAdmin =
      admin || {
        id: "fallback",
        username: ADMIN_FALLBACK_USER,
      };

    // Generate session token
    const token = crypto.randomUUID();
    sessions.set(token, { id: resolvedAdmin.admin_id || resolvedAdmin.id, username: resolvedAdmin.username });

    return res.json({
      success: true,
      message: "Login successful",
      token,
      admin: { id: resolvedAdmin.admin_id || resolvedAdmin.id, username: resolvedAdmin.username }
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// Optional: Protected route to check session
app.get("/profile", (req, res) => {
  const token = req.header("x-admin-token");
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  const admin = sessions.get(token);
  res.json({ success: true, admin });
});

// Middleware to verify admin token
function verifyAdmin(req, res, next) {
  const token = req.header("x-admin-token");
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  req.admin = sessions.get(token);
  next();
}

// Get statistics
app.get("/api/stats", verifyAdmin, async (req, res) => {
  try {
    const [userCount] = await pool.query("SELECT COUNT(*) as count FROM users");
    const [movieCount] = await pool.query("SELECT COUNT(*) as count FROM movies");
    const [pendingCount] = await pool.query("SELECT COUNT(*) as count FROM movies WHERE status = 'pending'");
    
    res.json({
      users: userCount[0]?.count || 0,
      movies: movieCount[0]?.count || 0,
      pending: pendingCount[0]?.count || 0
    });
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch statistics" });
  }
});

// Get all movies
app.get("/api/movies", verifyAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        movie_id as id,
        title,
        description,
        poster_url,
        trailer_url,
        genre,
        year,
        actors,
        user_id,
        status,
        created_at,
        updated_at
      FROM movies 
      ORDER BY created_at DESC
    `);
    
    const movies = rows.map(movie => ({
      ...movie,
      actors: typeof movie.actors === 'string' ? JSON.parse(movie.actors) : movie.actors
    }));
    
    res.json(movies);
  } catch (error) {
    console.error("Get movies error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch movies" });
  }
});

// Add a new movie
app.post("/api/movies", verifyAdmin, async (req, res) => {
  try {
    const { title, description, poster_url, trailer_url, genre, year, actors, status } = req.body;
    
    if (!title) {
      return res.status(400).json({ success: false, message: "Title is required" });
    }
    
    const [result] = await pool.query(`
      INSERT INTO movies 
      (title, description, poster_url, trailer_url, genre, year, actors, status, created_at, updated_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
    `, [
      title,
      description || null,
      poster_url || null,
      trailer_url || null,
      genre || null,
      year || null,
      actors ? JSON.stringify(actors) : null,
      status || 'approved'
    ]);
    
    res.status(201).json({ 
      success: true, 
      message: "Movie added successfully",
      movieId: result.insertId 
    });
  } catch (error) {
    console.error("Add movie error:", error);
    res.status(500).json({ success: false, message: "Failed to add movie" });
  }
});

// Update movie status
app.put("/api/movies/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, title, description, poster_url, trailer_url, genre, year, actors } = req.body;
    
    const updates = [];
    const values = [];
    
    if (status !== undefined) {
      updates.push("status = ?");
      values.push(status);
    }
    if (title !== undefined) {
      updates.push("title = ?");
      values.push(title);
    }
    if (description !== undefined) {
      updates.push("description = ?");
      values.push(description);
    }
    if (poster_url !== undefined) {
      updates.push("poster_url = ?");
      values.push(poster_url);
    }
    if (trailer_url !== undefined) {
      updates.push("trailer_url = ?");
      values.push(trailer_url);
    }
    if (genre !== undefined) {
      updates.push("genre = ?");
      values.push(genre);
    }
    if (year !== undefined) {
      updates.push("year = ?");
      values.push(year);
    }
    if (actors !== undefined) {
      updates.push("actors = ?");
      values.push(JSON.stringify(actors));
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: "No fields to update" });
    }
    
    updates.push("updated_at = NOW()");
    values.push(id);
    
    await pool.query(
      `UPDATE movies SET ${updates.join(", ")} WHERE movie_id = ?`,
      values
    );
    
    res.json({ success: true, message: "Movie updated successfully" });
  } catch (error) {
    console.error("Update movie error:", error);
    res.status(500).json({ success: false, message: "Failed to update movie" });
  }
});

// Delete a movie
app.delete("/api/movies/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM movies WHERE movie_id = ?", [id]);
    res.json({ success: true, message: "Movie deleted successfully" });
  } catch (error) {
    console.error("Delete movie error:", error);
    res.status(500).json({ success: false, message: "Failed to delete movie" });
  }
});

// Get all users
app.get("/api/users", verifyAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        user_id as id,
        email,
        name,
        created_at,
        updated_at
      FROM users 
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch users" });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
