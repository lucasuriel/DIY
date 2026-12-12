// The Scrap Build Guide: a step-by-step booklet, like a LEGO instruction book. Page 1 lists what
// you need with a picture of every part and tool; then one page per step with a rotating low-poly
// illustration (built parts grey, this step's new parts lime, arrows showing where they go); the
// last page shows the finished machine and how to test it.
import * as THREE from "three";
import { t } from "../core/text.js";
import { GUIDES } from "./guides/index.js";
import { createPixelPass, pixelTexture, ps1Basic, ps1Mat } from "./ps1.js";
import { LIME } from "./workshop.js";
import { createZiji } from "./ziji.js";
import { createStepLog } from "./steplog.js";
import { GEAR } from "./daily.js";
import { canvasImageURL } from "./pixelart.js";

const CSS = `
#diy.gopen > :not(#guide):not(#reward):not(style){visibility:hidden}
#guide{position:absolute;inset:0;pointer-events:none}
#guide .gframe{position:absolute;inset:max(12px,2.2vh) max(12px,1.8vw);display:flex;flex-direction:column;border:4px solid #39FF14;box-shadow:8px 8px 0 #000}
#guide .ghead{display:flex;align-items:center;gap:14px;padding:10px 14px;background:#1A1A22;border-bottom:3px solid #39FF14;pointer-events:auto}
#guide .ghead > div{flex:1;min-width:0}
#guide .gtitle{font-family:'Press Start 2P',monospace;font-size:clamp(8px,0.85vw,12px);color:#B3AA9D;line-height:1.5}
#guide .gstep{flex:none!important;font-family:'Press Start 2P',monospace;font-size:clamp(15px,2.1vw,30px);color:#39FF14;text-shadow:3px 3px 0 #000;white-space:nowrap}
#guide .gright{display:flex;justify-content:flex-end}
#guide .gbody{flex:1;display:flex;min-height:0;position:relative}
#guide .gwin{flex:1;position:relative;cursor:grab;pointer-events:auto;touch-action:none}
#guide .gwin.drag{cursor:grabbing}
#guide .gparts{position:absolute;left:12px;top:12px;background:#1A1A22f2;border:3px solid #39FF14;padding:8px 10px 6px;box-shadow:4px 4px 0 #000;max-width:46%}
#guide h4{font-family:'Press Start 2P',monospace;font-size:clamp(8px,0.75vw,10px);color:#39FF14;margin:0 0 8px;font-weight:normal;line-height:1.5}
#guide .prow{display:flex;align-items:center;gap:8px;margin:0 0 6px}
#guide .prow img,#guide .item img{image-rendering:pixelated;border:2px solid #4a4a58;background:#262630;flex:none}
#guide .prow img{width:clamp(34px,3.3vw,48px);height:clamp(34px,3.3vw,48px)}
#guide .prow .n{font-family:'Press Start 2P',monospace;font-size:clamp(10px,1vw,13px);color:#E6E0D2;min-width:2.4em}
#guide .prow .nm{font-size:clamp(18px,1.4vw,22px);line-height:1;color:#B3AA9D}
#guide .gsay{position:absolute;left:clamp(96px,11vw,130px);bottom:12px;max-width:min(420px,calc(100% - 150px));background:#1A1A22f2;border:3px solid #39FF14;box-shadow:5px 5px 0 #000;padding:8px 12px 10px;font-size:clamp(20px,1.6vw,24px);line-height:1;pointer-events:none}
#guide .gsay b{display:block;font-family:'Press Start 2P',monospace;font-size:9px;color:#39FF14;margin-bottom:5px;font-weight:normal}
#guide .gdrag{position:absolute;right:12px;bottom:8px;font-size:20px;color:#7E766C;text-shadow:2px 2px 0 #000}
#guide .gside{width:min(420px,36%);background:#1A1A22;border-left:3px solid #39FF14;padding:16px 18px;overflow:auto;pointer-events:auto}
#guide .do{font-size:clamp(25px,2.2vw,34px);line-height:1.05;margin:0 0 16px;color:#E6E0D2}
#guide .tip{border:3px solid #39FF14;padding:8px 10px 10px;margin:0 0 14px;font-size:clamp(22px,1.8vw,28px);line-height:1.05}
#guide .warn{border:3px solid #ffb34a;color:#ffb34a;padding:8px 10px 10px;margin:0 0 14px;font-size:clamp(22px,1.8vw,28px);line-height:1.05}
#guide .tip b,#guide .warn b,#guide .gcheck b{display:block;font-family:'Press Start 2P',monospace;font-size:10px;font-weight:normal;margin-bottom:6px}
#guide .tip b,#guide .gcheck b{color:#39FF14}
#guide .gcheck{border-top:3px dashed #4a4a58;padding-top:12px;font-size:clamp(22px,1.8vw,28px);line-height:1.05;color:#B3AA9D}
#guide .gpage{position:absolute;inset:0;background:#1A1A22;overflow:auto;padding:16px 22px;pointer-events:auto}
#guide .meta{display:inline-block;font-family:'Press Start 2P',monospace;font-size:clamp(9px,0.9vw,12px);color:#1A1A22;background:#39FF14;padding:7px 10px;margin:0 0 14px;line-height:1.4}
#guide h2{font-family:'Press Start 2P',monospace;font-size:clamp(12px,1.6vw,20px);color:#39FF14;margin:0 0 12px;line-height:1.5}
#guide h3{font-family:'Press Start 2P',monospace;font-size:12px;color:#E6E0D2;margin:14px 0 10px}
#guide .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:18px}
#guide ol{margin:0;padding-left:22px;line-height:1.05}
#guide ol li{margin-bottom:6px}
#guide .item{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px;line-height:1.05}
#guide .item img{width:54px;height:54px}
#guide .src{font-family:'Press Start 2P',monospace;font-size:8px;color:#B3AA9D;margin-top:6px;line-height:1.5}
#guide .src.buy{display:inline-block;color:#1A1A22;background:#E6E0D2;padding:3px 5px}
#guide .safe{margin-top:14px;color:#ffb34a}
#guide .tests{list-style:none;padding:0;margin:0 0 16px}
#guide .tests li{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px;font-size:clamp(20px,1.6vw,26px);line-height:1.05;cursor:pointer}
#guide .tests li i{flex:none;width:18px;height:18px;border:3px solid #39FF14;margin-top:2px;font-style:normal}
#guide .tests li.ok i{background:#39FF14}
#guide .gfoot{display:flex;align-items:center;gap:14px;padding:10px 14px;background:#1A1A22;border-top:3px solid #39FF14;pointer-events:auto}
#guide .gdots{flex:1;display:flex;justify-content:center;gap:6px;flex-wrap:wrap}
#guide .gdots i{width:12px;height:12px;border:2px solid #4a4a58;display:block;cursor:pointer}
#guide .gdots i.seen{border-color:#39FF14}
#guide .gdots i.done{background:#39FF14;border-color:#39FF14}
#guide .gdots i.on{border-color:#E6E0D2;transform:scale(1.35)}
#guide .btn:disabled{opacity:.3;cursor:default;border-color:#4a4a58;color:#E6E0D2}
`;

