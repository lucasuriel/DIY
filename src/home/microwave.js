// MICROWAVE OVEN: units are metres; x across, +z out of the front. A transformer and capacitor make
// about 4,000 volts for the magnetron, which turns it into microwaves. A metal channel, the waveguide,
// leads them into the metal box, where they bounce around and shake the water in the food so it heats
// up. How It Works (12 s): the turntable turns, waves (lime) stream from the magnetron and bounce;
// the soup slowly glows from cold to hot; the fan keeps the magnetron cool.
import { arrowStream, box, cyl, node, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";

const W = 0.52, H = 0.32, D = 0.42;
const CAV = [-0.07, 0.34, 0.3, 0.24]; // cavity centre x, width, depth, height
const table = turns(2);
const fan = turns(40);

function buildMicrowave() {
  const { scene, root, life, tracks } = start("microwave");
  const M = mats({
    case: "#2b2b35", inner: "#d8d4ca", steel: "#9aa3a8", copper: "#c27a3a", glass: ["#2b2b35", { plain: true, glass: 0.5 }],
    dark: "#1c1c22", magnet: "#c8443a", bowl: "#E6E0D2", soup: "#e0b040", board: "#2a6a3a", yellow: "#e0b040",
  });
  const wave = glowMat("#39FF14", 0.85);
  const hot = glowMat("#ff5a2a", 0.85);

  // 1. CASE: the outer box, cut away on top so the inside shows.
  const cs = node("case", root);
  box(cs, W, 0.02, D, M.case, 0, 0.01, 0);
  box(cs, 0.02, H, D, M.case, W / 2, H / 2, 0);
  box(cs, W, H, 0.02, M.case, 0, H / 2, -D / 2);
  for (const z of [-0.12, -0.06, 0, 0.06]) box(cs, 0.002, 0.15, 0.03, M.dark, W / 2 + 0.01, H * 0.6, z); // vents
  // 2. CAVITY: the metal box the food sits in. Metal walls reflect microwaves, keeping them inside.
  const cv = node("cavity", root);
  const [cx, cw, cd, ch] = CAV;
  box(cv, cw, 0.01, cd, M.inner, cx, 0.03, 0);
  box(cv, 0.01, ch, cd, M.inner, cx - cw / 2, 0.03 + ch / 2, 0);
  box(cv, 0.01, ch, cd, M.inner, cx + cw / 2, 0.03 + ch / 2, 0);
  box(cv, cw, ch, 0.01, M.inner, cx, 0.03 + ch / 2, -cd / 2);
  // 3. MAGNETRON: the valve that makes the microwaves, with cooling fins and magnets.
  const mg = node("magnetron", root);
  box(mg, 0.07, 0.08, 0.07, M.steel, 0.17, 0.22, -0.08);
  for (let k = 0; k < 5; k++) box(mg, 0.09, 0.006, 0.09, M.steel, 0.17, 0.17 + k * 0.022, -0.08);
  cyl(mg, 0.03, 0.02, M.magnet, 0.17, 0.27, -0.08, "y", 10);
  cyl(mg, 0.03, 0.02, M.magnet, 0.17, 0.15, -0.08, "y", 10);
  // 4. WAVEGUIDE: a metal channel that leads the microwaves into the cavity.
  const wg = node("waveguide", root);
  box(wg, 0.12, 0.04, 0.06, M.steel, cx + cw / 2 + 0.05, 0.24, -0.08);
  // 5. POWER: the transformer and capacitor that make about 4,000 volts for the magnetron.
  const pw = node("power", root);
  box(pw, 0.07, 0.06, 0.07, M.copper, 0.17, 0.05, 0.08);
  box(pw, 0.07, 0.08, 0.07, M.dark, 0.17, 0.06, 0.08).scale.set(0.9, 0.6, 0.9);
  cyl(pw, 0.022, 0.06, M.steel, 0.2, 0.05, -0.08, "x", 10);
  // 6. TURNTABLE: a glass plate on a slow motor, so the food passes through hot and cold spots evenly.
  const tt = node("turntable", root);
  const ts = node("table_spin", tt, cx, 0.045, 0);
  cyl(ts, 0.13, 0.008, M.glass, 0, 0, 0, "y", 18);
  cyl(ts, 0.055, 0.03, M.bowl, 0.03, 0.02, 0, "y", 12, 0.07);
  const soup = node("soup", ts, 0.03, 0.035, 0);
  cyl(soup, 0.06, 0.006, M.soup, 0, 0, 0, "y", 12);
  const heat = node("soup_heat", ts, 0.03, 0.04, 0);
  cyl(heat, 0.062, 0.01, hot, 0, 0, 0, "y", 12);
  // 7. FAN: blows air over the magnetron to cool it, and out through the vents.
  const fn = node("fan", root);
  const fs = node("fan_spin", fn, 0.17, 0.18, 0.1);
  for (let k = 0; k < 4; k++) box(fs, 0.06, 0.01, 0.015, M.dark, 0, 0, 0, (k / 4) * TAU, 0, 0).rotation.x = (k / 4) * TAU;
  // 8. DOOR AND CONTROLS: the door's metal mesh has holes smaller than the waves, so you can see in
  // but the microwaves can't get out. The panel has the timer and buttons.
  const dr = node("door", root);
  box(dr, cw + 0.08, H - 0.02, 0.02, M.glass, cx, H / 2, D / 2);
  for (let k = 0; k < 12; k++) box(dr, 0.002, H - 0.06, 0.022, M.dark, cx - 0.17 + k * 0.03, H / 2, D / 2);
  box(dr, 0.12, H - 0.02, 0.02, M.case, 0.2, H / 2, D / 2);
  box(dr, 0.07, 0.03, 0.01, glowMat("#39FF14"), 0.2, H - 0.05, D / 2 + 0.012);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) box(dr, 0.025, 0.02, 0.01, M.steel, 0.18 + c * 0.04, 0.17 - r * 0.035, D / 2 + 0.012);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("table_spin", "rotation", DUR, (t) => [0, table(t), 0], 30));
  tracks.push(track("fan_spin", "rotation", DUR, (t) => [0, 0, fan(t)], 60));
  tracks.push(track("soup_heat", "scale", DUR, (t) => { const k = Math.min(1, Math.max(0, (t - 2) / 7)); return k < 0.05 ? 0.001 : [0.4 + 0.6 * k, 1, 0.4 + 0.6 * k]; }, 30));
  const wv = node("waves", life);
  const zig = (y0, z0, x0, x1) => { const pts = []; for (let k = 0; k <= 8; k++) pts.push([x0 + ((x1 - x0) * k) / 8, y0 + (k % 2 ? 0.02 : -0.02), z0]); return pts; };
  tracks.push(...arrowStream("w0", wv, zig(0.24, -0.08, 0.13, cx + cw / 2 - 0.01), 3, 0.8, DUR, wave, 0.02));
  tracks.push(...arrowStream("w1", wv, [[cx + cw / 2 - 0.02, 0.24, -0.08], [cx - cw / 2 + 0.02, 0.12, 0.05], [cx + 0.05, 0.05, 0.1], [cx + cw / 2 - 0.02, 0.2, 0.12], [cx - cw / 2 + 0.02, 0.24, -0.1]], 5, 1.5, DUR, wave, 0.025));
  tracks.push(track("waves", "scale", DUR, (t) => (go(t) > 0.1 ? 1 : 0), 30));
  void ring;
  return finish(scene, tracks);
}

export const MICROWAVE = def("microwave", "home", buildMicrowave, ["case", "cavity", "magnetron", "waveguide", "power", "turntable", "fan", "door"], {
  display: 3.2,
  xray: ["case", "door"],
});
