// TOWER: an elevated steel water tower on four concrete footings, built in its real order, one node
// per layer. The tank wall facing the camera is left open (a cutaway) so the water level can be seen.
// Units are metres; +z is the front. How It Works (32 s loop): a pump pushes water up the riser into
// the tank until it is full (a little spills down the overflow), then the taps in a row of tiny
// houses open and gravity pushes the water back down the riser and along the main to them. A lime
// bar shows the height of the water above the taps: that height is what drives the flow. A worker
// climbs the ladder, looks over the roof at the hatch and climbs back down.
import * as THREE from "three";
import { arrowStream, beam, box, cyl, mat, merge, node, onBetween, person, pipe, prism, route, span, track } from "./sk.js";

const DUR = 32;
const TX = -2.5; // tower centre (x); the tower stands at z = 0
const PED = 0.6; // top of the footing pedestals (leg bases)
const TOP = 9.0; // leg tops / tank support
const B0 = 2.4; // half-spread of the legs at the base
const B1 = 1.7; // half-spread at the top
const R = 2.5; // tank radius
const FLOOR = 9.2; // tank floor top (inside)
const EAVE = 12.2; // tank wall top
const APEX = 13.0; // roof apex
const FULL = 11.85; // overflow mouth: the highest the water can go
const LOW = 10.35; // water level at the start of the loop
const TAP_Y = 0.92; // tap spout height
const LAD = { x: TX + 2.75, z: 1.2, w: 0.25, top: 13.2 }; // ladder: rails at z ± w
const WX = TX + 3.02; // where the worker stands/climbs (outside the ladder)
const HOUSES = [3.6, 5.9, 8.2];
const CUT = [35, 115]; // tank wall cutaway, degrees (0 = +x, 90 = +z)
const OVF = { ix: TX - 2.0, iz: 0.72, ox: TX - 2.85, oz: 1.0, y: 11.4 }; // overflow pipe route

// Half-spread of the legs at height y (they lean in slightly towards the top).
const half = (y) => B0 - ((B0 - B1) * (y - PED)) / (TOP - PED);
const smooth = (k) => k * k * (3 - 2 * k);
const clamp01 = (k) => Math.min(1, Math.max(0, k));
// Water surface height over the loop: fills while the pump runs, falls while the taps run.
function level(t) {
  if (t < 1) return LOW;
  if (t < 10) return LOW + (FULL - LOW) * smooth((t - 1) / 9);
  if (t < 13) return FULL;
  if (t < 30.5) return FULL - (FULL - LOW) * smooth((t - 13) / 17.5);
  return LOW;
}

