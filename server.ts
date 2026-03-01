import express from "express";
import { createServer as createViteServer } from "vite";
import cookieParser from "cookie-parser";
import { v4 as uuidv4 } from "uuid";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());

// Initialize SQLite Database
const db = new Database('app.db');

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE,
    password TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS user_data (
    user_id TEXT PRIMARY KEY,
    data TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

// Middleware to handle cookies and user identification
app.use((req, res, next) => {
  let userId = req.cookies.userId;
  if (!userId) {
    userId = uuidv4();
    res.cookie('userId', userId, { maxAge: 30 * 24 * 60 * 60 * 1000, httpOnly: true }); // 30 days
  }
  req.userId = userId;
  next();
});

// API Routes

// Get user data
app.get("/api/user/data", (req, res) => {
  try {
    const stmt = db.prepare('SELECT data FROM user_data WHERE user_id = ?');
    const row = stmt.get(req.userId) as any;
    res.json({ data: row ? JSON.parse(row.data) : {} });
  } catch (error) {
    console.error("Error fetching user data:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Save user data
app.post("/api/user/data", (req, res) => {
  try {
    const dataStr = JSON.stringify(req.body);
    const stmt = db.prepare(`
      INSERT INTO user_data (user_id, data, updated_at) 
      VALUES (?, ?, CURRENT_TIMESTAMP) 
      ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP
    `);
    stmt.run(req.userId, dataStr);
    res.json({ success: true });
  } catch (error) {
    console.error("Error saving user data:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Calculation endpoints (Simulating Python backend logic)
app.post("/api/calc/electron-config", (req, res) => {
  const { atomicNumber } = req.body;
  // Basic logic for demonstration
  let n = parseInt(atomicNumber);
  if (isNaN(n) || n <= 0) return res.status(400).json({ error: "Invalid atomic number" });
  
  // Simplified calculation for demo
  const maxElectrons = (shell) => 2 * Math.pow(shell, 2);
  let remaining = n;
  let shell = 1;
  let config = [];
  
  while (remaining > 0) {
    let capacity = maxElectrons(shell);
    let fill = Math.min(remaining, capacity);
    config.push({ shell, electrons: fill });
    remaining -= fill;
    shell++;
  }
  
  res.json({ result: config });
});

// Add more calculation endpoints here...

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
