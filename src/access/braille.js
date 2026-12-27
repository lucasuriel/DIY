// BRAILLE DISPLAY: a refreshable braille display that lets blind people read a phone or computer
// with their fingers. Units are metres x 6; the reading row runs along x. How It Works (12 s): text
// arrives by radio from a phone (lime); the controller tells tiny piezo benders under each cell which
// pins to push up, and HELLO rises in braille dots (2 s); a finger reads along the row; at 7 s the
// pins drop and rise again as the next word, WORLD.
import { arrowStream, box, cyl, node, track } from "../structures/sk.js";
import { DUR, def, finish, glowMat, go, mats, start } from "../kit2.js";

const S = 6;
const CELLS = 5;
const CX = (k) => (-0.06 + k * 0.03) * S;
const TOP = 0.03 * S; // top surface height
// Braille dots 1-6: left column 1,2,3 top to bottom; right column 4,5,6.
const DOTS = { H: [1, 2, 5], E: [1, 5], L: [1, 2, 3], O: [1, 3, 5], W: [2, 4, 5, 6], R: [1, 2, 3, 5], D: [1, 4, 5] };
const WORDS = ["HELLO", "WORLD"];
const word = (t) => (t < 1.8 ? null : t < 6.8 ? WORDS[0] : t < 7.4 ? null : t < 11.5 ? WORDS[1] : null);
const dotPos = (d) => [d <= 3 ? -0.0045 : 0.0045, [-0.008, 0, 0.008][(d - 1) % 3]];

