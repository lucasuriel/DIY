// TEST ME: a short check before and after learning about a machine, so a learner can see what
// changed. The questions come from the game's own part descriptions: "which part does this job?".
// The BEFORE check gives no answers away and always offers "not sure yet"; the AFTER check explains
// each answer and can show the part on the 3D model. Scores stay on this device.
import { t } from "../core/text.js";

const COUNT = 4;

/** Hides a part's own name inside its description, so the description can be a fair question. */
export function hideName(info, name) {
  const words = name.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3);
  return words.reduce((s, w) => s.replace(new RegExp(`\\b${w.replace(/(ies|es|s)$/i, "")}\\p{L}*`, "giu"), "____"), info);
}
function shuffled(list, seed) {
  const out = [...list];
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function questionsFor(def, round) {
  const seed = [...def.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 233280;
  const name = (id) => t(`game.${def.id}.part.${id}`);
  const picked = shuffled(def.parts, seed).slice(0, COUNT);
  // The same ideas in both rounds, in a different order.
  return shuffled(picked, seed + round * 977).map((id, i) => ({
    id,
    text: hideName(t(`game.${def.id}.info.${id}`), name(id)),
    options: shuffled([id, ...shuffled(def.parts.filter((p) => p !== id && name(p) !== name(id)), seed + i * 131 + round).slice(0, 2)], seed + i * 17 + round * 5),
  }));
}

export function createLearn({ saves, el, modal, sfx, onGoLearn, onShow, onClose }) {
  const slot = saves?.slot?.("learn", { version: 1, initial: { checks: {} } });
  let memory = { checks: {} };
  const all = () => (slot?.value ?? memory).checks ?? {};
  const put = (id, v) => {
    const next = { checks: { ...all(), [id]: v } };
    memory = next;
    slot?.set(next);
  };
  const result = (id) => all()[id] ?? {};

  function panel(def) {
    modal.replaceChildren();
    const p = el("div", { className: "panel learn" }, modal);
    p.setAttribute("role", "dialog");
    p.setAttribute("aria-modal", "true");
    p.setAttribute("aria-label", `${t("game.learn.title")}: ${t(`game.${def.id}.name`)}`);
    modal.classList.remove("hidden");
    return p;
  }
  const button = (parent, text, fn, on) => {
    const b = el("button", { className: "btn hit" + (on ? " on" : ""), textContent: text }, parent);
    b.onclick = fn;
    return b;
  };
  const close = () => { modal.classList.add("hidden"); onClose?.(); };

  function open(def) {
    const r = result(def.id);
    const p = panel(def);
    el("h2", { textContent: `${t("game.learn.title")}: ${t(`game.${def.id}.name`)}` }, p);
    if (r.before && r.after) return results(def);
    el("p", { className: "big", textContent: t(r.before ? "game.learn.intro_after" : "game.learn.intro_before") }, p);
    const row = el("div", { className: "lrow" }, p);
    button(row, t(r.before ? "game.learn.start_after" : "game.learn.start_before"), () => { sfx("tab"); run(def, r.before ? 2 : 1); }, true).focus();
    if (r.before) button(row, t("game.learn.go_learn"), () => { sfx("tab"); close(); onGoLearn(); });
    button(row, t("game.close"), () => { sfx("click"); close(); });
  }

  function run(def, round) {
    const qs = questionsFor(def, round);
    const answers = [];
    const ask = (i) => {
      const q = qs[i];
      const p = panel(def);
      el("div", { className: "lcount", textContent: t("game.learn.count", { n: i + 1, total: qs.length }) }, p);
      const h = el("h2", { textContent: t("game.learn.which"), tabIndex: -1 }, p);
      el("p", { className: "big clue", textContent: `“${q.text}”` }, p);
      const list = el("div", { className: "lopts" }, p);
      const choose = (id) => {
        answers[i] = id;
        const right = id === q.id;
        if (round === 1) {
          sfx("click");
          return i + 1 < qs.length ? ask(i + 1) : finish();
        }
        sfx(right ? "snap" : "wrong");
        for (const b of list.children) {
          b.disabled = true;
          if (b.dataset.id === q.id) b.classList.add("on");
          else if (b.dataset.id === id) b.classList.add("miss");
        }
        const f = el("div", { className: "lfeed" }, p);
        f.setAttribute("role", "status");
        el("b", { textContent: t(right ? "game.learn.right" : "game.learn.not_yet", { name: t(`game.${def.id}.part.${q.id}`) }) }, f);
        el("p", { textContent: t(`game.${def.id}.info.${q.id}`) }, f);
        const row = el("div", { className: "lrow" }, f);
        button(row, t(i + 1 < qs.length ? "game.guide.next" : "game.learn.see_result"), () => { sfx("click"); i + 1 < qs.length ? ask(i + 1) : finish(); }, true).focus();
      };
      for (const id of q.options) {
        const b = button(list, t(`game.${def.id}.part.${id}`), () => choose(id));
        b.dataset.id = id;
      }
      button(list, t("game.learn.unsure"), () => choose(null)).classList.add("unsure");
      h.focus();
    };
    const finish = () => {
      const score = qs.filter((q, i) => answers[i] === q.id).length;
      const r = result(def.id);
      const v = { score, total: qs.length, missed: qs.filter((q, i) => answers[i] !== q.id).map((q) => q.id) };
      put(def.id, round === 1 ? { before: v } : { ...r, after: v });
      if (round === 2) return results(def);
      const p = panel(def);
      el("h2", { textContent: t("game.learn.saved") }, p);
      el("p", { className: "big", textContent: t("game.learn.next") }, p);
      const row = el("div", { className: "lrow" }, p);
      button(row, t("game.learn.go_learn"), () => { sfx("tab"); close(); onGoLearn(); }, true).focus();
    };
    ask(0);
  }

  function results(def) {
    const { before, after } = result(def.id);
    const p = panel(def);
    el("h2", { textContent: t("game.learn.change", { name: t(`game.${def.id}.name`) }) }, p);
    for (const [k, v] of [["before", before], ["after", after]]) {
      const row = el("div", { className: "lbar" }, p);
      el("span", { textContent: t(`game.learn.${k}`) }, row);
      const bar = el("div", { className: "blocks" }, row);
      bar.setAttribute("aria-hidden", "true");
      for (let i = 0; i < v.total; i++) el("i", { className: i < v.score ? "full" : "" }, bar);
      el("b", { textContent: `${v.score} / ${v.total}` }, row);
    }
    el("p", { className: "big", textContent: t(after.score > before.score ? "game.learn.up" : after.score === after.total ? "game.learn.full" : "game.learn.same") }, p);
    if (after.missed.length) {
      el("h3", { textContent: t("game.learn.look_again") }, p);
      const row = el("div", { className: "lrow" }, p);
      for (const id of after.missed) button(row, t(`game.${def.id}.part.${id}`), () => { sfx("tab"); close(); onShow(id); });
    }
    el("p", { className: "fine", textContent: t("game.learn.fine") }, p);
    const row = el("div", { className: "lrow" }, p);
    button(row, t("game.close"), () => { sfx("click"); close(); }, true).focus();
    button(row, t("game.learn.again"), () => { sfx("click"); put(def.id, { before }); open(def); });
  }
  return { open, result };
}
