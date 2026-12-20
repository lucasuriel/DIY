// MY BUILDS: one card per machine (real progress, streak, last task), each machine's build diary
// (its photos as a timeline in step order, with BEFORE / AFTER once complete), the badge shelf and
// Ziji's wardrobe. Every number comes from daily.js; photos come from this device only.
import { t } from "../core/text.js";
import { BADGES, BUILD_IDS, GEAR, daysBetween } from "./daily.js";
import { GUIDES } from "./guides/index.js";
import { iconURL } from "./pixelart.js";
import * as photos from "./photos.js";

const CSS = `
#builds{position:absolute;inset:max(12px,2.2vh) max(12px,1.8vw);display:flex;flex-direction:column;border:4px solid #39FF14;box-shadow:8px 8px 0 #000;pointer-events:auto}
#builds section.wsec{background:transparent}
#builds[hidden]{display:none}
#builds .bhead{display:flex;align-items:center;gap:14px;padding:10px 14px;background:#1A1A22;border-bottom:3px solid #39FF14;flex-wrap:wrap}
#builds .bhead h2{flex:1;margin:0;font-family:'Press Start 2P',monospace;font-size:calc(var(--p)*2);color:#39FF14;text-shadow:3px 3px 0 #000;line-height:1.4}
#builds .streak{display:flex;align-items:center;gap:8px;font-family:'Press Start 2P',monospace;font-size:var(--p);color:#ffe066;text-shadow:2px 2px 0 #000;white-space:nowrap}
#builds .streak img,#diy .hstreak img{width:20px;height:20px;image-rendering:pixelated}
#builds .bscroll{flex:1;overflow:auto;background:transparent}
#builds section{background:#1A1A22;padding:14px 16px 18px;border-bottom:3px solid #2b2b35}
#builds h3{font-family:'Press Start 2P',monospace;font-size:var(--p);color:#39FF14;margin:0 0 12px;font-weight:normal;line-height:1.5}
#builds .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
#builds .card{background:#22222a;border:3px solid #4a4a58;box-shadow:4px 4px 0 #000;padding:12px;cursor:pointer;display:flex;flex-direction:column;gap:8px;text-align:left;color:#E6E0D2;font-family:'VT323',monospace;font-size:var(--v);line-height:1.1}
#builds .card:hover{border-color:#39FF14}
#builds .card.complete{border-color:#ffd34d}
#builds .card b{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#E6E0D2;font-weight:normal;line-height:1.1}
#builds .card .bar{height:14px;border:2px solid #39FF14;background:#121218;position:relative}
#builds .card .bar i{position:absolute;left:0;top:0;bottom:0;background:#39FF14}
#builds .card .prog{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#39FF14;line-height:1.1}
#builds .card .dim{color:#7E766C}
#builds .card .cstreak{display:flex;align-items:center;gap:6px;color:#ffe066}
#builds .card .cstreak img{width:20px;height:20px;image-rendering:pixelated}
#builds .card .row{display:flex;gap:6px;margin-top:4px;flex-wrap:wrap}
#builds .card .row .btn{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);padding:8px 8px}
#builds .ribbon{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#1A1A22;background:#ffd34d;padding:4px 6px;align-self:flex-start}
#builds .shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
#builds .badge{display:flex;gap:10px;align-items:center;font-size:var(--v);line-height:1.1;color:#B3AA9D}
#builds .badge img{width:60px;height:60px;image-rendering:pixelated;flex:none}
#builds .badge b{display:block;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#E6E0D2;font-weight:normal;margin-bottom:5px;line-height:1.1}
#builds .badge.locked{opacity:.55}
#builds .ward{display:flex;gap:16px;flex-wrap:wrap}
#builds .wprev{width:min(260px,100%);height:260px;border:3px solid #39FF14;flex:none;background:transparent;box-shadow:4px 4px 0 #000}
#builds .gear{flex:1;min-width:240px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;align-content:start}
#builds .gitem{display:flex;gap:10px;align-items:center;background:#22222a;border:3px solid #4a4a58;padding:8px;font-size:var(--v);line-height:1.1;color:#B3AA9D}
#builds .gitem.locked{opacity:.55}
#builds .gitem img{width:60px;height:60px;image-rendering:pixelated;flex:none}
#builds .gitem b{display:block;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#E6E0D2;font-weight:normal;margin-bottom:5px}
#builds .gitem .btn{margin-left:auto;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);padding:8px}
#builds .tl{position:relative;padding-left:30px}
#builds .tl:before{content:"";position:absolute;left:9px;top:6px;bottom:6px;width:4px;background:#39FF14}
#builds .tstep{position:relative;margin-bottom:18px}
#builds .tstep:before{content:"";position:absolute;left:-28px;top:2px;width:14px;height:14px;background:#1A1A22;border:3px solid #39FF14}
#builds .tstep.done:before{background:#39FF14}
#builds .tstep h4{margin:0 0 4px;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#39FF14;font-weight:normal;line-height:1.1}
#builds .tstep p{margin:0 0 8px;font-size:var(--v);line-height:1.1;color:#E6E0D2}
#builds .tstep .when{font-size:var(--v);color:#B3AA9D}
#builds .tphotos{display:flex;gap:10px;flex-wrap:wrap}
#builds .tphoto{width:150px;cursor:pointer}
#builds .tphoto div{width:150px;height:112px;background:#262630 center/cover no-repeat;border:3px solid #4a4a58;box-shadow:3px 3px 0 #000}
#builds .tphoto:hover div{border-color:#39FF14}
#builds .tphoto span{display:block;font-size:var(--v);color:#B3AA9D;line-height:1.1;margin-top:5px}
#builds .ba{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:18px;background:#22222a;border:3px solid #ffd34d;padding:12px;box-shadow:4px 4px 0 #000}
#builds .ba > div{flex:1;min-width:200px;text-align:center}
#builds .ba img{width:100%;max-height:300px;object-fit:contain;border:3px solid #E6E0D2;background:#121218}
#builds .ba b{display:block;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#ffd34d;margin-bottom:8px;font-weight:normal}
#builds .empty{font-size:var(--v);color:#B3AA9D;line-height:1.1}
#builds .bview{position:absolute;inset:0;background:#0b0b10f6;display:flex;flex-direction:column;z-index:3}
#builds .bview[hidden]{display:none}
#builds .bview .vt{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;gap:10px}
#builds .bview .vt b{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#39FF14;font-weight:normal;line-height:1.1}
#builds .bview .vi{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 64px;position:relative;touch-action:pan-y}
#builds .bview img{max-width:100%;max-height:100%;object-fit:contain;border:3px solid #39FF14}
#builds .bview .nav{position:absolute;top:50%;transform:translateY(-50%)}
#builds .bview .vc{padding:12px 16px 18px;text-align:center;font-size:var(--v);color:#E6E0D2;min-height:30px}
`;

