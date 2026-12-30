// DIY: pick a machine in the workshop, explore it, watch it work, rebuild it with Ziji.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import "@fontsource/press-start-2p/400.css";
import "@fontsource/vt323/400.css";
import { assetUrl } from "../core/paths.js";
import { onLanguage, t } from "../core/text.js";
import { MACHINES } from "./machines.js";
import { convertModel, createPixelPass, ps1Basic, tint } from "./ps1.js";
import { FANFARE, SFX } from "./sfx.js";
import { LIME, buildLights, buildWorkshop, makeCrate, makePedestal, makeStage } from "./workshop.js";
import { createZiji } from "./ziji.js";
import { createGuide } from "./guide.js";
import { createDaily, GEAR } from "./daily.js";
import { createRewards } from "./reward.js";
import { createBuilds } from "./builds.js";
import { GUIDES } from "./guides/index.js";
import { iconURL } from "./pixelart.js";
import { WORLD_GAP, createWorlds } from "./worlds.js";
import { YARD_PEDESTALS, YARD_PED_SCALE, buildYard } from "./yard.js";
import { STRUCTURES } from "./structures.js";
import { SPACE_PEDESTALS, SPACE_PED_SCALE, buildSpaceport } from "./spaceport.js";
import { SPACE } from "./space.js";
import { POWER_PEDESTALS, POWER_PED_SCALE, buildPowerYard } from "./poweryard.js";
import { POWER } from "./power.js";
import { MED_PEDESTALS, MED_PED_SCALE, buildMedLab } from "./medlab.js";
import { MED } from "./med.js";
import { CHEM_PEDESTALS, CHEM_PED_SCALE, buildChemPlant } from "./chemplant.js";
import { CHEM } from "./chem.js";
import { ROBOTS } from "./robots.js";
import { ACCESS_CSS, createAccess } from "./access.js";
import { createLearn } from "./learn.js";
import { fitText } from "./crisp.js";
import { DISC, DISC_R, buildDiorama, miniGround } from "./diorama.js";
import { FORGE_PEDESTALS, FORGE_PED_SCALE, buildForge } from "./forge.js";

const WORLDS = [{ id: "workshop" }, { id: "forge" }, { id: "yard" }, { id: "space" }, { id: "power" }, { id: "med" }, { id: "chem" }];

// A shared link (?m=rover&mode=how) opens that machine straight away, in that mode, in its world.
const LINK_MODES = ["explore", "how", "build"];
function linkState(state) {
  if (typeof location === "undefined") return state;
  const q = new URLSearchParams(location.search);
  const id = q.get("m");
  if (!id) return state;
  const lists = [[MACHINES, null], [ROBOTS, "forge"], [STRUCTURES, "yard"], [SPACE, "space"], [POWER, "power"], [MED, "med"], [CHEM, "chem"]];
  for (const [list, w] of lists) {
    const def = list.find((d) => d.id === id && d.available);
    if (!def) continue;
    const mode = LINK_MODES.includes(q.get("mode")) ? q.get("mode") : "explore";
    return { ...(state ?? {}), screen: "machine", machine: id, mode, world: def.world ?? w ?? "workshop" };
  }
  return state;
}
// Keep the address bar on the machine being looked at, so copying it shares this machine.
function linkTo(id, mode) {
  if (typeof history === "undefined") return;
  const q = new URLSearchParams(location.search);
  if (id) { q.set("m", id); if (mode && mode !== "explore") q.set("mode", mode); else q.delete("mode"); }
  else { q.delete("m"); q.delete("mode"); }
  const s = q.toString();
  history.replaceState(history.state, "", location.pathname + (s ? `?${s}` : "") + location.hash);
}

const PEDESTALS = [[-6.4, -1.6], [-3.2, 0.1], [0, 0.7], [3.2, 0.1], [6.4, -1.6]];
const PED_SCALE = 1.4;
const HOME_CAM = new THREE.Vector3(0, 5.6, 13.6);
const HOME_LOOK = new THREE.Vector3(0, 1.8, -0.6);
const DISPLAY = 4; // machine screen: largest dimension in world units
const STAGE_TOP = 0.25;

// Draw at the screen's own pixels; ps1.js picks whole-number pixel blocks and bigger ones when slow.
export const pace = { pixelRatio: 2, sharp: true };

const CSS = `
#diy{position:absolute;inset:0;font-family:'VT323',monospace;color:#E6E0D2;font-size:var(--v)}
#diy .px{font-family:'Press Start 2P',monospace}
#diy .btn{font-family:'Press Start 2P',monospace;font-size:var(--p);line-height:1.3;padding:12px 14px;background:#1A1A22;color:#E6E0D2;border:3px solid #4a4a58;box-shadow:4px 4px 0 #000;cursor:pointer;white-space:nowrap}
#diy .btn:hover{border-color:#39FF14;color:#39FF14}
#diy .btn.on{background:#39FF14;color:#1A1A22;border-color:#39FF14}
#diy .btn:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #000}
#diy .hidden{display:none!important}
#diy #title{position:absolute;top:max(3vh,env(safe-area-inset-top));left:0;right:0;text-align:center}
#diy #title h1{margin:0;font-family:'Press Start 2P',monospace;font-size:calc(var(--p)*6);color:#39FF14;text-shadow:5px 5px 0 #0b4a02,10px 10px 0 #000;letter-spacing:6px}
#diy #title p{margin:14px 0 0;font-size:var(--v);color:#E6E0D2;text-shadow:3px 3px 0 #000}
#diy #top{position:absolute;top:max(14px,env(safe-area-inset-top));left:max(14px,env(safe-area-inset-left));right:max(14px,env(safe-area-inset-right));display:flex;gap:16px;align-items:flex-start}
#diy #tabs{display:flex;gap:10px;margin:0 auto;flex-wrap:wrap;justify-content:center}
#diy #tabs .btn{font-size:var(--p);padding:14px 18px}
#diy #mname{position:absolute;top:max(82px,calc(env(safe-area-inset-top) + 74px));left:0;right:0;text-align:center;font-size:var(--p);color:#B3AA9D}
#diy #card{position:absolute;right:max(18px,env(safe-area-inset-right));top:130px;width:min(340px,38vw);background:#1A1A22;border:3px solid #39FF14;box-shadow:6px 6px 0 #000;padding:14px 16px}
#diy #card h2{margin:0 0 8px;font-family:'Press Start 2P',monospace;font-size:var(--p);color:#39FF14;line-height:1.4}
#diy #card p{margin:0 0 12px;line-height:1.05}
#diy #bar{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:flex-end;max-width:40vw}
#diy #bar .note{font-size:var(--v);color:#B3AA9D;text-shadow:2px 2px 0 #000}
#diy #bar .step{font-family:'Press Start 2P',monospace;font-size:var(--p);color:#39FF14;background:#1A1A22;border:3px solid #39FF14;padding:12px 14px;white-space:normal;line-height:1.5}
#diy #say{position:absolute;bottom:max(18px,env(safe-area-inset-bottom));max-width:min(640px,46vw);background:#1A1A22;border:3px solid #39FF14;box-shadow:6px 6px 0 #000;padding:10px 14px 12px;line-height:1.0;min-height:52px}
#diy #say b{display:block;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#39FF14;margin-bottom:6px;font-weight:normal}
#diy .plabel{position:absolute;transform:translate(-50%,-100%);transform:translate(round(-50%,1px),-100%);font-family:'Press Start 2P',monospace;font-size:var(--p);padding:8px 10px;background:#1A1A22;border:3px solid #39FF14;color:#39FF14;white-space:nowrap;box-shadow:4px 4px 0 #000;text-align:center;line-height:1.6}
#diy .plabel small{display:block;color:#B3AA9D;font-size:0.8em}
#diy .check{position:absolute;transform:translate(-50%,-50%);font-family:'Press Start 2P',monospace;font-size:calc(var(--p)*2);color:#1A1A22;background:#39FF14;border:3px solid #000;padding:6px 8px 4px}
#diy #modal{position:absolute;inset:0;display:grid;place-items:center;background:#0008}
#diy #modal .panel{width:min(980px,92vw);max-height:84vh;overflow:auto;background:#1A1A22;border:4px solid #39FF14;box-shadow:8px 8px 0 #000;padding:18px 22px}
#diy #modal h2{font-family:'Press Start 2P',monospace;font-size:var(--p);color:#39FF14;margin:0 0 12px;line-height:1.5}
#diy #modal h3{font-family:'Press Start 2P',monospace;font-size:var(--p);color:#E6E0D2;margin:14px 0 8px}
#diy #modal .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}
#diy #modal ul,#diy #modal ol{margin:0;padding-left:22px;line-height:1.05}
#diy #modal li{margin-bottom:6px}
#diy #modal .safe{margin-top:14px;color:#ffb34a}
#diy.bopen > :not(#builds):not(#reward):not(style){visibility:hidden}
#diy #hcorner{position:absolute;top:max(14px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));display:flex;flex-direction:column;align-items:flex-end;gap:8px}
#diy #hcorner .btn{font-size:var(--p);padding:10px 12px}
#diy .hstreak{display:flex;align-items:center;gap:6px;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#ffe066;text-shadow:2px 2px 0 #000;background:#1A1A22;border:2px solid #4a4a58;padding:4px 8px 4px 4px}
#diy .hstreak.off{color:#7E766C}
#diy .hstreak img{width:20px!important;height:20px!important}
#diy #today .tw{display:none}
#diy:not([data-mode=how]) #say{max-width:min(560px,36vw)}
#diy #today{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:min(360px,30vw);background:#1A1A22;border:3px solid #39FF14;box-shadow:6px 6px 0 #000;padding:10px 12px 12px;line-height:1}
#diy #today h4{margin:0 0 8px;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#39FF14;font-weight:normal;display:flex;justify-content:space-between;gap:6px;line-height:1.1}
#diy #today h4 span{color:#1A1A22;background:#39FF14;padding:1px 4px}
#diy #today .tm{font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);color:#B3AA9D;margin-bottom:6px;line-height:1.1}
#diy #today p{margin:0 0 8px;font-size:var(--v);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#diy #today .btn{width:100%;font-family:'VT323',monospace;letter-spacing:0;font-size:var(--v);padding:10px}
@media (max-width:760px){#diy #today{width:min(260px,46vw)}#diy #today p{-webkit-line-clamp:2}}
`;

