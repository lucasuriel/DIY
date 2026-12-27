// HEADPHONES: wireless, noise-cancelling headphones, one ear cup cut open. Units are metres x 5.
// How It Works (12 s): radio waves from a phone (lime) reach the Bluetooth chip, which turns them into
// a music signal for each driver; the driver's diaphragm shakes and makes sound (pale rings) in the
// ear cup. From 6 s noise outside (red wave) reaches the microphones, and the chip plays the exact
// opposite wave (blue) so the two cancel out.
import { arrowStream, box, cyl, node, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, def, finish, glowMat, go, mats, start } from "../kit2.js";

const S = 5;
const CUP = 0.09 * S; // ear cups' distance from the middle (x)
const CY = 0.06 * S; // ear cups' height

function buildHeadphones() {
  const { scene, root, life, tracks } = start("headphones");
  const M = mats({
    shell: "#2b2b35", band: "#3a3834", pad: "#4a4a58", steel: "#9aa3a8", copper: "#c27a3a", magnet: "#5a5e66", board: "#2a6a3a",
    cell: "#3d8a4a", dia: "#d8d4ca", chip: "#1c1c22",
  });
  const radio = glowMat("#39FF14");
  const sound = glowMat("#E6E0D2", 0.6);
  const noise = glowMat("#ff5a3a");
  const anti = glowMat("#4ab0ff");

  // 1. HEADBAND: the springy arch, with sliders to fit any head.
  const hb = node("headband", root);
  ring(hb, CUP, 0.035, M.band, 0, CY + 0.25, 0, "z", 20, Math.PI);
  ring(hb, CUP - 0.02, 0.02, M.pad, 0, CY + 0.25, 0, "z", 20, Math.PI);
  for (const s of [-1, 1]) box(hb, 0.03, 0.2, 0.05, M.steel, s * CUP, CY + 0.15, 0);
  // 2. EAR CUPS: hard shells around each ear. The left one is cut open.
  const ec = node("ear_cups", root);
  for (const s of [-1, 1]) {
    cyl(ec, 0.2, 0.12, M.shell, s * (CUP + 0.05), CY, 0, "x", 18);
    if (s > 0) cyl(ec, 0.2, 0.02, M.shell, CUP + 0.12, CY, 0, "x", 18);
  }
  // 3. CUSHIONS: soft rings of foam that seal round your ear, blocking outside sound.
  const cu = node("cushions", root);
  for (const s of [-1, 1]) ring(cu, 0.16, 0.045, M.pad, s * (CUP - 0.03), CY, 0, "x", 18);
  // 4. DRIVERS: in each cup a tiny speaker: a magnet, a voice coil and a thin plastic diaphragm.
  const dv = node("drivers", root);
  for (const s of [-1, 1]) {
    cyl(dv, 0.08, 0.04, M.magnet, s * (CUP + 0.04), CY, 0, "x", 14);
    cyl(dv, 0.05, 0.03, M.copper, s * (CUP + 0.015), CY, 0, "x", 12);
    const d = node(`diaphragm_${s > 0 ? "r" : "l"}`, dv, s * CUP, CY, 0);
    cyl(d, 0.12, 0.006, M.dia, 0, 0, 0, "x", 16, 0.04);
  }
  // 5. MICROPHONES: tiny mics outside each cup that hear the noise around you.
  const mc = node("microphones", root);
  for (const s of [-1, 1]) for (const z of [-0.12, 0.12]) cyl(mc, 0.014, 0.02, M.steel, s * (CUP + 0.11), CY - 0.08, z, "x", 8);
  // 6. CHIP: the Bluetooth radio and the processor that makes the anti-noise.
  const ch = node("chip", root);
  box(ch, 0.012, 0.14, 0.1, M.board, -CUP - 0.09, CY, 0);
  box(ch, 0.014, 0.05, 0.05, M.chip, -CUP - 0.098, CY + 0.02, 0);
  // 7. BATTERY: a small lithium cell in the right cup, with the charging port.
  const bt = node("battery", root);
  box(bt, 0.02, 0.1, 0.14, M.cell, CUP + 0.09, CY, 0);
  box(bt, 0.03, 0.015, 0.03, M.chip, CUP + 0.11, CY - 0.17, 0);

  // ---------------------------------------------------------------- How It Works
  for (const s of ["l", "r"]) tracks.push(track(`diaphragm_${s}`, "scale", DUR, (t) => [1 + (go(t) > 0.1 ? 0.6 * Math.sin(t * 40) : 0), 1, 1], 60));
  const rf = node("radio", life);
  tracks.push(...arrowStream("bt", rf, [[-1.4, CY + 0.3, 0.5], [-0.8, CY + 0.15, 0.3], [-CUP - 0.12, CY, 0.02]], 4, 1, DUR, radio, 0.04));
  tracks.push(...arrowStream("wire", rf, [[-CUP - 0.09, CY + 0.08, 0], [-CUP * 0.6, CY + 0.42, 0], [CUP * 0.6, CY + 0.42, 0], [CUP + 0.05, CY + 0.08, 0]], 4, 1.5, DUR, radio, 0.025));
  tracks.push(track("radio", "scale", DUR, (t) => (go(t) > 0.05 ? 1 : 0), 30));
  const sd = node("sound", life);
  for (let k = 0; k < 2; k++) {
    const r = node(`snd_${k}`, sd, -CUP + 0.02, CY, 0);
    ring(r, 0.08, 0.006, sound, 0, 0, 0, "x", 16);
    tracks.push(track(`snd_${k}`, "position", DUR, (t) => [-CUP + 0.02 - ((t * 0.8 + k / 2) % 1) * 0.1, CY, 0], 30));
  }
  tracks.push(track("sound", "scale", DUR, (t) => (go(t) > 0.1 ? 1 : 0), 30));
  // Noise outside and the opposite wave inside: a zigzag each, mirror images.
  const nz = node("noise", life);
  const zig = (x0, x1, flip) => { const p = []; for (let k = 0; k <= 8; k++) p.push([x0 + ((x1 - x0) * k) / 8, CY + 0.32 + (k % 2 ? 0.04 : -0.04) * flip, 0.25]); return p; };
  tracks.push(...arrowStream("nz", nz, zig(CUP + 0.8, CUP + 0.15, 1), 4, 1.2, DUR, noise, 0.025));
  tracks.push(...arrowStream("anti", nz, zig(CUP + 0.15, CUP - 0.25, -1), 3, 1.2, DUR, anti, 0.025));
  tracks.push(track("noise", "scale", DUR, (t) => (t > 6 && t < 10.5 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const HEADPHONES = def("headphones", "tech", buildHeadphones, ["headband", "ear_cups", "cushions", "drivers", "microphones", "chip", "battery"], { display: 3.2, xray: ["ear_cups"] });
