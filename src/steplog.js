// The real-build part of a guide step page: ADD A PHOTO (up to 5, shrunk and kept on this device),
// a full-screen photo viewer with captions, retake and delete, COMPARE (photo beside the step's
// illustration) and I DID THIS FOR REAL. Steps are marked in order, so none is ever skipped, and a
// step with a CAREFUL note needs the learner to confirm they followed it.
import { t } from "../core/text.js";
import { daysBetween } from "./daily.js";
import * as photos from "./photos.js";

const CSS = `
#guide .dl{margin-top:16px;border-top:3px solid #39FF14;padding-top:12px}
#guide .dl h5{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#39FF14;margin:0 0 10px;font-weight:normal;line-height:1.1}
#guide .dl .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#guide .dl .local{font-size:var(--v);color:#B3AA9D;line-height:1.1}
#guide .dl .msg{font-size:var(--v);color:#ffb34a;line-height:1.1;margin-top:8px}
#guide .thumbs{display:flex;gap:6px;margin:10px 0 4px;flex-wrap:wrap}
#guide .thumbs button{width:58px;height:58px;padding:0;border:3px solid #4a4a58;background:#262630 center/cover no-repeat;cursor:pointer;box-shadow:3px 3px 0 #000}
#guide .thumbs button:hover{border-color:#39FF14}
#guide .didit{width:100%;margin-top:12px;font-size:var(--p)!important;padding:16px 12px!important;white-space:normal!important}
#guide .donebox{margin-top:12px;background:#39FF14;color:#1A1A22;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);line-height:1.1;padding:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;box-shadow:4px 4px 0 #000}
#guide .donebox button{font-family:inherit;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);background:#1A1A22;color:#E6E0D2;border:2px solid #1A1A22;padding:6px 8px;cursor:pointer;flex:none}
#guide .safety{display:flex;gap:10px;align-items:flex-start;color:#ffb34a;font-size:var(--v);line-height:1.1;margin:12px 0 0;cursor:pointer;user-select:none}
#guide .safety i{flex:none;width:18px;height:18px;border:3px solid #ffb34a;margin-top:1px}
#guide .safety.ok i{background:#ffb34a}
#guide .later{font-size:var(--v);color:#B3AA9D;margin-top:8px;line-height:1.1}
#guide.gdrop .gside{outline:4px dashed #39FF14;outline-offset:-8px}
#guide .gview{position:absolute;inset:0;background:#0b0b10f6;display:flex;flex-direction:column;pointer-events:auto;z-index:5}
#guide .gview[hidden]{display:none}
#guide .vtop,#guide .vbot{display:flex;gap:10px;align-items:center;padding:12px 16px;flex-wrap:wrap}
#guide .vtop{justify-content:space-between}
#guide .vtop b{font-family:'Press Start 2P',monospace;font-size:var(--p);color:#39FF14;font-weight:normal;line-height:1.5}
#guide .vbot{justify-content:center}
#guide .vimg{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative;touch-action:pan-y;padding:0 64px}
#guide .vimg img{max-width:100%;max-height:100%;object-fit:contain;border:3px solid #39FF14;box-shadow:6px 6px 0 #000;user-select:none;-webkit-user-drag:none}
#guide .vimg .nav{position:absolute;top:50%;transform:translateY(-50%)}
#guide .vimg .nav.l{left:10px}
#guide .vimg .nav.r{right:10px}
#guide .gview input,#guide .gcmp input{flex:1 1 260px;min-width:0;font-family:'VT323',monospace;font-size:var(--v);background:#1A1A22;color:#E6E0D2;border:3px solid #4a4a58;padding:6px 10px}
#guide .gview input:focus,#guide .gcmp input:focus{outline:none;border-color:#39FF14}
#guide .btn.warnbtn{border-color:#ffb34a;color:#ffb34a}
#guide .gbody.cmp .gside{display:none}
#guide .gcmp{display:none;width:50%;flex:none;flex-direction:column;background:#121218;border-right:3px solid #39FF14;pointer-events:auto;min-width:0}
#guide .gbody.cmp .gcmp{display:flex}
#guide .gcmp .cimg{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:10px}
#guide .gcmp img{max-width:100%;max-height:100%;object-fit:contain;border:3px solid #39FF14}
#guide .gcmp .crow{display:flex;gap:8px;align-items:center;padding:8px 10px;flex-wrap:wrap}
#guide .glab{display:inline-block;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#1A1A22;background:#39FF14;padding:6px 8px}
#guide .gwin .glab{position:absolute;right:12px;top:12px}
#guide .glab[hidden]{display:none}
`;

