// Records Ziji's studio voice once, so players hear it at once, offline and for free.
// Run: node scripts/voice.mjs   (needs the internet and ffmpeg; uses Voiceflow credits)
// Writes public/voice/<key>.mp3 and public/voice/index.json. Lines already recorded are skipped,
// so it can be stopped and run again. Lines it can't know ahead of time (a streak count, which
// part was just placed) are left to the live voice, which keeps them on each device after once.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { io } from "socket.io-client";
import { cleanLine, lineKey } from "../src/studio-voice.js";

const PROJECT = "6b2844e940390a44f43f414d";
const OUT = path.resolve("public/voice");
const d = JSON.parse(fs.readFileSync("text/en.json", "utf8"));
const t = (k, p = {}) => (d[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => p[n] ?? "");

// Every line Ziji can say that doesn't depend on the moment.
const lines = new Set([t("game.access.read_test")]);
for (const k of Object.keys(d)) if (/(^game\.ziji\.|\.ziji\.)/.test(k) && !d[k].includes("{")) lines.add(t(k));
const machines = [...new Set(Object.keys(d).map((k) => k.match(/^game\.([a-z0-9_]+)\.info\./)?.[1]).filter(Boolean))];
for (const m of machines) {
  for (const k of Object.keys(d)) {
    const part = k.match(new RegExp(`^game\\.${m}\\.info\\.(.+)$`))?.[1];
    if (!part) continue;
    const name = t(`game.${m}.part.${part}`), info = t(k);
    lines.add(t("game.ziji.pick", { name, info })); // tapping or picking a part
  }
  const total = Object.keys(d).filter((k) => k.startsWith(`game.${m}.step.`)).length;
  for (let i = 0; i < total; i++) {
    const hint = t(`game.${m}.hint.${i + 1}`);
    if (d[`game.${m}.hint.${i + 1}`]) {
      lines.add(t("game.ziji.wrong", { hint }));
      lines.add(t("game.ziji.idle", { hint }));
    }
  }
  if (total) lines.add(t("game.ziji.build", { step: `${t("game.step", { n: 1, total })}: ${t(`game.${m}.step.1`)}` }));
}

fs.mkdirSync(OUT, { recursive: true });
const todo = [...lines].map(cleanLine).filter(Boolean).map((text) => ({ text, key: lineKey(text) }));
const have = () => fs.readdirSync(OUT).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4));
const left = todo.filter((x) => !fs.existsSync(path.join(OUT, `${x.key}.mp3`)));
console.log(`${todo.length} lines, ${left.length} to record`);

const save = () => {
  const want = new Set(todo.map((x) => x.key));
  fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(have().filter((k) => want.has(k)).sort()));
};
if (!left.length) { save(); process.exit(0); }

const s = io("https://general-runtime.voiceflow.com", { path: "/v4/interact/socket", transports: ["websocket"] });
let i = 0, n = 0, misses = 0, cur = null;
const done = (code) => { save(); console.log(`recorded ${n}, ${have().length} files`); s.close(); process.exit(code); };
const next = () => {
  if (i >= left.length) return done(0);
  cur = { ...left[i++], id: `v${i}`, chunks: [] };
  cur.timer = setTimeout(() => { console.log("timed out:", cur.text.slice(0, 60)); miss(); }, 30000);
  s.emit("action.send", { messageID: cur.id, action: { type: "text", payload: cur.text } });
};
const miss = () => { clearTimeout(cur.timer); if (++misses >= 3) { console.log("stopping: 3 failures in a row (out of credits?)"); done(1); } else next(); };
s.on("connect", () => s.emit("client.start", {
  projectID: PROJECT, userID: "diy-recorder", environmentID: "main", versionVariant: "draft",
  config: { modality: "voice", audioEvents: true, audioEncoding: "audio/mp3" },
}));
s.on("client.started", (x) => (x?.newSessionRequired ? s.emit("session.create", {}) : next()));
s.on("session.created", next);
s.on("action.trace", ({ trace, messageID }) => {
  if (messageID !== cur?.id) return;
  if (trace.type === "text" && trace.payload?.message?.trim() !== cur.text) console.log("note: said differently:", trace.payload?.message?.slice(0, 80));
  if (trace.type === "audio" && trace.payload?.content) cur.chunks.push(Buffer.from(trace.payload.content, "base64"));
});
s.on("action.status", ({ status, messageID, reason }) => {
  if (messageID !== cur?.id || status === "accepted") return;
  if (status !== "completed" || !cur.chunks.length) { console.log("failed:", status, reason ?? ""); return miss(); }
  clearTimeout(cur.timer);
  misses = 0;
  const raw = path.join(OUT, `${cur.key}.raw.mp3`);
  fs.writeFileSync(raw, Buffer.concat(cur.chunks));
  // 48 kbps mono is plenty for speech and keeps the game small.
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-ac", "1", "-b:a", "48k", path.join(OUT, `${cur.key}.mp3`)]);
  fs.unlinkSync(raw);
  if (++n % 25 === 0) { save(); console.log(`${n}/${left.length}`); }
  next();
});
s.on("connect_error", (e) => { console.log("can't connect:", e.message); done(1); });