const ICON = 64; // icon render size in pixels, shown larger with hard pixels
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function createGuide({ renderer, hud, sfx, daily, onUnlocks = () => {}, onClose = () => {} }) {
  const style = document.createElement("style");
  style.textContent = CSS;
  hud.append(style);
  const el = (tag, attrs, parent) => {
    const e = document.createElement(tag);
    Object.assign(e, attrs);
    parent?.append(e);
    return e;
  };

  // ------------------------------------------------------------ DOM
  const root = el("div", { id: "guide", hidden: true }, hud);
  const frame = el("div", { className: "gframe" }, root);
  const head = el("div", { className: "ghead" }, frame);
  const titleBox = el("div", {}, head);
  const gtitle = el("div", { className: "gtitle" }, titleBox);
  const gstep = el("div", { className: "gstep" }, head);
  const right = el("div", { className: "gright" }, head);
  const closeBtn = el("button", { className: "btn hit" }, right);
  const body = el("div", { className: "gbody" }, frame);
  const win = el("div", { className: "gwin" }, body);
  const partsBox = el("div", { className: "gparts" }, win);
  const dragHint = el("div", { className: "gdrag" }, win);
  const side = el("div", { className: "gside" }, body);
  const page1 = el("div", { className: "gpage" }, body);
  const foot = el("div", { className: "gfoot" }, frame);
  const backBtn = el("button", { className: "btn hit" }, foot);
  const dots = el("div", { className: "gdots" }, foot);
  const nextBtn = el("button", { className: "btn hit" }, foot);
  const gsay = el("div", { className: "gsay", hidden: true }, win);
  el("b", { textContent: "ZIJI" }, gsay);
  const gsayText = el("span", {}, gsay);

  // ------------------------------------------------------------ 3D illustration
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#121218");
  scene.add(new THREE.AmbientLight("#ffffff", 1.3));
  const sun = new THREE.DirectionalLight("#fff4e0", 2.4);
  sun.position.set(3, 7, 5);
  scene.add(sun);
  const fill = new THREE.DirectionalLight("#d8dcff", 0.7);
  fill.position.set(-5, 3, -4);
  scene.add(fill);
  const mat = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    ps1Mat({ map: pixelTexture("#1A1A22", { size: 32, noise: 5, line: "#2c2c38", every: 8, repeat: 20, seed: 21 }) }),
  );
  mat.rotation.x = -Math.PI / 2;
  mat.position.y = -0.01;
  scene.add(mat);
  const stage = new THREE.Group();
  scene.add(stage);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 200);
  const pixel = createPixelPass(renderer, 360);
  // Ziji rides in the illustration's lower-left corner, close to the lens like in the workshop.
  const ziji = createZiji();
  scene.add(camera);
  camera.add(ziji.root);
  const wearGear = () => ziji.setGear(Object.fromEntries(GEAR.map((g) => [g, !!daily?.wearing(g)])));
  wearGear();
  daily?.onChange(wearGear);
  let sayTimer = 0;
  function speak(text) {
    gsayText.textContent = text;
    gsay.hidden = false;
    sayTimer = 7;
    ziji.talk();
  }
  const log = daily
    ? createStepLog({ root, body, win, sfx, daily, speak, cheer: () => ziji.cheer(), onUnlocks: (u) => onUnlocks(u), onDots: () => drawDots() })
    : null;
  const zpos = new THREE.Vector3();

  const matCache = new Map();
  const colorMat = (c) => {
    if (!matCache.has(c)) matCache.set(c, ps1Mat({ color: c }));
    return matCache.get(c);
  };
  const oldMat = ps1Mat({ color: "#6e6a63" });
  const newMat = ps1Mat({ color: LIME, emissive: LIME, emissiveIntensity: 0.4 });
  const arrowMat = ps1Basic({ color: "#E6E0D2" });
  const glassCache = new Map();
  const glassMat = (c, a) => {
    const key = `${c}|${a}`;
    if (!glassCache.has(key)) {
      glassCache.set(key, ps1Mat({ color: c, transparent: true, opacity: a, depthWrite: false, side: THREE.DoubleSide, emissive: c === LIME ? LIME : "#000000", emissiveIntensity: 0.3 }));
    }
    return glassCache.get(key);
  };
  function paint(obj, mode) {
    obj.traverse((o) => {
      if (!o.isMesh || !o.userData.color) return;
      const a = o.userData.alpha;
      if (a) {
        o.material = glassMat(mode === "old" ? "#8a8a90" : mode === "new" ? LIME : o.userData.color, a);
        o.renderOrder = 2;
      } else o.material = mode === "old" ? oldMat : mode === "new" ? newMat : colorMat(o.userData.color);
    });
  }
  function makeArrow(from, to, u = 1) {
    const g = new THREE.Group();
    const dir = to.clone().sub(from);
    const len = dir.length();
    const head = Math.min(0.4 * u, len * 0.4);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * u, 0.07 * u, len - head, 5), arrowMat);
    shaft.position.y = (len - head) / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.2 * u, head, 6), arrowMat);
    tip.position.y = len - head / 2;
    g.add(shaft, tip);
    g.position.copy(from);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return g;
  }

  // ------------------------------------------------------------ icons
  const iconScene = new THREE.Scene();
  iconScene.background = new THREE.Color("#3a3a46");
  iconScene.add(new THREE.AmbientLight("#ffffff", 1.4));
  const iconSun = new THREE.DirectionalLight("#fff4e0", 2.6);
  iconSun.position.set(3, 6, 5);
  iconScene.add(iconSun);
  const iconCam = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  const icons = new Map(); // key -> { url, imgs: [] }
  const iconQueue = [];
  function iconImg(key, build) {
    const img = el("img", { alt: "" });
    let entry = icons.get(key);
    if (!entry) {
      entry = { url: null, imgs: [] };
      icons.set(key, entry);
      iconQueue.push({ key, build });
    }
    if (entry.url) img.src = entry.url;
    else entry.imgs.push(img);
    return img;
  }
  const toSrgb = new Uint8Array(256).map((_, i) => {
    const c = i / 255;
    return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));
  });
  function renderIcon(job) {
    const obj = job.build();
    paint(obj, "color");
    iconScene.add(obj);
    const box = new THREE.Box3().setFromObject(obj);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const dir = new THREE.Vector3(1, 0.85, 1.3).normalize();
    const d = sphere.radius / Math.sin(THREE.MathUtils.degToRad(iconCam.fov / 2)) * 1.02;
    iconCam.position.copy(sphere.center).addScaledVector(dir, d);
    iconCam.lookAt(sphere.center);
    iconCam.near = d / 20;
    iconCam.far = d * 4;
    iconCam.updateProjectionMatrix();
    const rt = new THREE.RenderTarget(ICON, ICON);
    renderer.setRenderTarget(rt);
    renderer.render(iconScene, iconCam);
    renderer.setRenderTarget(null);
    iconScene.remove(obj);
    obj.traverse((o) => o.isMesh && o.geometry.dispose());
    renderer.readRenderTargetPixelsAsync(rt, 0, 0, ICON, ICON).then((px) => {
      const c = document.createElement("canvas");
      c.width = c.height = ICON;
      const g = c.getContext("2d");
      const data = g.createImageData(ICON, ICON);
      for (let y = 0; y < ICON; y++) {
        for (let x = 0; x < ICON; x++) {
          const s = (y * ICON + x) * 4;
          const d2 = ((renderer.coordinateSystem === THREE.WebGLCoordinateSystem ? ICON - 1 - y : y) * ICON + x) * 4;
          data.data[d2] = toSrgb[px[s]];
          data.data[d2 + 1] = toSrgb[px[s + 1]];
          data.data[d2 + 2] = toSrgb[px[s + 2]];
          data.data[d2 + 3] = 255;
        }
      }
      g.putImageData(data, 0, 0);
      const entry = icons.get(job.key);
      entry.url = canvasImageURL(c);
      for (const img of entry.imgs) img.src = entry.url;
      entry.imgs.length = 0;
      rt.dispose();
    }).catch((e) => { console.warn("guide icon", e); rt.dispose(); });
  }

  // ------------------------------------------------------------ state
  let data = null;
  let built = null; // { pieces: { id: { obj, from } }, center, radius }
  let page = 0;
  let seen = 0;
  let time = 0;
  let yaw = 0.7;
  let pitch = 0.5;
  let idle = 99;
  let drag = null;
  let moving = []; // { obj, from, arrow }
  let ticks = new Set();
  let from = "build";
  const pages = () => data.steps.length + 2;
  const k = (key, params) => t(`game.${data.id}.${key}`, params);

  function build(id) {
    const d = GUIDES[id];
    const pieces = {};
    const box = new THREE.Box3();
    for (const [pid, p] of Object.entries(d.pieces)) {
      const obj = p.build();
      pieces[pid] = { obj, from: new THREE.Vector3(...(p.from ?? [0, 0, 0])), def: p };
      box.expandByObject(obj);
    }
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    // Every booklet is drawn at the same size, whatever units its pieces use.
    const s = 3 / sphere.radius;
    stage.scale.setScalar(s);
    return { pieces, center: sphere.center.multiplyScalar(s), radius: 3 };
  }

  function iconFor(key) {
    const all = [...data.parts, ...data.tools];
    const p = all.find((x) => x.key === key);
    const fn = p?.icon ?? data.extraIcons?.[key];
    return iconImg(`${data.id}:${key}`, fn);
  }

  // ------------------------------------------------------------ pages
  function showPage(p) {
    page = Math.max(0, Math.min(pages() - 1, p));
    seen = Math.max(seen, page);
    const n = data.steps.length;
    const isStep = page >= 1 && page <= n;
    const isLast = page === n + 1;
    // Scene: what is built so far.
    stage.clear();
    for (const m of moving) m.arrow?.removeFromParent();
    moving = [];
    if (page > 0) {
      const upto = isLast ? n : page - 1; // steps fully built before this page
      data.steps.forEach((s, i) => {
        for (const pid of s.add) {
          const pc = built.pieces[pid];
          const def = pc.def;
          if (i < upto) {
            if (def.temp && !(isLast && def.final)) continue;
            pc.obj.position.set(0, 0, 0);
            paint(pc.obj, isLast ? "color" : "old");
            stage.add(pc.obj);
          } else if (i === upto && isStep) {
            paint(pc.obj, def.context ? "old" : "new");
            pc.obj.position.set(0, 0, 0);
            stage.add(pc.obj);
            stage.updateMatrixWorld(true);
            let arrow = null;
            if (!def.noArrow && pc.from.lengthSq() > 0) {
              const c = stage.worldToLocal(new THREE.Box3().setFromObject(pc.obj).getCenter(new THREE.Vector3()));
              const dir = pc.from.clone();
              arrow = makeArrow(c.clone().addScaledVector(dir, 1.45), c.clone().addScaledVector(dir, 0.4), 1 / stage.scale.x);
              stage.add(arrow);
            }
            moving.push({ obj: pc.obj, from: pc.from, arrow });
          }
        }
      });
      time = 0;
      // Turn to face this step's new parts when they sit off to one side.
      if (moving.length) {
        const nb = new THREE.Box3();
        stage.updateMatrixWorld(true);
        for (const m of moving) nb.expandByObject(m.obj);
        const nc = nb.getCenter(new THREE.Vector3());
        const dx = nc.x - built.center.x;
        const dz = nc.z - built.center.z;
        if (Math.hypot(dx, dz) > built.radius * 0.25) {
          yaw = Math.atan2(dx, dz) + 0.45;
          idle = 0;
        }
      }
    }
    // DOM.
    gtitle.textContent = k("tut.title");
    gstep.textContent = page === 0 ? t("game.guide.page_parts") : isLast ? t("game.guide.page_done") : t("game.guide.step", { n: page, total: n });
    closeBtn.textContent = t("game.close");
    backBtn.textContent = "◀ " + t("game.guide.back");
    backBtn.disabled = page === 0;
    nextBtn.textContent = page === 0 ? t("game.guide.start") + " ▶" : isLast ? backLabel() : t("game.guide.next") + " ▶";
    dragHint.textContent = t("game.guide.drag");
    drawDots();
    log?.leave();
    if (page === 0) gsay.hidden = true;
    page1.hidden = page !== 0;
    win.hidden = page === 0;
    side.hidden = page === 0;
    if (page === 0) drawParts();
    else if (isLast) drawDone();
    else drawStep(page);
  }

  const backLabel = () => (from === "home" ? t("game.daily.to_home") : t("game.guide.to_build"));
  function drawDots() {
    dots.replaceChildren();
    const n = data.steps.length;
    for (let i = 0; i < pages(); i++) {
      const real = i >= 1 && i <= n && daily?.isDone(data.id, i);
      const cls = [i === page ? "on" : "", real ? "done" : i <= seen ? "seen" : ""].join(" ").trim();
      const d = el("i", { className: cls, title: String(i) }, dots);
      d.onclick = () => { sfx("click"); showPage(i); };
    }
  }

  function drawParts() {
    page1.replaceChildren();
    const level = t(`game.guide.level.${data.level}`);
    el("div", { className: "meta", textContent: t("game.guide.meta", { steps: data.steps.length, time: k("guide.time"), level }) }, page1);
    el("h2", { textContent: k("tut.title") }, page1);
    el("p", { textContent: k("tut.intro"), style: "margin:0 0 6px;line-height:1.05" }, page1);
    const cols = el("div", { className: "cols" }, page1);
    const c1 = el("div", {}, cols);
    el("h3", { textContent: t("game.tut.parts") }, c1);
    data.parts.forEach((p, i) => {
      const row = el("div", { className: "item" }, c1);
      row.append(iconFor(p.key));
      const txt = el("div", {}, row);
      el("div", { textContent: k(`tut.part.${i + 1}`) }, txt);
      if (p.buy) el("div", { className: "src buy", textContent: t("game.guide.buy_new") }, txt);
      else el("div", { className: "src", textContent: t("game.guide.from", { src: k(`guide.src.${i + 1}`) }) }, txt);
    });
    const c2 = el("div", {}, cols);
    el("h3", { textContent: t("game.tut.tools") }, c2);
    data.tools.forEach((p, i) => {
      const row = el("div", { className: "item", style: "align-items:center" }, c2);
      row.append(iconFor(p.key));
      el("div", { textContent: k(`tut.tool.${i + 1}`) }, row);
    });
    const c3 = el("div", {}, cols);
    el("h3", { textContent: t("game.tut.steps") }, c3);
    const ol = el("ol", {}, c3);
    for (let i = 1; i <= data.overview; i++) el("li", { textContent: k(`tut.step.${i}`) }, ol);
    el("p", { className: "safe", textContent: "⚠ " + k("tut.safety") }, page1);
    page1.scrollTop = 0;
  }

  function drawStep(n) {
    const s = data.steps[n - 1];
    partsBox.hidden = false;
    partsBox.replaceChildren();
    el("h4", { textContent: t("game.guide.step_parts") }, partsBox);
    for (const [key, count] of s.parts) {
      const row = el("div", { className: "prow" }, partsBox);
      row.append(iconFor(key));
      el("span", { className: "n", textContent: `${count}x` }, row);
      el("span", { className: "nm", textContent: k(`guide.pn.${key}`) }, row);
    }
    side.replaceChildren();
    el("p", { className: "do", textContent: k(`guide.step.${n}.do`) }, side);
    if (s.tip) {
      const b = el("div", { className: "tip" }, side);
      el("b", { textContent: t("game.guide.tip") }, b);
      b.append(k(`guide.step.${n}.tip`));
    }
    if (s.warn) {
      const b = el("div", { className: "warn" }, side);
      el("b", { textContent: "⚠ " + t("game.guide.warn") }, b);
      b.append(k(`guide.step.${n}.warn`));
    }
    const c = el("div", { className: "gcheck" }, side);
    el("b", { textContent: "✔ " + t("game.guide.check") }, c);
    c.append(k(`guide.step.${n}.check`));
    log?.draw(side, n, s);
    side.scrollTop = 0;
    // Ziji never rushes a step with a CAREFUL note.
    if (s.warn && daily && !daily.isDone(data.id, n)) speak(t("game.ziji.safety_first"));
    else gsay.hidden = true;
  }

  function drawDone() {
    partsBox.hidden = true;
    side.replaceChildren();
    el("h2", { textContent: t("game.guide.done_title") }, side);
    el("p", { className: "do", textContent: k("guide.done") }, side);
    el("h3", { textContent: t("game.guide.test_title") }, side);
    const ul = el("ul", { className: "tests" }, side);
    for (let i = 1; i <= data.tests; i++) {
      const li = el("li", { className: ticks.has(i) ? "ok" : "" }, ul);
      el("i", {}, li);
      el("span", { textContent: k(`guide.test.${i}`) }, li);
      li.onclick = () => {
        sfx("click");
        if (ticks.has(i)) ticks.delete(i);
        else ticks.add(i);
        li.classList.toggle("ok", ticks.has(i));
      };
    }
    const b = el("button", { className: "btn hit on", textContent: backLabel() }, side);
    b.onclick = () => { sfx("click"); close(); };
  }

  // ------------------------------------------------------------ input
  closeBtn.onclick = () => { sfx("click"); close(); };
  backBtn.onclick = () => { sfx("click"); showPage(page - 1); };
  nextBtn.onclick = () => {
    sfx(page === pages() - 2 ? "snap" : "click");
    if (page === pages() - 1) close();
    else showPage(page + 1);
  };
  win.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY, yaw, pitch };
    win.setPointerCapture(e.pointerId);
    win.classList.add("drag");
  });
  win.addEventListener("pointermove", (e) => {
    if (!drag) return;
    yaw = drag.yaw - (e.clientX - drag.x) * 0.008;
    pitch = THREE.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * 0.006, 0.08, 1.35);
    idle = 0;
  });
  const endDrag = () => { drag = null; win.classList.remove("drag"); };
  win.addEventListener("pointerup", endDrag);
  win.addEventListener("pointercancel", endDrag);
  function onKey(e) {
    if (root.hidden) return;
    if (log?.key(e)) return;
    if (e.target?.tagName === "INPUT") return;
    if (e.key === "Escape") { sfx("click"); close(); }
    else if (e.key === "ArrowRight" && page < pages() - 1) { sfx("click"); showPage(page + 1); }
    else if (e.key === "ArrowLeft" && page > 0) { sfx("click"); showPage(page - 1); }
  }
  window.addEventListener("keydown", onKey);

  // ------------------------------------------------------------ open / close
  function open(id, opts = {}) {
    if (!GUIDES[id]) return false;
    data = GUIDES[id];
    from = opts.from ?? "build";
    gsay.hidden = true;
    log?.open(id);
    built = build(id);
    seen = 0;
    ticks = new Set();
    yaw = 0.7;
    pitch = 0.5;
    root.hidden = false;
    hud.classList.add("gopen");
    seen = opts.page ?? 0;
    showPage(opts.page ?? 0);
    return true;
  }
  function close() {
    if (root.hidden) return;
    root.hidden = true;
    hud.classList.remove("gopen");
    log?.leave();
    stage.clear();
    if (built) for (const p of Object.values(built.pieces)) p.obj.traverse((o) => o.isMesh && o.geometry.dispose());
    built = null;
    onClose();
  }

  return {
    open,
    close,
    isOpen: () => !root.hidden,
    has: (id) => !!GUIDES[id],
    refresh() { if (!root.hidden) showPage(page); },
    update(dt) {
      if (root.hidden) return;
      time += dt;
      idle += dt;
      ziji.update(dt);
      if (sayTimer > 0 && (sayTimer -= dt) <= 0) gsay.hidden = true;
      if (!drag && idle > 1.5) yaw += dt * 0.22;
      const phase = (time % 2.8) / 2.8;
      const s = phase < 0.22 ? 0 : phase < 0.7 ? ease((phase - 0.22) / 0.48) : 1;
      for (const m of moving) m.obj.position.copy(m.from).multiplyScalar(1 - s);
    },
    render() {
      if (iconQueue.length) renderIcon(iconQueue.shift());
      const cr = renderer.domElement.getBoundingClientRect();
      const W = cr.width;
      const H = cr.height;
      const r = (page === 0 ? body : win).getBoundingClientRect();
      camera.aspect = W / H;
      camera.setViewOffset(W, H, W / 2 - (r.left - cr.left + r.width / 2), H / 2 - (r.top - cr.top + r.height / 2), W, H);
      if (built) {
        const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const fit = (half * Math.min(r.width, r.height)) / H;
        const d = (built.radius * 0.92) / fit;
        const c = built.center;
        camera.position.set(
          c.x + Math.sin(yaw) * Math.cos(pitch) * d,
          c.y + Math.sin(pitch) * d,
          c.z + Math.cos(yaw) * Math.cos(pitch) * d,
        );
        camera.lookAt(c);
        camera.near = d / 30;
        camera.far = d * 6;
      }
      camera.updateProjectionMatrix();
      // Place Ziji at the window's lower-left corner, about 95 pixels tall, just past the near plane.
      ziji.root.visible = page > 0;
      if (page > 0) {
        const zx = r.left - cr.left + Math.min(62, r.width * 0.12);
        const zy = r.bottom - cr.top - 58;
        zpos.set((zx / W) * 2 - 1, -(zy / H) * 2 + 1, 0.5).applyMatrix4(camera.projectionMatrixInverse);
        const D = camera.near * 4;
        zpos.multiplyScalar(D / -zpos.z);
        ziji.root.position.copy(zpos);
        const worldH = 2 * D * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        ziji.root.scale.setScalar(((95 / H) * worldH) / 1.0);
      }
      pixel.render(scene, camera);
    },
    dispose() {
      window.removeEventListener("keydown", onKey);
      close();
      log?.dispose();
      pixel.dispose();
      style.remove();
      root.remove();
    },
  };
}