export function buildTower() {
  const scene = new THREE.Group();
  const root = node("tower", scene);
  const M = {
    dirt: mat("#4a3a2a", { noise: 10 }),
    topsoil: mat("#3a2e22", { noise: 10 }),
    concrete: mat("#9a958c", { noise: 7 }),
    leg: mat("#7f8f9a", { noise: 5 }),
    plate: mat("#5d666e", { noise: 4 }),
    brace: mat("#66737c", { noise: 4 }),
    tank: mat("#c3ccd0", { noise: 5, line: "#a9b3b8", every: 4 }),
    tankIn: mat("#6f7a80", { noise: 6 }),
    roof: mat("#8e9aa0", { noise: 5 }),
    riser: mat("#4f7393", { noise: 4 }),
    valve: mat("#a8402e", { noise: 3 }),
    overflow: mat("#5e7458", { noise: 4 }),
    ladder: mat("#d9a23a", { noise: 3 }),
    render: mat("#c9bfae", { noise: 6 }),
    tile: mat("#6e3a2e", { noise: 8, line: "#552a20", every: 4 }),
    door: mat("#6b4a2e", { noise: 6 }),
    steel: mat("#B3AA9D", { noise: 4 }),
    char: mat("#24242c", { noise: 3 }),
    motor: mat("#c8693a", { noise: 4 }),
    lit: mat("#ffd27a", { plain: true, glow: "#ffb84d" }),
    water: mat("#3b8fe0", { plain: true, glow: "#0f3866", glass: 0.8 }),
    pool: mat("#2f6fb0", { plain: true, glow: "#0f3866" }),
    flow: mat("#4aa8ff", { plain: true, glow: "#2a7fe0" }),
    drop: mat("#8fd0ff", { plain: true, glow: "#3a90e8" }),
    hi: mat("#39FF14", { plain: true, glow: "#39FF14" }),
  };

  // 1. FOUNDATION: the site, and a concrete pad footing with a pedestal under each leg. The pads
  // spread the weight of the full tank into the ground and hold the legs down against the wind.
  const fd = node("foundation", root);
  span(fd, [-7, -0.6, -4.5], [9.5, 0, 3.5], M.dirt);
  span(fd, [-7, -0.06, -4.5], [9.5, 0.005, 3.5], M.topsoil);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = TX + sx * B0;
      const z = sz * B0;
      span(fd, [x - 0.75, -0.6, z - 0.75], [x + 0.75, 0.08, z + 0.75], M.concrete);
      span(fd, [x - 0.4, 0.08, z - 0.4], [x + 0.4, PED, z + 0.4], M.concrete);
    }
  }
  span(fd, [TX - 0.6, -0.4, -0.6], [TX + 0.6, 0.12, 0.6], M.concrete); // valve pit for the riser
  merge(fd);

  // 2. LEGS: four steel columns from the pedestals to the tank, leaning slightly inwards.
  const lg = node("legs", root);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      pipe(lg, [[TX + sx * B0, PED, sz * B0], [TX + sx * B1, TOP, sz * B1]], 0.17, M.leg, 8);
      span(lg, [TX + sx * B0 - 0.3, PED, sz * B0 - 0.3], [TX + sx * B0 + 0.3, PED + 0.06, sz * B0 + 0.3], M.plate);
      span(lg, [TX + sx * B1 - 0.28, TOP - 0.08, sz * B1 - 0.28], [TX + sx * B1 + 0.28, TOP, sz * B1 + 0.28], M.plate);
    }
  }
  merge(lg);

  // 3. CROSS BRACING: horizontal ties and X braces on all four sides. They turn the four tall legs
  // into a stiff frame of triangles that can't sway or fold sideways in the wind.
  const br = node("bracing", root);
  const LV = [0.9, 3.4, 6.2, 8.75];
  const corner = (face, s, y) => {
    const h = half(y);
    // face: 0 +x, 1 -x, 2 +z, 3 -z; s: which end of the face (-1 / 1).
    if (face === 0) return [TX + h, y, s * h];
    if (face === 1) return [TX - h, y, s * h];
    if (face === 2) return [TX + s * h, y, h];
    return [TX + s * h, y, -h];
  };
  for (let f = 0; f < 4; f++) {
    for (const y of LV.slice(1)) beam(br, corner(f, -1, y), corner(f, 1, y), 0.12, M.brace, 0.16);
    for (let i = 0; i < LV.length - 1; i++) {
      beam(br, corner(f, -1, LV[i]), corner(f, 1, LV[i + 1]), 0.08, M.brace);
      beam(br, corner(f, 1, LV[i]), corner(f, -1, LV[i + 1]), 0.08, M.brace);
    }
  }
  merge(br);

  // 4. TANK: a steel beam grid on the leg tops, then the round tank with its floor, wall, cone roof,
  // vent and roof hatch. The wall panels facing the camera are left out (the cutaway).
  const tk = node("tank", root);
  for (const s of [-1, 1]) {
    span(tk, [TX - B1 - 0.2, TOP, s * B1 - 0.15], [TX + B1 + 0.2, TOP + 0.05, s * B1 + 0.15], M.plate);
    span(tk, [TX + s * B1 - 0.15, TOP, -B1 - 0.2], [TX + s * B1 + 0.15, TOP + 0.05, B1 + 0.2], M.plate);
    span(tk, [TX + s * 0.6 - 0.1, TOP, -B1], [TX + s * 0.6 + 0.1, TOP + 0.05, B1], M.plate);
  }
  cyl(tk, R + 0.05, FLOOR - TOP - 0.05, M.tank, TX, (TOP + 0.05 + FLOOR) / 2, 0, "y", 20);
  const N = 20;
  const pw = ((2 * Math.PI * R) / N) * 1.04;
  for (let i = 0; i < N; i++) {
    const deg = (i + 0.5) * (360 / N);
    if (deg > CUT[0] && deg < CUT[1]) continue;
    const a = (deg * Math.PI) / 180;
    box(tk, pw, EAVE - TOP, 0.08, M.tank, TX + Math.cos(a) * R, (TOP + EAVE) / 2, Math.sin(a) * R, 0, -a - Math.PI / 2, 0);
    box(tk, pw * 0.96, EAVE - FLOOR, 0.02, M.tankIn, TX + Math.cos(a) * (R - 0.05), (FLOOR + EAVE) / 2, Math.sin(a) * (R - 0.05), 0, -a - Math.PI / 2, 0);
  }
  // Stiffeners along the cut edges, and a top rim.
  for (const deg of CUT) {
    const a = (deg * Math.PI) / 180;
    span(tk, [TX + Math.cos(a) * R - 0.08, TOP, Math.sin(a) * R - 0.08], [TX + Math.cos(a) * R + 0.08, EAVE, Math.sin(a) * R + 0.08], M.plate);
  }
  cyl(tk, R + 0.12, 0.12, M.plate, TX, EAVE + 0.02, 0, "y", 20);
  cyl(tk, R + 0.12, APEX - EAVE, M.roof, TX, (EAVE + APEX) / 2 + 0.04, 0, "y", 20, 0.25);
  cyl(tk, 0.22, 0.3, M.plate, TX, APEX + 0.15, 0, "y", 8);
  cyl(tk, 0.38, 0.1, M.roof, TX, APEX + 0.35, 0, "y", 8, 0.1);
  const ha = (22 * Math.PI) / 180;
  box(tk, 0.7, 0.14, 0.7, M.plate, TX + Math.cos(ha) * 1.85, 12.45, Math.sin(ha) * 1.85, 0, -ha, -0.3);
  merge(tk);

  // 5. RISER PIPE: one big pipe up the middle from the valve pit into the tank floor. Water goes up
  // it when the pump fills the tank and comes back down it when people use the water.
  const rs = node("riser", root);
  pipe(rs, [[TX, 0.12, 0], [TX, FLOOR + 0.35, 0]], 0.2, M.riser, 8);
  pipe(rs, [[TX - 0.9, 0.25, 0], [TX + 0.9, 0.25, 0]], 0.14, M.riser, 8);
  box(rs, 0.55, 0.55, 0.55, M.riser, TX, 0.32, 0);
  cyl(rs, 0.24, 0.05, M.valve, TX, 0.8, 0.32, "z", 8);
  for (const y of [3.4, 6.2]) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) beam(rs, [TX, y, 0], [TX + sx * half(y), y, sz * half(y)], 0.06, M.brace);
    cyl(rs, 0.28, 0.2, M.plate, TX, y, 0, "y", 8);
  }
  merge(rs);

  // 6. OVERFLOW PIPE: a funnel mouth at the top water level, out through the wall and down to a
  // splash pad. If the tank ever overfills, the extra water runs away here, not over the roof.
  const ov = node("overflow", root);
  cyl(ov, 0.24, 0.3, M.overflow, OVF.ix, FULL - 0.15, OVF.iz, "y", 8, 0.1);
  pipe(ov, [[OVF.ix, FULL - 0.3, OVF.iz], [OVF.ix, OVF.y, OVF.iz], [OVF.ox, OVF.y, OVF.oz], [OVF.ox, 0.35, OVF.oz], [OVF.ox, 0.35, OVF.oz + 0.35]], 0.09, M.overflow, 6);
  box(ov, 0.24, 0.24, 0.06, M.char, OVF.ox, 0.35, OVF.oz + 0.38);
  span(ov, [OVF.ox - 0.35, 0, OVF.oz + 0.1], [OVF.ox + 0.35, 0.1, OVF.oz + 0.6], M.concrete);
  for (const y of [3.4, 6.2]) beam(ov, [OVF.ox, y, OVF.oz], [TX - half(y), y, OVF.oz], 0.05, M.plate);
  merge(ov);

  // 7. LADDER: rails and rungs from the ground to above the roof edge, braced to the frame and tank.
  const ld = node("ladder", root);
  for (const s of [-1, 1]) {
    span(ld, [LAD.x - 0.03, 0, LAD.z + s * LAD.w - 0.03], [LAD.x + 0.03, LAD.top, LAD.z + s * LAD.w + 0.03], M.ladder);
    for (const y of [3.4, 6.2, 8.75]) span(ld, [TX + half(y) - 0.03, y - 0.03, LAD.z + s * LAD.w - 0.025], [LAD.x, y + 0.03, LAD.z + s * LAD.w + 0.025], M.ladder);
    const wx = TX + Math.sqrt(R * R - (LAD.z + s * LAD.w) ** 2);
    for (const y of [10.2, 11.7]) span(ld, [wx, y - 0.03, LAD.z + s * LAD.w - 0.025], [LAD.x, y + 0.03, LAD.z + s * LAD.w + 0.025], M.ladder);
  }
  for (let y = 0.3; y < LAD.top - 0.1; y += 0.3) span(ld, [LAD.x - 0.02, y - 0.02, LAD.z - LAD.w], [LAD.x + 0.02, y + 0.02, LAD.z + LAD.w], M.ladder);
  merge(ld);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  const gate = (name, t0, t1, ramp = 0.08) => track(name, "scale", DUR, (t) => onBetween(t, t0, t1, ramp), 20);

  // The pump: a motor and pump on a pad, drawing from the ground and pushing into the riser.
  const PX = -6.2;
  const pp = node("pump", life);
  span(pp, [PX - 0.7, 0, -0.6], [PX + 0.7, 0.15, 0.6], M.concrete);
  box(pp, 0.8, 0.6, 0.6, M.motor, PX - 0.2, 0.45, 0);
  cyl(pp, 0.32, 0.35, M.steel, PX + 0.35, 0.45, 0, "x", 8);
  pipe(pp, [[PX + 0.45, 0.25, 0], [TX - 0.9, 0.25, 0]], 0.14, M.riser, 8);
  pipe(pp, [[PX + 0.35, 0.45, 0], [PX + 0.45, 0.25, 0]], 0.12, M.riser, 6);
  pipe(pp, [[PX - 0.55, 0.3, 0.45], [PX - 0.55, -0.5, 0.45]], 0.1, M.riser, 6);
  const fan = node("pump_fan", pp, PX - 0.63, 0.45, 0);
  box(fan, 0.04, 0.5, 0.1, M.char);
  box(fan, 0.04, 0.1, 0.5, M.char);
  const lamp = node("pump_lamp", pp, PX - 0.2, 0.81, 0);
  box(lamp, 0.12, 0.12, 0.12, M.hi);
  tracks.push(gate("pump_lamp", 1, 12, 0.1));
  // The fan turns while the pump runs; the total turn over the loop is whole turns, so it loops.
  {
    const n = DUR * 20;
    const speed = (t) => onBetween(t, 1, 12, 0.6);
    const acc = [0];
    for (let i = 1; i <= n; i++) acc.push(acc[i - 1] + speed((i / n) * DUR) * (DUR / n));
    const k = (Math.round((acc[n] * 18) / (2 * Math.PI)) * 2 * Math.PI) / acc[n];
    tracks.push(track("pump_fan", "rotation", DUR, (t) => [acc[Math.round((t / DUR) * n)] * k, 0, 0], 20));
  }

  // The water main from the riser out to the houses, on little blocks.
  const mn = node("main", life);
  pipe(mn, [[TX + 0.9, 0.25, 0], [HOUSES[2] + 0.5, 0.25, 0]], 0.14, M.riser, 8);
  for (let x = TX + 2; x < HOUSES[2] + 0.5; x += 2) span(mn, [x - 0.15, 0, -0.15], [x + 0.15, 0.12, 0.15], M.concrete);

  // The tiny houses, each with an outdoor tap over a basin.
  HOUSES.forEach((x, i) => {
    const h = node(`house${i}`, life);
    span(h, [x - 0.9, 0, -2.4], [x + 0.9, 2.0, -0.35], M.render);
    prism(h, [[-1.2, 2.0], [1.2, 2.0], [0, 2.9]], 2.1, M.tile, x, 0, -1.375, Math.PI / 2);
    span(h, [x - 0.65, 0, -0.36], [x - 0.15, 1.3, -0.3], M.door);
    span(h, [x + 0.1, 0.9, -0.36], [x + 0.7, 1.5, -0.32], M.lit);
    pipe(h, [[x + 0.5, 0.25, 0], [x + 0.5, TAP_Y + 0.04, 0], [x + 0.5, TAP_Y + 0.04, 0.2]], 0.04, M.steel, 6);
    box(h, 0.07, 0.1, 0.07, M.steel, x + 0.5, TAP_Y, 0.2);
    const handle = node(`tap${i}_h`, h, x + 0.5, TAP_Y + 0.12, 0.1);
    box(handle, 0.2, 0.04, 0.04, M.valve);
    span(h, [x + 0.15, 0, 0.35], [x + 0.85, 0.2, 0.42], M.concrete);
    span(h, [x + 0.15, 0, 0.88], [x + 0.85, 0.2, 0.95], M.concrete);
    span(h, [x + 0.15, 0, 0.42], [x + 0.22, 0.2, 0.88], M.concrete);
    span(h, [x + 0.78, 0, 0.42], [x + 0.85, 0.2, 0.88], M.concrete);
    span(h, [x + 0.22, 0.12, 0.42], [x + 0.78, 0.15, 0.88], M.pool);
  });

  // Water in the tank, rising and falling.
  const wt = node("water", life, TX, FLOOR, 0);
  cyl(wt, R - 0.08, 1, M.water, 0, 0.5, 0, "y", 20);
  tracks.push(track("water", "scale", DUR, (t) => [1, level(t) - FLOOR, 1], 20));

  // Flow arrows (blue): pump -> riser -> tank while filling; tank -> riser -> main -> houses while
  // the taps run; a short burst down the overflow when the tank is full.
  const fill = node("flow_fill", life);
  tracks.push(...arrowStream("flow_fill_a", fill, [[PX + 0.6, 0.55, 0], [TX - 0.45, 0.55, 0], [TX, 0.95, 0.42], [TX, FLOOR + 0.6, 0.42], [TX + 0.3, FLOOR + 1.0, 0.42]], 8, 8, DUR, M.flow, 0.45));
  tracks.push(gate("flow_fill", 1.2, 12.2));
  const draw = node("flow_draw", life);
  tracks.push(...arrowStream("flow_draw_a", draw, [[TX, FLOOR + 0.7, 0.42], [TX, 0.95, 0.42], [TX + 0.45, 0.55, 0], [HOUSES[2] + 0.5, 0.55, 0]], 12, 8, DUR, M.flow, 0.45));
  tracks.push(gate("flow_draw", 13, 30.5));
  const over = node("flow_over", life);
  tracks.push(...arrowStream("flow_over_a", over, [[OVF.ix, FULL + 0.15, OVF.iz], [OVF.ix, OVF.y, OVF.iz], [OVF.ox, OVF.y, OVF.oz], [OVF.ox, 0.6, OVF.oz], [OVF.ox, 0.3, OVF.oz + 0.6]], 7, 4, DUR, M.flow, 0.4));
  tracks.push(gate("flow_over", 10.2, 12.8));

  // Taps: the handle turns, and drops fall in an arc into the basin. How far they throw follows the
  // square root of the water height above the tap (more height, more pressure, faster water).
  const headAt = (t) => level(t) - TAP_Y;
  HOUSES.forEach((x, i) => {
    const t0 = 13.3 + i * 0.7;
    const t1 = 30.3 - i * 0.3;
    const open = (t) => onBetween(t, t0, t1, 0.3);
    tracks.push(track(`tap${i}_h`, "rotation", DUR, (t) => [0, open(t) * Math.PI / 2, 0], 20));
    const g = node(`tap${i}`, life, x + 0.5, TAP_Y, 0.22);
    tracks.push(track(`tap${i}`, "scale", DUR, open, 20));
    const n = 7;
    for (let k = 0; k < n; k++) {
      const id = `tap${i}_d${k}`;
      const d = node(id, g);
      box(d, 0.07, 0.09, 0.07, M.drop);
      tracks.push(track(id, "position", DUR, (t) => {
        const u = ((t / 0.8) + k / n) % 1;
        const throwZ = 0.46 * Math.sqrt(headAt(t) / (FULL - TAP_Y));
        return [0, -(TAP_Y - 0.16) * u * u, throwZ * u];
      }, 20));
    }
  });

  // The height that pushes the water: a lime line at the water surface and a bar down to tap level.
  const hd = node("head", life);
  tracks.push(gate("head", 13.5, 30.3, 0.15));
  const hl = node("head_line", hd, 0, FULL, 0);
  for (let x = TX + R + 0.3; x < 9.25; x += 0.6) box(hl, 0.32, 0.06, 0.06, M.hi, x, 0, 0);
  tracks.push(track("head_line", "position", DUR, (t) => [0, level(t), 0], 20));
  const hb = node("head_bar", hd, 9.2, TAP_Y, 0);
  box(hb, 0.1, 1, 0.1, M.hi, 0, 0.5, 0);
  tracks.push(track("head_bar", "scale", DUR, (t) => [1, headAt(t), 1], 20));
  for (let x = HOUSES[2] + 0.75; x < 9.25; x += 0.25) box(hd, 0.14, 0.05, 0.05, M.hi, x, TAP_Y, 0);

  // The worker: walks to the ladder, climbs up, looks over the roof edge at the hatch, climbs down.
  person("worker", life, { shirt: "#e07a1f", pants: "#2b2b35", skin: 1, hair: "#1c1410", hat: "#ffcc22" });
  const SX = 2.2;
  const SZ = 3.0;
  const face0 = Math.atan2(WX - SX, LAD.z - SZ);
  const L = -Math.PI / 2;
  const TOPY = 10.9;
  const wr = route([
    [0, SX, 0, SZ, face0], [0.6, SX, 0, SZ], [3.0, WX, 0, LAD.z, L], [3.4, WX, 0, LAD.z, L],
    [14.4, WX, TOPY, LAD.z, L], [17.6, WX, TOPY, LAD.z, L], [28.6, WX, 0, LAD.z, L],
    [29.0, WX, 0, LAD.z], [31.4, SX, 0, SZ, face0], [DUR, SX, 0, SZ],
  ], face0);
  const inAny = (t, spans) => spans.some(([a, b]) => t > a && t < b);
  const soft = (t, spans) => {
    let a = 0;
    for (const d of [-0.2, -0.1, 0, 0.1, 0.2]) a += inAny(Math.min(DUR, Math.max(0, t + d)), spans) ? 0.2 : 0;
    return a;
  };
  const WALK = [[0.6, 3.0], [29.0, 31.4]];
  const CLIMB = [[3.4, 14.4], [17.6, 28.6]];
  const HOLD = [[3.1, 28.9]];
  const W = 10.4; // climbing rhythm
  tracks.push(track("worker", "position", DUR, wr.pos));
  tracks.push(track("worker", "rotation", DUR, (t) => [0, wr.yaw(t), 0]));
  tracks.push(track("worker", "scale", DUR, () => 1));
  const legT = (side) => (t) => {
    const walk = Math.sin(t * 9) * 0.5 * soft(t, WALK) * side;
    const climb = -0.25 * (0.5 + 0.5 * Math.sin(t * W + (side > 0 ? 0 : Math.PI))) * soft(t, CLIMB);
    return [walk + climb, 0, 0];
  };
  const armT = (side) => (t) => {
    const walk = -Math.sin(t * 9) * 0.4 * soft(t, WALK) * side;
    const hold = -2.55 * soft(t, HOLD);
    const climb = 0.3 * Math.sin(t * W + (side > 0 ? Math.PI : 0)) * soft(t, CLIMB);
    return [walk + hold + climb, 0, 0];
  };
  tracks.push(track("worker_legL", "rotation", DUR, legT(1), 20));
  tracks.push(track("worker_legR", "rotation", DUR, legT(-1), 20));
  tracks.push(track("worker_armL", "rotation", DUR, armT(1), 20));
  tracks.push(track("worker_armR", "rotation", DUR, armT(-1), 20));
  tracks.push(track("worker_head", "rotation", DUR, (t) => {
    const look = onBetween(t, 14.6, 17.4, 0.5);
    return [0.4 * look, 0.35 * look * Math.sin(clamp01((t - 14.6) / 2.8) * Math.PI * 2), 0];
  }, 20));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const TOWER = {
  id: "tower",
  world: "yard",
  build: buildTower,
  clip: "how_it_works",
  available: true,
  display: 6,
  views: { explore: [3.6, 3.6, 6.4], how: [0.8, 3.4, 7.6], build: [6.5, 8.5, 10.5] },
  parts: ["foundation", "legs", "bracing", "tank", "riser", "overflow", "ladder"],
  steps: [["foundation"], ["legs"], ["bracing"], ["tank"], ["riser"], ["overflow"], ["ladder"]],
  tutorial: { parts: 9, tools: 6, steps: 6 },
};
