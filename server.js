import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.HASBAL_AI_MODEL || "gpt-4.1-mini";

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "32kb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: "draft-8", legacyHeaders: false }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (_req, res) => {
  res.json({ ready: Boolean(process.env.OPENAI_API_KEY), name: "HASBAL AI" });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "HASBAL AI is not connected yet. A trusted adult or site administrator needs to configure the API key on the server." });
    }

    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return res.status(400).json({ error: "Please send a valid conversation." });
    }

    const cleanMessages = messages.map((m) => {
      if (!["user", "assistant"].includes(m?.role) || typeof m?.content !== "string") {
        throw new Error("Invalid message format.");
      }
      return { role: m.role, content: m.content.slice(0, 6000) };
    });

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: MODEL,
      instructions: "You are HASBAL AI, a helpful, clear, respectful assistant. Explain things in accessible language. If you are unsure, say so.",
      input: cleanMessages
    });

    res.json({ reply: response.output_text || "I couldn't create a text response. Please try again." });
  } catch (error) {
    console.error("HASBAL AI request failed:", error?.message || error);
    res.status(500).json({ error: "Sorry, HASBAL AI couldn't complete that request. Please try again." });
  }
});

app.get("/{*splat}", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => {
  console.log(`HASBAL AI is running at http://localhost:${PORT}`);
});