// Ziji's studio voice: the same natural man's voice (Liam, ElevenLabs) on every device.
// Each line goes to a tiny Voiceflow agent that says it back word for word, and the audio
// comes back as MP3. Nothing here is secret: the project allows public access, so no key
// is ever in the browser. If anything fails (offline, slow, out of credits) the caller
// falls back to the device's own voice.
const PROJECT = "6b2844e940390a44f43f414d";
const RUNTIME = "https://general-runtime.voiceflow.com";
const WAIT_MS = 9000;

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

  async function fetchLine(text) {
    if (cache.has(text)) return cache.get(text);
    await connect();
    const messageID = `z${++n}`;
    const blob = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { pending.delete(messageID); reject(new Error("timeout")); }, WAIT_MS);
      pending.set(messageID, { chunks: [], resolve, reject, timer });
      socket.emit("action.send", { messageID, action: { type: "text", payload: text } });
    });
    const url = URL.createObjectURL(blob);
    if (cache.size > 80) { const [k, u] = cache.entries().next().value; URL.revokeObjectURL(u); cache.delete(k); }
    cache.set(text, url);
    return url;
  }

  let turn = 0;
  return {
    /** Speak one line. Resolves when playback starts; rejects so the caller can use the device voice. */
    async say(text) {
      if (broken) throw new Error("studio voice off");
      const mine = ++turn;
      audio.pause();
      const url = await fetchLine(text.slice(0, 900));
      if (mine !== turn) return; // a newer line came in while this one was loading
      audio.src = url;
      await audio.play();
    },
    /** Call from a click so phones allow sound later. */
    unlock() { audio.play().catch(() => {}); audio.pause(); connect().catch(() => {}); },
    stop() { turn++; audio.pause(); },
    get broken() { return broken; },
  };
}
