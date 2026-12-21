import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

app.post("/api/chat", async (req, res) => {
  try {
    if (!API_KEY) return res.status(503).json({ error: "Server belum dikonfigurasi. Pemilik perlu memasang OPENAI_API_KEY." });
    const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
    const safeMessages = messages.slice(-20).map(m => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || "").slice(0, 8000)
    })).filter(m => m.content.trim());

    if (!safeMessages.length) return res.status(400).json({ error: "Pesan masih kosong." });

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        instructions: "Kamu adalah Andri AI, asisten AI yang ramah, cerdas, jelas, dan membantu. Jawab dalam bahasa yang digunakan pengguna. Jangan mengaku sebagai ChatGPT; identitasmu Andri AI.",
        input: safeMessages.map(m => ({ role: m.role, content: [{ type: "input_text", text: m.content }] }))
      })
    });
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data?.error?.message || "Layanan AI sedang bermasalah." });
    }
    const answer = (data.output || []).flatMap(item => item.content || [])
      .filter(part => part.type === "output_text")
      .map(part => part.text).join("\n").trim();
    res.json({ answer: answer || "Maaf, aku belum mendapat jawaban. Coba lagi." });
  } catch (err) {
    res.status(500).json({ error: "Tidak bisa menghubungi layanan AI. Periksa koneksi server." });
  }
});

app.get("/health", (_req, res) => res.json({ ok: true, app: "Andri AI" }));
app.listen(PORT, () => console.log(`Andri AI berjalan di port ${PORT}`));
