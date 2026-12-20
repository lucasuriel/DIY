// Ways in: settings that make DIY easier to read, hear and use. Kept on this device.
//   read: Ziji's lines are spoken aloud, by the device's voice or the studio voice (voice: "device" | "studio").  easy: plain, larger letters.
//   calm: no spinning or swaying (starts on when the device asks for less motion).
import { t } from "../core/text.js";
import { createStudioVoice } from "./studio-voice.js";

export const ACCESS_CSS = `
#diy :focus-visible,#diy.easy :focus-visible{outline:4px solid #fff;outline-offset:3px;box-shadow:0 0 0 8px #1A1A22}
#diy .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#diy #modal{z-index:6;background:#000b}#diy #list{z-index:3}
#diy .panel .big{font-size:var(--v);line-height:1.15;margin:0 0 14px}
#diy .panel .clue{background:#0c0c11;border-left:6px solid #39FF14;padding:12px 16px}
#diy .panel .fine{font-size:var(--v);color:#B3AA9D;margin:12px 0}
#diy .lrow{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px}
#diy .lcount{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#B3AA9D;margin-bottom:10px}
#diy .lopts{display:grid;gap:10px}
#diy .lopts .btn{white-space:normal;text-align:left;padding:16px;font-size:var(--p)}
#diy .lopts .btn.unsure{color:#B3AA9D}
#diy .lopts .btn.miss{border-color:#ffb34a;color:#ffb34a}
#diy .lopts .btn:disabled{cursor:default}
#diy .lfeed{margin-top:14px;line-height:1.1}#diy .lfeed b{color:#39FF14;font-weight:normal;font-size:var(--v)}#diy .lfeed p{margin:6px 0}
#diy .lbar{display:flex;align-items:center;gap:16px;margin:12px 0;font-size:var(--v)}#diy .lbar span{width:5.5em}
#diy .lbar .blocks{display:flex;gap:6px}#diy .lbar i{width:34px;height:26px;border:3px solid #4a4a58}#diy .lbar i.full{background:#39FF14;border-color:#39FF14}
#diy .panel h2:focus{outline:none}
#diy #list{position:absolute;left:max(14px,env(safe-area-inset-left));top:110px;bottom:190px;width:min(320px,42vw);overflow:auto;background:#1A1A22;border:3px solid #39FF14;box-shadow:6px 6px 0 #000;padding:12px;display:flex;flex-direction:column;gap:8px}
#diy #list h3,#diy .machines h3{font-family:'Press Start 2P',monospace;font-size:var(--p);color:#39FF14;margin:4px 0;font-weight:normal;line-height:1.5}
#diy #list .btn{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);padding:10px;white-space:normal;text-align:left}
#diy .machines{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px}
#diy .machines div{display:flex;flex-direction:column;gap:8px}#diy .machines .btn{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);padding:10px;white-space:normal;text-align:left}
#diy .opt{display:flex;gap:16px;align-items:center;margin:0 0 14px}#diy .opt .btn{min-width:88px;text-align:center}#diy .opt p{margin:0;line-height:1.1}
#diy .opt b{display:block;font-weight:normal;color:#39FF14}
#diy a{color:#39FF14}
#diy.easy,#diy.easy .btn,#diy.easy h2,#diy.easy h3,#diy.easy h4,#diy.easy p,#diy.easy li,#diy.easy span,#diy.easy b,#diy.easy .px,#diy.easy .plabel,#diy.easy .tm,#diy.easy .step,#diy.easy .lcount,#diy.easy .meta,#diy.easy small{font-family:Verdana,"DejaVu Sans",system-ui,sans-serif!important;letter-spacing:.01em;text-shadow:none!important}
#diy.easy{font-size:19px}
#diy.easy .btn{font-size:15px!important;font-weight:bold}
#diy.easy p,#diy.easy li,#diy.easy #say,#diy.easy #card p{line-height:1.45!important}
#diy.easy #say{font-size:18px;max-width:min(560px,40vw);max-height:52vh;overflow:auto;pointer-events:auto}
#diy.easy .panel .big{font-size:21px}
@media (max-height:520px),(max-width:760px){
#diy #say{max-width:min(300px,42vw);max-height:38vh;overflow:auto;font-size:var(--v);pointer-events:auto}
#diy #today p,#diy #today .tw{display:none}
#diy #tabs .btn{padding:8px 10px;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v)}#diy #bar .note{display:none}#diy #bar{max-width:46vw;gap:6px}#diy #bar .btn{padding:8px;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v)}
#diy #title h1{font-size:var(--v)}#diy #title p{font-size:var(--v);margin-top:6px}#diy #mname{top:60px}
#diy.easy #say{max-width:min(300px,38vw);font-size:15px}
#diy #hcorner{gap:5px}#diy #hcorner .btn,#diy.easy #hcorner .btn{font-size:var(--p)!important;padding:7px 8px}#diy .hstreak{display:none}
#diy #today{width:min(210px,27vw);padding:8px}#diy #today .btn,#diy.easy #today .btn{font-size:var(--v)!important;padding:8px}
#diy.easy #tabs .btn,#diy.easy #bar .btn{font-size:11px!important}
#diy #list{top:56px;bottom:120px}#diy #card{top:84px;padding:8px 10px}}
`;

