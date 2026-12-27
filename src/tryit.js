// TRY IT: a small challenge on a part. Pick a setting in each row, press RUN IT, and the 3D part
// runs with it: Ziji says what happened and why, in one or two sentences, using the idea the
// learner just met. Every row is ordinary buttons (Tab, Enter, Space), the result is also written
// out as text, and the setups that work are remembered on this device. Text: game.<id>.try.*.
import { t } from "../core/text.js";

export const TRYIT_CSS = `
#diy #tryit{position:absolute;right:max(18px,env(safe-area-inset-right));top:96px;bottom:92px;width:min(380px,40vw);overflow:auto;background:#1A1A22;border:3px solid #39FF14;box-shadow:6px 6px 0 #000;padding:12px 14px;z-index:3}
#diy #tryit h3{font-family:'Press Start 2P',monospace;font-size:var(--p);color:#39FF14;margin:2px 0 8px;font-weight:normal;line-height:1.5}
#diy #tryit p{margin:0 0 10px;line-height:1.05}
#diy #tryit .row{margin:0 0 10px}
#diy #tryit .row b{display:block;font-family:'Press Start 2P',monospace;font-size:var(--p);font-weight:normal;color:#E6E0D2;margin:0 0 6px}
#diy #tryit .opts{display:flex;flex-wrap:wrap;gap:6px}
#diy #tryit .opts .btn{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);padding:6px 10px;white-space:nowrap}
#diy #tryit .run{width:100%;margin:4px 0 12px}
#diy #tryit .meter{margin:0 0 10px}
#diy #tryit .meter .track{position:relative;height:16px;border:3px solid #4a4a58;background:#0d0d12}
#diy #tryit .meter .fill{position:absolute;left:0;top:0;bottom:0;background:#39FF14}
#diy #tryit .meter .fill.bad{background:#ff5a3a}
#diy #tryit .meter .mark{position:absolute;top:-6px;bottom:-6px;width:3px;background:#E6E0D2}
#diy #tryit .found{color:#39FF14}
#diy #tryit .links{display:flex;flex-wrap:wrap;gap:6px}
#diy #tryit .links .btn{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);padding:6px 10px}
@media (max-width:760px){#diy #tryit{left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));width:auto;top:auto;bottom:150px;max-height:44vh}}
`;

