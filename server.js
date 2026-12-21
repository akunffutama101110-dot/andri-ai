import express from "express";
import crypto from "node:crypto";

const app = express();
app.use(express.json({ limit: "200kb" }));
app.use(express.static("public"));

const users = new Map();
const sessions = new Map();
const conversations = new Map();

function clean(value, max = 4000) {
  return String(value ?? "").trim().slice(0, max);
}
function getUser(req) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  return sessions.get(token);
}
function requireUser(req, res, next) {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Silakan masuk terlebih dahulu." });
  req.user = user;
  next();
}
function demoAnswer(prompt) {
  const q = prompt.toLowerCase();
  if (/^(hai|halo|hello|p|hei)\b/.test(q)) {
    return "Halo! 👋 Aku ANDRI AI Mode Demo. Aku masih versi simulasi gratis, jadi jawabanku belum memakai model AI online.";
  }
  if (q.includes("siapa") && (q.includes("kamu") || q.includes("andri"))) {
    return "Aku ANDRI AI, asisten virtual dalam Mode Demo Gratis. Aku dibuat untuk menguji tampilan dan alur chat aplikasi.";
  }
  if (q.includes("jam") || q.includes("tanggal")) {
    return `Sekarang tanggal ${new Date().toLocaleDateString("id-ID", { dateStyle: "full" })}. Ini informasi dari perangkat server demo.`;
  }
  if (q.includes("terima kasih") || q.includes("makasih")) {
    return "Sama-sama! 😊 Ada hal lain yang ingin kamu coba di ANDRI AI Demo?";
  }
  if (q.includes("bantu") || q.includes("jelaskan") || q.includes("apa itu")) {
    return "Aku bisa membantu menguji fitur chat, tetapi Mode Demo belum memiliki kecerdasan AI online. Untuk sekarang, coba fitur daftar, masuk, dan kirim pesan. Jawaban yang lebih lengkap memerlukan integrasi AI sungguhan nantinya.";
  }
  return `Pesanmu sudah diterima: “${prompt.slice(0, 300)}”\n\nIni adalah balasan simulasi ANDRI AI. Mode Demo Gratis belum terhubung ke model AI online, jadi aku belum bisa menjawab pertanyaan secara sungguhan.`;
}

app.get("/api/health", (_req, res) => res.json({ ok: true, mode: "demo" }));
app.get("/api/status", (_req, res) => res.json({ app: "ANDRI AI", configured: false, mode: "demo" }));

app.post("/api/register", (req, res) => {
  const username = clean(req.body.username, 24);
  const password = String(req.body.password || "");
  if (!/^[a-zA-Z0-9_]{3,24}$/.test(username) || password.length < 8) {
    return res.status(400).json({ error: "Username 3–24 karakter; kata sandi minimal 8 karakter." });
  }
  if (users.has(username.toLowerCase())) return res.status(409).json({ error: "Username sudah dipakai." });
  users.set(username.toLowerCase(), { username, password });
  res.json({ ok: true, message: "Akun demo berhasil dibuat. Silakan masuk." });
});

app.post("/api/login", (req, res) => {
  const username = clean(req.body.username, 24);
  const password = String(req.body.password || "");
  const user = users.get(username.toLowerCase());
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Username atau kata sandi salah." });
  }
  const token = crypto.randomBytes(32).toString("hex");
  const safeUser = { username: user.username, role: "user" };
  sessions.set(token, safeUser);
  res.json({ token, user: safeUser, mode: "demo" });
});

app.get("/api/me", requireUser, (req, res) => res.json({ user: req.user, mode: "demo" }));

app.post("/api/chat", requireUser, (req, res) => {
  const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
  const last = [...messages].reverse().find(m => m && m.role === "user" && clean(m.content));
  if (!last) return res.status(400).json({ error: "Pesan kosong." });
  const prompt = clean(last.content);
  const answer = demoAnswer(prompt);
  const conversationId = clean(req.body.conversationId, 100) || crypto.randomUUID();
  const key = `${req.user.username}:${conversationId}`;
  const history = conversations.get(key) || [];
  history.push({ role: "user", content: prompt }, { role: "assistant", content: answer });
  conversations.set(key, history.slice(-100));
  res.json({ answer, conversationId, premium: false, mode: "demo" });
});

app.get("/api/history", requireUser, (req, res) => {
  const rows = [];
  for (const [key, history] of conversations.entries()) {
    if (key.startsWith(`${req.user.username}:`)) {
      rows.push({ id: key.split(":").slice(1).join(":"), title: history.find(x => x.role === "user")?.content || "Chat Demo" });
    }
  }
  res.json({ conversations: rows });
});

app.get("/api/history/:id", requireUser, (req, res) => {
  const history = conversations.get(`${req.user.username}:${req.params.id}`);
  if (!history) return res.status(404).json({ error: "Percakapan tidak ditemukan." });
  res.json({ conversation: { id: req.params.id }, messages: history });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`ANDRI AI Demo listening on ${port}`));
