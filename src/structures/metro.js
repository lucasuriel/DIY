// METRO: a shallow underground station with short lengths of bored tunnel at both ends, built in
// the order the user listed, one node per layer. Everything in front of the platform is cut away (a
// cutaway section), so the train and the platform can be seen from the front. The two escalators
// rise towards the front from the left end of the platform, in a shaft cut open along its side, to
// a street-level entrance at the front left.
// Units are metres; +z is the front, the train runs along x (it comes in from -x, leaves to +x).
// How It Works (36 s loop): a train comes in from the left tunnel, stops, opens its doors; three
// people get off and ride the up escalator to the street, three who came down the other escalator
// get on; the doors close and the train leaves into the right tunnel. Cars pass on the street above.
// The power rail is always live (lime arrows), and lime arrows show which way each escalator runs.
import * as THREE from "three";
import { arrowStream, beam, box, cyl, mat, merge, node, person, pipe, route, span, track, vehicle, walker } from "./sk.js";

const XE = 11; // the model is cut off at x = -XE and +XE (tunnel mouths)
const XS = 7.4; // station box inner half-length
const XW = 8.2; // station box outer half-length (end walls)
const ZBK = -7.5; // back face of the ground block
const ZW0 = -6.6; // back wall, outer face
const ZW1 = -5.8; // back wall, inner face
const ZC = 4.0; // front cut of the station box
const TZ = -2.6; // track centre line
const TC = -4.4; // tunnel centre height
const RI = 2.75; // tunnel lining, inner radius
const RO = 3.05; // tunnel lining, outer radius
const GND = -9.0; // bottom of the ground block
const FLOOR = -7.15; // bottom of the dig (and the tunnel invert)
const BED = -6.5; // track bed top
const SLP = -6.35; // sleeper top
const RT = -6.2; // rail top
const PT = -5.15; // platform top (level with the train floor)
const ROOF = -1.0; // roof slab underside (its top is the street, y = 0)
const LID = -1.2; // ground left over the tunnels in the cutaway
const PE = -1.15; // platform edge
const GAUGE = 1.435; // standard gauge
const PZ = TZ - 1.5; // power rail line
const PTOP = RT + 0.06; // power rail top
const WY = PT + 0.02; // where feet stand on the platform (and the bottom landing plate)
const SY = 0.04; // where feet stand at street level (and the top landing plate)
const TAN = Math.tan(Math.PI / 6); // escalators rise at 30 degrees
const ZB0 = 1.8; // escalator incline, bottom (the escalators run along z, rising to the front)
const ZT0 = ZB0 + (SY - WY) / TAN; // escalator incline, top
const TR = (ZT0 - ZB0) / 19; // step tread
const F = 2 * TR; // flat steps at each end
const NSTEP = 24; // steps in the chain loop that shows (the loop moves 72 steps: whole laps)
const UMIN = ZB0 - F - TR; // a step's back edge runs from UMIN round to UMIN + NSTEP * TR
const XU = -6.55; // up escalator centre line
const XD = -5.15; // down escalator centre line
const EX0 = XU - 0.65; // escalator bank, left side
const EX1 = XD + 0.65; // escalator bank, right side
const COMB0 = [ZB0 - F - 1.1, ZB0 - F + 0.1]; // bottom landing plate (z)
const COMB1 = [ZT0 + F - 0.1, ZT0 + F + 1.1]; // top landing plate (z)
const PLAZA = { x0: -XE, x1: EX1 + 0.3, z0: COMB1[0], z1: COMB1[1] + 1.6 }; // street-level entrance
const DUR = 36;
const VSTEP = 2 * TR; // escalator speed: two steps a second
const WALK = 1.4;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const mod = (a, n) => ((a % n) + n) % n;
const ease = (k) => k * k * (3 - 2 * k);

// The train's centre along x: in from the left (braking), stopped, out to the right (speeding up),
// then waits out of sight and jumps back while hidden.
const ARRIVE = 7;
const DEPART = 18.5;
function trainX(t) {
  t = mod(t, DUR);
  if (t < ARRIVE) return -25 * (1 - t / ARRIVE) ** 2;
  if (t < DEPART) return 0;
  if (t < DEPART + 7) return 25 * ((t - DEPART) / 7) ** 2;
  return t < 30 ? 25 : -25;
}
const doorOpen = (t) => ease(clamp01((t - 7.6) / 0.8)) * (1 - ease(clamp01((t - 17.2) / 0.8)));
const shown = (x) => clamp01((10.9 - Math.abs(x)) / 0.5);
// Escalator step top at back-edge position u (along z): flat, 30-degree incline, flat.
const stepTop = (u) => (u <= ZB0 ? WY : u >= ZT0 ? SY : WY + (u - ZB0) * TAN);