// Higher is nicer: a natural man's voice. Modern neural voices first, then well-known clear male
// voices; women's voices only when a device has no man's voice, and robotic or novelty ones never.
const MEN = /\b(guy|andrew|brian|christopher|eric|roger|davis|tony|jason|steffan|ryan|thomas|william|liam|daniel|aaron|alex|arthur|oliver|tom|rishi|evan|nathan|lee|gordon|david|mark|james|george|reed|rocko|male|man)\b/;
const WOMEN = /\b(aria|jenny|ava|emma|sonia|libby|samantha|serena|karen|moira|tessa|allison|zira|susan|hazel|michelle|ana|female|woman|victoria|fiona|kate|catherine|nicky|joanna|salli|kimberly|ivy)\b/;
function score(x) {
  const n = x.name.toLowerCase();
  let s = 0;
  if (/natural|neural|online|enhanced|premium/.test(n)) s += 40;
  if (MEN.test(n)) s += 30;
  else if (WOMEN.test(n)) s -= 30;
  if (/google/.test(n)) s += 10;
  if (/en-us|en-gb/i.test(x.lang)) s += 4;
  if (x.localService) s += 2; // works offline
  if (/espeak|compact|novelty|whisper|bad news|bells|boing|bubbles|cellos|zarvox|trinoids|albert|jester|organ|superstar|fred|ralph|junior|grandpa|wobble|good news/.test(n)) s -= 200;
  return s;
}

