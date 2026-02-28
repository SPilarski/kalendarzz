import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("events.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    date TEXT NOT NULL,
    category TEXT NOT NULL,
    isCompleted INTEGER DEFAULT 0
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/events", (req, res) => {
    const events = db.prepare("SELECT * FROM events ORDER BY date ASC").all();
    res.json(events.map(e => ({ ...e, isCompleted: !!e.isCompleted })));
  });

  app.post("/api/events", (req, res) => {
    const { id, title, description, date, category } = req.body;
    const stmt = db.prepare("INSERT INTO events (id, title, description, date, category) VALUES (?, ?, ?, ?, ?)");
    stmt.run(id, title, description, date, category);
    res.status(201).json({ success: true });
  });

  app.delete("/api/events/:id", (req, res) => {
    const stmt = db.prepare("DELETE FROM events WHERE id = ?");
    stmt.run(req.params.id);
    res.json({ success: true });
  });

  app.patch("/api/events/:id", (req, res) => {
    const { isCompleted } = req.body;
    const stmt = db.prepare("UPDATE events SET isCompleted = ? WHERE id = ?");
    stmt.run(isCompleted ? 1 : 0, req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