// A person's path: walked legs (keys for route()), stretches carried by the train, escalator rides.
class Path {
  constructor(t, p, yaw = 0) {
    this.keys = [[t, ...p, yaw]];
    this.still = []; // [t0, t1, carried by the train?, ox]
  }
  get end() {
    return this.keys[this.keys.length - 1];
  }
  to(p, speed = WALK) {
    const e = this.end;
    const L = Math.hypot(p[0] - e[1], p[1] - e[2], p[2] - e[3]);
    this.keys.push([e[0] + L / speed, ...p]);
    return this;
  }
  wait(t, yaw) {
    const e = this.end;
    if (yaw !== undefined) e[4] = yaw;
    if (t > e[0] + 1e-6) this.keys.push([t, e[1], e[2], e[3]]);
    return this;
  }
  // Carried by the train (standing) until t.
  ride(t, yaw = 0) {
    const e = this.end;
    const ox = e[1] - trainX(e[0]);
    this.still.push([e[0], t, true, ox]);
    e[4] = yaw;
    this.keys.push([t, trainX(t) + ox, e[2], e[3]]);
    return this;
  }
  // Standing on one escalator step while its back edge goes from u0 to u1: feet on the step.
  escalator(u0, u1) {
    const e = this.end;
    const t0 = e[0];
    const x = e[1];
    const dir = Math.sign(u1 - u0);
    const us = [u0, ...[ZB0, ZT0].filter((u) => (u - u0) * (u - u1) < 0).sort((a, b) => dir * (a - b)), u1];
    for (const u of us.slice(1)) this.keys.push([t0 + Math.abs(u - u0) / VSTEP, x, stepTop(u), u + TR / 2]);
    this.still.push([t0, this.end[0], false, 0]);
    return this;
  }
}
// A path that starts at T0 and covers one loop, as functions of the clip's time.
function looped(path, T0) {
  const r = route(path.keys, path.keys[0][4] ?? 0);
  const local = (t) => T0 + mod(t - T0, DUR);
  const hold = (tt) => path.still.find((s) => tt >= s[0] && tt <= s[1]);
  return {
    pos: (t) => {
      const tt = local(t);
      const s = hold(tt);
      const p = r.pos(tt);
      return s && s[2] ? [trainX(tt) + s[3], p[1], p[2]] : p;
    },
    yaw: (t) => r.yaw(local(t)),
    walking: (t) => {
      const tt = local(t);
      return r.walking(tt) && !hold(tt);
    },
  };
}