export function createAccess({ saves, hud, el, modal, sfx }) {
  const calmWanted = !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const slot = saves?.slot?.("access", { version: 1, initial: {} });
  let v = { read: false, voice: "device", easy: false, calm: calmWanted, ...(slot?.value ?? {}) };
  const live = el("div", { className: "sr" });
  live.setAttribute("aria-live", "polite");
  const synth = window.speechSynthesis;
  let last = "";
  // Ziji's voice: the most natural-sounding man's voice the device has, a little slower than normal,
  // spoken a few sentences at a time so long lines are never cut off.
  let voice = null;
  const pickVoice = () => {
    const lang = (document.documentElement.lang || "en").slice(0, 2);
    const all = synth?.getVoices().filter((x) => x.lang.toLowerCase().startsWith(lang)) ?? [];
    voice = all.sort((a, b) => score(b) - score(a))[0] ?? null;
  };
  synth?.addEventListener?.("voiceschanged", pickVoice);
  pickVoice();
  const clean = (text) => text
    .replace(/[⚠✔✕✓×·•▶◀❚]/g, " ")
    .replace(/\s*\((?:lime|blue|orange|amber|grey|gray|yellow|white|red|green|pink|cyan)\)/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  let studio = null;
  const useStudio = () => v.voice === "studio" && !(studio ??= createStudioVoice()).broken;
  function speak(raw) {
    synth?.cancel();
    studio?.stop();
    const text = clean(raw);
    if (!text) return;
    if (useStudio()) {
      // Same natural voice everywhere; any problem falls back to the device voice for this line.
      studio.say(text).catch((e) => { console.warn("Ziji studio voice:", e?.message ?? e); if (v.read && last === raw) speakDevice(text); });
      return;
    }
    speakDevice(text);
  }
  function speakDevice(clean) {
    if (!synth) return;
    synth.cancel();
    // Whole sentences, joined into lines of a few sentences, so it flows like a person talking
    // instead of stopping at every comma or colon.
    const lines = [];
    for (const part of clean.match(/[^.!?]+[.!?]*/g) ?? [clean]) {
      if (lines.length && lines.at(-1).length + part.length < 160) lines[lines.length - 1] += part;
      else lines.push(part);
    }
    for (const line of lines) {
      const u = new SpeechSynthesisUtterance(line.trim());
      u.lang = voice?.lang ?? (document.documentElement.lang || "en");
      if (voice) u.voice = voice;
      u.rate = 0.95; // calm, easy to follow, still natural
      u.pitch = 1; // the voice's own pitch: shifting it is what makes voices sound synthetic
      u.volume = 0.95;
      synth.speak(u);
    }
  }
  function apply() {
    hud.classList.toggle("easy", v.easy);
    if (!v.read) { synth?.cancel(); studio?.stop(); }
  }
  /** Ziji's whole line at once, for screen readers and the read-aloud voice. */
  function say(text) {
    if (!text || text === last) return;
    last = text;
    live.textContent = text;
    if (!v.read || (!synth && v.voice !== "studio")) return;
    speak(text);
  }
  function voiceRow() {
    const row = el("div", { className: "opt" }, modal.firstChild);
    const b = el("button", { className: "btn hit" }, row);
    const draw = () => {
      b.textContent = t(v.voice === "studio" ? "game.access.voice_studio" : "game.access.voice_device");
      b.classList.toggle("on", v.voice === "studio");
      b.setAttribute("aria-label", `${t("game.access.voice")}: ${b.textContent}`);
    };
    draw();
    b.onclick = () => {
      v = { ...v, voice: v.voice === "studio" ? "device" : "studio" };
      slot?.set(v);
      sfx("click");
      if (v.voice === "studio") (studio ??= createStudioVoice()).unlock();
      draw();
      if (v.read) { last = ""; say(t("game.access.read_test")); }
    };
    const d = el("p", {}, row);
    el("b", { textContent: t("game.access.voice") }, d);
    d.append(t("game.access.voice_about"));
  }
  function open() {
    modal.replaceChildren();
    const p = el("div", { className: "panel" }, modal);
    p.setAttribute("role", "dialog");
    p.setAttribute("aria-modal", "true");
    p.setAttribute("aria-label", t("game.access.title"));
    el("h2", { textContent: t("game.access.title") }, p);
    let first;
    for (const k of ["read", "easy", "calm"]) {
      const row = el("div", { className: "opt" }, p);
      const b = el("button", { className: "btn hit" }, row);
      const draw = () => {
        b.textContent = t(v[k] ? "game.access.on" : "game.access.off");
        b.classList.toggle("on", v[k]);
        b.setAttribute("aria-pressed", v[k]);
        b.setAttribute("aria-label", t(`game.access.${k}`));
      };
      draw();
      b.onclick = () => {
        v = { ...v, [k]: !v[k] };
        slot?.set(v);
        sfx("click");
        apply();
        draw();
        if (k === "read" && v.read) { if (v.voice === "studio") (studio ??= createStudioVoice()).unlock(); last = ""; say(t("game.access.read_test")); }
      };
      const d = el("p", {}, row);
      el("b", { textContent: t(`game.access.${k}`) }, d);
      d.append(t(`game.access.${k}_about`));
      first ??= b;
      if (k === "read") voiceRow();
    }
    const lite = el("p", { className: "big" }, p);
    el("a", { className: "hit", href: "./lite/index.html", textContent: t("game.access.lite") }, lite);
    lite.append(" " + t("game.access.lite_about"));
    el("p", { className: "fine", textContent: t("game.access.keys") }, p);
    const c = el("button", { className: "btn hit", textContent: t("game.close") }, p);
    c.onclick = () => { sfx("click"); modal.classList.add("hidden"); };
    modal.classList.remove("hidden");
    first.focus();
  }
  apply();
  return { open, say, calm: () => v.calm, dispose: () => { synth?.cancel(); studio?.stop(); } };
}