export function createGame({ scene, camera, renderer, lighting, state, audio, saves, ui }) {
  state = linkState(state);
  lighting.setEnvironment({ sky: false, sun: false, fog: false, exposure: 1, background: new THREE.Color("#0c0c11") });
  scene.background = new THREE.Color("#0c0c11");
  const prevTone = renderer.toneMapping;
  renderer.toneMapping = THREE.NoToneMapping;
  const pixel = createPixelPass(renderer);
  const lights = buildLights();
  scene.add(lights);
  // Real shadows: the main light casts them and follows what the camera looks at.
  const sun = lights.children.find((l) => l.isDirectionalLight && l.intensity > 2);
  if (sun) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    sun.shadow.radius = 4;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.5, far: 40 });
    scene.add(sun.target);
  }
  const sunOffset = sun ? sun.position.clone() : null;
  const workshop = buildWorkshop();
  scene.add(workshop);
  const yard = buildYard();
  yard.position.x = WORLD_GAP * WORLDS.findIndex((w) => w.id === "yard");
  scene.add(yard);
  const space = buildSpaceport();
  space.position.x = WORLD_GAP * WORLDS.findIndex((w) => w.id === "space");
  scene.add(space);
  const power = buildPowerYard();
  power.position.x = WORLD_GAP * WORLDS.findIndex((w) => w.id === "power");
  scene.add(power);
  const med = buildMedLab();
  med.position.x = WORLD_GAP * WORLDS.findIndex((w) => w.id === "med");
  scene.add(med);
  const forge = buildForge();
  forge.position.x = WORLD_GAP * WORLDS.findIndex((w) => w.id === "forge");
  scene.add(forge);
  const chem = buildChemPlant();
  chem.position.x = WORLD_GAP * WORLDS.findIndex((w) => w.id === "chem");
  scene.add(chem);
  // Each world's 3D group, by id (the Workshop's is the room itself).
  const worldGroup = { workshop: workshop, forge, yard, space, power, med, chem };
  scene.add(camera);
  const ziji = createZiji();
  camera.add(ziji.root);
  const progress = saves?.slot?.("progress", { version: 1, initial: { built: {} } });
  const isBuilt = (id) => !!progress?.value?.built?.[id];
  const sfx = (name, opts) => audio?.sfx?.(SFX[name], { bus: "ui", ...opts });
  const timers = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
  };

  // ---------------------------------------------------------------- HUD
  const style = document.createElement("style");
  style.textContent = CSS + ACCESS_CSS;
  const unfit = fitText();
  const hud = document.createElement("div");
  hud.id = "diy";
  ui.append(style, hud);
  const el = (tag, attrs = {}, parent = hud) => {
    const e = document.createElement(tag);
    Object.assign(e, attrs);
    parent.append(e);
    return e;
  };
  const title = el("div", { id: "title" });
  const titleH = el("h1", {}, title);
  const titleP = el("p", {}, title);
  const top = el("div", { id: "top", className: "hidden" });
  const back = el("button", { className: "btn hit" }, top);
  const tabs = el("div", { id: "tabs" }, top);
  const tabBtn = {};
  for (const m of ["explore", "how", "build"]) tabBtn[m] = el("button", { className: "btn hit" }, tabs);
  const testBtn = el("button", { className: "btn hit" }, tabs);
  const accessTop = el("button", { className: "btn hit", textContent: "Aa" }, top);
  const mname = el("div", { id: "mname", className: "px hidden" });
  const card = el("div", { id: "card", className: "hidden hit" });
  const cardH = el("h2", {}, card);
  const cardP = el("p", {}, card);
  const hideBtn = el("button", { className: "btn hit" }, card);
  const bar = el("div", { id: "bar", className: "hidden" });
  const say = el("div", { id: "say" });
  el("b", { textContent: "ZIJI" }, say);
  const sayText = el("span", {}, say);
  const labels = el("div", { style: "position:absolute;inset:0" });
  const modal = el("div", { id: "modal", className: "hidden hit" });
  const daily = createDaily({ saves });
  const access = createAccess({ saves, hud, el, modal, sfx });
  accessTop.onclick = () => { sfx("tab"); access.open(); };
  const learn = createLearn({
    saves, el, modal, sfx,
    onGoLearn: () => { if (mode === "how") drawBar(); else setMode("how"); },
    onShow: (id) => { setMode("explore"); const n = nodeOf(id); if (n) select({ id, node: n }); },
    onClose: () => testBtn.focus(),
  });
  testBtn.onclick = () => { if (!current) return; sfx("tab"); closeList(); learn.open(current.def); };
  // Everything that can be clicked in 3D can also be picked from a list of buttons.
  const list = el("div", { id: "list", className: "hidden hit" });
  const closeList = () => list.classList.add("hidden");
  const nodeOf = (id) => {
    let found = null;
    current.modelRoot.traverse((o) => { if (!found && o !== current.modelRoot && o.name.startsWith(id)) found = o; });
    return found;
  };
  function drawList() {
    list.replaceChildren();
    const building = mode === "build" && !buildDone;
    el("h3", { textContent: t(building ? "game.list.build" : "game.list.parts") }, list);
    if (building) {
      const left = steps.map((s, i) => i).filter((i) => !steps[i].placed);
      for (const i of left.sort((a, b) => ((a * 7 + 3) % 11) - ((b * 7 + 3) % 11))) {
        const pid = stepPart(steps[i]);
        const b = el("button", { className: "btn hit", textContent: pid ? partName(pid) : `${i + 1}` }, list);
        b.onclick = () => { if (i === stepIdx) { place(i); if (stepIdx < steps.length) { drawList(); list.querySelector("button")?.focus(); } else closeList(); } else wrong(i); };
      }
    } else
      for (const id of current.def.parts) {
        const node = nodeOf(id);
        if (!node) continue;
        const b = el("button", { className: "btn hit", textContent: partName(id) }, list);
        b.onclick = () => { sfx("click"); select({ id, node }); };
      }
  }
  function toggleList() {
    sfx("click");
    if (!list.classList.toggle("hidden")) { drawList(); list.querySelector("button")?.focus(); }
  }
  function openMachineList() {
    modal.replaceChildren();
    const p = el("div", { className: "panel" }, modal);
    p.setAttribute("role", "dialog");
    p.setAttribute("aria-modal", "true");
    p.setAttribute("aria-label", t("game.list.machines"));
    el("h2", { textContent: t("game.list.machines") }, p);
    const grid = el("div", { className: "machines" }, p);
    for (const w of WORLDS) {
      const c = el("div", {}, grid);
      el("h3", { textContent: t(`game.world.${w.id}`) }, c);
      for (const q of peds.filter((x) => x.world === w.id && x.def.available)) {
        const b = el("button", { className: "btn hit", textContent: t(`game.${q.def.id}.name`) + (isBuilt(q.def.id) ? " ✔" : "") }, c);
        b.onclick = () => { sfx("click"); modal.classList.add("hidden"); enterMachine(q.def.id); tabBtn.explore.focus(); };
      }
    }
    const c = el("button", { className: "btn hit", textContent: t("game.close"), style: "margin-top:16px" }, p);
    c.onclick = () => { sfx("click"); modal.classList.add("hidden"); };
    modal.classList.remove("hidden");
    grid.querySelector("button").focus();
  }
  const listBtn = () => {
    const b = el("button", { className: "btn hit", textContent: t("game.list.button") }, bar);
    b.onclick = toggleList;
  };
  // SHARE: the phone's share sheet where there is one, otherwise the link is copied.
  const shareBtn = () => {
    const b = el("button", { className: "btn hit", textContent: t("game.share.button") }, bar);
    b.onclick = async () => {
      sfx("click");
      if (!current) return;
      const raw = t(`game.${current.def.id}.name`);
      const name = raw[0] + raw.slice(1).toLowerCase();
      const url = `${location.origin}${location.pathname}?m=${current.def.id}`;
      const text = t("game.share.text", { machine: name });
      try {
        if (navigator.share) await navigator.share({ title: `DIY: ${name}`, text, url });
        else { await navigator.clipboard.writeText(`${text} ${url}`); speak("game.ziji.share_copied"); }
      } catch { /* closed the share sheet */ }
    };
  };
  function onKey(e) {
    if (guide.isOpen() || builds.isOpen() || rewards.isActive()) return;
    if (e.key === "Escape") {
      if (!modal.classList.contains("hidden")) modal.classList.add("hidden");
      else if (!list.classList.contains("hidden")) closeList();
      else if (screen === "machine") goHome();
    } else if (e.key === "Tab" && !modal.classList.contains("hidden")) {
      // Keep the keyboard inside an open window.
      const f = [...modal.querySelectorAll("button:not(:disabled),a[href]")];
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  }
  window.addEventListener("keydown", onKey);
  const fanfare = () => FANFARE.forEach((f, i) => later(() => audio?.sfx?.([0.5, 0, f, 0, 0.06, 0.12, 2, 1], { bus: "ui" }), i * 110));
  const rewards = createRewards({ renderer, hud, sfx, fanfare, daily });
  const guide = createGuide({
    renderer, hud, sfx, daily,
    onUnlocks: (u) => u?.length && later(() => rewards.push(u), 1300),
    onClose: () => drawHome(),
  });
  const builds = createBuilds({
    hud, sfx, daily,
    onOpenGuide: (id, page) => guide.open(id, { page, from: "home" }),
    onClose: () => drawHome(),
  });
  // Home entry points: MY BUILDS with the streak, and today's task.
  const hcorner = el("div", { id: "hcorner", className: "hit" });
  const buildsBtn = el("button", { className: "btn hit" }, hcorner);
  const machinesBtn = el("button", { className: "btn hit" }, hcorner);
  machinesBtn.onclick = () => { sfx("tab"); openMachineList(); };
  const accessBtn = el("button", { className: "btn hit" }, hcorner);
  accessBtn.onclick = () => { sfx("tab"); access.open(); };
  const hstreak = el("div", { className: "hstreak" }, hcorner);
  buildsBtn.onclick = () => { sfx("tab"); builds.open(); };
  const todayCard = el("div", { id: "today", className: "hit" });
  const wearGear = () => ziji.setGear(Object.fromEntries(GEAR.map((g) => [g, daily.wearing(g)])));
  wearGear();
  daily.onChange(() => { wearGear(); drawHome(); });
  if (import.meta.env?.DEV) { window.__openGuide = (id, page) => guide.open(id, { page }); window.__reward = (u) => rewards.push(u); window.__dbg = () => ({ scene, camera, yard, peds, stage, enterMachine, setMode, target: controls.target, jump: (x) => { current.mixer.setTime(x); paused = true; } }); } // checks only, never in a build

  // ---------------------------------------------------------------- worlds
  const worlds = createWorlds({
    hud, title, sfx, saves, worlds: WORLDS, start: state?.world,
    canSwitch: () => screen === "home" && !guide.isOpen() && !builds.isOpen() && !rewards.isActive() && modal.classList.contains("hidden"),
    // Ziji's line changes with the world name, at the midpoint of the glide.
    onSwap: (id, first) => {
      hovered = -1;
      canvas.style.cursor = "";
      speak(first && id !== "workshop" ? `game.ziji.world.${id}` : `game.ziji.home_${id}`);
    },
  });

  // ---------------------------------------------------------------- home
  const home = new THREE.Group();
  scene.add(home);
  const peds = MACHINES.map((def, i) => {
    const p = makePedestal();
    p.position.set(PEDESTALS[i][0], 0, PEDESTALS[i][1]);
    p.scale.setScalar(PED_SCALE);
    p.rotation.y = -PEDESTALS[i][0] * 0.06;
    const spin = new THREE.Group();
    spin.position.y = 0.82;
    p.add(spin);
    if (!def.available) spin.add(makeCrate());
    home.add(p);
    const label = el("div", { className: "plabel hidden" }, labels);
    const check = el("div", { className: "check hidden", textContent: "✔" }, labels);
    return { def, group: p, spin, label, check, hover: 0, world: "workshop" };
  });
  // The Civil Yard's seven pedestals, the Space Port's five and the Power Yard's seven, made the same way.
  const worldPeds = {};
  for (const [wid, list, spots, scale] of [["forge", ROBOTS, FORGE_PEDESTALS, FORGE_PED_SCALE], ["yard", STRUCTURES, YARD_PEDESTALS, YARD_PED_SCALE], ["space", SPACE, SPACE_PEDESTALS, SPACE_PED_SCALE], ["power", POWER, POWER_PEDESTALS, POWER_PED_SCALE], ["med", MED, MED_PEDESTALS, MED_PED_SCALE], ["chem", CHEM, CHEM_PEDESTALS, CHEM_PED_SCALE]]) {
    const wp = (worldPeds[wid] = new THREE.Group());
    worldGroup[wid].add(wp);
    list.forEach((def, i) => {
      const p = makePedestal();
      p.position.set(spots[i][0], 0, spots[i][1]);
      p.scale.setScalar(scale);
      p.rotation.y = -spots[i][0] * 0.06;
      const spin = new THREE.Group();
      spin.position.y = 0.82;
      p.add(spin);
      if (!def.available) spin.add(makeCrate());
      wp.add(p);
      const label = el("div", { className: "plabel hidden" }, labels);
      const check = el("div", { className: "check hidden", textContent: "✔" }, labels);
      peds.push({ def, group: p, spin, label, check, hover: 0, world: wid });
    });
  }

  // ---------------------------------------------------------------- machine stage
  const stage = makeStage();
  stage.visible = false;
  scene.add(stage);
  const holder = new THREE.Group();
  holder.position.y = STAGE_TOP;
  stage.add(holder);
  const machines = {};
  const loader = new GLTFLoader();
  const allDefs = [...MACHINES, ...ROBOTS, ...STRUCTURES, ...SPACE, ...POWER, ...MED, ...CHEM];
  for (const def of allDefs.filter((m) => m.available && m.model)) {
    loader.load(assetUrl(def.model), (gltf) => setupMachine(def, gltf), undefined, (e) => console.error(e));
  }
  // Structures are built in code, in the same shape as a loaded model.
  later(() => {
    for (const def of allDefs.filter((s) => s.available && s.build)) setupMachine(def, def.build());
    warmWorlds();
  }, 0);
  // Shaders are prepared the first time something is drawn, and only what the camera sees is drawn.
  // At start-up that is just the Workshop, so the first glide to another world stalled while its
  // materials compiled. Prepare every world now, from its own home view, while the player is still
  // looking at the Workshop.
  async function warmWorlds() {
    const cam = new THREE.PerspectiveCamera(camera.fov, camera.aspect, camera.near, camera.far);
    for (let i = 0; i < WORLDS.length; i++) {
      const x = WORLD_GAP * i;
      cam.position.copy(HOME_CAM).setX(HOME_CAM.x + x);
      cam.lookAt(HOME_LOOK.x + x, HOME_LOOK.y, HOME_LOOK.z);
      cam.updateMatrixWorld();
      await pixel.warm(scene, cam).catch(() => {});
    }
  }

  function setupMachine(def, gltf) {
    const root = gltf.scene;
    // Code-built parts added to a loaded model (the car's electrics, the printer's head).
    def.extras?.(root.children[0], gltf.animations);
    convertModel(root);
    const modelRoot = root.children[0];
    // A machine can be shown tilted (the prosthetic is raised so its hand faces the player).
    if (def.tilt) modelRoot.rotation.z += def.tilt;
    if (def.yaw) modelRoot.rotation.y += def.yaw;
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    // Pedestal copy, at rest.
    const ped = peds.find((p) => p.def === def);
    const copy = root.clone(true);
    copy.traverse((o) => {
      if (o.isMesh) {
        const src = o.material;
        o.material = src.clone();
        o.material.vertexNode = src.vertexNode;
        o.material.userData = { ...src.userData };
      }
    });
    const ps = 2.1 / maxDim;
    copy.scale.setScalar(ps);
    copy.position.set(-center.x * ps, -box.min.y * ps, -center.z * ps);
    const floor = miniGround(def.id);
    floor.position.y = 0.012;
    copy.position.y += 0.015;
    ped.spin.add(floor, copy);
    // Stage copy.
    const scale = (def.display ?? DISPLAY) / maxDim;
    root.scale.setScalar(scale);
    root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    const rest = new Map();
    root.traverse((o) => rest.set(o, { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
    const mixer = new THREE.AnimationMixer(root);
    const clip = gltf.animations.find((c) => c.name === def.clip) ?? gltf.animations[0];
    const action = clip ? mixer.clipAction(clip) : null;
    const pickables = [];
    modelRoot.traverse((o) => o.isMesh && pickables.push(o));
    const m = { def, root, modelRoot, scale, maxDim, size, mixer, action, rest, pickables, offsets: new Map(), baseY: root.position.y, faded: [] };
    machines[def.id] = m;
    if (pendingEnter === def.id) enterMachine(def.id, pendingMode);
  }
  // ---------------------------------------------------------------- the world in the circle
  let disc = null; // the current machine's world
  let discD = 0; // how far the machine has travelled, in stage units
  let discT = 0;
  function showWorld(m) {
    if (!m.disc) {
      const [hx, hz] = [(m.size.x * m.scale) / 2, (m.size.z * m.scale) / 2];
      m.disc = buildDiorama(m.def.id, [hx, hz], { R: THREE.MathUtils.clamp(Math.max(hx, hz) + 1.1, DISC_R, 4.6), dir: m.def.heading });
      m.disc.root.position.y = STAGE_TOP + 0.012;
    }
    hideWorld();
    disc = m.disc;
    discD = discT = 0;
    stage.add(disc.root);
    stage.userData.setRadius(disc.R);
    DISC.center.value.set(stage.position.x, stage.position.z);
    DISC.radius.value = disc.R;
    disc.setMoving(0);
  }
  function hideWorld() {
    disc?.root.removeFromParent();
    disc = null;
  }
  /** Follows the machine's own clock: ground slides by as far as it has driven, a boat rides its sea. */
  function moveWorld(m, dt) {
    const how = mode === "how" || (mode === "build" && buildDone);
    const t = how && m.action ? m.action.time : 0;
    if (m.def.travel) {
      const dur = m.action?.getClip().duration ?? 1;
      discD += (t >= discT ? m.def.travel(t) - m.def.travel(discT) : m.def.travel(dur) - m.def.travel(discT) + m.def.travel(t)) * m.scale;
      discT = t;
      disc.setMoving(discD);
    }
    const dive = m.def.float ? m.def.float(t) : 0;
    if (m.def.float) m.root.position.y = m.baseY + (mode === "build" && !buildDone ? 0 : dive + (access.calm() ? 0 : Math.sin(time * 1.1) * 0.02));
    disc.update(access.calm() ? 0 : time);
  }
  // See-through bodies: the parts named in def.xray turn to glass, so the people and machinery inside show.
  let seeThrough = true;
  function fade(m, on) {
    for (const f of m.faded) Object.assign(f.mat, f.was, { needsUpdate: true });
    m.faded = [];
    if (!on || !m.def.xray) return;
    for (const top of m.modelRoot.children.filter((n) => m.def.xray.some((p) => n.name.startsWith(p))))
      top.traverse((o) => {
        if (!o.isMesh || o.material.transparent) return;
        m.faded.push({ mat: o.material, was: { transparent: false, opacity: 1, depthWrite: true } });
        Object.assign(o.material, { transparent: true, opacity: 0.2, depthWrite: false, needsUpdate: true });
      });
  }
  const restore = (m) => {
    for (const [o, r] of m.rest) {
      o.position.copy(r.p);
      o.quaternion.copy(r.q);
      o.scale.copy(r.s);
    }
  };
  const isShown = (o) => {
    for (; o; o = o.parent) if (!o.visible) return false;
    return true;
  };
  function partOf(m, obj) {
    for (let o = obj; o && o !== m.modelRoot; o = o.parent) {
      const id = m.def.parts.find((p) => o.name.startsWith(p));
      if (id) return { id, node: o };
    }
    return null;
  }
  const topOf = (m, obj) => {
    let o = obj;
    while (o && o.parent !== m.modelRoot) o = o.parent;
    return o;
  };

  // ---------------------------------------------------------------- camera and controls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.minDistance = 3;
  controls.maxDistance = 20;
  controls.maxPolarAngle = 1.48;
  controls.screenSpacePanning = true;
  controls.enabled = false;
  let camTween = null;
  function flyTo(pos, look, dur = 0.7) {
    camTween = { p0: camera.position.clone(), p1: pos.clone(), l0: controls.target.clone(), l1: look.clone(), t: 0, dur };
  }

  // ---------------------------------------------------------------- Ziji speech
  let speech = { full: "", shown: 0, key: null, params: null };
  function speak(key, params) {
    speech = { full: t(key, params), shown: 0, key, params };
    ziji.talk();
    access.say(speech.full);
  }

  // ---------------------------------------------------------------- state
  let screen = "home";
  let current = null; // machine object
  let mode = null;
  let pendingEnter = null;
  let pendingMode = "explore";
  let hovered = -1;
  let selected = null;
  const hidden = new Set();
  let paused = false;
  let slow = false;
  let time = 0;
  // build
  let steps = [];
  let stepIdx = 0;
  let buildDone = false;
  let ghost = null;
  const tweens = [];
  let drag = null;
  const confetti = [];

  // ---------------------------------------------------------------- text
  function drawText() {
    titleH.textContent = t("game.title");
    titleP.textContent = t("game.tagline");
    back.textContent = t("game.back");
    tabBtn.explore.textContent = t("game.tab.explore");
    tabBtn.how.textContent = t("game.tab.how");
    tabBtn.build.textContent = t("game.tab.build");
    testBtn.textContent = t("game.learn.tab");
    accessTop.setAttribute("aria-label", t("game.access.title"));
    hideBtn.textContent = t("game.hide_part");
    if (current) mname.textContent = t(`game.${current.def.id}.name`);
    if (selected && current) {
      cardH.textContent = t(`game.${current.def.id}.part.${selected.id}`);
      cardP.textContent = t(`game.${current.def.id}.info.${selected.id}`);
    }
    for (const p of peds) {
      p.label.replaceChildren(t(`game.${p.def.id}.name`));
      if (!p.def.available) el("small", { textContent: t("game.coming_soon") }, p.label);
      else if (isBuilt(p.def.id)) el("small", { textContent: t("game.built") }, p.label);
    }
    if (mode) drawBar();
    if (speech.key) speech.full = t(speech.key, speech.params);
    guide.refresh();
    builds.refresh();
    drawHome();
  }
  const offLanguage = onLanguage?.(drawText);

  function drawBar() {
    bar.replaceChildren();
    bar.classList.toggle("hidden", !mode);
    if (mode === "explore") {
      el("span", { className: "note", textContent: t("game.explore_hint") }, bar);
      listBtn();
      shareBtn();
      if (hidden.size) {
        const b = el("button", { className: "btn hit", textContent: t("game.show_all") }, bar);
        b.onclick = () => { sfx("click"); showAll(); };
      }
    } else if (mode === "how") {
      const p = el("button", { className: "btn hit", textContent: paused ? t("game.play") : t("game.pause") }, bar);
      p.onclick = () => {
        sfx("click");
        paused = !paused;
        speak(paused ? "game.ziji.paused" : slow ? zk("slow") : zk("how"));
        drawBar();
      };
      const s = el("button", { className: "btn hit" + (slow ? " on" : ""), textContent: slow ? t("game.slow_off") : t("game.slow_on") }, bar);
      s.onclick = () => {
        sfx("click");
        slow = !slow;
        if (!paused) speak(slow ? zk("slow") : zk("how"));
        drawBar();
      };
      if (current.def.xray) {
        const x = el("button", { className: "btn hit" + (seeThrough ? " on" : ""), textContent: t("game.see_through") }, bar);
        x.setAttribute("aria-pressed", seeThrough);
        x.onclick = () => { sfx("click"); seeThrough = !seeThrough; fade(current, seeThrough); drawBar(); };
      }
      if (hidden.size) {
        const b = el("button", { className: "btn hit", textContent: t("game.show_all") }, bar);
        b.onclick = () => { sfx("click"); showAll(); };
      }
    } else if (mode === "build") {
      if (!buildDone) {
        el("div", { className: "step", textContent: stepLine(stepIdx) }, bar);
        listBtn();
      } else {
        const g = el("button", { className: "btn hit on", textContent: t("game.tutorial_button") }, bar);
        g.onclick = () => { sfx("tab"); openTutorial(); };
      }
      const r = el("button", { className: "btn hit", textContent: t("game.restart_build") }, bar);
      r.onclick = () => { sfx("click"); exitMode(); enterMode("build"); };
    }
  }
  const zk = (k) => `game.${current.def.id}.ziji.${k}`;
  // The part a build step is named after: the first node (or child) whose name matches a part id.
  function stepPart(s) {
    let found = null;
    for (const n of s.nodes) {
      n.traverse((o) => { if (!found) { const id = current.def.parts.find((p) => o.name.startsWith(p)); if (id) found = id; } });
      if (found) break;
    }
    return found;
  }
  const partName = (id) => t(`game.${current.def.id}.part.${id}`);
  const partInfo = (id) => t(`game.${current.def.id}.info.${id}`);
  let idleT = 0;
  const stepLine = (i) =>
    `${t("game.step", { n: i + 1, total: steps.length })}: ${t(`game.${current.def.id}.step.${i + 1}`)}`;

  function openTutorial() {
    const id = current.def.id;
    if (guide.open(id)) return;
    const tu = current.def.tutorial;
    modal.replaceChildren();
    const panel = el("div", { className: "panel" }, modal);
    el("h2", { textContent: t(`game.${id}.tut.title`) }, panel);
    el("p", { textContent: t(`game.${id}.tut.intro`), style: "margin:0 0 6px;line-height:1.05" }, panel);
    const cols = el("div", { className: "cols" }, panel);
    const col = (head, tag, prefix, n) => {
      const c = el("div", {}, cols);
      el("h3", { textContent: t(head) }, c);
      const list = el(tag, {}, c);
      for (let i = 1; i <= n; i++) el("li", { textContent: t(`game.${id}.tut.${prefix}.${i}`) }, list);
    };
    col("game.tut.parts", "ul", "part", tu.parts);
    col("game.tut.tools", "ul", "tool", tu.tools);
    col("game.tut.steps", "ol", "step", tu.steps);
    el("p", { className: "safe", textContent: "⚠ " + t(`game.${id}.tut.safety`) }, panel);
    const c = el("button", { className: "btn hit", textContent: t("game.close"), style: "margin-top:12px" }, panel);
    c.onclick = () => { sfx("click"); modal.classList.add("hidden"); };
    modal.classList.remove("hidden");
  }

  // ---------------------------------------------------------------- home: my builds and today's task
  function drawHome() {
    if (!buildsBtn) return;
    const onHome = screen === "home";
    hcorner.classList.toggle("hidden", !onHome);
    worlds.setVisible(onHome);
    todayCard.classList.toggle("hidden", !onHome);
    if (!onHome) return;
    buildsBtn.textContent = t("game.daily.my_builds");
    machinesBtn.textContent = t("game.list.machines");
    accessBtn.textContent = t("game.access.button");
    const s = daily.streak().count;
    hstreak.replaceChildren();
    hstreak.classList.toggle("off", !s);
    el("img", { src: iconURL("streak", !s), alt: "" }, hstreak);
    el("span", { textContent: s ? t("game.daily.streak", { n: s }) : t("game.daily.no_streak") }, hstreak);
    // The next undone step of the most recent build (or the first unfinished machine).
    // With nothing started yet, the 3D Printer comes first.
    const order = ["printer", ...MACHINES.map((m) => m.id), ...ROBOTS.map((m) => m.id).filter((id) => id !== "printer"), ...STRUCTURES.map((s) => s.id), ...SPACE.map((s) => s.id), ...POWER.map((s) => s.id), ...MED.map((s) => s.id), ...CHEM.map((s) => s.id)].filter((id) => GUIDES[id]);
    const recent = daily.recent();
    let id = recent && daily.nextStep(recent) ? recent : order.find((m) => daily.started(m) && daily.nextStep(m)) ?? order.find((m) => daily.nextStep(m));
    todayCard.replaceChildren();
    const h = el("h4", {}, todayCard);
    h.append(t("game.daily.today_task"));
    const doneToday = daily.lastDone()?.date === daily.today();
    if (doneToday) el("span", { textContent: t("game.daily.done_today") }, h);
    if (!id) {
      el("p", { textContent: t("game.daily.all_done") }, todayCard);
      const b = el("button", { className: "btn hit on", textContent: t("game.daily.my_builds") }, todayCard);
      b.onclick = () => { sfx("tab"); builds.open(); };
      return;
    }
    const n = daily.nextStep(id);
    const total = daily.total(id);
    el("div", { className: "tm", textContent: `${t(`game.${id}.name`)} · ${t("game.guide.step", { n, total })}` }, todayCard);
    if (!daily.started(id)) el("div", { className: "tm", style: "color:#39FF14", textContent: t("game.daily.start_first") }, todayCard);
    el("p", { textContent: t(`game.${id}.guide.step.${n}.do`) }, todayCard);
    if (GUIDES[id].steps[n - 1]?.warn) el("p", { className: "tw", textContent: "⚠ " + t("game.daily.take_time") }, todayCard);
    const b = el("button", { className: "btn hit on", textContent: t("game.daily.go_step", { n }) }, todayCard);
    b.onclick = () => { sfx("tab"); guide.open(id, { page: n, from: "home" }); };
  }
  function homeLine() {
    const w = daily.welcome();
    if (!w) return speak("game.ziji.home");
    if (w.kind === "rest") speak("game.ziji.rest_day", { count: w.streak });
    else speak("game.ziji.welcome_back", { machine: t(`game.${w.machine}.name`) });
  }

  // ---------------------------------------------------------------- screens
  function goHome() {
    linkTo(null);
    exitMode();
    screen = "home";
    current = null;
    mode = null;
    home.visible = true;
    for (const w of Object.values(worldPeds)) w.visible = true;
    for (const w of Object.values(worldGroup)) w.visible = true;
    hud.dataset.mode = "home";
    closeList();
    hideWorld();
    stage.position.x = 0;
    stage.visible = false;
    title.classList.remove("hidden");
    top.classList.add("hidden");
    mname.classList.add("hidden");
    bar.classList.add("hidden");
    modal.classList.add("hidden");
    controls.enabled = false;
    flyTo(HOME_CAM.clone().setX(HOME_CAM.x + worlds.camX()), HOME_LOOK.clone().setX(HOME_LOOK.x + worlds.camX()), 0.8);
    drawText();
    homeLine();
  }

  function enterMachine(id, startMode = "explore") {
    const m = machines[id];
    if (!m) {
      pendingEnter = id;
      pendingMode = startMode;
      return;
    }
    pendingEnter = null;
    linkTo(id, startMode);
    hovered = -1;
    canvas.style.cursor = "";
    screen = "machine";
    current = m;
    holder.clear();
    holder.add(m.root);
    hidden.clear();
    // The stage stands in the item's own world; the other world is hidden while it is open.
    const wid = m.def.world ?? "workshop";
    stage.position.x = worldGroup[wid].position.x;
    home.visible = false;
    for (const w of Object.values(worldPeds)) w.visible = false;
    for (const [id, w] of Object.entries(worldGroup)) w.visible = id === wid;
    stage.visible = true;
    showWorld(m);
    title.classList.add("hidden");
    top.classList.remove("hidden");
    mname.classList.remove("hidden");
    for (const p of peds) { p.label.classList.add("hidden"); }
    controls.enabled = true;
    builds.close();
    drawText();
    drawHome();
    enterMode(startMode);
  }

  function setTabs() {
    for (const [k, b] of Object.entries(tabBtn)) b.classList.toggle("on", k === mode);
  }

  function exitMode() {
    guide.close();
    if (!current) return;
    const m = current;
    clearSelection();
    tweens.length = 0;
    drag = null;
    removeGhost();
    m.action?.stop();
    fade(m, false);
    for (const [, r] of m.offsets) r.set(0, 0, 0);
    restore(m);
    paused = false;
    slow = false;
    buildDone = false;
    mode = null;
  }

  function enterMode(next) {
    mode = next;
    hud.dataset.mode = next;
    setTabs();
    closeList();
    const m = current;
    disc?.setScenery(next !== "build");
    fade(m, next === "how" && seeThrough);
    if (m.def.float) m.root.position.y = m.baseY;
    const sx = new THREE.Vector3(stage.position.x, 0, 0);
    controls.maxDistance = 20;
    const look = new THREE.Vector3(0, STAGE_TOP + m.size.y * m.scale * 0.45, 0).add(sx);
    // Structures may set their own views (they are larger, and the house is seen through its open front).
    const view = (name, def) => new THREE.Vector3(...(m.def.views?.[name] ?? def)).add(sx);
    if (next === "explore") {
      flyTo(view("explore", [5.2, 3.6, 6.4]), look);
      speak("game.ziji.explore");
    } else if (next === "how") {
      m.action?.reset().play();
      flyTo(view("how", [5.2, 3.2, 6.0]), look);
      speak(zk("how"));
    } else if (next === "build") {
      showAll(true);
      if (m.def.tilt) { m.modelRoot.rotation.z -= m.def.tilt; m.root.updateMatrixWorld(true); } // build lies flat
      startBuild();
      const target = new THREE.Vector3(0, 0.6, 0.6).add(sx);
      const buildView = view("build", [7.5, 8.5, 10.5]);
      if (m.def.world && m.def.world !== "workshop") {
        // Fit the exploded structure's tray on narrow screens without changing the Workshop view.
        const dir = buildView.clone().sub(target);
        const halfWidth = (m.def.display ?? DISPLAY) * 1.75;
        const distance = Math.min(38, Math.max(dir.length(), halfWidth * 1.1 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect)));
        controls.maxDistance = Math.max(20, distance + 1);
        buildView.copy(target).add(dir.setLength(distance));
      }
      flyTo(buildView, target, 0.9);
    }
    drawBar();
  }

  function setMode(next) {
    if (next === mode) return;
    if (current) linkTo(current.def.id, next);
    sfx("tab");
    exitMode();
    enterMode(next);
  }

  // ---------------------------------------------------------------- explore
  function clearSelection() {
    if (selected) tint(selected.node, null);
    selected = null;
    card.classList.add("hidden");
  }
  function select(part) {
    clearSelection();
    selected = part;
    tint(part.node, LIME, 0.55);
    cardH.textContent = t(`game.${current.def.id}.part.${part.id}`);
    cardP.textContent = t(`game.${current.def.id}.info.${part.id}`);
    card.classList.remove("hidden");
    speech = { full: t(`game.${current.def.id}.info.${part.id}`), shown: 0, key: `game.${current.def.id}.info.${part.id}`, params: null };
    access.say(t("game.ziji.pick", { name: cardH.textContent, info: cardP.textContent }));
    ziji.talk();
  }
  function showAll(quiet) {
    for (const n of hidden) n.visible = true;
    hidden.clear();
    if (!quiet) drawBar();
  }
  hideBtn.onclick = () => {
    if (!selected) return;
    sfx("click");
    selected.node.visible = false;
    hidden.add(selected.node);
    clearSelection();
    speak("game.ziji.hidden");
    drawBar();
  };

  // ---------------------------------------------------------------- build
  function startBuild() {
    const m = current;
    // Refresh the moved stage before measuring layers, so the first tray uses the right world.
    stage.updateWorldMatrix(true, true);
    const tops = m.modelRoot.children;
    steps = m.def.steps.map((prefixes) => ({
      nodes: tops.filter((n) => prefixes.some((p) => n.name.startsWith(p))),
      offset: new THREE.Vector3(),
      tray: new THREE.Vector3(),
      placed: false,
    }));
    m.stepOf = new Map();
    steps.forEach((s, i) => s.nodes.forEach((n) => { m.stepOf.set(n, i); m.offsets.set(n, s.offset); }));
    const R = m.maxDim * 1.25;
    const n = steps.length;
    const floorLocal = (-STAGE_TOP / m.scale) + 0.01;
    steps.forEach((s, i) => {
      const box = new THREE.Box3();
      for (const node of s.nodes) box.expandByObject(node);
      const c = m.modelRoot.worldToLocal(box.getCenter(new THREE.Vector3()));
      const minY = m.modelRoot.worldToLocal(box.min.clone()).y;
      const a = Math.PI / 2 + ((i - (n - 1) / 2) * 2 * Math.PI) / n;
      s.tray.set(Math.cos(a) * R - c.x, floorLocal - minY, Math.sin(a) * R - c.z);
      tweens.push({ step: s, from: new THREE.Vector3(), to: s.tray.clone(), t: -i * 0.08, dur: 0.7 });
    });
    stepIdx = 0;
    idleT = 0;
    buildDone = false;
    sfx("explode");
    speak("game.ziji.build", { step: stepLine(0) });
    makeGhost();
  }

  const ghostMat = ps1Basic({ color: LIME, wireframe: true, transparent: true, opacity: 0.55, depthWrite: false });
  function makeGhost() {
    removeGhost();
    const s = steps[stepIdx];
    if (!s) return;
    ghost = new THREE.Group();
    for (const node of s.nodes) {
      const c = node.clone(true);
      const r = current.rest.get(node);
      c.position.copy(r.p);
      c.quaternion.copy(r.q);
      c.traverse((o) => { if (o.isMesh) o.material = ghostMat; });
      ghost.add(c);
    }
    current.modelRoot.add(ghost);
  }
  function removeGhost() {
    ghost?.removeFromParent();
    ghost = null;
  }

  function place(si) {
    const s = steps[si];
    s.placed = true;
    tweens.push({
      step: s, from: s.offset.clone(), to: new THREE.Vector3(), t: 0, dur: 0.35,
      done: () => {
        sfx("snap");
        for (const n of s.nodes) tint(n, LIME, 0.6);
        later(() => s.nodes.forEach((n) => tint(n, null)), 250);
      },
    });
    stepIdx++;
    removeGhost();
    if (stepIdx >= steps.length) {
      later(complete, 450);
    } else {
      const pid = stepPart(s);
      const cheers = ["game.ziji.cheer.1", "game.ziji.cheer.2", "game.ziji.cheer.3", "game.ziji.cheer.4"];
      speak("game.ziji.snap", { cheer: t(cheers[si % cheers.length]), name: pid ? partName(pid) : "", step: stepLine(stepIdx) });
      idleT = 0;
      later(makeGhost, 380);
      drawBar();
    }
  }

  function wrong(si) {
    const s = steps[si];
    sfx("wrong");
    ziji.shake();
    speak("game.ziji.wrong", { hint: t(`game.${current.def.id}.hint.${stepIdx + 1}`) });
    for (const n of s.nodes) tint(n, "#FF5A3C", 0.6);
    later(() => s.nodes.forEach((n) => tint(n, null)), 450);
    tweens.push({ step: s, from: s.offset.clone(), to: s.tray.clone(), t: 0, dur: 0.45, shake: true });
  }

  function complete() {
    buildDone = true;
    disc?.setScenery(true);
    restore(current);
    current.action?.reset().play();
    if (progress) {
      const v = structuredClone(progress.value ?? { built: {} });
      v.built = { ...(v.built ?? {}), [current.def.id]: true };
      progress.set(v);
    }
    ziji.celebrate();
    speak("game.ziji.done");
    FANFARE.forEach((f, i) => later(() => audio?.sfx?.([0.5, 0, f, 0, 0.06, 0.12, 2, 1], { bus: "ui" }), i * 110));
    const top = STAGE_TOP + current.size.y * current.scale;
    for (let i = 0; i < 60; i++) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), i % 3 ? confettiLime : confettiWhite);
      mesh.position.set(stage.position.x + (Math.random() - 0.5) * 2, top + 0.3, (Math.random() - 0.5) * 2);
      scene.add(mesh);
      confetti.push({ mesh, v: new THREE.Vector3((Math.random() - 0.5) * 6, 4 + Math.random() * 5, (Math.random() - 0.5) * 6), life: 2.6 });
    }
    drawText();
    drawBar();
  }
  const confettiLime = ps1Basic({ color: LIME });
  const confettiWhite = ps1Basic({ color: "#E6E0D2" });

  // ---------------------------------------------------------------- pointer
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let downAt = null;
  const canvas = renderer.domElement;
  function setRay(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function firstHit(objs) {
    return ray.intersectObjects(objs, false).find((h) => isShown(h.object));
  }
  function onDown(e) {
    downAt = { x: e.clientX, y: e.clientY };
    if (screen !== "machine" || mode !== "build" || buildDone || !current) return;
    setRay(e);
    const h = firstHit(current.pickables);
    if (!h) return;
    const node = topOf(current, h.object);
    const si = current.stepOf?.get(node);
    if (si === undefined || steps[si].placed) return;
    controls.enabled = false;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -h.point.y);
    drag = { si, plane, start: h.point.clone(), from: steps[si].offset.clone(), moved: false };
    for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].step === steps[si]) tweens.splice(i, 1);
    sfx("pick");
    idleT = 0;
    for (const n of steps[si].nodes) tint(n, LIME, 0.25);
    const pid = si === stepIdx ? stepPart(steps[si]) : null;
    if (pid) speak("game.ziji.pick", { name: partName(pid), info: partInfo(pid) });
  }
  function onMove(e) {
    setRay(e);
    if (drag) {
      const p = new THREE.Vector3();
      if (ray.ray.intersectPlane(drag.plane, p)) {
        const d = p.sub(drag.start).divideScalar(current.scale);
        steps[drag.si].offset.set(drag.from.x + d.x, drag.from.y, drag.from.z + d.z);
      }
      if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) drag.moved = true;
      return;
    }
    if (screen === "home") {
      const here = worlds.busy() ? [] : peds.filter((p) => p.world === worlds.current());
      const hits = ray.intersectObjects(here.map((p) => p.group.userData.hit), false);
      const idx = hits.length ? peds.findIndex((p) => p.group.userData.hit === hits[0].object) : -1;
      if (idx !== hovered) {
        hovered = idx;
        if (idx >= 0) sfx("hover");
        canvas.style.cursor = idx >= 0 ? "pointer" : "";
      }
    } else if (screen === "machine" && current) {
      const h = firstHit(current.pickables);
      canvas.style.cursor = h ? "pointer" : "";
    }
  }
  function onUp(e) {
    const click = downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 6;
    const swipeFrom = downAt;
    downAt = null;
    if (drag) {
      const { si, moved } = drag;
      drag = null;
      controls.enabled = true;
      const s = steps[si];
      for (const n of s.nodes) tint(n, null);
      if (!moved) {
        if (si === stepIdx) place(si);
        else wrong(si);
      } else if (si === stepIdx) {
        if (Math.hypot(s.offset.x, s.offset.z) < current.maxDim * 0.3) place(si);
        else {
          sfx("click");
          speak("game.ziji.almost");
          tweens.push({ step: s, from: s.offset.clone(), to: s.tray.clone(), t: 0, dur: 0.4 });
        }
      } else wrong(si);
      return;
    }
    if (!click) {
      // A swipe on the home screen moves to the next world.
      if (screen === "home" && swipeFrom && e.pointerType !== "mouse") worlds.swipe(e.clientX - swipeFrom.x, e.clientY - swipeFrom.y);
      return;
    }
    setRay(e);
    if (screen === "home") {
      if (guide.isOpen() || builds.isOpen() || rewards.isActive()) return;
      if (worlds.busy()) return;
      const hits = ray.intersectObjects(peds.filter((p) => p.world === worlds.current()).map((p) => p.group.userData.hit), false);
      const p = hits.length ? peds.find((q) => q.group.userData.hit === hits[0].object) : null;
      if (!p) return;
      if (p.def.available) {
        sfx("click");
        enterMachine(p.def.id);
      } else {
        sfx("wrong");
        ziji.shake();
        speak(p.world === "workshop" ? "game.ziji.locked" : `game.ziji.locked_${p.world}`);
      }
    } else if (screen === "machine" && current && mode !== "build") {
      const h = firstHit(current.pickables);
      const part = h && partOf(current, h.object);
      if (part) {
        sfx("click");
        select(part);
      } else {
        clearSelection();
      }
    }
  }
  canvas.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);

  back.onclick = () => { sfx("click"); goHome(); };
  for (const [k, b] of Object.entries(tabBtn)) b.onclick = () => setMode(k);

  // ---------------------------------------------------------------- start
  camera.position.copy(HOME_CAM).setX(HOME_CAM.x + worlds.camX());
  controls.target.copy(HOME_LOOK).setX(HOME_LOOK.x + worlds.camX());
  camera.lookAt(controls.target);
  drawText();
  if (state?.screen === "machine" && state.machine) {
    enterMachine(state.machine, state.mode ?? "explore");
  } else if (worlds.current() === "workshop") {
    homeLine();
  }
  drawHome();

  const tmp = new THREE.Vector3();
  const ease = (x) => 1 - Math.pow(1 - x, 3);

  return {
    update(dt) {
      time += dt;
      guide.update(dt);
      rewards.update(dt);
      worlds.update(dt);
      // Ziji in the lower-left corner of the view.
      // Ziji rides close to the lens (scaled down to match) so the machine never covers him.
      const D = 0.5;
      const k = D / 4;
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * D;
      const halfW = halfH * camera.aspect;
      // Fully on screen and clear of the ◀ world arrow.
      const ppu = window.innerWidth / (2 * halfW);
      const zx = -halfW + Math.max(0.75 * k, (worlds.arrowRight() + 10) / ppu + 0.62 * k);
      ziji.root.scale.setScalar(k);
      ziji.root.position.set(zx, -halfH + 0.85 * k, -D);
      ziji.update(dt);
      const px = ((zx / halfW + 1) / 2) * window.innerWidth;
      say.style.left = `${Math.round(px + 0.48 * k * (window.innerWidth / (2 * halfW)) + 10)}px`;
      if (speech.shown < speech.full.length) {
        const before = Math.floor(speech.shown);
        speech.shown = Math.min(speech.full.length, speech.shown + dt * 60);
        const now = Math.floor(speech.shown);
        if (Math.floor(now / 4) !== Math.floor(before / 4)) audio?.sfx?.(SFX.blip, { bus: "ui", pitch: 0.9 + Math.random() * 0.3 });
        sayText.textContent = speech.full.slice(0, now);
      } else if (sayText.textContent !== speech.full) sayText.textContent = speech.full;

      // Camera.
      if (camTween) {
        camTween.t += dt / camTween.dur;
        const k = ease(Math.min(1, camTween.t));
        camera.position.lerpVectors(camTween.p0, camTween.p1, k);
        controls.target.lerpVectors(camTween.l0, camTween.l1, k);
        if (camTween.t >= 1) camTween = null;
      }
      if (screen === "home") {
        if (!camTween) {
          // Narrow screens pull back to fit the row of pedestals; wide ones keep the 3:2 framing.
          const fit = THREE.MathUtils.clamp(1.25 / camera.aspect, 0.84, 1.15);
          const wx = worlds.camX();
          const sway = access.calm() ? 0 : 1;
          camera.position.set(wx + HOME_CAM.x + Math.sin(time * 0.25) * 0.5 * sway, HOME_CAM.y * fit + Math.sin(time * 0.33) * 0.12 * sway, HOME_CAM.z * fit);
          controls.target.copy(HOME_LOOK).setX(HOME_LOOK.x + wx);
        }
        camera.lookAt(controls.target);
        peds.forEach((p, i) => {
          if (!access.calm()) p.spin.rotation.y += dt * 0.45;
          p.hover += ((i === hovered ? 1 : 0) - p.hover) * Math.min(1, dt * 10);
          const { ring, glow } = p.group.userData;
          ring.scale.setScalar(1 + p.hover * 0.08);
          glow.intensity = 1.5 + p.hover * 5 + Math.sin(time * 2 + i) * 0.3;
          p.spin.position.y = 0.82 + p.hover * 0.15;
          const hv = i === hovered;
          if (p.wasHover !== hv) {
            p.wasHover = hv;
            tint(p.spin, hv ? LIME : null, 0.18);
          }
          tmp.set(0, 3.1, 0);
          p.group.localToWorld(tmp);
          tmp.project(camera);
          const x = ((tmp.x + 1) / 2) * window.innerWidth;
          const y = ((1 - tmp.y) / 2) * window.innerHeight;
          p.label.style.left = `${x}px`;
          p.label.style.top = `${y}px`;
          p.label.classList.toggle("hidden", i !== hovered);
          tmp.set(0, 0.35, 1.05);
          p.group.localToWorld(tmp);
          tmp.project(camera);
          p.check.style.left = `${((tmp.x + 1) / 2) * window.innerWidth}px`;
          p.check.style.top = `${((1 - tmp.y) / 2) * window.innerHeight}px`;
          p.check.classList.toggle("hidden", !isBuilt(p.def.id) || Math.abs(tmp.x) > 1.2 || !isShown(p.group));
        });
      } else {
        for (const p of peds) p.check.classList.add("hidden");
        controls.update(dt);
      }

      // Machine animation.
      if (current) {
        const running = (mode === "how" && !paused) || (mode === "build" && buildDone);
        if (running) current.mixer.update(dt * (mode === "how" && slow ? 0.25 : 1));
        if (disc) moveWorld(current, dt);
      }

      // Build tweens and offsets.
      for (let i = tweens.length - 1; i >= 0; i--) {
        const tw = tweens[i];
        tw.t += dt;
        const k = Math.max(0, Math.min(1, tw.t / tw.dur));
        tw.step.offset.lerpVectors(tw.from, tw.to, ease(k));
        if (tw.shake && k < 1) tw.step.offset.x += Math.sin(k * 40) * (1 - k) * 0.25;
        if (k >= 1) {
          tweens.splice(i, 1);
          tw.done?.();
        }
      }
      if (current && mode === "build" && !buildDone) {
        for (const [node, off] of current.offsets) {
          const r = current.rest.get(node);
          node.position.copy(r.p).add(off);
        }
      }
      // Ziji nudges a player who has been still for a while during the build.
      if (current && mode === "build" && !buildDone && !drag) {
        idleT += dt;
        if (idleT > 14) {
          idleT = 0;
          speak("game.ziji.idle", { hint: t(`game.${current.def.id}.hint.${stepIdx + 1}`) });
        }
      }
      if (ghost) {
        const k = 0.35 + Math.sin(time * 5) * 0.2;
        ghostMat.opacity = k;
      }

      // Confetti.
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.life -= dt;
        c.v.y -= 12 * dt;
        c.mesh.position.addScaledVector(c.v, dt);
        c.mesh.rotation.x += dt * 8;
        c.mesh.rotation.y += dt * 6;
        if (c.mesh.position.y < 0.05) { c.mesh.position.y = 0.05; c.v.set(0, 0, 0); }
        if (c.life <= 0) {
          c.mesh.removeFromParent();
          c.mesh.geometry.dispose();
          confetti.splice(i, 1);
        }
      }
    },
    render() {
      if (sun) {
        sun.target.position.copy(controls.target);
        sun.position.copy(controls.target).add(sunOffset);
      }
      if (rewards.isActive()) rewards.render();
      else if (guide.isOpen()) guide.render();
      else if (builds.isOpen()) rewards.renderPreview(builds.previewEl());
      else {
        pixel.render(scene, camera);
      }
    },
    save() {
      return { screen, machine: current?.def.id ?? pendingEnter, mode: mode ?? pendingMode, world: worlds.current() };
    },
    dispose() {
      for (const id of timers) clearTimeout(id);
      window.removeEventListener("keydown", onKey);
      access.dispose();
      unfit();
      guide.dispose();
      builds.dispose();
      worlds.dispose();
      rewards.dispose();
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      canvas.style.cursor = "";
      controls.dispose();
      camera.remove(ziji.root);
      scene.remove(camera);
      renderer.toneMapping = prevTone;
      pixel.dispose();
      if (typeof offLanguage === "function") offLanguage();
      style.remove();
      hud.remove();
    },
  };
}