export function buildMetro() {
  const scene = new THREE.Group();
  const root = node("metro", scene);
  const M = {
    dirt: mat("#4a3a2a", { noise: 10 }),
    clay: mat("#56432f", { noise: 10 }),
    topsoil: mat("#3a2e22", { noise: 10 }),
    seg: mat("#9a958c", { noise: 7 }),
    seg2: mat("#8a857c", { noise: 7 }),
    concrete: mat("#9a958c", { noise: 7 }),
    bed: mat("#7a766e", { noise: 9 }),
    wall: mat("#a8a294", { noise: 6 }),
    sleeper: mat("#b5afa4", { noise: 6 }),
    rail: mat("#B3AA9D", { noise: 4 }),
    railBase: mat("#6e665c", { noise: 4 }),
    clip: mat("#24242c", { noise: 3 }),
    insulator: mat("#E6E0D2", { noise: 3 }),
    amber: mat("#ffb34a", { noise: 4 }),
    tile: mat("#c9c2b4", { noise: 4, line: "#aaa294", every: 4 }),
    coping: mat("#E6E0D2", { noise: 3 }),
    steel: mat("#B3AA9D", { noise: 4 }),
    dark: mat("#3A3834", { noise: 4 }),
    tread: mat("#5a5852", { noise: 4, line: "#3a3834", every: 4 }),
    glass: mat("#a9c6d0", { noise: 2, glass: 0.35 }),
    rubber: mat("#1c1c22", { noise: 2 }),
    bench: mat("#8B6B4A", { noise: 8 }),
    lit: mat("#ffd27a", { plain: true, glow: "#ffb84d" }),
    asphalt: mat("#2e2e34", { noise: 6 }),
    pave: mat("#8a8478", { noise: 6, line: "#6e695f", every: 8 }),
    kerb: mat("#B3AA9D", { noise: 4 }),
    stripe: mat("#E6E0D2", { plain: true }),
    body: mat("#E6E0D2", { noise: 3 }),
    band: mat("#c8693a", { noise: 4 }),
    under: mat("#3A3834", { noise: 4 }),
    screen: mat("#24323a", { noise: 2, glass: 0.75 }),
    head: mat("#fff2c8", { plain: true, glow: "#ffe9a8" }),
    tail: mat("#ff4a2a", { plain: true, glow: "#a01a0a" }),
    load: mat("#39FF14", { plain: true, glow: "#39FF14" }),
  };

  // 1. EXCAVATION: the ground, with the station box dug out from the street (cut-and-cover) and the
  // two tunnels bored through it. In front of the tunnels the ground is cut away to show them.
  const ex = node("excavation", root);
  span(ex, [-XW, GND, ZBK], [XW, FLOOR, ZC], M.dirt);
  span(ex, [-XW, FLOOR, ZBK], [XW, 0, ZW0], M.dirt);
  for (const s of [-1, 1]) {
    const xa = Math.min(s * XW, s * XE);
    const xb = Math.max(s * XW, s * XE);
    span(ex, [xa, GND, ZBK], [xb, TC - RO, ZC], M.dirt);
    span(ex, [xa, LID, ZBK], [xb, 0, ZC], M.clay);
    const n = 18;
    for (let i = 0; i < n; i++) {
      const y0 = TC - RO + ((LID - TC + RO) * i) / n;
      const y1 = TC - RO + ((LID - TC + RO) * (i + 1)) / n;
      const d = y0 < TC && y1 > TC ? 0 : Math.min(Math.abs(y0 - TC), Math.abs(y1 - TC));
      const w = d < RO ? Math.sqrt(RO * RO - d * d) : 0;
      span(ex, [xa, y0, ZBK], [xb, y1, TZ - w], i % 2 ? M.dirt : M.clay);
      if (y1 <= BED + 0.15) span(ex, [xa, y0, TZ + w], [xb, y1, ZC], M.dirt);
    }
    span(ex, [xa, 0.0, ZBK], [xb, 0.01, ZC], M.topsoil);
  }
  span(ex, [-XW, 0.0, ZBK], [XW, 0.01, ZW0], M.topsoil);
  // The escalator shaft is dug at a slope from the front left down to the station.
  for (let z = ZC; z < PLAZA.z1 - 0.01; z += 1.0) {
    const y = Math.min(-1.4, stepTop(z) - 1.6);
    span(ex, [-XW, y - 0.8, z], [EX1 + 0.3, y, Math.min(z + 1.0, PLAZA.z1)], M.dirt);
  }
  merge(ex);

  // 2. TUNNEL LINING RINGS: curved concrete segments bolted into rings behind the boring machine.
  // Only the back half (and the bottom) of each ring is shown: the cutaway.
  const tr = node("tunnel_rings", root);
  const RM = (RI + RO) / 2;
  const chord = 2 * RM * Math.sin(Math.PI / 16) * 1.03;
  for (const s of [-1, 1]) {
    for (const xr of [XW + 0.7, XW + 2.1]) {
      for (let i = 0; i < 16; i++) {
        const phi = (i * Math.PI * 2) / 16;
        if (Math.cos(phi) > 0.05 && Math.sin(phi) > -0.85) continue;
        box(tr, 1.36, chord, RO - RI, i % 2 ? M.seg : M.seg2, s * xr, TC + RM * Math.sin(phi), TZ + RM * Math.cos(phi), -phi);
      }
    }
  }
  merge(tr);

  // 3. TRACK BED: concrete laid level in the bottom of the tunnels and along the station floor.
  const tb = node("track_bed", root);
  span(tb, [-XW, FLOOR, ZW1], [XW, BED, PE], M.bed);
  for (const s of [-1, 1]) {
    const xa = Math.min(s * XW, s * XE);
    const xb = Math.max(s * XW, s * XE);
    for (const [y0, y1] of [[FLOOR, -6.95], [-6.95, -6.75], [-6.75, BED]]) {
      const dy = (y0 + y1) / 2 - TC;
      const w = Math.sqrt(RI * RI - dy * dy);
      span(tb, [xa, y0, TZ - w], [xb, y1, TZ + w], M.bed);
    }
  }
  merge(tb);

  // 4. RAILS: concrete sleepers with two steel rails clipped on, a standard distance apart.
  const rl = node("rails", root);
  for (let x = -XE + 0.3; x < XE; x += 0.65) {
    span(rl, [x - 0.12, BED, TZ - 1.25], [x + 0.12, SLP, TZ + 1.25], M.sleeper);
    for (const g of [-GAUGE / 2, GAUGE / 2]) for (const o of [-0.13, 0.13]) span(rl, [x - 0.05, SLP, TZ + g + o - 0.04], [x + 0.05, SLP + 0.06, TZ + g + o + 0.04], M.clip);
  }
  for (const g of [-GAUGE / 2, GAUGE / 2]) {
    span(rl, [-XE, SLP, TZ + g - 0.075], [XE, SLP + 0.04, TZ + g + 0.075], M.railBase);
    span(rl, [-XE, SLP + 0.04, TZ + g - 0.035], [XE, RT, TZ + g + 0.035], M.rail);
  }
  merge(rl);

  // 5. POWER RAIL: a third rail on insulators on the side away from the platform, with a cover board
  // over it because it is always live.
  const pr = node("power_rail", root);
  span(pr, [-XE, PTOP - 0.12, PZ - 0.05], [XE, PTOP, PZ + 0.05], M.rail);
  for (let x = -XE + 0.6; x < XE; x += 2.2) {
    cyl(pr, 0.07, PTOP - 0.12 - BED, M.insulator, x, (BED + PTOP - 0.12) / 2, PZ, "y", 6);
    span(pr, [x - 0.04, BED, PZ - 0.21], [x + 0.04, -5.96, PZ - 0.17], M.clip);
  }
  span(pr, [-XE, -6.0, PZ - 0.2], [XE, -5.96, PZ + 0.1], M.amber);
  merge(pr);

  // 6. STATION BOX: thick concrete walls and a roof slab that carries the street, lights under the
  // roof, the sloping escalator shaft wall and the street-level entrance at the front left.
  const sb = node("station_box", root);
  span(sb, [-XW, FLOOR - 0.45, ZW0], [XW, 0, ZW1], M.wall);
  for (const s of [-1, 1]) {
    const xa = Math.min(s * XS, s * XW);
    const xb = Math.max(s * XS, s * XW);
    span(sb, [xa, FLOOR - 0.45, ZW1], [xb, 0, TZ - RO], M.wall);
    span(sb, [xa, TC + RO, TZ - RO], [xb, 0, TZ + RO], M.wall);
    span(sb, [xa, FLOOR - 0.45, TZ + RO], [xb, 0, ZC], M.wall);
  }
  span(sb, [-XW, ROOF, ZW1], [XW, 0, ZC], M.concrete);
  for (const z of [-3.2, -0.2, 2.6]) span(sb, [-6.0, ROOF - 0.08, z - 0.12], [6.0, ROOF, z + 0.12], M.lit);
  // Shaft: the outer side wall, stepping up with the escalators (the inner side is cut away).
  for (let z = ZC; z < PLAZA.z0 - 0.01; z += 1.0) {
    const y = Math.min(-1.4, stepTop(z) - 1.6);
    span(sb, [-XW, y, z], [-XS, 0, Math.min(z + 1.0, PLAZA.z0)], M.wall);
  }
  // Entrance: a slab at street level with paving, and a machine pit under the top of the escalators.
  span(sb, [PLAZA.x0, -1.4, PLAZA.z0], [PLAZA.x1, 0, PLAZA.z1], M.concrete);
  span(sb, [EX0, -1.4, ZT0 - 0.2], [EX1, -0.6, PLAZA.z0], M.dark);
  const pave = (a, b) => span(sb, [a[0], 0, a[1]], [b[0], SY, b[1]], M.pave);
  pave([PLAZA.x0, COMB1[1]], [PLAZA.x1, PLAZA.z1]);
  pave([PLAZA.x0, PLAZA.z0], [EX0, COMB1[1]]);
  pave([EX1, PLAZA.z0], [PLAZA.x1, COMB1[1]]);
  pipe(sb, [[PLAZA.x1 - 0.05, SY, PLAZA.z0 + 0.05], [PLAZA.x1 - 0.05, SY + 1.05, PLAZA.z0 + 0.05], [PLAZA.x1 - 0.05, SY + 1.05, PLAZA.z1 - 0.05], [PLAZA.x1 - 0.05, SY, PLAZA.z1 - 0.05]], 0.04, M.steel);
  merge(sb);

  // 7. PLATFORMS: a raised floor level with the train floor, a light edge and a bright warning line.
  const pf = node("platforms", root);
  span(pf, [-XS, FLOOR, PE], [XS, PT - 0.05, ZC], M.concrete);
  span(pf, [-XS, PT - 0.05, PE + 0.3], [XS, PT, ZC], M.tile);
  span(pf, [-XS, PT - 0.05, PE], [XS, PT, PE + 0.15], M.coping);
  span(pf, [-XS, PT - 0.05, PE + 0.15], [XS, PT + 0.005, PE + 0.3], M.amber);
  // A bench against the front at the right end, out of everyone's way.
  for (const bx of [5.5]) {
    span(pf, [bx, PT + 0.42, 3.3], [bx + 1.4, PT + 0.48, 3.7], M.bench);
    span(pf, [bx, PT + 0.48, 3.64], [bx + 1.4, PT + 0.9, 3.7], M.bench);
    for (const x of [bx + 0.1, bx + 1.3]) span(pf, [x - 0.04, PT, 3.35], [x + 0.04, PT + 0.42, 3.65], M.dark);
  }
  merge(pf);

  // 8. ESCALATORS: an up and a down escalator side by side, from the platform up to the entrance.
  // The truss, balustrades and landing plates are fixed; the steps are separate so they can move.
  const es = node("escalators", root);
  const SIN = Math.sin(Math.PI / 6);
  const COS = Math.cos(Math.PI / 6);
  const off = (z, y, o) => [y + COS * o, z - SIN * o]; // o: distance up, out of the incline
  const steps = [];
  for (const [xc, dir, id] of [[XU, 1, "u"], [XD, -1, "d"]]) {
    const inc = (o, w, h, m, x) => {
      const [ya, za] = off(ZB0, WY, o);
      const [yb, zb] = off(ZT0, SY, o);
      beam(es, [x, ya, za], [x, yb, zb], w, m, h);
    };
    inc(-0.75, 1.3, 0.7, M.steel, xc); // truss
    for (const sd of [-1, 1]) {
      const x = xc + sd * 0.58;
      inc(0.5, 0.04, 0.78, M.glass, x); // glass balustrade
      inc(1.0, 0.1, 0.08, M.rubber, x); // handrail
      inc(0.1, 0.06, 0.16, M.steel, xc + sd * 0.53); // skirt
      for (const [z0, z1, y] of [[ZB0 - F - 0.7, ZB0, WY], [ZT0, ZT0 + F + 0.7, SY]]) {
        span(es, [x - 0.02, y + 0.05, z0], [x + 0.02, y + 0.95, z1], M.glass);
        span(es, [x - 0.05, y + 0.95, z0], [x + 0.05, y + 1.05, z1], M.rubber);
        span(es, [xc + sd * 0.53 - 0.03, y, z0], [xc + sd * 0.53 + 0.03, y + 0.16, z1], M.steel);
      }
      span(es, [x - 0.05, WY, ZB0 - F - 0.8], [x + 0.05, WY + 1.05, ZB0 - F - 0.65], M.rubber);
      span(es, [x - 0.05, SY, ZT0 + F + 0.65], [x + 0.05, SY + 1.05, ZT0 + F + 0.8], M.rubber);
    }
    // The chain of steps (at rest they sit where the clip starts).
    for (let k = 0; k < NSTEP; k++) {
      const name = `esc_${id}_step${k}`;
      const u = UMIN + k * TR;
      const g = node(name, es, xc, stepTop(u), u);
      span(g, [-0.5, -2 * TR * TAN, 0.02], [0.5, 0, TR - 0.02], M.tread);
      span(g, [-0.5, -0.05, 0.02], [0.5, 0, 0.06], M.amber);
      steps.push({ name, k, dir, xc });
    }
  }
  // Landing (comb) plates, bottom and top, across both escalators.
  span(es, [EX0, PT, COMB0[0]], [EX1, WY, COMB0[1]], M.steel);
  span(es, [EX0, 0, COMB1[0]], [EX1, SY, COMB1[1]], M.steel);
  span(es, [EX0, WY, COMB0[1] - 0.1], [EX1, WY + 0.01, COMB0[1]], M.amber);
  span(es, [EX0, SY, COMB1[0]], [EX1, SY + 0.01, COMB1[0] + 0.1], M.amber);
  merge(es);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root, 0, -4, 0);
  life.scale.setScalar(0);
  const L = node("metro_life", life, 0, 4, 0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // Moving escalator steps: two steps a second; hidden while under the landing plates.
  for (const s of steps) {
    const u = (t) => UMIN + mod(s.k + s.dir * 2 * t, NSTEP) * TR;
    tracks.push(track(s.name, "position", DUR, (t) => [s.xc, stepTop(u(t)), u(t)], 15));
    tracks.push(track(s.name, "scale", DUR, (t) => (u(t) < UMIN + 0.1 || u(t) > ZT0 + F - 0.1 ? 0 : 1), 15));
  }

  // The street over the station: road, pavements, kerbs, centre line, lamps.
  const st = node("street", L);
  span(st, [-XE, 0, -5.4], [XE, SY, 0.6], M.asphalt);
  span(st, [-XE, 0, ZBK], [XE, SY, -5.4], M.pave);
  span(st, [-XE, 0, 0.6], [XE, SY, ZC], M.pave);
  for (const z of [-5.4, 0.6]) span(st, [-XE, SY, z - 0.1], [XE, SY + 0.12, z + 0.1], M.kerb);
  for (let x = -XE + 0.5; x < XE - 1; x += 3) span(st, [x, SY, -2.45], [x + 1.5, SY + 0.005, -2.35], M.stripe);
  for (const x of [-7, 0, 7]) {
    pipe(st, [[x, SY, -6.6], [x, 4.2, -6.6], [x, 4.2, -6.0]], 0.07, M.dark);
    box(st, 0.3, 0.12, 0.4, M.lit, x, 4.12, -5.95);
  }

  // The train: two cars. It is cut into thin slices along x so it can slide in and out of the
  // tunnel mouths at the model's ends (each slice shows only while it is inside the model).
  const train = node("train", L, trainX(0), 0, 0);
  const SL = 0.4;
  const X0 = -6.8;
  const slices = [];
  for (let k = 0; k < 34; k++) slices.push(node(`train_s${k}`, train, X0 + SL * (k + 0.5), 0, 0));
  const tspan = (a, b, m) => {
    const lo = Math.min(a[0], b[0]);
    const hi = Math.max(a[0], b[0]);
    slices.forEach((s, k) => {
      const s0 = Math.max(lo, X0 + SL * k);
      const s1 = Math.min(hi, X0 + SL * (k + 1));
      if (s1 - s0 > 1e-4) span(s, [s0 - s.position.x, a[1], a[2]], [s1 - s.position.x, b[1], b[2]], m);
    });
  };
  const sliceAt = (x) => slices[Math.max(0, Math.min(slices.length - 1, Math.floor((x - X0) / SL)))];
  const tpanel = (c, t, a, b, y0, y1, m, holes) => {
    const cuts = [a, b, ...holes.flatMap((h) => [h[0], h[1]])].sort((p, q) => p - q);
    for (let i = 0; i < cuts.length - 1; i++) {
      const mid = (cuts[i] + cuts[i + 1]) / 2;
      const h = holes.find((q) => mid > q[0] && mid < q[1]);
      const put = (v0, v1) => v1 - v0 > 1e-3 && tspan([cuts[i], v0, c - t / 2], [cuts[i + 1], v1, c + t / 2], m);
      if (!h) put(y0, y1);
      else {
        put(y0, h[2]);
        put(h[3], y1);
      }
    }
  };
  const W = 1.35; // half-width of the car body
  const doors = [];
  for (const cx of [-3.4, 3.4]) {
    const ds = [cx - 1.6, cx + 1.6];
    doors.push(...ds);
    const wins = [[cx - 2.95, cx - 2.45, PT + 0.95, PT + 1.9], [cx - 0.8, cx + 0.8, PT + 0.95, PT + 1.9], [cx + 2.45, cx + 2.95, PT + 0.95, PT + 1.9]];
    const dholes = ds.map((d) => [d - 0.6, d + 0.6, PT, PT + 2.0]);
    tspan([cx - 3.2, PT - 0.3, TZ - W + 0.05], [cx + 3.2, PT, TZ + W - 0.05], M.under);
    tpanel(TZ + W - 0.04, 0.08, cx - 3.2, cx + 3.2, PT - 0.3, PT + 2.3, M.body, [...dholes, ...wins]);
    tpanel(TZ - W + 0.04, 0.08, cx - 3.2, cx + 3.2, PT - 0.3, PT + 2.3, M.body, wins);
    for (const w of wins) for (const z of [TZ + W - 0.04, TZ - W + 0.04]) tspan([w[0], w[2], z - 0.01], [w[1], w[3], z + 0.01], M.glass);
    tpanel(TZ + W + 0.005, 0.01, cx - 3.2, cx + 3.2, PT + 0.55, PT + 0.75, M.band, dholes);
    tspan([cx - 3.2, PT + 0.55, TZ - W - 0.005], [cx + 3.2, PT + 0.75, TZ - W + 0.005], M.band);
    tspan([cx - 3.2, PT + 2.3, TZ - W], [cx + 3.2, PT + 2.42, TZ + W], M.body);
    tspan([cx - 3.0, PT + 2.42, TZ - 1.0], [cx + 3.0, PT + 2.52, TZ + 1.0], M.steel);
    tspan([cx - 2.8, PT + 2.2, TZ - 0.15], [cx + 2.8, PT + 2.3, TZ + 0.15], M.lit);
    // Bogies: frame, four wheels on the rails, and the collector shoe that slides on the power rail.
    for (const bx of [cx - 2.2, cx + 2.2]) {
      tspan([bx - 1.0, RT + 0.3, TZ - 0.55], [bx + 1.0, PT - 0.3, TZ + 0.55], M.under);
      for (const sd of [-1, 1]) tspan([bx - 1.0, RT + 0.3, TZ + sd * 0.95 - 0.06], [bx + 1.0, PT - 0.3, TZ + sd * 0.95 + 0.06], M.under);
      for (const wx of [bx - 0.7, bx + 0.7]) for (const sd of [-1, 1]) {
        const s = sliceAt(wx);
        cyl(s, 0.4, 0.12, M.rubber, wx - s.position.x, RT + 0.4, TZ + sd * (GAUGE / 2 + 0.03), "z", 8);
      }
      tspan([bx - 0.15, PTOP, PZ - 0.08], [bx + 0.15, PTOP + 0.1, TZ - 0.95], M.dark);
    }
  }
  // Car ends: driving cabs at the outer ends, a gangway between the cars.
  for (const [x0, x1, lamp] of [[-6.6, -6.75, M.tail], [6.6, 6.75, M.head]]) {
    tspan([x0, PT - 0.3, TZ - W + 0.1], [x1, PT + 2.35, TZ + W - 0.1], M.body);
    const xo = x1 + Math.sign(x1) * 0.01;
    tspan([x1, PT + 1.0, TZ - 1.0], [xo, PT + 1.9, TZ + 1.0], M.screen);
    for (const sd of [-1, 1]) tspan([x1, PT + 0.3, TZ + sd * 0.9 - 0.15], [xo, PT + 0.5, TZ + sd * 0.9 + 0.15], lamp);
  }
  for (const x of [-6.6, -0.2, 0.2, 6.6]) tspan([x - 0.04, PT, TZ - W + 0.05], [x + 0.04, PT + 2.3, TZ + W - 0.05], M.body);
  tspan([-0.2, PT, TZ - 0.9], [0.2, PT + 2.1, TZ + 0.9], M.rubber);
  tracks.push(track("train", "position", DUR, (t) => [trainX(t), 0, 0], 30));
  for (const s of slices) tracks.push(track(s.name, "scale", DUR, (t) => [clamp01((XE - Math.abs(trainX(t) + s.position.x)) / SL + 0.5), 1, 1], 30));
  // Door leaves slide open along the outside of the car.
  doors.forEach((d, i) => {
    for (const sd of [-1, 1]) {
      const name = `tdoor_${i}${sd > 0 ? "R" : "L"}`;
      const g = node(name, train, d + sd * 0.3, 0, 0);
      box(g, 0.6, 2.0, 0.05, M.band, 0, PT + 1.0, TZ + W + 0.04);
      box(g, 0.36, 0.7, 0.02, M.glass, 0, PT + 1.4, TZ + W + 0.075);
      const x = (t) => d + sd * (0.3 + 0.62 * doorOpen(t));
      tracks.push(track(name, "position", DUR, (t) => [x(t), 0, 0], 30));
      tracks.push(track(name, "scale", DUR, (t) => [clamp01((XE - Math.abs(trainX(t) + x(t))) / SL + 0.5), 1, 1], 30));
    }
  });

  // Electricity: the power rail is always live; arrows run along it all the time.
  const pw = node("power_flow", L);
  tracks.push(...arrowStream("power_a", pw, [[-XE + 0.3, -5.75, PZ - 0.05], [XE - 0.3, -5.75, PZ - 0.05]], 10, 6, DUR, M.load, 0.3));
  // Which way each escalator runs: arrows above the outer handrails.
  const ea = node("esc_flow", L);
  const rail = (z) => stepTop(z) + 1.45;
  const upPts = [ZB0 - 0.6, ZB0, ZT0, ZT0 + 0.6].map((z) => [XU - 0.62, rail(z), z]);
  tracks.push(...arrowStream("escup_a", ea, upPts, 4, 6, DUR, M.load, 0.4));
  tracks.push(...arrowStream("escdn_a", ea, [...upPts].reverse().map((p) => [XD + 0.62, p[1], p[2]]), 4, 6, DUR, M.load, 0.4));

  // Passengers. Up escalator: step on at back edge ZB0 - TR, off at ZT0. Down: on at ZT0, off at ZB0 - TR.
  const pax = node("pax", L);
  const ON = ZB0 - TR;
  const lattice = (t) => Math.ceil(t * 2 - 1e-6) / 2; // a step passes every half second
  const people = [];
  const add = (name, look, path, T0) => {
    person(name, pax, look);
    const r = looped(path, T0);
    const ts = walker(name, r, DUR).filter((tr) => tr.name !== `${name}.scale`);
    ts.push(track(name, "scale", DUR, (t) => shown(r.pos(t)[0])));
    tracks.push(...ts);
    people.push({ name, r });
  };
  // Getting off at the two left doors: [name, look, inside x, inside z, starts moving, door x].
  const offs = [
    ["a1", { shirt: "#c8693a", pants: "#2b2b35", skin: 1, hair: "#1c1410" }, -5.0, -2.55, 8.5, -5.0],
    ["a3", { shirt: "#7a4a8a", pants: "#3d5a80", skin: 2, hair: "#6b4428", h: 1.65 }, -4.3, -3.1, 9.0, -5.0],
    ["a2", { shirt: "#5a8a5a", pants: "#2b2b35", skin: 0, hair: "#2b2118", hat: "#3d5a80" }, -1.8, -2.55, 8.7, -1.8],
  ];
  const lastUp = (COMB0[1] - 0.4 - ON - TR / 2) * -1; // from the wait spot on the bottom plate to the step
  for (const [name, look, ix, iz, go, dx] of offs) {
    const T0 = 2.0;
    const p = new Path(T0, [trainX(T0) + ix, WY, iz], 0).ride(go, 0);
    if (ix !== dx) p.to([dx, WY, -2.55]);
    p.to([dx, WY, -0.6]).to([XU, WY, -0.6]).to([XU, WY, COMB0[1] - 0.4]);
    const tOn = lattice(p.end[0] + Math.abs(lastUp) / WALK);
    p.wait(tOn - Math.abs(lastUp) / WALK, 0).to([XU, WY, ON + TR / 2]);
    p.escalator(ON, ZT0).to([XU, SY, COMB1[1] + 0.3]).to([-XE - 0.2, SY, COMB1[1] + 0.3]).wait(T0 + DUR);
    add(name, look, p, T0);
  }
  // Getting on at the two right doors: [name, look, step-off time at the bottom, wait x, board time, door x, inside x].
  const ons = [
    ["b1", { shirt: "#c84a3a", pants: "#5a5852", skin: 2, hair: "#1c1410", hat: "#E6E0D2" }, 5.0, 4.0, 12.8, 5.0, 5.6],
    ["b2", { shirt: "#3d5a80", pants: "#2b2b35", skin: 0, hair: "#6b4428" }, 6.0, 2.8, 12.8, 1.8, 1.2],
    ["b3", { shirt: "#ffcc22", pants: "#3d5a80", skin: 3, hair: "#2b2118", h: 1.6 }, 7.0, 0.8, 14.0, 1.8, 2.4],
  ];
  const ride = (ZT0 - ON) / VSTEP;
  const topWait = COMB1[0] + 0.9; // waiting spot on the top plate
  const lastDn = topWait - (ZT0 + TR / 2);
  const lane = PLAZA.z1 - 0.5; // walking in along the back of the entrance
  for (const [name, look, tb, sx, board, dx, ix] of ons) {
    const T0 = 23.5;
    const tOn = tb + DUR - ride;
    const walkIn = (Math.abs(-XE - 0.2 - XD) + (lane - topWait)) / WALK;
    const p = new Path(T0, [-XE - 0.2, SY, lane], Math.PI / 2).wait(tOn - lastDn / WALK - walkIn - 0.3, Math.PI / 2);
    p.to([XD, SY, lane]).to([XD, SY, topWait]).wait(tOn - lastDn / WALK, Math.PI).to([XD, SY, ZT0 + TR / 2]);
    p.escalator(ZT0, ON).to([XD, WY, 0.7]).to([sx, WY, 0.7]).to([sx, WY, 0.2]);
    p.wait(board + DUR, Math.PI).to([dx, WY, -0.3]).to([dx, WY, -2.3]).to([ix, WY, -3.0]).wait(p.end[0] + 0.3, 0).ride(T0 + DUR, 0);
    add(name, look, p, T0);
  }

  // Cars on the street: two lanes in opposite directions, each car hidden past the model's ends.
  const cars = [["car_a", "#c8693a", 1, -0.9, 0], ["car_b", "#3d5a80", 1, -0.9, 0.5], ["car_c", "#e6e0d2", -1, -3.9, 0.25], ["car_d", "#5a8a5a", -1, -3.9, 0.75]];
  const LAP = 12;
  const RUN = 26;
  for (const [name, color, dir, z, ph] of cars) {
    const v = vehicle(name, L, "car", color);
    const f = (t) => mod(t / LAP + ph, 1);
    const x = (t) => dir * (-RUN / 2 + f(t) * RUN);
    v.position.set(x(0), SY, z);
    tracks.push(track(name, "position", DUR, (t) => [x(t), SY, z], 20));
    tracks.push(track(name, "rotation", DUR, () => [0, (dir * Math.PI) / 2, 0], 4));
    tracks.push(track(name, "scale", DUR, (t) => clamp01((10.6 - Math.abs(x(t))) / 2), 20));
    const turns = Math.round(RUN / (2 * Math.PI * v.userData.wheel));
    for (let k = 0; k < 4; k++) tracks.push(track(`${name}_w${k}`, "rotation", DUR, (t) => [f(t) * turns * Math.PI * 2, 0, 0], 20));
  }

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  scene.userData.people = people; // for checks
  return { scene, animations: [clip] };
}

export const METRO = {
  id: "metro",
  world: "yard",
  build: buildMetro,
  clip: "how_it_works",
  available: true,
  display: 5.8,
  views: { explore: [2.6, 2.6, 6.0], how: [0.3, 1.9, 5.0], build: [6.5, 8.0, 10.5] },
  parts: ["excavation", "tunnel_rings", "track_bed", "rails", "power_rail", "station_box", "platforms", "escalators"],
  steps: [["excavation"], ["tunnel_rings"], ["track_bed"], ["rails"], ["power_rail"], ["station_box"], ["platforms"], ["escalators"]],
  tutorial: { parts: 8, tools: 5, steps: 6 },
};
