// LAPTOP: opened up, with the bottom cover off. Units are metres x 3; x across, +z towards you.
// How It Works (12 s): the lid opens (0.5-2 s); a key is pressed (3, 5, 7 s), the keyboard sends a
// signal (lime) to the processor, which draws the letter on the screen; the processor's heat runs up
// the copper heat pipe to the fan, which blows it out of the side (amber); the battery feeds it all.
import { arrowStream, box, cyl, node, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";
import { smooth } from "../power/pk.js";

const S = 3;
const W = 0.32 * S, D = 0.22 * S, T = 0.006 * S;
const lid = (t) => (t < 0.5 ? 0.15 : t < 2 ? 0.15 + smooth((t - 0.5) / 1.5) * 1.75 : t < 10.5 ? 1.9 : t < 11.8 ? 1.9 - smooth((t - 10.5) / 1.3) * 1.75 : 0.15);
const fan = turns(60);
const KEYS = [3, 5, 7];

function buildLaptop() {
  const { scene, root, life, tracks } = start("laptop");
  const M = mats({
    shell: "#9aa3a8", dark: "#2b2b35", key: "#1c1c22", board: ["#2a6a3a", { noise: 4, line: "#245a32", every: 3 }], chip: "#1c1c22",
    copper: "#c27a3a", cell: "#3a3834", ram: "#3a60c0", ssd: "#2b2b35", gold: "#d0a040", screen: "#0c0c14", pad: "#7a8088",
  });
  const sig = glowMat("#39FF14");
  const heat = glowMat("#ff8a3a");
  const amp = glowMat("#ffb34a");

  // 1. CASE: the aluminium base, its bottom cover taken off so the inside shows.
  const cs = node("case", root);
  box(cs, W, 0.006, D, M.shell, 0, 0.003, 0);
  for (const s of [-1, 1]) box(cs, 0.008, T * 1.6, D, M.shell, s * W / 2, T * 0.8, 0);
  box(cs, W, T * 1.6, 0.008, M.shell, 0, T * 0.8, -D / 2);
  // 2. BATTERY: flat lithium cells across the front half.
  const bt = node("battery", root);
  for (let k = 0; k < 3; k++) box(bt, W * 0.26, 0.012, D * 0.4, M.cell, -W * 0.3 + k * W * 0.3, 0.012, D * 0.24);
  // 3. MOTHERBOARD: the main board, with the processor (CPU) in the middle and the ports on the side.
  const mb = node("motherboard", root);
  box(mb, W * 0.7, 0.004, D * 0.42, M.board, -W * 0.1, 0.01, -D * 0.25);
  box(mb, 0.07, 0.008, 0.07, M.chip, -0.05, 0.016, -D * 0.25);
  for (let k = 0; k < 3; k++) box(mb, 0.03, 0.018, 0.012, M.dark, -W / 2 + 0.01, 0.02, -D * 0.3 + k * 0.05); // ports
  // 4. MEMORY AND STORAGE: RAM sticks for working, an SSD for keeping files.
  const ms = node("memory", root);
  for (let k = 0; k < 2; k++) box(ms, 0.14, 0.006, 0.03, M.ram, 0.12, 0.016, -D * 0.33 + k * 0.04);
  box(ms, 0.12, 0.006, 0.03, M.ssd, -0.22, 0.016, -D * 0.15);
  for (let k = 0; k < 6; k++) box(ms, 0.012, 0.008, 0.004, M.gold, 0.06 + k * 0.02, 0.016, -D * 0.33 - 0.017);
  // 5. COOLING: a copper heat pipe from the processor to a small fan that blows out of the side.
  const cl = node("cooling", root);
  box(cl, 0.24, 0.006, 0.02, M.copper, 0.07, 0.022, -D * 0.25);
  cyl(cl, 0.06, 0.016, M.dark, 0.26, 0.02, -D * 0.28, "y", 14);
  const fs = node("fan_spin", cl, 0.26, 0.024, -D * 0.28);
  for (let k = 0; k < 9; k++) box(fs, 0.05, 0.01, 0.006, M.pad, 0.025 * Math.cos((k / 9) * TAU), 0, 0.025 * Math.sin((k / 9) * TAU), 0, -(k / 9) * TAU, 0);
  for (let k = 0; k < 6; k++) box(cl, 0.004, 0.014, 0.05, M.copper, W / 2 - 0.02 - k * 0.008, 0.022, -D * 0.28);
  // 6. KEYBOARD AND TRACKPAD: the top deck. Each key presses a switch on a grid of wires underneath.
  const kb = node("keyboard", root);
  box(kb, W, 0.004, D, M.shell, 0, T * 1.6, 0).scale.set(1, 1, 1);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) box(kb, 0.05, 0.008, 0.045, M.key, -W * 0.42 + c * 0.065, T * 1.6 + 0.005, -D * 0.38 + r * 0.06);
  const press = node("key_press", kb, -W * 0.42 + 4 * 0.065, T * 1.6 + 0.006, -D * 0.38 + 2 * 0.06);
  box(press, 0.05, 0.008, 0.045, glowMat("#39FF14"), 0, 0, 0);
  box(kb, 0.28, 0.003, 0.16, M.pad, 0, T * 1.6 + 0.003, D * 0.28);
  // 7. SCREEN: the lid on its hinge, with the display and the webcam.
  const sc = node("screen", root);
  const hinge = node("lid", sc, 0, T * 1.6, -D / 2);
  hinge.rotation.x = -1.9;
  box(hinge, W, 0.01, D, M.shell, 0, 0.012, D / 2);
  box(hinge, W - 0.04, 0.004, D - 0.06, M.screen, 0, 0.005, D / 2 - 0.01);
  const txt = node("text", hinge, 0, 0.002, D / 2);
  KEYS.forEach((_, k) => box(txt, 0.06, 0.002, 0.08, glowMat("#39FF14"), -0.2 + k * 0.08, 0, 0.05));
  cyl(hinge, 0.008, 0.004, M.dark, 0, 0.004, D - 0.015, "y", 8);
  cyl(sc, 0.012, W * 0.8, M.dark, 0, T * 1.6, -D / 2, "x", 8);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("lid", "rotation", DUR, (t) => [-lid(t), 0, 0], 30));
  tracks.push(track("fan_spin", "rotation", DUR, (t) => [0, fan(t), 0], 60));
  tracks.push(track("key_press", "scale", DUR, (t) => (KEYS.some((k) => t > k && t < k + 0.3) ? 1 : 0.001), 30));
  tracks.push(track("text", "scale", DUR, (t) => [Math.max(0.001, KEYS.filter((k) => t > k + 0.4).length / 3), 1, 1], 30));
  const sg = node("signals", life);
  tracks.push(...arrowStream("keys", sg, [[-W * 0.16, 0.05, -D * 0.26], [-0.05, 0.05, -D * 0.25]], 2, 0.8, DUR, sig, 0.02));
  tracks.push(...arrowStream("heat", sg, [[-0.05, 0.04, -D * 0.25], [0.2, 0.04, -D * 0.25], [W / 2 + 0.15, 0.04, -D * 0.28]], 4, 1.5, DUR, heat, 0.025));
  tracks.push(...arrowStream("power", sg, [[0, 0.03, D * 0.2], [0, 0.03, -D * 0.05], [-0.05, 0.03, -D * 0.2]], 3, 1.5, DUR, amp, 0.02));
  tracks.push(track("signals", "scale", DUR, (t) => (go(t) > 0.2 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const LAPTOP = def("laptop", "tech", buildLaptop, ["case", "battery", "motherboard", "memory", "cooling", "keyboard", "screen"], { display: 3.4, xray: ["keyboard"] });
