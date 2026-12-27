// SMARTPHONE: a phone lying flat, which opens up into its layers. Units are metres x 4 (a phone is
// small); y is up through the layers. How It Works (12 s): it opens into an exploded view (1-3 s)
// so every layer shows; a finger taps the glass (4 s), the touch layer senses it and a signal runs to
// the processor (lime), the processor lights the screen and sends radio waves out of the antenna;
// the battery feeds everything (amber); it closes up again (9.5-11.5 s).
import { arrowStream, box, cyl, node, track } from "../structures/sk.js";
import { DUR, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const S = 4;
const W = 0.072 * S, L = 0.15 * S;
const open = (t) => (t < 1 ? 0 : t < 3 ? smooth((t - 1) / 2) : t < 9.5 ? 1 : t < 11.5 ? 1 - smooth((t - 9.5) / 2) : 0);
const LAYERS = [["back", 0], ["battery", 1], ["board", 2], ["frame", 3], ["screen", 4], ["glass", 5]];

function buildSmartphone() {
  const { scene, root, life, tracks } = start("smartphone");
  const M = mats({
    back: "#2b2b35", frame: "#9aa3a8", board: ["#2a6a3a", { noise: 4, line: "#245a32", every: 3 }], chip: "#1c1c22", gold: "#d0a040",
    cell: "#3a3834", lens: "#1c1c22", glass: ["#9ac8e8", { plain: true, glass: 0.35 }], oled: "#0c0c14", copper: "#c27a3a", red: "#c8402e",
  });
  const lit = glowMat("#4ab0ff");
  const sig = glowMat("#39FF14");
  const amp = glowMat("#ffb34a");
  const layer = (name, k) => node(name, root, 0, 0.02 + k * 0.012, 0);

  // 1. BACK: the glass back with the camera bump.
  const bk = layer("back", 0);
  box(bk, W, 0.008, L, M.back, 0, 0, 0);
  for (const [x, z] of [[-0.06, -0.21], [-0.06, -0.15], [0.0, -0.21]]) cyl(bk, 0.022, 0.012, M.lens, x, 0.008, z, "y", 12);
  // 2. BATTERY: a flat lithium pouch that fills most of the phone.
  const bt = layer("battery", 1);
  box(bt, W - 0.05, 0.01, L * 0.55, M.cell, 0, 0, 0.07);
  box(bt, 0.06, 0.012, 0.02, M.gold, 0, 0.002, -0.07);
  // 3. LOGIC BOARD: the main circuit board, with the processor, memory and modem chips.
  const bd = layer("board", 2);
  box(bd, W - 0.04, 0.006, L * 0.36, M.board, 0, 0, -0.17);
  box(bd, 0.06, 0.01, 0.06, M.chip, 0.02, 0.006, -0.18); // processor
  box(bd, 0.05, 0.01, 0.03, M.chip, -0.06, 0.006, -0.13); // memory
  box(bd, 0.04, 0.01, 0.03, M.chip, 0.06, 0.006, -0.25); // modem
  for (let k = 0; k < 6; k++) box(bd, 0.012, 0.008, 0.006, M.gold, -0.09 + k * 0.03, 0.005, -0.27);
  // 4. FRAME: the metal band round the edge, which is also the antenna, with the port, speaker and buttons.
  const fr = layer("frame", 3);
  for (const s of [-1, 1]) { box(fr, 0.006, 0.03, L, M.frame, s * W / 2, 0, 0); box(fr, W, 0.03, 0.006, M.frame, 0, 0, s * L / 2); }
  for (const z of [-0.18, 0.18]) box(fr, 0.008, 0.032, 0.005, M.chip, W / 2, 0, z); // antenna gaps
  box(fr, 0.04, 0.012, 0.01, M.chip, 0, 0, L / 2); // charging port
  for (let k = 0; k < 4; k++) cyl(fr, 0.003, 0.01, M.chip, -0.08 + k * 0.012, 0, L / 2, "z", 6); // speaker holes
  box(fr, 0.01, 0.014, 0.05, M.frame, -W / 2 - 0.005, 0, -0.1); // volume
  box(fr, 0.02, 0.012, 0.012, M.copper, 0.08, 0, 0.18); // vibration motor
  // 5. SCREEN: an OLED panel: millions of tiny lights, red, green and blue.
  const sc = layer("screen", 4);
  box(sc, W - 0.01, 0.006, L - 0.01, M.oled, 0, 0, 0);
  const pic = node("picture", sc, 0, 0.004, 0);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) box(pic, 0.06, 0.002, 0.06, [lit, glowMat("#39FF14"), glowMat("#ffb34a"), lit][(r + c) % 4], -0.08 + c * 0.08, 0, -0.18 + r * 0.1);
  // 6. GLASS AND TOUCH LAYER: tough glass with a grid of see-through wires that feel your finger.
  const gl = layer("glass", 5);
  box(gl, W, 0.006, L, M.glass, 0, 0, 0);
  for (let k = 0; k < 6; k++) box(gl, W - 0.02, 0.002, 0.002, glowMat("#9ad8ff", 0.5), 0, 0.004, -0.25 + k * 0.1);
  // A finger.
  const fg = node("finger", life, 0.03, 0.4, -0.05);
  cyl(fg, 0.035, 0.18, glowMat("#c89070"), 0, 0.09, 0, "y", 10);

  // ---------------------------------------------------------------- How It Works
  for (const [name, k] of LAYERS) tracks.push(track(name, "position", DUR, (t) => [0, 0.02 + k * (0.012 + 0.09 * open(t)), 0], 30));
  const tap = (t) => (t > 3.6 && t < 4.4 ? 1 - Math.abs(t - 4) / 0.4 : 0);
  const glassY = (t) => 0.02 + 5 * (0.012 + 0.09 * open(t));
  tracks.push(track("finger", "position", DUR, (t) => [0.03, t > 3 && t < 5 ? glassY(t) + 0.02 + 0.25 * (1 - tap(t)) : 0.8, -0.05], 30));
  tracks.push(track("picture", "scale", DUR, (t) => (t > 4.6 ? 1 : 0.001), 30));
  const sg = node("signals", life);
  tracks.push(...arrowStream("touch", sg, [[0.03, 0.5, -0.05], [0.03, 0.24, -0.18], [0.02, 0.24, -0.18]], 3, 1, DUR, sig, 0.02));
  tracks.push(...arrowStream("radio", sg, [[W / 2, 0.29, -0.18], [W / 2 + 0.25, 0.32, -0.18], [W / 2 + 0.5, 0.35, -0.18]], 3, 0.8, DUR, sig, 0.025));
  tracks.push(...arrowStream("power", sg, [[0, 0.11, 0.07], [0, 0.2, -0.07], [0.02, 0.2, -0.18]], 3, 1.5, DUR, amp, 0.02));
  tracks.push(track("signals", "scale", DUR, (t) => (t > 4 && t < 9.4 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const SMARTPHONE = def("smartphone", "tech", buildSmartphone, ["back", "battery", "board", "frame", "screen", "glass"], { display: 3.2 });