export function createTryIt({ el, parent, saves, sfx, speak, onOpen }) {
  const slot = saves?.slot?.("tryit", { version: 1, initial: { wins: {} } });
  let memory = { wins: {} };
  const wins = (id) => new Set((slot?.value ?? memory).wins?.[id] ?? []);
  const keep = (id, set) => {
    const v = { wins: { ...((slot?.value ?? memory).wins ?? {}), [id]: [...set] } };
    if (slot) slot.set(v);
    else memory = v;
  };

  const box = el("div", { id: "tryit", className: "hidden hit" }, parent);
  box.setAttribute("role", "region");
  let def = null;
  let pick = null;
  let state = { ran: false, result: null, at: 0 };
  let clock = 0;

  const k = (s) => `game.${def.id}.try.${s}`;
  const label = (row, v) => (row === "cells" ? t(k("cells"), { n: v, v: (1.5 * v).toFixed(1) }) : t(k(v)));
  const fmt = (n) => Math.round(n).toLocaleString("en-US");

  function draw() {
    box.replaceChildren();
    el("h3", { textContent: t(k("title")) }, box);
    el("p", { textContent: t(k("goal")) }, box);
    for (const [row, values] of Object.entries(def.tryit.choices)) {
      const r = el("div", { className: "row" }, box);
      const head = el("b", { textContent: t(k(def.tryit.heads?.[row] ?? row)) }, r);
      head.id = `try-${row}`;
      const opts = el("div", { className: "opts" }, r);
      opts.setAttribute("role", "group");
      opts.setAttribute("aria-labelledby", head.id);
      for (const v of values) {
        const b = el("button", { className: "btn hit" + (pick[row] === v ? " on" : ""), textContent: label(row, v) }, opts);
        b.setAttribute("aria-pressed", pick[row] === v);
        b.onclick = () => { sfx("click"); pick = { ...pick, [row]: v }; draw(); box.querySelector(`[aria-labelledby="try-${row}"] .on`)?.focus(); };
      }
    }
    const run = el("button", { className: "btn hit on run", textContent: t(k("run")) }, box);
    run.onclick = () => go();
    if (state.ran) {
      const res = state.result;
      const meter = (name, value, max, mark, bad, text) => {
        const m = el("div", { className: "meter" }, box);
        el("b", { textContent: t(k(name)) }, m);
        const tr = el("div", { className: "track" }, m);
        el("div", { className: "fill" + (bad ? " bad" : ""), style: `width:${Math.min(100, (value / max) * 100)}%` }, tr);
        el("div", { className: "mark", style: `left:${(mark / max) * 100}%` }, tr);
        el("p", { textContent: text, style: "margin:4px 0 0" }, m);
      };
      meter("speed", res.rpm, 10000, 7000, !res.lift, t(k("speed_val"), { rpm: fmt(res.rpm) }));
      meter("heat", res.heat, 16, 8, !res.cool, t(k("heat_val"), { w: res.heat.toFixed(1) }));
    }
    const found = wins(def.id);
    el("p", { className: "found", textContent: t(k("found"), { n: found.size, total: def.tryit.wins }) }, box);
    if (def.foundIn?.length) {
      el("b", { textContent: t("game.try.found_in"), style: "display:block;font-family:'Press Start 2P',monospace;font-size:var(--p);font-weight:normal;margin:4px 0 6px" }, box);
      el("p", { textContent: t(k("found_in_note")) }, box);
      const links = el("div", { className: "links" }, box);
      for (const id of def.foundIn) {
        const b = el("button", { className: "btn hit", textContent: t(`game.${id}.name`) }, links);
        b.onclick = () => { sfx("tab"); onOpen(id); };
      }
    }
  }

  function go() {
    sfx("click");
    const res = def.tryit.run(pick);
    state = { ran: true, result: res, at: clock };
    let line;
    if (!res.cool) line = "try_hot";
    else if (!res.lift) line = pick.cells <= 2 ? "try_slow_volts" : "try_slow_push";
    else {
      const found = wins(def.id);
      found.add(JSON.stringify(pick));
      keep(def.id, found);
      line = found.size >= def.tryit.wins ? "try_win_all" : "try_win";
      sfx("click");
    }
    speak(`game.${def.id}.ziji.${line}`);
    draw();
    box.querySelector(".run")?.focus();
    box.querySelector(".meter")?.scrollIntoView({ block: "nearest" });
    box.querySelector(".found")?.scrollIntoView({ block: "nearest" });
  }

  return {
    open(d) {
      def = d;
      pick = { ...d.tryit.start };
      state = { ran: false, result: null, at: 0 };
      draw();
      box.classList.remove("hidden");
      box.setAttribute("aria-label", t(k("title")));
    },
    close() { box.classList.add("hidden"); def = null; },
    redraw() { if (def) draw(); },
    /** How fast the part's animation runs now: 0 before RUN IT; an overheated motor cuts out after a few seconds. */
    rate() {
      if (!def || !state.ran) return 0;
      const r = state.result.rpm / def.tryit.spinAt;
      if (state.result.cool) return r;
      return r * Math.max(0, 1 - (clock - state.at - 3) / 1.5);
    },
    /** Called every frame with the part's model, so the part can show heat, smoke or pull. */
    update(model, dt) {
      clock += dt;
      if (def?.tryit.update && model) def.tryit.update(model, state, clock);
    },
    reset(model, d) { d?.tryit?.update?.(model, { ran: false, result: { cool: true, rpm: 0 } }, 0); },
  };
}
