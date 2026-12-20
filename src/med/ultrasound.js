// ULTRASOUND SCANNER: a scanner and a training block (a phantom) with hidden shapes inside, built
// in its real order, one node per layer: the table, the phantom, the cart, the console, the
// monitor, the probe (its front cut away to show the row of crystals) and its cable. Units are
// metres; +z is the front.
// How It Works (24 s loop): the crystals in the probe fire one after another. Each sends a pulse
// of sound far too high to hear (cyan) down into the block. Where it meets something different, a
// bone or a fluid-filled cyst, part of it bounces back (amber), and the crystal hears the echo.
// The longer the echo takes, the deeper the thing is. The scanner draws each line on the screen as
// it goes, and line by line a picture appears: a bright bone and a dark, round cyst.
import * as THREE from "three";
import { box, breathe, hose, mat, merge, node, span, track } from "../structures/sk.js";
import { cart, patient } from "./mk.js";

const DUR = 24;
const N = 10; // scan lines (one per crystal)
const SCAN = 4; // seconds per picture
const S = 2.0 / 1.75; // the patient's scale
const TT = 0.78; // the bed's top
const ROOTX = -0.95; // the patient's middle
const PRX = ROOTX + 0.88 * S - 0.88 * S; // probe centre x: on the belly, just below the ribs
const PH = { x0: ROOTX - 1.05, x1: ROOTX + 1.15, y0: TT + 0.04, y1: TT + 0.27 * S, z: 0.3 }; // the body, back to belly
const PW = 0.36; // probe width (crystal row)
const crystalX = (i) => PRX - PW / 2 + ((i + 0.5) / N) * PW;
// What each line finds: the spine (bright bone) lies under every line, and a fluid-filled cyst in
// the liver (dark) sits above it under some of them.
const BONE = { y: TT + (0.14 - 0.08 + 0.025) * S };
const CYST = { x: PRX - 0.07, y: TT + 0.2, r: 0.055 };
const hit = (i) => {
  const x = crystalX(i);
  if (Math.abs(x - CYST.x) < CYST.r) return { y: CYST.y + Math.sqrt(CYST.r ** 2 - (x - CYST.x) ** 2), bright: false };
  return { y: BONE.y, bright: true };
};
const line = (t) => Math.floor(((t % SCAN) / SCAN) * N); // the line being scanned
const lineT = (t) => (((t % SCAN) / SCAN) * N) % 1; // 0..1 within it

