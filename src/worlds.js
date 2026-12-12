// The world switcher: each world (the workshop, the Civil Yard, more later) is its own home screen,
// standing WORLD_GAP apart in the one scene, all of them drawn all the time. Chunky ◀ ▶ arrows on the
// screen edges, the arrow keys and a swipe glide the camera sideways to the next world (wrapping
// around); the world name and dots change at the midpoint behind a 3-frame scanline flicker.
import { t } from "../core/text.js";

export const WORLD_GAP = 44;
const DUR = 0.8;

const CSS = `
#diy .warrow{position:absolute;top:50%;width:clamp(46px,4.6vw,64px);height:clamp(64px,7vw,92px);margin-top:calc(clamp(64px,7vw,92px) / -2);padding:0;background:#1A1A22;color:#39FF14;border:3px solid #39FF14;box-shadow:4px 4px 0 #000;cursor:pointer;font-family:'Press Start 2P',monospace;font-size:clamp(16px,1.8vw,24px);line-height:1;animation:wpulse 1.6s steps(4) infinite}
#diy .warrow.l{left:max(10px,env(safe-area-inset-left))}
#diy .warrow.r{right:max(10px,env(safe-area-inset-right))}
#diy .warrow:hover{background:#39FF14;color:#1A1A22;animation:none;box-shadow:4px 4px 0 #000,0 0 18px #39FF14}
#diy .warrow:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #000}
@keyframes wpulse{0%,100%{box-shadow:4px 4px 0 #000,0 0 0 #39FF1400}50%{box-shadow:4px 4px 0 #000,0 0 16px #39FF14aa}}
#diy #wname{margin-top:12px;display:inline-flex;flex-direction:column;align-items:center;gap:8px;transition:opacity .16s steps(3)}
#diy #wname.fade{opacity:0}
#diy #wname .wn{display:flex;align-items:center;gap:12px;font-family:'Press Start 2P',monospace;font-size:clamp(11px,1.3vw,16px);color:#39FF14;text-shadow:3px 3px 0 #000}
#diy #wname .wn button{background:none;border:0;padding:4px;color:#39FF14;font:inherit;cursor:pointer;text-shadow:3px 3px 0 #000}
#diy #wname .wn button:hover{color:#E6E0D2}
#diy #wname .wd{display:flex;gap:8px}
#diy #wname .wd i{width:10px;height:10px;border:2px solid #39FF14;box-shadow:2px 2px 0 #000}
#diy #wname .wd i.on{background:#39FF14}
#diy #wflick{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,#00000059 0 2px,transparent 2px 4px);visibility:hidden}
`;

/**
 * worlds: [{ id }] in order. canSwitch() says whether the home screen is free to switch;
 * onSwap(id, first) runs at the midpoint of the glide; onArrive(id) when it ends.
 */
export function createWorlds({ hud, title, sfx, saves, worlds, start, canSwitch, onSwap, onArrive = () => {} }) {
  const slot = saves?.slot?.("worlds", { version: 1, initial: { seen: ["workshop"] } });
  const seen = new Set(slot?.value?.seen ?? ["workshop"]);
  let idx = Math.max(0, worlds.findIndex((w) => w.id === start));
  let shownIdx = idx; // what the name and dots show
  let tr = null; // { from, to, t, swapped, flick }
  let shown = true;

  const style = document.createElement("style");
  style.textContent = CSS;
  hud.append(style);
  const el = (tag, attrs, parent) => {
    const e = document.createElement(tag);
    Object.assign(e, attrs);
    parent.append(e);
    return e;
  };
  const flick = el("div", { id: "wflick" }, hud);
  hud.prepend(flick);
  const left = el("button", { className: "warrow l hit", textContent: "◀" }, hud);
  const right = el("button", { className: "warrow r hit", textContent: "▶" }, hud);
  const name = el("div", { id: "wname", className: "hit" }, title);
  const row = el("div", { className: "wn" }, name);
  const nl = el("button", { textContent: "◀" }, row);
  const label = el("span", {}, row);
  const nr = el("button", { textContent: "▶" }, row);
  const dots = el("div", { className: "wd" }, name);
  left.onclick = nl.onclick = () => go(-1);
  right.onclick = nr.onclick = () => go(1);

  function draw() {
    label.textContent = t(`game.world.${worlds[shownIdx].id}`);
    left.title = nl.title = t("game.world.prev");
    right.title = nr.title = t("game.world.next");
    left.setAttribute("aria-label", left.title);
    right.setAttribute("aria-label", right.title);
    dots.replaceChildren();
    worlds.forEach((w, i) => el("i", { className: i === shownIdx ? "on" : "" }, dots));
  }

  function go(dir) {
    // Clicks during a glide are ignored, so double clicks never stack up.
    if (tr || worlds.length < 2 || !canSwitch()) return false;
    const from = idx;
    idx = (idx + dir + worlds.length) % worlds.length;
    tr = { from, to: idx, t: 0, swapped: false, flick: 0 };
    sfx("blip");
    return true;
  }

  function onKey(e) {
    if (!shown || e.repeat || e.target?.tagName === "INPUT") return;
    if (e.key === "ArrowLeft" && go(-1)) e.preventDefault();
    else if (e.key === "ArrowRight" && go(1)) e.preventDefault();
  }
  window.addEventListener("keydown", onKey);

  const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  draw();
  return {
    current: () => worlds[idx].id,
    busy: () => !!tr,
    go,
    /** A horizontal swipe on the home screen; true when it switched. */
    swipe(dx, dy) {
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return false;
      return go(dx < 0 ? 1 : -1);
    },
    /** World X the home camera stands at this frame, the glide included. */
    camX() {
      if (!tr) return idx * WORLD_GAP;
      return (tr.from + (tr.to - tr.from) * easeInOut(Math.min(1, tr.t))) * WORLD_GAP;
    },
    update(dt) {
      if (!tr) return;
      tr.t += dt / DUR;
      if (tr.t >= 0.36 && !name.classList.contains("fade") && !tr.swapped) name.classList.add("fade");
      if (!tr.swapped && tr.t >= 0.5) {
        tr.swapped = true;
        shownIdx = tr.to;
        draw();
        name.classList.remove("fade");
        tr.flick = 3; // frames
        const id = worlds[tr.to].id;
        const first = !seen.has(id);
        if (first) {
          seen.add(id);
          try { slot?.set({ seen: [...seen] }); } catch { /* keeps playing without saves */ }
        }
        onSwap(id, first);
      }
      flick.style.visibility = tr.flick > 0 ? "visible" : "hidden";
      flick.style.backgroundPositionY = `${tr.flick * 2}px`;
      if (tr.flick > 0) tr.flick--;
      if (tr.t >= 1) {
        const id = worlds[tr.to].id;
        tr = null;
        flick.style.visibility = "hidden";
        onArrive(id);
      }
    },
    setVisible(on) {
      shown = on;
      left.classList.toggle("hidden", !on);
      right.classList.toggle("hidden", !on);
    },
    /** The ◀ button's right edge in pixels, so Ziji can stand clear of it. */
    arrowRight() {
      return shown ? left.getBoundingClientRect().right : 0;
    },
    refresh: draw,
    dispose() {
      window.removeEventListener("keydown", onKey);
      style.remove();
      for (const e of [flick, left, right, name]) e.remove();
    },
  };
}