export function createBuilds({ hud, sfx, daily, onOpenGuide, onClose }) {
  const style = document.createElement("style");
  style.textContent = CSS;
  hud.append(style);
  const el = (tag, attrs, parent) => {
    const e = document.createElement(tag);
    Object.assign(e, attrs);
    parent?.append(e);
    return e;
  };
  const root = el("div", { id: "builds", hidden: true, className: "hit" }, hud);
  let diaryOf = null;
  let cache = {};
  const ids = BUILD_IDS.filter((id) => GUIDES[id]);

  const when = (d) => {
    const n = daysBetween(d, daily.today());
    return n <= 0 ? t("game.daily.today") : n === 1 ? t("game.daily.yesterday") : t("game.daily.days_ago", { n });
  };
  const streakEl = (count, parent) => {
    const s = el("div", { className: "streak" }, parent);
    el("img", { src: iconURL("streak"), alt: "" }, s);
    el("span", { textContent: count ? t("game.daily.streak", { n: count }) : t("game.daily.no_streak") }, s);
    return s;
  };

  async function load(id) {
    if (!cache[id]) {
      try { cache[id] = (await photos.available()) ? await photos.list(id) : []; } catch { cache[id] = []; }
    }
    return cache[id];
  }

  function draw() {
    root.replaceChildren();
    const head = el("div", { className: "bhead" }, root);
    if (diaryOf) {
      const b = el("button", { className: "btn hit", textContent: "◀ " + t("game.daily.my_builds") }, head);
      b.onclick = () => { sfx("click"); diaryOf = null; draw(); };
      el("h2", { textContent: t("game.daily.diary_of", { machine: t(`game.${diaryOf}.name`) }) }, head);
      streakEl(daily.streak(diaryOf).count, head);
    } else {
      el("h2", { textContent: t("game.daily.my_builds") }, head);
      streakEl(daily.streak().count, head);
    }
    const c = el("button", { className: "btn hit", textContent: t("game.close") }, head);
    c.onclick = () => { sfx("click"); close(); };
    const scroll = el("div", { className: "bscroll" }, root);
    if (diaryOf) drawDiary(scroll, diaryOf);
    else drawMain(scroll);
  }

  function drawMain(scroll) {
    const sec = el("section", {}, scroll);
    el("h3", { textContent: t("game.daily.machines") }, sec);
    const cards = el("div", { className: "cards" }, sec);
    for (const id of ids) {
      const total = daily.total(id);
      const done = daily.doneCount(id);
      const card = el("div", { className: "card" + (done >= total ? " complete" : "") }, cards);
      el("b", { textContent: t(`game.${id}.name`) }, card);
      if (done >= total) el("span", { className: "ribbon", textContent: t("game.daily.complete") }, card);
      const bar = el("div", { className: "bar" }, card);
      el("i", { style: `width:${(100 * done) / total}%` }, bar);
      el("span", { className: "prog", textContent: t("game.daily.card_progress", { done, total }) }, card);
      const s = daily.streak(id).count;
      const sl = el("span", { className: s ? "cstreak" : "dim" }, card);
      if (s) el("img", { src: iconURL("streak"), alt: "" }, sl);
      sl.append(s ? t("game.daily.streak", { n: s }) : t("game.daily.no_streak"));
      const last = daily.lastDone(id);
      el("span", { className: last ? "" : "dim", textContent: last ? t("game.daily.last", { n: last.step, when: when(last.date) }) : t("game.daily.not_started") }, card);
      const pc = daily.photoCount(id);
      el("span", { className: "dim", textContent: t("game.daily.photos_n", { n: pc }) }, card);
      const row = el("div", { className: "row" }, card);
      const diary = el("button", { className: "btn hit", textContent: t("game.daily.diary") }, row);
      const next = daily.nextStep(id);
      const go = el("button", { className: "btn hit on", textContent: next ? t("game.daily.go_step", { n: next }) : t("game.daily.open_guide") }, row);
      card.onclick = () => { sfx("tab"); diaryOf = id; draw(); };
      diary.onclick = (e) => { e.stopPropagation(); sfx("tab"); diaryOf = id; draw(); };
      go.onclick = (e) => { e.stopPropagation(); sfx("tab"); close(); onOpenGuide(id, next ?? 0); };
    }
    // Badge shelf.
    const shelf = el("section", {}, scroll);
    el("h3", { textContent: t("game.daily.badges") }, shelf);
    const grid = el("div", { className: "shelf" }, shelf);
    for (const b of BADGES) {
      if (b.startsWith("complete_") && !GUIDES[b.slice(9)]) continue;
      const has = daily.hasBadge(b);
      const key = b.startsWith("complete_") ? "complete" : b;
      const machine = b.startsWith("complete_") ? t(`game.${b.slice(9)}.name`) : "";
      const d = el("div", { className: "badge" + (has ? "" : " locked") }, grid);
      el("img", { src: iconURL(b, !has), alt: "" }, d);
      const tx = el("div", {}, d);
      el("b", { textContent: t(`game.badge.${key}.name`, { machine }) }, tx);
      tx.append(has ? t("game.daily.earned", { when: when(daily.badgeDate(b)) }) : t(`game.badge.${key}.how`, { machine }));
    }
    // Wardrobe.
    const ward = el("section", { className: "wsec" }, scroll);
    el("h3", { textContent: t("game.daily.wardrobe") }, ward);
    const w = el("div", { className: "ward" }, ward);
    preview = el("div", { className: "wprev" }, w);
    const list = el("div", { className: "gear" }, w);
    for (const g of GEAR) {
      const has = daily.hasGear(g);
      const it = el("div", { className: "gitem" + (has ? "" : " locked") }, list);
      el("img", { src: iconURL(g, !has), alt: "" }, it);
      const tx = el("div", {}, it);
      el("b", { textContent: t(`game.gear.${g}.name`) }, tx);
      tx.append(has ? t("game.gear.cosmetic") : t(`game.gear.${g}.how`));
      if (has) {
        const on = daily.wearing(g);
        const b = el("button", { className: "btn hit" + (on ? " on" : ""), textContent: on ? t("game.daily.wear_on") : t("game.daily.wear_off") }, it);
        b.onclick = () => { sfx("click"); daily.setWear(g, !on); draw(); };
      }
    }
  }

  let preview = null;
  async function drawDiary(scroll, id) {
    preview = null;
    const sec = el("section", {}, scroll);
    const loading = el("p", { className: "empty", textContent: "…" }, sec);
    const list = await load(id);
    if (diaryOf !== id) return;
    loading.remove();
    const total = daily.total(id);
    if (daily.doneCount(id) >= total && list.length >= 2) {
      const ba = el("div", { className: "ba" }, sec);
      for (const [lab, p] of [["before", list[0]], ["after", list[list.length - 1]]]) {
        const d = el("div", {}, ba);
        el("b", { textContent: t(`game.daily.${lab}`) }, d);
        el("img", { src: photos.urlOf(p), alt: "" }, d);
        el("div", { className: "tphoto", style: "width:auto" }, d).append(el("span", { textContent: `${t("game.guide.step", { n: p.step, total })}${p.caption ? " · " + p.caption : ""}` }));
      }
    }
    if (!list.length && !daily.doneCount(id)) {
      el("p", { className: "empty", textContent: t("game.daily.diary_empty") }, sec);
      return;
    }
    const tl = el("div", { className: "tl" }, sec);
    for (let n = 1; n <= total; n++) {
      const ps = list.filter((p) => p.step === n);
      const done = daily.isDone(id, n);
      const isNext = daily.nextStep(id) === n;
      if (!ps.length && !done && !isNext) continue;
      const st = el("div", { className: "tstep" + (done ? " done" : "") }, tl);
      el("h4", { textContent: t("game.guide.step", { n, total }) + (isNext ? ` · ${t("game.daily.next")}` : "") }, st);
      el("p", { textContent: t(`game.${id}.guide.step.${n}.do`) }, st);
      if (done) el("p", { className: "when", textContent: "✔ " + t("game.daily.done_on", { when: when(daily.doneDate(id, n)) }) }, st);
      if (ps.length) {
        const row = el("div", { className: "tphotos" }, st);
        for (const p of ps) {
          const ph = el("div", { className: "tphoto" }, row);
          el("div", { style: `background-image:url(${photos.urlOf(p)})` }, ph);
          if (p.caption) el("span", { textContent: p.caption }, ph);
          ph.onclick = () => { sfx("click"); openView(list, list.indexOf(p)); };
        }
      }
    }
  }

  // Read-only full-screen view of diary photos, in step order.
  const view = el("div", { className: "bview", hidden: true });
  let vlist = [];
  let vi = 0;
  function openView(list, i) {
    vlist = list;
    root.append(view);
    view.hidden = false;
    showView(i);
  }
  function showView(i) {
    vi = (i + vlist.length) % vlist.length;
    const p = vlist[vi];
    view.replaceChildren();
    const top = el("div", { className: "vt" }, view);
    el("b", { textContent: `${t("game.guide.step", { n: p.step, total: daily.total(diaryOf) })} · ${t("game.daily.photo_n", { n: vi + 1, total: vlist.length })}` }, top);
    const c = el("button", { className: "btn hit", textContent: t("game.close") }, top);
    c.onclick = () => { sfx("click"); view.hidden = true; };
    const box = el("div", { className: "vi" }, view);
    const img = el("img", { src: photos.urlOf(p), alt: "" }, box);
    if (vlist.length > 1) {
      const l = el("button", { className: "btn hit nav", textContent: "◀", style: "left:10px" }, box);
      const r = el("button", { className: "btn hit nav", textContent: "▶", style: "right:10px" }, box);
      l.onclick = () => { sfx("click"); showView(vi - 1); };
      r.onclick = () => { sfx("click"); showView(vi + 1); };
      let sx = null;
      img.addEventListener("pointerdown", (e) => { sx = e.clientX; });
      img.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) showView(vi + (e.clientX < sx ? 1 : -1)); sx = null; });
    }
    el("div", { className: "vc", textContent: p.caption || "" }, view);
  }

  function onKey(e) {
    if (root.hidden) return;
    if (e.key === "Escape") {
      sfx("click");
      if (!view.hidden) view.hidden = true;
      else if (diaryOf) { diaryOf = null; draw(); }
      else close();
    } else if (!view.hidden && e.key === "ArrowRight") showView(vi + 1);
    else if (!view.hidden && e.key === "ArrowLeft") showView(vi - 1);
  }
  window.addEventListener("keydown", onKey);

  function open(id = null) {
    cache = {};
    diaryOf = id;
    view.hidden = true;
    root.hidden = false;
    hud.classList.add("bopen");
    draw();
  }
  function close() {
    if (root.hidden) return;
    root.hidden = true;
    hud.classList.remove("bopen");
    preview = null;
    onClose();
  }

  return {
    open,
    close,
    isOpen: () => !root.hidden,
    /** The wardrobe's preview box, when it is on screen. */
    previewEl: () => (!root.hidden && !diaryOf && preview?.isConnected ? preview : null),
    refresh() { if (!root.hidden) draw(); },
    dispose() {
      window.removeEventListener("keydown", onKey);
      style.remove();
      root.remove();
    },
  };
}
