// Ziji's studio voice: the same natural man's voice (Liam, ElevenLabs) on every device.
// Each line goes to a tiny Voiceflow agent that says it back word for word, and the audio
// comes back as MP3. Most lines are recorded once and ship with the game (public/voice, made by
// scripts/voice.mjs), so they play at once, offline, for free; any other line is fetched live
// one time and then kept on the device. Nothing here is secret: the project allows public access, so no key
// is ever in the browser. If anything fails (offline, slow, out of credits) the caller
// falls back to the device's own voice.
const PROJECT = "6b2844e940390a44f43f414d";
const RUNTIME = "https://general-runtime.voiceflow.com";
const WAIT_MS = 9000;
const KEEP = "ziji-voice-v1"; // this device's own copy of every line it has heard

/** The words as spoken: no symbols or colour labels, one space between words. */
export const cleanLine = (text) => text
  .replace(/[⚠✔✕✓×·•▶◀❚]/g, " ")
  .replace(/\s*\((?:lime|blue|orange|amber|grey|gray|yellow|white|red|green|pink|cyan)\)/gi, "")
  .replace(/\s+/g, " ")
  .trim()
  .slice(0, 900);

/** A short name for a line, used for the recorded file and this device's copy. */
export function lineKey(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, "0") + text.length.toString(36);
}

export function createStudioVoice() {
  let socket = null;
  let ready = null; // promise of a ready session
  let broken = false; // stays off for this visit after a hard failure
  let n = 0;
  const pending = new Map(); // messageID -> { chunks, resolve, reject, timer }
  const cache = new Map(); // text -> object URL, so repeated lines are free and instant
  const audio = new Audio();
  audio.preload = "auto";

  function fail(err) {
    for (const p of pending.values()) { clearTimeout(p.timer); p.reject(err); }
    pending.clear();
  }

  function connect() {
    if (ready) return ready;
    ready = (async () => {
      const { io } = await import("socket.io-client");
      socket = io(RUNTIME, { path: "/v4/interact/socket", transports: ["websocket"], reconnectionAttempts: 2 });
      let userID = "";
      try { userID = localStorage.getItem("diy.ziji.voice") || ""; } catch {}
      if (!userID) {
        userID = "diy-" + Math.random().toString(36).slice(2, 12);
        try { localStorage.setItem("diy.ziji.voice", userID); } catch {}
      }
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("timeout")), WAIT_MS);
        socket.on("connect", () => socket.emit("client.start", {
          projectID: PROJECT, userID, environmentID: "main", versionVariant: "draft",
          config: { modality: "voice", audioEvents: true, audioEncoding: "audio/mp3" },
        }));
        socket.on("client.started", (d) => {
          if (d?.newSessionRequired) socket.emit("session.create", {});
          else { clearTimeout(timer); resolve(); }
        });
        socket.on("session.created", () => { clearTimeout(timer); resolve(); });
        socket.on("connect_error", (e) => { clearTimeout(timer); reject(e); });
      });
      socket.on("action.trace", ({ trace, messageID }) => {
        const p = pending.get(messageID);
        if (!p || trace?.type !== "audio") return;
        const c = trace.payload?.content;
        if (c) p.chunks.push(Uint8Array.from(atob(c), (ch) => ch.charCodeAt(0)));
      });
      socket.on("action.status", ({ status, messageID, reason }) => {
        const p = pending.get(messageID);
        if (!p) return;
        if (status === "completed") {
          pending.delete(messageID);
          clearTimeout(p.timer);
          if (p.chunks.length) p.resolve(new Blob(p.chunks, { type: "audio/mpeg" }));
          else p.reject(new Error("no audio"));
        } else if (status === "rejected" || status === "failed") {
          pending.delete(messageID);
          clearTimeout(p.timer);
          if (/credit|402|quota|limit/i.test(String(reason))) broken = true;
          p.reject(new Error(String(reason || status)));
        }
      });
      socket.on("session.ended", () => { ready = null; fail(new Error("ended")); });
      socket.on("disconnect", () => { ready = null; fail(new Error("disconnected")); });
    })();
    ready.catch(() => { ready = null; socket?.close(); });
    return ready;
  }

  let recorded = null; // keys of the lines that ship with the game
  const loadRecorded = () => (recorded ??= fetch("./voice/index.json")
    .then((r) => (r.ok ? r.json() : []))
    .then((list) => new Set(list))
    .catch(() => new Set()));
  const kept = () => (typeof caches !== "undefined" ? caches.open(KEEP).catch(() => null) : Promise.resolve(null));

  async function fetchLine(text) {
    if (cache.has(text)) return cache.get(text);
    const key = lineKey(text);
    if ((await loadRecorded()).has(key)) return `./voice/${key}.mp3`;
    const box = await kept();
    const old = await box?.match(`./voice-kept/${key}`).catch(() => null);
    if (old) {
      const url = URL.createObjectURL(await old.blob());
      cache.set(text, url);
      return url;
    }
    await connect();
    const messageID = `z${++n}`;
    const blob = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(messageID); reject(new Error("timeout")); }, WAIT_MS);
      pending.set(messageID, { chunks: [], resolve, reject, timer });
      socket.emit("action.send", { messageID, action: { type: "text", payload: text } });
    });
    box?.put(`./voice-kept/${key}`, new Response(blob, { headers: { "content-type": "audio/mpeg" } })).catch(() => {});
    const url = URL.createObjectURL(blob);
    if (cache.size > 80) { const [k, u] = cache.entries().next().value; URL.revokeObjectURL(u); cache.delete(k); }
    cache.set(text, url);
    return url;
  }

  let turn = 0;
  return {
    /** Speak one line. Resolves when playback starts; rejects so the caller can use the device voice. */
    async say(text) {
      const mine = ++turn;
      audio.pause();
      const line = cleanLine(text);
      const key = lineKey(line);
      if (broken && !(await loadRecorded()).has(key)) throw new Error("studio voice off");
      const url = await fetchLine(line);
      if (mine !== turn) return; // a newer line came in while this one was loading
      audio.src = url;
      await audio.play();
    },
    /** Call from a click so phones allow sound later. */
    unlock() { audio.play().catch(() => {}); audio.pause(); loadRecorded(); },
    stop() { turn++; audio.pause(); },
    get broken() { return false; }, // recorded lines still play when the live voice is off
  };
}
