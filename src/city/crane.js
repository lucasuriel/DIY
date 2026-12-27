// TOWER CRANE: the tall crane that builds tall buildings. Units are metres x 0.15 (a model); the jib
// points along +x. How It Works (12 s): the slewing ring turns the whole top round (1-4 s); the trolley
// runs out along the jib (3-6 s); the hook lowers, picks up a load of steel beams and lifts it (6-9 s);
// the crane swings it back (9-11.5 s). The counterweights at the back balance the load, so the tower
// is pushed straight down, not tipped over (lime arrows).
import { arrowStream, beam, box, cyl, node, person, track } from "../structures/sk.js";
import { DUR, TAU, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const MH = 4.2; // mast height
const JL = 3.2; // jib length
const CJ = 1.2; // counter-jib length
const slew = (t) => (t < 1 ? 0 : t < 4 ? smooth((t - 1) / 3) * 1.4 : t < 9 ? 1.4 : t < 11.5 ? 1.4 * (1 - smooth((t - 9) / 2.5)) : 0);
const trolleyX = (t) => (t < 3 ? 1.2 : t < 6 ? 1.2 + smooth((t - 3) / 3) * 1.6 : t < 9.5 ? 2.8 : t < 11.5 ? 2.8 - smooth((t - 9.5) / 2) * 1.6 : 1.2);
const hookDrop = (t) => (t < 6 ? 1.2 : t < 7 ? 1.2 + smooth(t - 6) * (MH - 1.6) : t < 7.4 ? MH - 0.4 : t < 9 ? MH - 0.4 - smooth((t - 7.4) / 1.6) * (MH - 1.6) : 1.2);
const carrying = (t) => t > 7.2 && t < 11.8;

function buildCrane() {
  const { scene, root, life, tracks } = start("crane");
  const M = mats({
    yellow: ["#e0b040", { noise: 3 }], concrete: ["#a49c8c", { noise: 6 }], dark: "#2b2b35", steel: "#9aa3a8", weight: ["#8a8274", { noise: 5 }],
    cab: "#E6E0D2", glass: ["#9ac8e8", { plain: true, glass: 0.5 }], beamM: "#c8402e", rope: "#1c1c22", hook: "#e0b040",
  });
  const down = glowMat("#39FF14");
  const lattice = (p, a, b, w) => {
    const [ax, ay, az] = a, [bx, by, bz] = b;
    const n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay, bz - az) / 0.35));
    for (const [dz, dx] of [[-w, -w], [w, -w], [-w, w], [w, w]]) beam(p, [ax + (by !== ay ? dx : 0), ay + (by === ay ? dx : 0), az + dz], [bx + (by !== ay ? dx : 0), by + (by === ay ? dx : 0), bz + dz], 0.035, M.yellow);
    for (let k = 0; k < n; k++) {
      const u0 = k / n, u1 = (k + 1) / n;
      const P = (u, s) => [ax + (bx - ax) * u + (by !== ay ? s * w : 0), ay + (by - ay) * u + (by === ay ? s * w : 0), az + (bz - az) * u];
      for (const dz of [-w, w]) { const p0 = P(u0, -1), p1 = P(u1, 1); beam(p, [p0[0], p0[1], p0[2] + dz], [p1[0], p1[1], p1[2] + dz], 0.02, M.yellow); }
    }
  };

  // 1. FOUNDATION: a huge block of concrete under the ground that the tower is bolted to.
  const fd = node("foundation", root);
  box(fd, 1.2, 0.3, 1.2, M.concrete, 0, 0.15, 0);
  // 2. MAST: the lattice tower, built from identical sections stacked one on another.
  const ms = node("mast", root);
  lattice(ms, [0, 0.3, 0], [0, MH, 0], 0.22);
  // The top of the crane, which turns.
  const top = node("crane_top", root, 0, MH, 0);
  // 3. SLEWING UNIT: a big ring of ball bearings and a motor that turns the whole top.
  const sl = node("slewing", top);
  cyl(sl, 0.32, 0.18, M.dark, 0, 0.09, 0, "y", 16);
  // 4. CAB: where the operator sits, with a view straight down.
  const cb = node("cab", top);
  box(cb, 0.45, 0.45, 0.4, M.cab, 0.15, 0.4, 0.42);
  box(cb, 0.46, 0.3, 0.02, M.glass, 0.15, 0.45, 0.63);
  box(cb, 0.02, 0.3, 0.38, M.glass, 0.38, 0.45, 0.42);
  const op = person("operator", cb, { sit: true, shirt: "#e07a20", h: 1.7 });
  op.scale.setScalar(0.18);
  op.position.set(0.15, 0.2, 0.42);
  op.rotation.y = Math.PI / 2;
  // 5. JIB: the long lattice arm the load hangs from.
  const jb = node("jib", top);
  lattice(jb, [0, 0.35, 0], [JL, 0.35, 0], 0.13);
  beam(jb, [0, 1.3, 0], [JL * 0.6, 0.48, 0], 0.02, M.steel); // tie bar
  box(jb, 0.15, 1.0, 0.15, M.yellow, 0, 0.8, 0); // the peak
  // 6. COUNTER-JIB AND COUNTERWEIGHTS: the short arm at the back, loaded with concrete blocks to balance the load.
  const cj = node("counter_jib", top);
  lattice(cj, [0, 0.35, 0], [-CJ, 0.35, 0], 0.13);
  beam(cj, [0, 1.3, 0], [-CJ, 0.48, 0], 0.02, M.steel);
  for (let k = 0; k < 3; k++) box(cj, 0.2, 0.5, 0.36, M.weight, -CJ + 0.12 + k * 0.22, 0.1, 0);
  box(cj, 0.35, 0.3, 0.3, M.dark, -0.55, 0.62, 0); // hoist winch
  // 7. TROLLEY AND HOOK: a little carriage running along the jib, with the hook hanging on steel rope.
  const tr = node("trolley", top);
  const tm = node("trolley_move", tr, 1.2, 0.2, 0);
  box(tm, 0.25, 0.1, 0.3, M.dark, 0, 0, 0);
  const rope = node("rope", tm);
  box(rope, 0.015, 1, 0.015, M.rope, 0, -0.5, 0);
  const hk = node("hook", tm, 0, -1.2, 0);
  box(hk, 0.12, 0.12, 0.08, M.hook, 0, 0, 0);
  // 8. LOAD: a bundle of steel beams, waiting on the ground and then flying.
  const ld = node("load", root);
  const lm = node("load_move", ld, 0, 0, 0);
  for (let k = 0; k < 3; k++) box(lm, 0.9, 0.08, 0.08, M.beamM, 0, 0.04 + k * 0.09, -0.1 + k * 0.1);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("crane_top", "rotation", DUR, (t) => [0, slew(t), 0], 30));
  tracks.push(track("trolley_move", "position", DUR, (t) => [trolleyX(t), 0.2, 0], 30));
  tracks.push(track("hook", "position", DUR, (t) => [0, -hookDrop(t), 0], 30));
  tracks.push(track("rope", "scale", DUR, (t) => [1, hookDrop(t), 1], 30));
  // The load: on the ground at the far reach until it's hooked, then it rides on the hook.
  const reach = 2.8;
  tracks.push(track("load_move", "position", DUR, (t) => {
    if (!carrying(t)) return [Math.cos(1.4) * reach, 0.3, -Math.sin(1.4) * reach];
    const a = slew(t), x = trolleyX(t), y = MH + 0.2 - hookDrop(t) - 0.35;
    return [Math.cos(a) * x, Math.max(0.3, y), -Math.sin(a) * x];
  }, 30));
  tracks.push(track("load_move", "rotation", DUR, (t) => [0, carrying(t) ? slew(t) : 1.4, 0], 30));
  const bal = node("balance", life);
  tracks.push(...arrowStream("downmast", bal, [[0.4, MH + 0.2, 0.4], [0.4, 0.4, 0.4]], 4, 1.5, DUR, down, 0.1));
  tracks.push(track("balance", "scale", DUR, (t) => (carrying(t) ? 1 : 0), 30));
  void TAU;
  return finish(scene, tracks);
}

export const CRANE = def("crane", "city", buildCrane, ["foundation", "mast", "slewing", "cab", "jib", "counter_jib", "trolley", "load"], { display: 4.6 });
