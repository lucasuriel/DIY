// CAMERA: a mirrorless camera with its lens, cut in half along the light's path. Units are metres x 5;
// the lens points along +x at a little tree. How It Works (12 s): light rays from the tree (amber)
// pass through the glass lens elements, which bend them to meet on the sensor; the aperture blades
// close to let in just enough light (3 s); the focus group slides to make it sharp (4 s); the shutter
// opens for a moment (6 s), the sensor's millions of pixels catch the picture, the processor saves it
// to the card and the screen on the back shows it.
import { arrowStream, box, cyl, node, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, TAU, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const S = 5;
const Y = 0.045 * S; // optical axis height
const SENSOR_X = -0.02 * S;
const ap = (t) => (t < 2.5 ? 0 : t < 3.3 ? smooth((t - 2.5) / 0.8) : t < 10 ? 1 : t < 11 ? 1 - smooth(t - 10) : 0);
const focus = (t) => (t < 3.6 ? 0 : t < 4.6 ? smooth(t - 3.6) : t < 10 ? 1 : t < 11 ? 1 - smooth(t - 10) : 0);
const shut = (t) => (t > 6 && t < 6.5 ? 1 : 0);

function buildCamera() {
  const { scene, root, life, tracks } = start("camera");
  const M = mats({
    body: "#2b2b35", grip: "#1c1c22", lensBody: "#3a3834", ring: "#5a5e66", glass: ["#9ac8e8", { plain: true, glass: 0.45 }], blade: "#1c1c22",
    sensor: "#3a60c0", board: "#2a6a3a", chip: "#1c1c22", card: "#c8402e", cell: "#3d8a4a", steel: "#9aa3a8", screen: "#0c0c14",
    trunk: "#6b4a2e", leaf: "#3f7030",
  });
  const light = glowMat("#ffb34a", 0.8);
  const shot = glowMat("#4ab0ff");

  // 1. BODY: the box that holds everything, with a grip, the top dials and the mount for lenses.
  const bd = node("body", root);
  box(bd, 0.05 * S, 0.075 * S, 0.11 * S, M.body, -0.035 * S, Y, 0);
  box(bd, 0.04 * S, 0.08 * S, 0.035 * S, M.grip, -0.02 * S, Y, 0.065 * S);
  cyl(bd, 0.012 * S, 0.008 * S, M.steel, -0.04 * S, Y + 0.042 * S, 0.035 * S, "y", 12);
  ring(bd, 0.03 * S, 0.004 * S, M.steel, -0.008 * S, Y, 0, "x", 18);
  // 2. SENSOR: a chip covered in millions of tiny light-catchers, the pixels.
  const sn = node("sensor", root);
  box(sn, 0.004 * S, 0.035 * S, 0.045 * S, M.sensor, SENSOR_X, Y, 0);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) box(sn, 0.0045 * S, 0.006 * S, 0.006 * S, [glowMat("#c8402e"), glowMat("#39FF14"), glowMat("#3a60c0")][(r + c) % 3], SENSOR_X + 0.001, Y - 0.012 * S + r * 0.008 * S, -0.016 * S + c * 0.008 * S);
  // 3. SHUTTER: a thin curtain in front of the sensor that opens for a split second.
  const sh = node("shutter", root);
  const curtain = node("curtain", sh, SENSOR_X + 0.005 * S, Y, 0);
  box(curtain, 0.002 * S, 0.04 * S, 0.05 * S, M.blade, 0, 0, 0);
  // 4. PROCESSOR, CARD AND BATTERY: the computer that turns the sensor's numbers into a photo and saves it.
  const pc = node("processor", root);
  box(pc, 0.004 * S, 0.06 * S, 0.09 * S, M.board, -0.05 * S, Y, 0);
  box(pc, 0.006 * S, 0.015 * S, 0.015 * S, M.chip, -0.047 * S, Y + 0.01 * S, -0.01 * S);
  box(pc, 0.02 * S, 0.003 * S, 0.024 * S, M.card, -0.03 * S, Y - 0.03 * S, 0.06 * S);
  box(pc, 0.03 * S, 0.02 * S, 0.02 * S, M.cell, -0.025 * S, Y - 0.02 * S, 0.065 * S);
  // 5. SCREEN: on the back, showing the picture.
  const sc = node("screen", root);
  box(sc, 0.004 * S, 0.05 * S, 0.075 * S, M.screen, -0.062 * S, Y - 0.005 * S, -0.01 * S);
  const pic = node("photo", sc, -0.065 * S, Y - 0.005 * S, -0.01 * S);
  box(pic, 0.002 * S, 0.044 * S, 0.068 * S, glowMat("#8ec4e8"), 0, 0, 0);
  box(pic, 0.003 * S, 0.02 * S, 0.015 * S, glowMat("#3f9a30"), 0, 0.004 * S, 0);
  box(pic, 0.003 * S, 0.01 * S, 0.004 * S, glowMat("#6b4a2e"), 0, -0.012 * S, 0);
  // 6. LENS BARREL: the tube that holds the glass and screws onto the body.
  const lb = node("lens", root);
  for (const [x0, x1, r] of [[0, 0.03, 0.03], [0.03, 0.07, 0.033], [0.07, 0.09, 0.036]]) {
    const n = node(`barrel_${x0}`, lb);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; if (a > Math.PI * 0.15 && a < Math.PI * 0.85) continue; box(n, (x1 - x0) * S, 0.004 * S, 0.013 * S, M.lensBody, ((x0 + x1) / 2) * S, Y + Math.sin(a) * r * S, Math.cos(a) * r * S, a, 0, 0); }
  }
  ring(lb, 0.034 * S, 0.003 * S, M.ring, 0.05 * S, Y, 0, "x", 20); // focus ring
  // 7. GLASS ELEMENTS: curved lenses that bend the light; the middle group slides to focus.
  const gl = node("elements", root);
  for (const [x, r] of [[0.085, 0.032], [0.072, 0.028], [0.018, 0.025]]) cyl(gl, r * S, 0.006 * S, M.glass, x * S, Y, 0, "x", 16);
  const fg = node("focus_group", gl, 0.045 * S, Y, 0);
  cyl(fg, 0.026 * S, 0.008 * S, M.glass, 0, 0, 0, "x", 16);
  // 8. APERTURE: a ring of thin blades that close to make the hole smaller, letting in less light.
  const apN = node("aperture", root);
  for (let k = 0; k < 6; k++) { const b = node(`blade_${k}`, apN, 0.03 * S, Y, 0); b.rotation.x = (k / 6) * TAU; box(b, 0.002 * S, 0.012 * S, 0.02 * S, M.blade, 0, 0.022 * S, 0); }
  // The subject: a little tree in front of the lens.
  const tr = node("tree", life, 0.5 * S, 0, 0);
  box(tr, 0.01 * S, 0.06 * S, 0.01 * S, M.trunk, 0, 0.03 * S, 0);
  box(tr, 0.04 * S, 0.05 * S, 0.04 * S, M.leaf, 0, 0.08 * S, 0);

  // ---------------------------------------------------------------- How It Works
  for (let k = 0; k < 6; k++) tracks.push(track(`blade_${k}`, "scale", DUR, (t) => [1, 1 - 0.5 * ap(t), 1], 30));
  tracks.push(track("focus_group", "position", DUR, (t) => [(0.045 - 0.008 * focus(t)) * S, Y, 0], 30));
  tracks.push(track("curtain", "scale", DUR, (t) => (shut(t) ? 0.001 : 1), 60));
  tracks.push(track("photo", "scale", DUR, (t) => (t > 6.6 && t < 10.5 ? 1 : 0.001), 30));
  const lt = node("light", life);
  for (const [dy, dz] of [[0.03, 0], [-0.0, 0.03], [0.01, -0.03]]) tracks.push(...arrowStream(`ray${dy}${dz}`, lt, [[0.5 * S, (0.08 + dy) * S, dz * S], [0.085 * S, Y + dy * S * 0.6, dz * S * 0.6], [0.045 * S, Y + dy * S * 0.3, dz * S * 0.3], [SENSOR_X + 0.01 * S, Y - dy * S * 0.2, -dz * S * 0.2]], 4, 1.5, DUR, light, 0.012 * S));
  const sv = node("save", life);
  tracks.push(...arrowStream("save_a", sv, [[SENSOR_X - 0.005 * S, Y, 0], [-0.047 * S, Y + 0.01 * S, -0.01 * S], [-0.03 * S, Y - 0.03 * S, 0.06 * S]], 3, 0.8, DUR, shot, 0.01 * S));
  tracks.push(track("save", "scale", DUR, (t) => (t > 6.4 && t < 8 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const CAMERA = def("camera", "tech", buildCamera, ["body", "sensor", "shutter", "processor", "screen", "lens", "elements", "aperture"], { display: 3.2, xray: ["body", "lens"] });