export function createStepLog({ root, body, win, sfx, daily, speak, cheer, onUnlocks, onDots }) {
  const style = document.createElement("style");
  style.textContent = CSS;
  root.append(style);
  const el = (tag, attrs, parent) => {
    const e = document.createElement(tag);
    Object.assign(e, attrs);
    parent?.append(e);
    return e;
  };

  let id = null;
  let all = [];
  let ok = true;
  let step = 0;
  let def = null;
  let block = null;
  let busy = false;
  let note = "";
  let safetyOk = false;
  let photoLine = 0;
  let replacing = null;

  const input = el("input", { type: "file", accept: "image/*", multiple: true, hidden: true }, root);
  input.onchange = async () => {
    const files = [...input.files];
    input.value = "";
    if (!files.length) return;
    if (replacing) {
      const rec = replacing;
      replacing = null;
      try {
        const next = await photos.replace(rec, files[0]);
        all[all.indexOf(rec)] = next;
        sfx("snap");
        if (viewIdx >= 0) showView(viewIdx);
        redraw();
      } catch { note = t("game.daily.save_failed"); redraw(); }
      return;
    }
    addFiles(files);
  };

  // Drag a photo from the computer onto a step page.
  const isImage = (e) => [...(e.dataTransfer?.items ?? [])].some((i) => i.kind === "file");
  root.addEventListener("dragover", (e) => {
    if (!step || !isImage(e)) return;
    e.preventDefault();
    root.classList.add("gdrop");
  });
  root.addEventListener("dragleave", (e) => { if (e.target === root || !root.contains(e.relatedTarget)) root.classList.remove("gdrop"); });
  root.addEventListener("drop", (e) => {
    root.classList.remove("gdrop");
    if (!step) return;
    e.preventDefault();
    addFiles([...(e.dataTransfer?.files ?? [])].filter((f) => f.type.startsWith("image/")));
  });

  const mine = () => all.filter((p) => p.step === step);

  async function addFiles(files) {
    if (!step || busy || !files.length) return;
    if (!ok) { note = t("game.daily.no_storage"); redraw(); return; }
    const room = photos.MAX_PER_STEP - mine().length;
    if (room <= 0) { note = t("game.daily.full"); redraw(); return; }
    busy = true;
    note = files.length > room ? t("game.daily.full_some", { n: room }) : "";
    redraw();
    const at = step;
    let added = 0;
    for (const f of files.slice(0, room)) {
      try {
        all.push(await photos.add(id, at, f));
        added++;
      } catch {
        note = t("game.daily.save_failed");
      }
    }
    busy = false;
    if (added) {
      const unlocks = daily.setPhotos(id, at, all.filter((p) => p.step === at).length);
      sfx("snap");
      photoLine = (photoLine % 6) + 1;
      speak(t(`game.ziji.photo.${photoLine}`));
      onUnlocks(unlocks);
    }
    redraw();
  }

  function relDay(d) {
    const n = daysBetween(d, daily.today());
    return n <= 0 ? t("game.daily.today") : n === 1 ? t("game.daily.yesterday") : t("game.daily.days_ago", { n });
  }

  function redraw() {
    if (!block || !step) return;
    block.replaceChildren();
    el("h5", { textContent: t("game.daily.title") }, block);
    const row = el("div", { className: "row" }, block);
    const n = mine().length;
    const add = el("button", { className: "btn hit", textContent: busy ? t("game.daily.saving") : `📷 ${t("game.daily.add_photo")}` }, row);
    add.disabled = busy || n >= photos.MAX_PER_STEP;
    add.onclick = () => { sfx("click"); replacing = null; input.multiple = true; input.click(); };
    el("span", { className: "local", textContent: n ? t("game.daily.count", { n, max: photos.MAX_PER_STEP }) : t("game.daily.local") }, row);
    if (n) {
      const th = el("div", { className: "thumbs" }, block);
      mine().forEach((p, i) => {
        const b = el("button", { title: p.caption || t("game.daily.photo_n", { n: i + 1, total: n }) }, th);
        b.style.backgroundImage = `url(${photos.urlOf(p)})`;
        b.onclick = () => { sfx("click"); openView(i); };
      });
    }
    if (note) el("div", { className: "msg", textContent: note }, block);
    // Done for real.
    if (daily.isDone(id, step)) {
      const box = el("div", { className: "donebox" }, block);
      el("span", { textContent: `✔ ${t("game.daily.done_on", { when: relDay(daily.doneDate(id, step)) })}` }, box);
      const last = step === daily.total(id) || !daily.isDone(id, step + 1);
      if (last) {
        const u = el("button", { textContent: t("game.daily.undo") }, box);
        u.onclick = () => { sfx("click"); daily.unmark(id, step); onDots(); redraw(); };
      }
    } else if (daily.canMark(id, step)) {
      if (def.warn) {
        const s = el("div", { className: "safety" + (safetyOk ? " ok" : "") }, block);
        el("i", {}, s);
        el("span", { textContent: t("game.daily.safety_ok") }, s);
        s.onclick = () => { sfx("click"); safetyOk = !safetyOk; redraw(); };
      }
      const b = el("button", { className: "btn hit on didit", textContent: t("game.daily.did_it") }, block);
      b.disabled = !!def.warn && !safetyOk;
      b.onclick = markDone;
    } else {
      const b = el("button", { className: "btn hit didit", textContent: t("game.daily.did_it") }, block);
      b.disabled = true;
      el("div", { className: "later", textContent: t("game.daily.first", { n: daily.nextStep(id) }) }, block);
    }
  }

  function markDone() {
    const r = daily.mark(id, step);
    if (!r) return;
    sfx("snap");
    cheer();
    let line;
    if (r.complete) line = t("game.ziji.real_complete", { machine: t(`game.${id}.name`) });
    else if (def.warn) line = t("game.ziji.real_safe", { n: step });
    else line = t(`game.ziji.real.${((step - 1) % 6) + 1}`, { n: step });
    if (r.firstToday && r.streak > 1 && !r.complete) line += " " + t("game.ziji.real_streak", { count: r.streak });
    speak(line);
    safetyOk = false;
    onDots();
    redraw();
    onUnlocks(r.unlocks);
  }

  // ---------------------------------------------------------------- full-screen viewer
  const view = el("div", { className: "gview", hidden: true }, root);
  const vtop = el("div", { className: "vtop" }, view);
  const vcount = el("b", {}, vtop);
  const vclose = el("button", { className: "btn hit" }, vtop);
  const vimgBox = el("div", { className: "vimg" }, view);
  const vimg = el("img", { alt: "" }, vimgBox);
  const vprev = el("button", { className: "btn hit nav l", textContent: "◀" }, vimgBox);
  const vnext = el("button", { className: "btn hit nav r", textContent: "▶" }, vimgBox);
  const vbot = el("div", { className: "vbot" }, view);
  const vcap = el("input", { type: "text", maxLength: 80 }, vbot);
  const vcmp = el("button", { className: "btn hit on" }, vbot);
  const vretake = el("button", { className: "btn hit" }, vbot);
  const vdel = el("button", { className: "btn hit warnbtn" }, vbot);
  let viewIdx = -1;
  let delArmed = false;
  function openView(i) {
    view.hidden = false;
    showView(i);
  }
  function showView(i) {
    const list = mine();
    if (!list.length) { closeView(); return; }
    viewIdx = (i + list.length) % list.length;
    const p = list[viewIdx];
    vimg.src = photos.urlOf(p);
    vcount.textContent = `${t("game.guide.step", { n: step, total: daily.total(id) })} · ${t("game.daily.photo_n", { n: viewIdx + 1, total: list.length })}`;
    vcap.value = p.caption || "";
    vcap.placeholder = t("game.daily.caption");
    vclose.textContent = t("game.close");
    vcmp.textContent = t("game.daily.compare");
    vretake.textContent = t("game.daily.retake");
    delArmed = false;
    vdel.textContent = t("game.daily.delete");
    vprev.hidden = vnext.hidden = list.length < 2;
  }
  function closeView() {
    view.hidden = true;
    viewIdx = -1;
  }
  const current = () => mine()[viewIdx];
  vclose.onclick = () => { sfx("click"); closeView(); };
  vprev.onclick = () => { sfx("click"); showView(viewIdx - 1); };
  vnext.onclick = () => { sfx("click"); showView(viewIdx + 1); };
  const saveCaption = async (rec, value) => {
    if (!rec || (rec.caption || "") === value) return;
    try { await photos.setCaption(rec, value); } catch { /* kept in memory for this visit */ rec.caption = value; }
    redraw();
  };
  vcap.addEventListener("change", () => saveCaption(current(), vcap.value.trim()));
  vcap.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") vcap.blur(); });
  vretake.onclick = () => { sfx("click"); replacing = current(); input.multiple = false; input.click(); };
  vdel.onclick = async () => {
    if (!delArmed) { sfx("click"); delArmed = true; vdel.textContent = t("game.daily.delete_sure"); return; }
    const rec = current();
    sfx("wrong");
    try { await photos.remove(rec); } catch { /* removed from view anyway */ }
    all.splice(all.indexOf(rec), 1);
    daily.setPhotos(id, step, mine().length);
    redraw();
    if (mine().length) showView(Math.min(viewIdx, mine().length - 1));
    else closeView();
  };
  vcmp.onclick = () => { sfx("tab"); const i = viewIdx; closeView(); openCompare(i); };
  // Swipe between photos.
  let swipe = null;
  vimgBox.addEventListener("pointerdown", (e) => { if (e.target === vimg) swipe = e.clientX; });
  vimgBox.addEventListener("pointerup", (e) => {
    if (swipe === null) return;
    const dx = e.clientX - swipe;
    swipe = null;
    if (Math.abs(dx) > 50 && mine().length > 1) { sfx("click"); showView(viewIdx + (dx < 0 ? 1 : -1)); }
  });

  // ---------------------------------------------------------------- compare
  const cmp = el("div", { className: "gcmp" });
  body.prepend(cmp);
  const crowTop = el("div", { className: "crow" }, cmp);
  const cback = el("button", { className: "btn hit" }, crowTop);
  const clab = el("span", { className: "glab" }, crowTop);
  const cimgBox = el("div", { className: "cimg" }, cmp);
  const cimg = el("img", { alt: "" }, cimgBox);
  const crow = el("div", { className: "crow" }, cmp);
  const cprev = el("button", { className: "btn hit", textContent: "◀" }, crow);
  const ccap = el("input", { type: "text", maxLength: 80 }, crow);
  const cnext = el("button", { className: "btn hit", textContent: "▶" }, crow);
  const wlab = el("span", { className: "glab", hidden: true }, win);
  let cmpIdx = -1;
  function openCompare(i) {
    const list = mine();
    if (!list.length) return;
    cmpIdx = (i + list.length) % list.length;
    const p = list[cmpIdx];
    body.classList.add("cmp");
    wlab.hidden = false;
    wlab.textContent = t("game.daily.guide_pic");
    clab.textContent = t("game.daily.yours");
    cback.textContent = "◀ " + t("game.daily.back_step");
    cimg.src = photos.urlOf(p);
    ccap.value = p.caption || "";
    ccap.placeholder = t("game.daily.caption");
    cprev.hidden = cnext.hidden = list.length < 2;
  }
  function closeCompare() {
    body.classList.remove("cmp");
    wlab.hidden = true;
    cmpIdx = -1;
  }
  cback.onclick = () => { sfx("click"); closeCompare(); };
  cprev.onclick = () => { sfx("click"); openCompare(cmpIdx - 1); };
  cnext.onclick = () => { sfx("click"); openCompare(cmpIdx + 1); };
  ccap.addEventListener("change", () => saveCaption(mine()[cmpIdx], ccap.value.trim()));
  ccap.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") ccap.blur(); });

  return {
    /** Loads a machine's photos when its guide opens. */
    async open(machine) {
      id = machine;
      all = [];
      ok = await photos.available();
      if (ok) {
        try { all = await photos.list(machine); } catch { ok = false; }
      }
      redraw();
    },
    /** Adds the real-build block to a step page (n = 0 when the page is not a step). */
    draw(container, n, stepDef) {
      if (n !== step) { safetyOk = false; note = ""; }
      step = n;
      def = stepDef;
      closeView();
      closeCompare();
      block = n ? el("div", { className: "dl" }, container) : null;
      redraw();
    },
    leave() {
      step = 0;
      block = null;
      closeView();
      closeCompare();
    },
    /** Keys for the viewer and compare view; true when handled. */
    key(e) {
      if (viewIdx >= 0) {
        if (e.key === "Escape") { sfx("click"); closeView(); }
        else if (e.key === "ArrowRight") showView(viewIdx + 1);
        else if (e.key === "ArrowLeft") showView(viewIdx - 1);
        return true;
      }
      if (cmpIdx >= 0 && e.key === "Escape") { sfx("click"); closeCompare(); return true; }
      return false;
    },
    dispose() { style.remove(); input.remove(); view.remove(); cmp.remove(); },
  };
}