export function buildUltrasound() {
  const scene = new THREE.Group();
  const root = node("ultrasound", scene);
  const M = {
    wood: mat("#8B7B66", { noise: 6 }),
    steel: mat("#9aa3a8", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    gel: mat("#cfe8f4", { plain: true, glass: 0.6 }),
    liver: mat("#8a3a3a", { plain: true, glass: 0.55 }),
    mattress: mat("#3a6a8a", { noise: 3 }),
    pillow: mat("#E6E0D2", { noise: 2 }),
    bone: mat("#E6E0D2", { noise: 3 }),
    cyst: mat("#3a3a50", { plain: true, glass: 0.7 }),
    cab: mat("#d8d4ca", { noise: 4 }),
    key: mat("#5a6068", { noise: 3 }),
    ball: mat("#3a60c0", { noise: 2 }),
    probe: mat("#E6E0D2", { noise: 3 }),
    crystal: mat("#c9a227", { noise: 2 }),
    lens: mat("#5a8a9a", { noise: 2 }),
    backing: mat("#3a3a40", { noise: 2 }),
    cable: mat("#9aa3a8", { noise: 2 }),
    screen: mat("#0f1f2a", { plain: true }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    pulse: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    echo: mat("#ffb34a", { plain: true, glow: "#c86a10" }),
    fire: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
    grey: mat("#5a6a6a", { plain: true }),
    white: mat("#f2f0e6", { plain: true, glow: "#c9c4b8" }),
    black: mat("#000000", { plain: true }),
  };

  // 1. TABLE: an exam bed with a thin mattress and a pillow.
  const tb = node("table", root);
  span(tb, [PH.x0 - 0.05, TT - 0.12, -0.42], [PH.x1 + 0.05, TT - 0.05, 0.42], M.steel);
  span(tb, [PH.x0 - 0.05, TT - 0.05, -0.4], [PH.x1 + 0.05, TT, 0.4], M.mattress);
  box(tb, 0.3, 0.06, 0.5, M.pillow, PH.x0 + 0.12, TT + 0.03, 0);
  for (const [x, z] of [[PH.x0 + 0.05, -0.34], [PH.x1 - 0.05, -0.34], [PH.x0 + 0.05, 0.34], [PH.x1 - 0.05, 0.34]]) span(tb, [x - 0.03, 0, z - 0.03], [x + 0.03, TT - 0.12, z + 0.03], M.steel);
  merge(tb);

  // 2. PATIENT: lying on their back, see-through so you can see what the sound sees: the
  // skeleton, and the liver with a small cyst (a bubble of fluid) in it.
  const ph = node("phantom", root);
  patient("us_pt", ph, { x: ROOTX, y: TT, pose: "lie", h: 2.0, skeleton: true, skin: "#e0b896", hair: "#5a3a1a" });
  const liver = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), M.liver);
  liver.scale.set(0.2, 0.07, 0.14);
  liver.position.set(CYST.x + 0.05, CYST.y, -0.02);
  ph.add(liver);
  const cy = new THREE.Mesh(new THREE.SphereGeometry(CYST.r, 8, 6), M.cyst);
  cy.position.set(CYST.x, CYST.y, 0);
  ph.add(cy);
  span(ph, [PRX - 0.2, PH.y1 - 0.004, -0.09], [PRX + 0.2, PH.y1 + 0.004, 0.09], M.gel); // a smear of gel under the probe

  // 3. CART: the scanner rolls from bed to bed.
  const ct = node("cart", root);
  cart(ct, 0.75, -0.05, 1.0, 0.8, 0.85, M);
  merge(ct);

  // 4. CONSOLE: a keyboard and trackball to set the depth, the brightness and to measure things,
  // and a computer underneath that turns the echoes into pictures.
  const co = node("console", root);
  span(co, [0.3, 0.93, -0.35], [1.2, 0.98, 0.3], M.cab);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) box(co, 0.08, 0.02, 0.06, M.key, 0.42 + c * 0.1, 0.995, -0.25 + r * 0.09);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M.ball);
  ball.position.set(0.75, 1.0, 0.15);
  co.add(ball);
  span(co, [0.35, 0.25, -0.4], [1.15, 0.8, 0.2], M.dark); // computer
  box(co, 0.05, 0.05, 0.02, M.led, 1.05, 0.7, 0.21);
  span(co, [1.2, 0.85, 0.0], [1.3, 1.0, 0.2], M.steel); // probe holder
  merge(co);

  // 5. MONITOR: shows the picture, drawn line by line as the echoes come back.
  const mo = node("monitor", root);
  span(mo, [0.7, 0.98, -0.42], [0.8, 1.35, -0.32], M.steel);
  span(mo, [0.35, 1.32, -0.45], [1.15, 1.95, -0.3], M.dark);
  span(mo, [0.4, 1.37, -0.3], [1.1, 1.9, -0.29], M.screen);
  merge(mo);

  // 6. PROBE: the part held against the skin. Inside, a row of crystals that buzz when they get a
  // pulse of electricity and make a pulse of electricity when sound hits them, so the same
  // crystals send and listen. A soft lens in front focuses the sound. The front is cut away.
  const pr = node("probe", root);
  const PY = PH.y1 + 0.005;
  span(pr, [PRX - PW / 2 - 0.03, PY, -0.08], [PRX + PW / 2 + 0.03, PY + 0.16, -0.02], M.probe); // back half
  for (const s of [-1, 1]) span(pr, [PRX + s * (PW / 2 + 0.01) - 0.02, PY, -0.08], [PRX + s * (PW / 2 + 0.01) + 0.02, PY + 0.16, 0.08], M.probe);
  span(pr, [PRX - PW / 2, PY, -0.06], [PRX + PW / 2, PY + 0.02, 0.06], M.lens);
  for (let i = 0; i < N; i++) span(pr, [crystalX(i) - 0.012, PY + 0.02, -0.05], [crystalX(i) + 0.012, PY + 0.06, 0.05], M.crystal);
  span(pr, [PRX - PW / 2, PY + 0.06, -0.06], [PRX + PW / 2, PY + 0.1, 0.06], M.backing);
  span(pr, [PRX - 0.08, PY + 0.16, -0.06], [PRX + 0.08, PY + 0.42, 0.04], M.probe); // handle
  merge(pr);

  // 7. CABLE: carries the pulses to the crystals and the echoes back to the computer, with a
  // tiny wire for every crystal inside.
  const cb = node("cable", root);
  hose(cb, [[PRX, PY + 0.42, -0.01], [PRX + 0.1, PY + 0.62, 0.08], [PRX + 0.6, PY + 0.5, 0.35], [0.25, 1.0, 0.3], [0.45, 0.95, 0.25]], 0.018, M.cable, 6);
  merge(cb);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...breathe("us_pt", DUR, { look: 0.25 }));

  // The crystal that's firing glows.
  for (let i = 0; i < N; i++) {
    const id = `fire_${i}`;
    const f = node(id, life, crystalX(i), PY + 0.04, 0.06);
    box(f, 0.03, 0.05, 0.02, M.fire);
    tracks.push(track(id, "scale", DUR, (t) => (line(t) === i && lineT(t) < 0.6 ? 1 : 0), 30));
  }
  // The pulse going down, and the echo coming back up from whatever it hits.
  const pu = node("pulse", life);
  box(pu, 0.05, 0.02, 0.03, M.pulse);
  tracks.push(track("pulse", "position", DUR, (t) => {
    const i = line(t);
    const h = hit(i);
    const bottom = h ? h.y : PH.y0 + 0.02;
    return [crystalX(i), PY - (PY - bottom) * Math.min(1, lineT(t) / 0.45), 0.0];
  }, 30));
  tracks.push(track("pulse", "scale", DUR, (t) => (lineT(t) < 0.45 ? 1 : 0), 30));
  const ec = node("echo", life);
  box(ec, 0.04, 0.02, 0.03, M.echo);
  tracks.push(track("echo", "position", DUR, (t) => {
    const i = line(t);
    const h = hit(i);
    const y = h ? h.y : PH.y0 + 0.02;
    return [crystalX(i), y + (PY - y) * Math.min(1, Math.max(0, (lineT(t) - 0.45) / 0.45)), 0.0];
  }, 30));
  tracks.push(track("echo", "scale", DUR, (t) => (lineT(t) >= 0.45 && lineT(t) < 0.92 ? 1 : 0), 30));
  // The picture: each line appears once it's scanned, with the bone bright and the cyst dark.
  const SX0 = 0.47;
  const SW = 0.56;
  const SY1 = 1.85;
  const SH = 0.42;
  const scrY = (y) => SY1 - ((PY - y) / (PY - PH.y0)) * SH;
  for (let i = 0; i < N; i++) {
    const id = `img_${i}`;
    const g = node(id, life);
    const x = SX0 + ((i + 0.5) / N) * SW;
    box(g, SW / N - 0.005, SH, 0.005, M.grey, x, SY1 - SH / 2, -0.285);
    const h = hit(i);
    if (h && h.bright) box(g, SW / N, 0.04, 0.008, M.white, x, scrY(h.y), -0.283);
    if (h && !h.bright) box(g, SW / N, 0.1, 0.008, M.black, x, scrY(CYST.y), -0.283);
    tracks.push(track(id, "scale", DUR, (t) => (line(t) > i || (line(t) === i && lineT(t) > 0.9) ? 1 : 0), 30));
  }

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const ULTRASOUND = {
  id: "ultrasound",
  world: "med",
  build: buildUltrasound,
  clip: "how_it_works",
  available: true,
  display: 3.4,
  views: { explore: [-0.2, 2.4, 4.4], how: [-0.6, 1.9, 2.8], build: [6.5, 8.5, 10.5] },
  parts: ["table", "phantom", "cart", "console", "monitor", "probe", "cable"],
  steps: [["table"], ["phantom"], ["cart"], ["console"], ["monitor"], ["probe"], ["cable"]],
  tutorial: { parts: 7, tools: 6, steps: 6 },
};
