// TRAIN: an electric locomotive under its overhead wire. Units are metres; x forwards. Power comes
// down the pantograph from the 25,000-volt wire, the transformer steps it down, the inverter feeds
// four traction motors on the axles, and steel wheels with cone-shaped treads and flanges roll on
// the rails. How It Works (12 s): current flows down (lime), the motors turn the axles, it rolls
// away; at 9 s the motors brake it, sending power back up the wire (amber).
import { arrowStream, beam, box, cyl, node, person, track } from "../structures/sk.js";
import { ring } from "./kit.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start, turns } from "../kit2.js";

const L = 7.2; // body length
const H0 = 1.15; // body floor height
const WR = 0.5; // wheel radius
const BOGIES = [-2.3, 2.3];
const AX = [-0.85, 0.85];
const WIRE = 4.6;
const roll = turns(14);

function buildTrain() {
  const { scene, root, life, tracks } = start("train");
  const M = mats({
    body: "#c8402e", stripe: "#E6E0D2", dark: "#2b2b35", steel: "#8c959b", wheel: "#5a5e66", rail: "#b8c0c8",
    glass: ["#9ac8e8", { plain: true, glass: 0.55 }], copper: "#c27a3a", box: "#3a60c0", yellow: "#e0b040", motor: "#4f535c",
  });
  const power = glowMat("#39FF14");
  const back = glowMat("#ffb34a");

  // 1. BOGIES: two frames under the body, each with two axles of flanged wheels and springs.
  const bg = node("bogies", root);
  BOGIES.forEach((bx, b) => {
    box(bg, 2.6, 0.22, 0.12, M.dark, bx, WR + 0.12, 0.72);
    box(bg, 2.6, 0.22, 0.12, M.dark, bx, WR + 0.12, -0.72);
    box(bg, 0.3, 0.2, 1.5, M.dark, bx, WR + 0.12, 0);
    for (const s of [-1, 1]) for (const z of [-0.72, 0.72]) for (let k = 0; k < 4; k++) box(bg, 0.16, 0.04, 0.16, M.yellow, bx + s * 0.85, WR + 0.3 + k * 0.06, z); // springs
    AX.forEach((ax, a) => {
      const w = node(`axle_${b}_${a}`, bg, bx + ax, WR, 0);
      cyl(w, 0.08, 1.6, M.steel, 0, 0, 0, "z", 8);
      for (const z of [-0.72, 0.72]) {
        cyl(w, WR, 0.12, M.wheel, 0, 0, z, "z", 16);
        cyl(w, WR + 0.05, 0.03, M.steel, 0, 0, z - Math.sign(z) * 0.06, "z", 16); // the flange, inside the rail
        for (let k = 0; k < 6; k++) { const an = (k / 6) * TAU; box(w, 0.06, WR * 0.8, 0.13, M.steel, Math.cos(an) * WR * 0.35, Math.sin(an) * WR * 0.35, z, 0, 0, an); }
      }
    });
  });

  // 2. MOTORS: one traction motor hung on each axle, geared to it.
  const mo = node("motors", root);
  BOGIES.forEach((bx) => AX.forEach((ax) => { cyl(mo, 0.24, 0.9, M.motor, bx + ax * 0.55, WR, 0.1, "z", 12); box(mo, 0.3, 0.3, 0.12, M.dark, bx + ax * 0.75, WR, 0.6); }));

  // 3. BODY: the long steel shell on its underframe, with cabs at both ends.
  const bd = node("body", root);
  box(bd, L, 0.2, 2.8, M.dark, 0, H0, 0);
  box(bd, L - 1.6, 2.3, 2.8, M.body, 0, H0 + 1.25, 0);
  box(bd, L - 1.6, 0.18, 2.82, M.stripe, 0, H0 + 0.6, 0);
  for (const s of [-1, 1]) {
    box(bd, 0.8, 2.3, 2.8, M.body, s * (L / 2 - 0.4), H0 + 1.25, 0);
    box(bd, 0.04, 0.9, 2.2, M.glass, s * L / 2, H0 + 1.75, 0);
    box(bd, 0.06, 0.18, 0.4, glowMat("#fff4c0"), s * L / 2, H0 + 0.55, 0.9);
    box(bd, 0.06, 0.18, 0.4, glowMat("#fff4c0"), s * L / 2, H0 + 0.55, -0.9);
  }
  box(bd, L, 0.12, 2.6, M.dark, 0, H0 + 2.45, 0);
  // Grilles along the side, where air cools the machinery.
  for (let k = 0; k < 6; k++) box(bd, 0.6, 0.8, 0.04, M.dark, -2.2 + k * 0.9, H0 + 1.4, 1.42);

  // 4. PANTOGRAPH: the folding arm on the roof that presses a carbon strip up against the wire.
  const pg = node("pantograph", root);
  const px = 1.6;
  box(pg, 0.6, 0.1, 1.0, M.dark, px, H0 + 2.55, 0);
  beam(pg, [px - 0.2, H0 + 2.6, 0], [px + 0.4, H0 + 3.3, 0], 0.06, M.steel);
  beam(pg, [px + 0.4, H0 + 3.3, 0], [px, WIRE - 0.05, 0], 0.05, M.steel);
  box(pg, 0.12, 0.06, 1.6, M.copper, px, WIRE - 0.04, 0);
  // The overhead wire and its catenary, held up by a mast.
  box(pg, L + 3, 0.03, 0.03, M.copper, 0, WIRE, 0);
  box(pg, L + 3, 0.03, 0.03, M.steel, 0, WIRE + 0.9, 0);
  for (let x = -4.5; x <= 4.5; x += 1.5) box(pg, 0.02, 0.9, 0.02, M.steel, x, WIRE + 0.45, 0);

  // 5. TRANSFORMER: steps the wire's 25,000 volts down to a level the motors can use.
  const tf = node("transformer", root);
  box(tf, 1.4, 0.9, 1.2, M.box, -0.6, H0 + 0.6, 0);
  for (let k = 0; k < 5; k++) box(tf, 0.06, 0.8, 1.22, M.steel, -1.2 + k * 0.3, H0 + 0.6, 0);
  // 6. INVERTER: power electronics that turn it into the right current for each motor's speed.
  const iv = node("inverter", root);
  box(iv, 1.4, 1.4, 1.2, M.dark, 1.2, H0 + 0.85, 0);
  for (let k = 0; k < 4; k++) box(iv, 0.2, 0.08, 0.02, glowMat(k % 2 ? "#39FF14" : "#ffb34a"), 0.8 + k * 0.28, H0 + 1.3, 0.61);

  // 7. CAB: the driver's desk with the power and brake handle, at the front.
  const cb = node("cab", root);
  box(cb, 0.5, 0.9, 2.2, M.dark, L / 2 - 0.9, H0 + 0.6, 0);
  box(cb, 0.08, 0.3, 0.08, M.yellow, L / 2 - 0.85, H0 + 1.15, -0.4);
  const drv = person("driver", cb, { sit: true, shirt: "#3a60c0", h: 1.7 });
  drv.position.set(L / 2 - 1.5, H0 + 0.15, 0.4);
  drv.rotation.y = Math.PI / 2;

  // 8. COUPLERS: the hooks and buffers at each end that join it to the wagons.
  const cp = node("couplers", root);
  for (const s of [-1, 1]) {
    box(cp, 0.4, 0.18, 0.3, M.dark, s * (L / 2 + 0.2), H0, 0);
    for (const z of [-0.8, 0.8]) { cyl(cp, 0.16, 0.36, M.steel, s * (L / 2 + 0.18), H0 + 0.05, z, "x", 10); cyl(cp, 0.22, 0.05, M.dark, s * (L / 2 + 0.38), H0 + 0.05, z, "x", 10); }
  }

  // ---------------------------------------------------------------- How It Works
  BOGIES.forEach((_, b) => AX.forEach((__, a) => tracks.push(track(`axle_${b}_${a}`, "rotation", DUR, (t) => [0, 0, -roll(t)], 30))));
  const pw = node("power", life);
  tracks.push(...arrowStream("cur", pw, [[px, WIRE + 0.1, 0.3], [px + 0.3, H0 + 3.1, 0.3], [px - 0.2, H0 + 2.7, 0.3], [-0.6, H0 + 1.2, 0.7], [1.2, H0 + 1.0, 0.7], [1.2, WR + 0.3, 0.7], [-2.3, WR + 0.3, 0.7], [2.3, WR + 0.3, 0.7]], 6, 2.5, DUR, power, 0.18));
  tracks.push(track("power", "scale", DUR, (t) => (go(t) > 0.1 && t < 9 ? 1 : 0), 30));
  const rg = node("regen", life);
  tracks.push(...arrowStream("regen_a", rg, [[2.3, WR + 0.3, -0.7], [1.2, H0 + 1.0, -0.7], [px - 0.2, H0 + 2.7, -0.3], [px, WIRE + 0.1, -0.3]], 4, 2, DUR, back, 0.18));
  tracks.push(track("regen", "scale", DUR, (t) => (t > 9.3 && t < 11 ? 1 : 0), 30));
  void ring;
  return finish(scene, tracks);
}

export const TRAIN = def("train", "depot", buildTrain, ["bogies", "motors", "body", "pantograph", "transformer", "inverter", "cab", "couplers"], {
  display: 4.8,
  travel: (t) => roll(t) * WR,
  heading: "x",
  xray: ["body"],
  views: { explore: [1.2, 2.6, 5.4], how: [0.6, 2.4, 5], build: [7.5, 8.5, 10.5] },
});
