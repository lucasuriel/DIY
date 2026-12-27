// BICYCLE: the machine most students own and can fix. Frame, wheels on ball-bearing hubs, cranks and
// chainring, chain, the rear gears with their derailleur, rim brakes, steering and saddle. Units are
// metres; x forwards, z to the right. How It Works (12 s): the cranks turn, the chain carries the turn
// to a small cog, so the back wheel turns faster than the pedals; at 5 s the derailleur shifts the
// chain to a bigger cog (easier, slower); at 9.5 s the brakes squeeze the rims and it stops.
import { arrowStream, beam, box, cyl, node, pipe, track } from "../structures/sk.js";
import { ring } from "./kit.js";
import { DUR, RUN, TAU, def, finish, glowMat, go, mats, start } from "../kit2.js";

const R = 0.34;
const REAR = [-0.52, R];
const FRONT = [0.53, R];
const BB = [-0.04, 0.3];
const SEAT = [-0.2, 0.86];
const HEAD = [[0.42, 0.84], [0.46, 0.68]];
const CHAIN_Z = 0.07;
// Gear ratio: 44-tooth chainring; the chain sits on a 14-tooth cog, then a 24-tooth one after the shift.
const SHIFT = 5;
const ratio = (t) => (t < SHIFT ? 44 / 14 : 44 / 24);
// Crank angle: turned by the rider at an even pace inside the run.
const N = 600;
const crankAcc = (() => { const a = [0]; for (let i = 1; i <= N; i++) a.push(a[i - 1] + go(((i - 0.5) / N) * DUR)); return a; })();
const integ = (acc, rate) => { const total = rate * acc[N] * (DUR / N); const k = Math.max(1, Math.round(total)) / total; return (t) => { const f = Math.min(N, Math.max(0, (t / DUR) * N)); const i = Math.floor(f); return k * rate * TAU * (acc[i] + (i < N ? (acc[i + 1] - acc[i]) * (f - i) : 0)) * (DUR / N); }; };
// Whole turns over the loop, so the cranks and wheels are back where they started when it repeats.
const crank = integ(crankAcc, 1.1);
// The wheel turns ratio times the cranks (integrated so the shift is smooth).
const wheelAcc = (() => { const a = [0]; for (let i = 1; i <= N; i++) { const t = ((i - 0.5) / N) * DUR; a.push(a[i - 1] + go(t) * ratio(t)); } return a; })();
const wheelA = integ(wheelAcc, 1.1);

