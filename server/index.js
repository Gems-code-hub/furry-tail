// ─────────────────────────────────────────────────────────────────────
// Furry Tail — Express server
// Serves the static site and powers two small APIs:
//   POST /api/chat     -> talk to Kenny / Cosmo / Both
//   GET  /api/gallery   -> auto-lists files dropped into /gallery/photos
//                          and /gallery/videos, no manual config needed
//   POST /api/contact   -> receives the contact form
// ─────────────────────────────────────────────────────────────────────

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const fetch = require("node-fetch");
const { getSystemPrompt, getFallbackReply } = require("./personalities");

const app = express();
const PORT = process.env.PORT || 3000;

const API_URL = process.env.API_URL || "";
const API_KEY = process.env.API_KEY || "";
const API_MODEL = process.env.API_MODEL || "gpt-4o-mini";

const PHOTOS_DIR = path.join(__dirname, "..", "public", "gallery", "photos");
const VIDEOS_DIR = path.join(__dirname, "..", "public", "gallery", "videos");

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

// ── Helpers ────────────────────────────────────────────────────────

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const VIDEO_EXT = new Set([".mp4", ".webm", ".mov"]);

/**
 * Reads a directory and returns files matching the allowed extensions.
 * Files are expected to be named like: kenny-01.jpg / cosmo-02.png /
 * together-03.jpg — the prefix before the first "-" becomes the
 * gallery category. Anything else falls into "together".
 */
function listMedia(dir, allowedExt) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => allowedExt.has(path.extname(file).toLowerCase()))
    .map((file) => {
      const lower = file.toLowerCase();
      let category = "together";
      if (lower.startsWith("kenny")) category = "kenny";
      else if (lower.startsWith("cosmo")) category = "cosmo";
      return { file, category };
    })
    .sort((a, b) => a.file.localeCompare(b.file));
}

/**
 * Calls an OpenAI-compatible /chat/completions endpoint. Works out of
 * the box with OpenAI, Ollama, and any Gemini/other proxy that speaks
 * the same schema. Returns null on any failure so the caller can fall
 * back to a canned in-character line instead of showing an error.
 */
async function callAI(personality, userMessage, history) {
  if (!API_URL || !API_KEY) return null;

  const messages = [
    { role: "system", content: getSystemPrompt(personality) },
    ...(history || []).map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: userMessage }
  ];

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: API_MODEL,
        messages,
        max_tokens: 300,
        temperature: 0.9
      })
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch (err) {
    console.error("AI provider call failed:", err.message);
    return null;
  }
}

// ── Routes ─────────────────────────────────────────────────────────

/**
 * POST /api/chat
 * body: { personality: "kenny" | "cosmo" | "both", message: string, history?: [] }
 */
app.post("/api/chat", async (req, res) => {
  const { personality, message, history } = req.body || {};

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "A message is required." });
  }
  if (!["kenny", "cosmo", "both"].includes(personality)) {
    return res.status(400).json({ error: "personality must be kenny, cosmo, or both." });
  }

  try {
    if (personality === "both") {
      const [kennyReply, cosmoReply] = await Promise.all([
        callAI("kenny", message, history),
        callAI("cosmo", message, history)
      ]);
      return res.json({
        replies: [
          { personality: "kenny", text: kennyReply || getFallbackReply("kenny") },
          { personality: "cosmo", text: cosmoReply || getFallbackReply("cosmo") }
        ]
      });
    }

    const reply = await callAI(personality, message, history);
    return res.json({
      replies: [{ personality, text: reply || getFallbackReply(personality) }]
    });
  } catch (err) {
    console.error("Chat error:", err);
    return res.status(500).json({ error: "Something knocked the server off the table." });
  }
});

/**
 * GET /api/gallery
 * Auto-loads whatever files are physically present inside
 * /public/gallery/photos and /public/gallery/videos — admins never
 * need to edit any config, just drop files in.
 */
app.get("/api/gallery", (req, res) => {
  const photos = listMedia(PHOTOS_DIR, IMAGE_EXT).map((item) => ({
    ...item,
    url: `/gallery/photos/${item.file}`
  }));
  const videos = listMedia(VIDEOS_DIR, VIDEO_EXT).map((item) => ({
    ...item,
    url: `/gallery/videos/${item.file}`
  }));
  res.json({ photos, videos });
});

/**
 * POST /api/contact
 * Minimal handler — logs the message server-side. Wire this up to an
 * email service or database in production.
 */
app.post("/api/contact", (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are all required." });
  }
  console.log("New contact form submission:", { name, email, message });
  res.json({ success: true });
});

// ── 404 handler for unknown API routes ────────────────────────────
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Unknown API route." });
});

// ── Fallback: serve 404.html for any unmatched page route ─────────
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, "..", "public", "404.html"));
});

app.listen(PORT, () => {
  const mode = API_URL && API_KEY ? `live (${API_URL})` : "offline demo mode (no API_KEY set)";
  console.log(`🐾 Furry Tail is running at http://localhost:${PORT}`);
  console.log(`   AI chat mode: ${mode}`);
});