function buildBraille() {
  const { scene, root, life, tracks } = start("braille");
  const M = mats({
    case: "#3a3834", top: "#2b2b35", pin: "#E6E0D2", piezo: "#d0a040", board: "#2a6a3a", chip: "#1c1c22", key: "#5a5e66",
    cell: "#3d8a4a", steel: "#9aa3a8", skin: "#c89070",
  });
  const sig = glowMat("#39FF14");
  const press = glowMat("#ffb34a");

  // 1. CASE: a slim box that sits in front of a keyboard or goes in a bag.
  const cs = node("case", root);
  box(cs, 0.22 * S, 0.012 * S, 0.09 * S, M.case, 0, 0.006 * S, 0);
  box(cs, 0.22 * S, 0.018 * S, 0.004 * S, M.case, 0, 0.018 * S, -0.043 * S);
  box(cs, 0.004 * S, 0.018 * S, 0.09 * S, M.case, -0.108 * S, 0.018 * S, 0);
  // 2. CONTROLLER: the circuit board that turns letters into which pins go up.
  const ct = node("controller", root);
  box(ct, 0.18 * S, 0.002 * S, 0.03 * S, M.board, 0, 0.014 * S, -0.025 * S);
  box(ct, 0.02 * S, 0.004 * S, 0.02 * S, M.chip, -0.07 * S, 0.016 * S, -0.025 * S);
  // 3. PIEZO ACTUATORS: thin strips that bend when a voltage is put across them, pushing a pin up.
  const pz = node("actuators", root);
  for (let k = 0; k < CELLS; k++) for (let d = 1; d <= 6; d++) { const [dx, dz] = dotPos(d); box(pz, 0.002 * S, 0.003 * S, 0.03 * S, M.piezo, CX(k) + dx * S, 0.017 * S, dz * S + 0.02 * S); }
  // 4. CELLS AND PINS: each cell has six little pins in two columns: the braille dots.
  const cl = node("cells", root);
  box(cl, 0.17 * S, 0.004 * S, 0.035 * S, M.top, 0.0, TOP - 0.002 * S, 0.0);
  for (let k = 0; k < CELLS; k++) for (let d = 1; d <= 6; d++) {
    const [dx, dz] = dotPos(d);
    const p = node(`pin_${k}_${d}`, cl, CX(k) + dx * S, TOP - 0.002 * S, dz * S);
    cyl(p, 0.0013 * S, 0.004 * S, M.pin, 0, 0, 0, "y", 8);
  }
  // 5. ROUTING KEYS: a small button above each cell to jump the cursor straight to that letter.
  const rk = node("routing_keys", root);
  for (let k = 0; k < CELLS; k++) box(rk, 0.02 * S, 0.003 * S, 0.006 * S, M.key, CX(k), TOP, -0.025 * S);
  // 6. BRAILLE KEYBOARD: eight keys and a space bar for typing in braille.
  const kb = node("keyboard", root);
  for (let k = 0; k < 8; k++) box(kb, 0.016 * S, 0.004 * S, 0.012 * S, M.key, (-0.09 + k * 0.024 + (k > 3 ? 0.012 : 0)) * S, TOP, 0.03 * S);
  box(kb, 0.05 * S, 0.004 * S, 0.01 * S, M.key, 0, TOP, 0.042 * S);
  // 7. BATTERY AND RADIO: a rechargeable battery and Bluetooth, to pair with a phone or computer.
  const bt = node("battery", root);
  box(bt, 0.05 * S, 0.006 * S, 0.025 * S, M.cell, 0.07 * S, 0.01 * S, 0.02 * S);
  box(bt, 0.008 * S, 0.004 * S, 0.004 * S, glowMat("#39FF14"), 0.1 * S, TOP - 0.004 * S, 0.044 * S);
  // A reader's fingertip moving along the row.
  const fg = node("finger", life, CX(0), TOP + 0.01 * S, 0);
  box(fg, 0.02 * S, 0.012 * S, 0.02 * S, M.skin, 0, 0, 0);
  box(fg, 0.016 * S, 0.012 * S, 0.06 * S, M.skin, 0, 0.004 * S, 0.035 * S);

  // ---------------------------------------------------------------- How It Works
  for (let k = 0; k < CELLS; k++) for (let d = 1; d <= 6; d++) {
    tracks.push(track(`pin_${k}_${d}`, "position", DUR, (t) => { const w = word(t); const up = w && DOTS[w[k]]?.includes(d); return [CX(k) + dotPos(d)[0] * S, TOP - 0.002 * S + (up ? 0.003 * S : 0), dotPos(d)[1] * S]; }, 30));
  }
  const read = (t) => (t > 2.4 && t < 6.6 ? (t - 2.4) / 4.2 : t > 7.8 && t < 11.4 ? (t - 7.8) / 3.6 : -1);
  tracks.push(track("finger", "position", DUR, (t) => { const r = read(t); return r < 0 ? [CX(0) - 0.4, TOP + 0.04 * S, 0] : [CX(0) + r * (CX(CELLS - 1) - CX(0)), TOP + 0.009 * S, 0]; }, 30));
  const sg = node("radio", life);
  tracks.push(...arrowStream("bt", sg, [[0.5 * S, 0.08 * S, -0.06 * S], [0.12 * S, 0.03 * S, -0.03 * S], [-0.07 * S, 0.02 * S, -0.025 * S]], 4, 1.2, DUR, sig, 0.006 * S));
  tracks.push(track("radio", "scale", DUR, (t) => ((t > 1 && t < 2) || (t > 6.8 && t < 7.6) ? 1 : 0), 30));
  const pr = node("pinpush", life);
  for (let k = 0; k < CELLS; k++) tracks.push(...arrowStream(`up${k}`, pr, [[CX(k), 0.016 * S, 0.02 * S], [CX(k), TOP + 0.006 * S, 0.012 * S]], 1, 0.6, DUR, press, 0.004 * S));
  tracks.push(track("pinpush", "scale", DUR, (t) => ((t > 1.6 && t < 2.2) || (t > 7.2 && t < 7.8) ? 1 : 0), 30));
  void go;
  return finish(scene, tracks);
}

export const BRAILLE = def("braille", "access", buildBraille, ["case", "controller", "actuators", "cells", "routing_keys", "keyboard", "battery"], { display: 3.2, xray: ["case"] });