function buildBicycle() {
  const { scene, root, life, tracks } = start("bicycle");
  const M = mats({
    frame: "#2f8a72", frame2: "#E6E0D2", tyre: "#1c1c22", rim: "#b3b8bd", dark: "#2b2b35", hub: "#9aa3a8",
    steel: "#9aa3a8", rubber: "#3a3834", saddle: "#2b2118", pad: "#c8402e", gold: "#d0a040", cable: "#E6E0D2",
  });
  const power = glowMat("#39FF14");
  const grip = glowMat("#ffb34a");

  // 1. FRAME: the diamond of tubes everything hangs on.
  const fr = node("frame", root);
  const T = 0.032;
  beam(fr, [...BB, 0], [...SEAT, 0], T, M.frame); // seat tube
  beam(fr, [...BB, 0], [...HEAD[1], 0], T * 1.2, M.frame); // down tube
  beam(fr, [SEAT[0] + 0.02, SEAT[1] - 0.04, 0], [...HEAD[0], 0], T, M.frame); // top tube
  beam(fr, [...HEAD[0], 0], [...HEAD[1], 0], 0.05, M.frame); // head tube
  for (const s of [-1, 1]) {
    beam(fr, [...BB, 0], [REAR[0], REAR[1], s * 0.06], 0.022, M.frame); // chain stays
    beam(fr, [SEAT[0] + 0.01, SEAT[1] - 0.06, 0], [REAR[0], REAR[1], s * 0.06], 0.022, M.frame); // seat stays
  }
  cyl(fr, 0.045, 0.1, M.frame2, BB[0], BB[1], 0, "z", 12); // bottom bracket shell

  // 2. WHEELS: hoops of spokes round hubs that turn on ball bearings.
  const wh = node("wheels", root);
  for (const [name, [x, y]] of [["wheel_rear", REAR], ["wheel_front", FRONT]]) {
    const w = node(name, wh, x, y, 0);
    ring(w, R - 0.018, 0.02, M.tyre, 0, 0, 0, "z", 28); // tyre
    ring(w, R - 0.04, 0.009, M.rim, 0, 0, 0, "z", 28); // rim
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; box(w, R - 0.06, 0.005, 0.005, M.hub, Math.cos(a) * (R - 0.04) / 2, Math.sin(a) * (R - 0.04) / 2, (k % 2 ? 1 : -1) * 0.012, 0, 0, a); }
    cyl(w, 0.025, 0.1, M.hub, 0, 0, 0, "z", 10); // hub
    // The ball bearings round the axle, shown as a ring of steel balls.
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; cyl(w, 0.009, 0.012, M.steel, Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0.03, "z", 6); }
  }

  // 3. CRANKSET: two cranks and pedals on the bottom bracket, and the big chainring.
  const cs = node("crankset", root);
  const ck = node("cranks", cs, BB[0], BB[1], 0);
  ring(ck, 0.1, 0.008, M.steel, 0, 0, CHAIN_Z, "z", 22);
  for (let k = 0; k < 22; k++) { const a = (k / 22) * TAU; box(ck, 0.012, 0.012, 0.006, M.steel, Math.cos(a) * 0.108, Math.sin(a) * 0.108, CHAIN_Z); }
  for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; box(ck, 0.09, 0.014, 0.006, M.steel, Math.cos(a) * 0.05, Math.sin(a) * 0.05, CHAIN_Z, 0, 0, a); }
  for (const s of [1, -1]) {
    box(ck, 0.024, 0.17, 0.016, M.hub, 0, -s * 0.085, s * 0.09);
    const p = node(`pedal_${s > 0 ? "r" : "l"}`, ck, 0, -s * 0.17, s * 0.13);
    box(p, 0.1, 0.02, 0.07, M.dark, 0, 0, 0);
    box(p, 0.1, 0.006, 0.072, M.gold, 0, 0.012, 0);
  }

  // 4. CHAIN: links round the chainring and the chosen cog.
  const ch = node("chain", root);
  const top = [[BB[0], BB[1] + 0.105], [REAR[0], REAR[1] + 0.045]];
  const bot = [[BB[0], BB[1] - 0.105], [REAR[0] + 0.02, REAR[1] - 0.09]];
  for (const [a, b] of [top, bot]) beam(ch, [...a, CHAIN_Z], [...b, CHAIN_Z], 0.012, M.dark, 0.008);

  // 5. GEARS: a stack of rear cogs and the derailleur that moves the chain between them.
  const gr = node("gears", root);
  const cogs = node("cogs", gr, REAR[0], REAR[1], 0);
  [0.035, 0.043, 0.05, 0.058, 0.066].forEach((r, k) => {
    ring(cogs, r, 0.006, M.steel, 0, 0, CHAIN_Z - 0.006 + k * 0.007, "z", 14);
    for (let j = 0; j < 10; j++) { const a = (j / 10) * TAU; box(cogs, 0.008, 0.008, 0.004, M.steel, Math.cos(a) * (r + 0.006), Math.sin(a) * (r + 0.006), CHAIN_Z - 0.006 + k * 0.007); }
  });
  const dr = node("derailleur", gr, REAR[0] + 0.02, REAR[1] - 0.06, CHAIN_Z);
  box(dr, 0.03, 0.09, 0.02, M.dark, 0, -0.02, 0);
  cyl(dr, 0.018, 0.012, M.steel, 0, 0.012, 0, "z", 10);
  cyl(dr, 0.018, 0.012, M.steel, 0.01, -0.06, 0, "z", 10);
  pipe(gr, [[HEAD[0][0] - 0.05, 1.0, 0.18], [0.3, 0.78, 0.05], [-0.1, 0.4, 0.04], [REAR[0] + 0.02, REAR[1] - 0.03, CHAIN_Z + 0.02]], 0.005, M.cable);

  // 6. BRAKES: callipers that squeeze rubber pads onto each rim, pulled by cables from the levers.
  const bk = node("brakes", root);
  for (const [nm, [x, y], up] of [["brake_front", FRONT, [FRONT[0] - 0.02, FRONT[1] + R + 0.03]], ["brake_rear", REAR, [REAR[0] + 0.05, REAR[1] + R + 0.03]]]) {
    box(bk, 0.03, 0.03, 0.14, M.dark, up[0], up[1], 0);
    for (const s of [-1, 1]) {
      box(bk, 0.012, 0.08, 0.012, M.steel, up[0], up[1] - 0.04, s * 0.06);
      const pad = node(`${nm}_pad_${s > 0 ? "r" : "l"}`, bk, up[0], up[1] - 0.09, s * 0.034);
      box(pad, 0.05, 0.016, 0.012, M.pad, 0, 0, 0);
    }
    void x; void y;
  }
  for (const s of [-1, 1]) box(bk, 0.06, 0.012, 0.012, M.dark, HEAD[0][0] - 0.06, 1.0, s * 0.2);
  pipe(bk, [[HEAD[0][0] - 0.06, 1.0, 0.2], [0.42, 0.95, 0.12], [FRONT[0] - 0.02, FRONT[1] + R + 0.05, 0]], 0.005, M.cable);
  pipe(bk, [[HEAD[0][0] - 0.06, 1.0, -0.2], [0.3, 0.82, -0.04], [REAR[0] + 0.05, REAR[1] + R + 0.05, 0]], 0.005, M.cable);

  // 7. STEERING: fork, stem and handlebars, turning in the head tube on bearings.
  const st = node("steering", root);
  for (const s of [-1, 1]) beam(st, [HEAD[1][0], HEAD[1][1], s * 0.045], [FRONT[0], FRONT[1], s * 0.045], 0.022, M.frame);
  box(st, 0.05, 0.03, 0.11, M.frame, HEAD[1][0], HEAD[1][1], 0);
  beam(st, [...HEAD[0], 0], [HEAD[0][0] - 0.04, 1.0, 0], 0.03, M.dark);
  box(st, 0.03, 0.03, 0.56, M.dark, HEAD[0][0] - 0.05, 1.0, 0);
  for (const s of [-1, 1]) box(st, 0.04, 0.04, 0.11, M.rubber, HEAD[0][0] - 0.05, 1.0, s * 0.24);

  // 8. SADDLE: the seat on its post, clamped in the seat tube at the rider's height.
  const sd = node("saddle", root);
  beam(sd, [...SEAT, 0], [SEAT[0] - 0.03, SEAT[1] + 0.1, 0], 0.026, M.hub);
  box(sd, 0.26, 0.05, 0.12, M.saddle, SEAT[0] - 0.04, SEAT[1] + 0.13, 0);
  box(sd, 0.1, 0.05, 0.16, M.saddle, SEAT[0] - 0.13, SEAT[1] + 0.13, 0);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("cranks", "rotation", DUR, (t) => [0, 0, -crank(t)], 30));
  for (const p of ["pedal_r", "pedal_l"]) tracks.push(track(p, "rotation", DUR, (t) => [0, 0, crank(t)], 30));
  for (const w of ["wheel_rear", "wheel_front", "cogs"]) tracks.push(track(w, "rotation", DUR, (t) => [0, 0, -wheelA(t)], 30));
  // The shift: the derailleur swings in towards the bigger cog.
  tracks.push(track("derailleur", "position", DUR, (t) => [REAR[0] + 0.02, REAR[1] - 0.06 - (t > SHIFT ? Math.min(1, (t - SHIFT) / 0.4) * 0.015 : 0), CHAIN_Z + (t > SHIFT ? -Math.min(1, (t - SHIFT) / 0.4) * 0.02 : 0)], 30));
  // Braking: the pads close onto the rims from 9.5 s.
  const squeeze = (t) => (t > 9.4 && t < 11.6 ? Math.min(1, (t - 9.4) / 0.3) : 0);
  for (const nm of ["brake_front", "brake_rear"]) for (const s of [1, -1]) tracks.push(track(`${nm}_pad_${s > 0 ? "r" : "l"}`, "position", DUR, (t) => [nm === "brake_front" ? FRONT[0] - 0.02 : REAR[0] + 0.05, (nm === "brake_front" ? FRONT[1] : REAR[1]) + R + 0.03 - 0.09, s * (0.034 - 0.012 * squeeze(t))], 30));
  // The pull of the chain (lime), along the top run from chainring to cog, and the grip at the brakes (amber).
  const pw = node("pull", life);
  tracks.push(...arrowStream("chainpull", pw, [[BB[0], BB[1] + 0.13, CHAIN_Z + 0.03], [REAR[0], REAR[1] + 0.07, CHAIN_Z + 0.03]], 4, 1.2, DUR, power, 0.05));
  tracks.push(track("pull", "scale", DUR, (t) => (go(t) > 0.2 && t < 9.4 ? 1 : 0), 20));
  const gp = node("grip", life);
  for (const [x, y] of [[FRONT[0] - 0.02, FRONT[1] + R - 0.02], [REAR[0] + 0.05, REAR[1] + R - 0.02]]) for (const s of [-1, 1]) box(gp, 0.06, 0.02, 0.02, grip, x, y, s * 0.06);
  tracks.push(track("grip", "scale", DUR, (t) => (t > 9.5 && t < 11.4 ? 1 : 0), 30));
  void RUN;
  return finish(scene, tracks);
}

export const BICYCLE = def("bicycle", "workshop", buildBicycle, ["frame", "wheels", "crankset", "chain", "gears", "brakes", "steering", "saddle"], {
  display: 4.2,
  travel: (t) => wheelA(t) * R,
  heading: "x",
  views: { explore: [1, 2.4, 5.4], how: [0.8, 2.3, 5], build: [7.5, 8.5, 10.5] },
});
