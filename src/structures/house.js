// HOUSE: a two-storey timber-frame house on strip footings, built in its real order, one node per
// layer. The front wall is left as open framing (a cutaway) so the family inside can be seen.
// Units are metres; +z is the front. How It Works (24 s loop): the roof's weight flows down the
// walls into the footings and the ground (lime arrows), and the family's lights come on room by room.
import * as THREE from "three";
import { arrowStream, beam, box, cyl, holedPanel, mat, merge, node, onBetween, person, pipe, prism, route, span, track, walker } from "./sk.js";

const X0 = -3.85;
const X1 = 3.85;
const Z0 = -2.85;
const Z1 = 2.85;
const SLAB = 0.3; // slab top
const PLATE = 3.0; // ground storey top plate
const DECK = 3.27; // upper floor deck top
const EAVE = 5.9; // upper storey top plate
const RIDGE = 7.9;
const OVER = 0.4; // eave overhang
const DUR = 24;

// Openings: [from, to, yBottom, yTop] along the wall.
const HOLES = {
  back: [[-2.3, -1.0, 1.3, 2.3], [1.5, 2.7, 1.3, 2.3], [-2.6, -1.4, 4.2, 5.2], [1.4, 2.6, 4.2, 5.2]],
  right: [[-1.0, 1.0, 1.1, 2.3], [-0.7, 0.7, 4.2, 5.2]],
  left: [[0.4, 1.4, SLAB, 2.4], [-0.6, 0.6, 4.2, 5.2]],
};
const STAIR = { x0: -3.2, x1: -0.4, z0: 1.6, z1: 2.5, n: 14 }; // rises toward +x
const HOLE = { x0: -3.0, x1: -0.4, z0: 1.5, z1: 2.6 }; // opening in the upper floor

export function buildHouse() {
  const scene = new THREE.Group();
  const root = node("house", scene);
  const M = {
    dirt: mat("#4a3a2a", { noise: 10 }),
    topsoil: mat("#3a2e22", { noise: 10 }),
    concrete: mat("#9a958c", { noise: 7 }),
    slab: mat("#b5afa4", { noise: 6 }),
    timber: mat("#c9a46a", { noise: 7 }),
    osb: mat("#b39a6a", { noise: 12 }),
    tile: mat("#6e3a2e", { noise: 8, line: "#552a20", every: 4 }),
    ridge: mat("#4a2a22", { noise: 5 }),
    frame: mat("#E6E0D2", { noise: 3 }),
    glass: mat("#a9c6d0", { noise: 2, glass: 0.35 }),
    door: mat("#6b4a2e", { noise: 6 }),
    copper: mat("#b8733a", { noise: 4 }),
    drain: mat("#8c8f94", { noise: 4 }),
    wire: mat("#d9a23a", { noise: 2 }),
    box: mat("#7E766C", { noise: 4 }),
    plaster: mat("#d8d0c0", { noise: 4 }),
    render: mat("#c9bfae", { noise: 6 }),
    wood: mat("#8B6B4A", { noise: 8, line: "#74573a", every: 4 }),
    carpet: mat("#5a6a7a", { noise: 6 }),
    white: mat("#E6E0D2", { noise: 3 }),
    worktop: mat("#3A3834", { noise: 4 }),
    steel: mat("#B3AA9D", { noise: 4 }),
    char: mat("#24242c", { noise: 3 }),
    sofa: mat("#3d5a80", { noise: 6 }),
    blanket: mat("#7a8aa0", { noise: 6 }),
    rug: mat("#7a4a24", { noise: 8 }),
    lit: mat("#ffd27a", { plain: true, glow: "#ffb84d" }),
    load: mat("#39FF14", { plain: true, glow: "#39FF14" }),
  };

  // 1. EXCAVATION: the ground, dug out along the footprint for the footing trenches. The front
  // face is cut away so the footing can be seen in section.
  const ex = node("excavation", root);
  span(ex, [-5.5, -1.2, -4], [5.5, -0.6, 3.0], M.dirt);
  span(ex, [-5.5, -0.6, -4], [5.5, 0, -3.0], M.dirt);
  span(ex, [-5.5, -0.6, -3.0], [-4.0, 0, 3.0], M.dirt);
  span(ex, [4.0, -0.6, -3.0], [5.5, 0, 3.0], M.dirt);
  span(ex, [-3.4, -0.6, -2.4], [3.4, 0, 2.4], M.dirt);
  for (const [a, b] of [[[-5.5, -0.06, -4], [5.5, 0.0, -3.0]], [[-5.5, -0.06, -3.0], [-4.0, 0.0, 3.0]], [[4.0, -0.06, -3.0], [5.5, 0.0, 3.0]], [[-3.4, -0.06, -2.4], [3.4, 0.0, 2.4]]]) {
    span(ex, [a[0], a[1] + 0.005, a[2]], [b[0], b[1] + 0.01, b[2]], M.topsoil);
  }
  merge(ex);

  // 2. FOOTINGS: concrete strips in the trenches with a short wall up to the slab.
  const ft = node("footings", root);
  const ring = (w, y0, y1, m) => {
    span(ft, [-4.0 + (0.6 - w) / 2, y0, 2.7 - w / 2], [4.0 - (0.6 - w) / 2, y1, 2.7 + w / 2], m);
    span(ft, [-4.0 + (0.6 - w) / 2, y0, -2.7 - w / 2], [4.0 - (0.6 - w) / 2, y1, -2.7 + w / 2], m);
    span(ft, [-3.7 - w / 2, y0, -2.7 + w / 2], [-3.7 + w / 2, y1, 2.7 - w / 2], m);
    span(ft, [3.7 - w / 2, y0, -2.7 + w / 2], [3.7 + w / 2, y1, 2.7 - w / 2], m);
  };
  ring(0.6, -0.6, -0.25, M.concrete);
  ring(0.3, -0.25, 0.15, M.concrete);
  merge(ft);

  // 3. FLOOR SLAB.
  const sl = node("slab", root);
  span(sl, [X0, 0.15, Z0], [X1, SLAB, Z1], M.slab);
  merge(sl);

  // 4. WALL FRAME: studs every 0.6 m with plates, headers over openings, the upper floor platform,
  // and board sheathing on the three outer walls (the front stays open: the cutaway).
  const wf = node("wall_frame", root);
  const stud = (axis, c, u, y0, y1) =>
    axis === "x" ? span(wf, [u - 0.05, y0, c - 0.05], [u + 0.05, y1, c + 0.05], M.timber) : span(wf, [c - 0.05, y0, u - 0.05], [c + 0.05, y1, u + 0.05], M.timber);
  const along = (axis, c, u0, u1, y0, y1) =>
    axis === "x" ? span(wf, [u0, y0, c - 0.05], [u1, y1, c + 0.05], M.timber) : span(wf, [c - 0.05, y0, u0], [c + 0.05, y1, u1], M.timber);
  function frameWall(axis, c, a, b, y0, y1, holes) {
    along(axis, c, a, b, y0, y0 + 0.1);
    along(axis, c, a, b, y1 - 0.1, y1);
    const inHole = (u) => holes.find((h) => u > h[0] - 0.12 && u < h[1] + 0.12);
    const us = [];
    for (let u = a + 0.05; u < b - 0.05; u += 0.6) us.push(u);
    us.push(b - 0.05);
    for (const u of us) if (!inHole(u)) stud(axis, c, u, y0 + 0.1, y1 - 0.1);
    for (const h of holes) {
      if (h[3] < y0 || h[2] > y1) continue;
      stud(axis, c, h[0] - 0.05, y0 + 0.1, y1 - 0.1);
      stud(axis, c, h[1] + 0.05, y0 + 0.1, y1 - 0.1);
      along(axis, c, h[0], h[1], h[3], Math.min(y1 - 0.1, h[3] + 0.2));
      if (h[2] > y0 + 0.2) along(axis, c, h[0], h[1], h[2] - 0.1, h[2]);
    }
  }
  for (const [y0, y1] of [[SLAB, PLATE], [DECK, EAVE]]) {
    const pick = (hs) => hs.filter((h) => h[2] < y1 && h[3] > y0);
    frameWall("x", Z0 + 0.05, X0, X1, y0, y1, pick(HOLES.back));
    frameWall("x", Z1 - 0.05, X0, X1, y0, y1, []);
    frameWall("z", X0 + 0.05, Z0 + 0.1, Z1 - 0.1, y0, y1, pick(HOLES.left));
    frameWall("z", X1 - 0.05, Z0 + 0.1, Z1 - 0.1, y0, y1, pick(HOLES.right));
  }
  // Upper floor: rim joists, joists every 0.6 m (trimmed round the stair opening), and the deck.
  along("x", Z0 + 0.15, X0 + 0.1, X1 - 0.1, PLATE, DECK - 0.05);
  along("x", Z1 - 0.15, X0 + 0.1, X1 - 0.1, PLATE, DECK - 0.05);
  for (let x = X0 + 0.3; x < X1 - 0.1; x += 0.6) {
    const z1 = x > HOLE.x0 - 0.05 && x < HOLE.x1 + 0.05 ? HOLE.z0 : Z1 - 0.2;
    span(wf, [x - 0.04, PLATE, Z0 + 0.2], [x + 0.04, DECK - 0.05, z1], M.timber);
  }
  span(wf, [HOLE.x0, PLATE, HOLE.z0 - 0.08], [HOLE.x1, DECK - 0.05, HOLE.z0], M.timber);
  const deck = (a, b) => span(wf, [a[0], DECK - 0.05, a[1]], [b[0], DECK, b[1]], M.osb);
  deck([X0, Z0], [X1, HOLE.z0]);
  deck([X0, HOLE.z1], [X1, Z1]);
  deck([X0, HOLE.z0], [HOLE.x0, HOLE.z1]);
  deck([HOLE.x1, HOLE.z0], [X1, HOLE.z1]);
  // Sheathing outside the frame.
  holedPanel(wf, "x", Z0 - 0.02, X0 - 0.04, X1 + 0.04, SLAB, EAVE, 0.04, M.osb, HOLES.back);
  holedPanel(wf, "z", X0 - 0.02, Z0, Z1, SLAB, EAVE, 0.04, M.osb, HOLES.left);
  holedPanel(wf, "z", X1 + 0.02, Z0, Z1, SLAB, EAVE, 0.04, M.osb, HOLES.right);
  merge(wf);

  // 5. ROOF TRUSSES: triangles every ~0.6 m, resting on the front and back walls, and a ridge board.
  const rt = node("roof_trusses", root);
  const ZE = Z1 + OVER - 0.2;
  for (let i = 0; i < 14; i++) {
    const x = X0 + 0.1 + (i * (X1 - X0 - 0.2)) / 13;
    beam(rt, [x, EAVE + 0.05, -ZE], [x, EAVE + 0.05, ZE], 0.08, M.timber, 0.14);
    beam(rt, [x, EAVE + 0.02, -ZE], [x, RIDGE, 0], 0.08, M.timber, 0.14);
    beam(rt, [x, EAVE + 0.02, ZE], [x, RIDGE, 0], 0.08, M.timber, 0.14);
    beam(rt, [x, EAVE + 0.1, 0], [x, RIDGE - 0.05, 0], 0.08, M.timber, 0.12);
    beam(rt, [x, EAVE + 0.1, 0], [x, (EAVE + RIDGE) / 2, -ZE / 2], 0.08, M.timber, 0.1);
    beam(rt, [x, EAVE + 0.1, 0], [x, (EAVE + RIDGE) / 2, ZE / 2], 0.08, M.timber, 0.1);
  }
  span(rt, [X0 - 0.1, RIDGE - 0.12, -0.04], [X1 + 0.1, RIDGE + 0.06, 0.04], M.timber);
  merge(rt);

  // 6. ROOF COVERING: boards and tiles on both slopes, a ridge cap, and the gable ends.
  const rc = node("roof_covering", root);
  const slope = new THREE.Vector2(ZE, EAVE + 0.02 - RIDGE).normalize(); // down the front slope (z, y)
  const nrm = new THREE.Vector2(-slope.y, slope.x); // out of the roof
  for (const s of [1, -1]) {
    const lift = 0.13;
    const a = [0, RIDGE + nrm.y * lift, s * (nrm.x * lift)];
    const b = [0, EAVE + 0.02 + nrm.y * lift + slope.y * 0.2, s * (ZE + nrm.x * lift + slope.x * 0.2)];
    beam(rc, a, b, X1 - X0 + 0.5, M.tile, 0.08);
  }
  span(rc, [X0 - 0.25, RIDGE + 0.05, -0.18], [X1 + 0.25, RIDGE + 0.22, 0.18], M.ridge);
  for (const x of [X0 - 0.02, X1 + 0.02]) prism(rc, [[-Z1, EAVE], [Z1, EAVE], [0, RIDGE - 0.1]], 0.04, M.render, x, 0, 0, Math.PI / 2);
  merge(rc);

  // 7. WINDOWS AND DOORS: frames, glass and sills in each opening; the side door.
  const wd = node("windows_doors", root);
  const opening = (axis, c, h, out, door = false) => {
    const [u0, u1, y0, y1] = h;
    const put = (a, b, m) => (axis === "x" ? span(wd, [a[0], a[1], c + a[2]], [b[0], b[1], c + b[2]], m) : span(wd, [c + a[2], a[1], a[0]], [c + b[2], b[1], b[0]], m));
    const t = 0.07;
    put([u0, y0, -0.06], [u0 + t, y1, 0.06], M.frame);
    put([u1 - t, y0, -0.06], [u1, y1, 0.06], M.frame);
    put([u0, y1 - t, -0.06], [u1, y1, 0.06], M.frame);
    if (door) {
      put([u0 + t, y0, -0.03], [u1 - t, y1 - t, 0.03], M.door);
      put([u1 - 0.22, y0 + 1.0, out * 0.04], [u1 - 0.14, y0 + 1.08, out * 0.09], M.steel);
    } else {
      put([u0, y0, -0.06], [u1, y0 + t, 0.06], M.frame);
      put([(u0 + u1) / 2 - 0.03, y0, -0.04], [(u0 + u1) / 2 + 0.03, y1, 0.04], M.frame);
      put([u0 + t, y0 + t, -0.01], [u1 - t, y1 - t, 0.01], M.glass);
      put([u0 - 0.05, y0 - 0.05, -0.02], [u1 + 0.05, y0, out * 0.14], M.frame);
    }
  };
  for (const h of HOLES.back) opening("x", Z0 - 0.02, h, -1);
  for (const h of HOLES.right) opening("z", X1 + 0.02, h, 1);
  HOLES.left.forEach((h, i) => opening("z", X0 - 0.02, h, -1, i === 0));
  merge(wd);

  // 8. PIPES AND WIRING: water in and up to the kitchen and bathroom, the drain out, and cables
  // from the fuse box to the lights.
  const sv = node("services", root);
  pipe(sv, [[-1.6, -0.9, -2.55], [-1.6, 0.95, -2.55], [-1.6, 0.95, -2.35]], 0.035, M.copper);
  pipe(sv, [[-1.6, 0.6, -2.55], [-3.45, 0.6, -2.55], [-3.45, 4.0, -2.55], [-3.45, 4.0, -2.3]], 0.03, M.copper);
  pipe(sv, [[-1.35, 0.85, -2.45], [-1.35, 0.5, -2.62], [-1.35, -1.0, -2.62]], 0.055, M.drain);
  pipe(sv, [[-3.25, 3.95, -2.62], [-3.25, 0.6, -2.62]], 0.05, M.drain);
  span(sv, [-3.78, 1.3, -1.9], [-3.7, 1.9, -1.4], M.box);
  span(sv, [-3.98, 1.2, -2.1], [-3.9, 1.6, -1.8], M.box);
  const lamps = [[-1.8, -1.2, 0], [2.0, -0.6, 0], [-1.0, 1.0, 1], [2.0, -0.4, 1]];
  for (const [x, z, f] of lamps) {
    const top = f ? EAVE - 0.12 : PLATE - 0.05;
    pipe(sv, [[-3.74, 1.85, -1.65], [-3.74, top, -1.65], [x, top, -1.65], [x, top, z]], 0.018, M.wire);
  }
  for (const [x, z] of [[1.0, -2.73], [-0.4, -2.73]]) {
    span(sv, [x - 0.06, 0.45, z], [x + 0.06, 0.57, z + 0.04], M.white);
    pipe(sv, [[x, 0.57, z], [x, PLATE - 0.05, z]], 0.015, M.wire);
  }
  merge(sv);

  // 9. FINISHES: render outside, plaster inside, floors, the stairs, kitchen, sofa, bed and lamps.
  const fi = node("finishes", root);
  holedPanel(fi, "x", Z0 - 0.07, X0 - 0.09, X1 + 0.09, SLAB, EAVE, 0.05, M.render, HOLES.back);
  holedPanel(fi, "z", X0 - 0.07, Z0 - 0.09, Z1, SLAB, EAVE, 0.05, M.render, HOLES.left);
  holedPanel(fi, "z", X1 + 0.07, Z0 - 0.09, Z1, SLAB, EAVE, 0.05, M.render, HOLES.right);
  for (const [y0, y1] of [[SLAB, PLATE], [DECK, EAVE]]) {
    const pick = (hs) => hs.filter((h) => h[2] < y1 && h[3] > y0);
    holedPanel(fi, "x", Z0 + 0.12, X0 + 0.1, X1 - 0.1, y0, y1, 0.03, M.plaster, pick(HOLES.back));
    holedPanel(fi, "z", X0 + 0.12, Z0 + 0.13, Z1 - 0.1, y0, y1, 0.03, M.plaster, pick(HOLES.left));
    holedPanel(fi, "z", X1 - 0.12, Z0 + 0.13, Z1 - 0.1, y0, y1, 0.03, M.plaster, pick(HOLES.right));
  }
  span(fi, [X0 + 0.1, SLAB, Z0 + 0.1], [X1 - 0.1, SLAB + 0.03, Z1 - 0.05], M.wood);
  const carpet = (a, b) => span(fi, [a[0], DECK, a[1]], [b[0], DECK + 0.03, b[1]], M.carpet);
  carpet([X0 + 0.1, Z0 + 0.1], [X1 - 0.1, HOLE.z0]);
  carpet([X0 + 0.1, HOLE.z1], [X1 - 0.1, Z1 - 0.05]);
  carpet([X0 + 0.1, HOLE.z0], [HOLE.x0, HOLE.z1]);
  carpet([HOLE.x1, HOLE.z0], [X1 - 0.1, HOLE.z1]);
  // Stairs: 14 steps from the living room up to the landing.
  const rise = (DECK + 0.03 - SLAB) / STAIR.n;
  const run = (STAIR.x1 - STAIR.x0) / STAIR.n;
  for (let i = 0; i < STAIR.n; i++) span(fi, [STAIR.x0 + i * run, SLAB, STAIR.z0], [STAIR.x0 + (i + 1) * run, SLAB + (i + 1) * rise, STAIR.z1], M.wood);
  pipe(fi, [[STAIR.x0, SLAB + 1.0, STAIR.z1 + 0.05], [STAIR.x1, DECK + 1.0, STAIR.z1 + 0.05]], 0.03, M.white);
  pipe(fi, [[HOLE.x0, DECK + 0.95, HOLE.z0 - 0.04], [HOLE.x1, DECK + 0.95, HOLE.z0 - 0.04]], 0.03, M.white);
  for (let x = HOLE.x0; x <= HOLE.x1 + 0.01; x += 0.52) pipe(fi, [[x, DECK, HOLE.z0 - 0.04], [x, DECK + 0.95, HOLE.z0 - 0.04]], 0.02, M.white);
  // Kitchen along the back wall.
  span(fi, [-2.9, SLAB, -2.73], [-0.7, 1.15, -2.13], M.white);
  span(fi, [-2.95, 1.15, -2.75], [-0.65, 1.22, -2.08], M.worktop);
  span(fi, [-1.3, 1.22, -2.6], [-0.7, 1.26, -2.15], M.char);
  cyl(fi, 0.13, 0.18, M.steel, -1.0, 1.35, -2.35, "y", 8);
  span(fi, [-1.85, 1.19, -2.6], [-1.35, 1.23, -2.2], M.steel);
  span(fi, [-3.7, SLAB, -2.75], [-3.05, 2.2, -2.1], M.white);
  // Living room: sofa, rug, coffee table.
  span(fi, [1.2, SLAB, -2.7], [3.1, 0.75, -2.3], M.sofa);
  span(fi, [1.2, SLAB, -2.3], [3.1, 0.5, -1.75], M.sofa);
  span(fi, [1.05, SLAB, -2.7], [1.25, 0.95, -1.75], M.sofa);
  span(fi, [3.05, SLAB, -2.7], [3.25, 0.95, -1.75], M.sofa);
  span(fi, [1.2, 0.75, -2.72], [3.1, 1.15, -2.45], M.sofa);
  span(fi, [0.9, SLAB + 0.03, -1.6], [3.4, SLAB + 0.05, 0.4], M.rug);
  span(fi, [1.6, SLAB, -1.2], [2.7, 0.75, -0.6], M.door);
  // Bedroom upstairs, and the bathroom basin.
  span(fi, [2.0, DECK, -2.65], [3.6, DECK + 0.45, -0.75], M.white);
  span(fi, [2.0, DECK + 0.45, -2.2], [3.6, DECK + 0.55, -0.75], M.blanket);
  span(fi, [2.1, DECK + 0.45, -2.6], [3.5, DECK + 0.6, -2.25], M.white);
  span(fi, [-3.7, DECK + 0.75, -2.65], [-3.1, 4.15, -2.2], M.white);
  // Ceiling lamps (their light is in How It Works).
  for (const [x, z, f] of lamps) {
    const top = f ? EAVE - 0.12 : PLATE - 0.05;
    cyl(fi, 0.2, 0.18, M.char, x, top - 0.28, z, "y", 6, 0.08);
    pipe(fi, [[x, top, z], [x, top - 0.2, z]], 0.015, M.char);
  }
  merge(fi);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root, 0, 1.5, 0);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // Lights, room by room: kitchen, living room, landing, bedroom; all off for a moment at the end.
  const rooms = [
    { id: "kitchen", on: 1.0, glows: [["x", Z0 + 0.2, HOLES.back[0]]], lamp: lamps[0] },
    { id: "living", on: 3.0, glows: [["x", Z0 + 0.2, HOLES.back[1]], ["z", X1 - 0.2, HOLES.right[0]]], lamp: lamps[1] },
    { id: "landing", on: 6.0, glows: [["z", X0 + 0.2, HOLES.left[1]]], lamp: lamps[2] },
    { id: "bedroom", on: 10.5, glows: [["x", Z0 + 0.2, HOLES.back[3]], ["z", X1 - 0.2, HOLES.right[1]], ["x", Z0 + 0.2, HOLES.back[2]]], lamp: lamps[3] },
  ];
  for (const r of rooms) {
    const g = node(`light_${r.id}`, life, 0, -1.5, 0);
    g.scale.setScalar(0);
    for (const [axis, c, h] of r.glows) {
      if (axis === "x") span(g, [h[0] + 0.08, h[2] + 0.08, c - 0.02], [h[1] - 0.08, h[3] - 0.08, c], M.lit);
      else span(g, [c - 0.02, h[2] + 0.08, h[0] + 0.08], [c, h[3] - 0.08, h[1] - 0.08], M.lit);
    }
    const [x, z, f] = r.lamp;
    const top = f ? EAVE - 0.12 : PLATE - 0.05;
    box(g, 0.16, 0.08, 0.16, M.lit, x, top - 0.4, z);
    span(g, [x - 0.9, (f ? DECK : SLAB) + 0.04, z - 0.9], [x + 0.9, (f ? DECK : SLAB) + 0.045, z + 0.9], mat("#ffd27a", { plain: true, glow: "#5a4010", glass: 0.35 }));
    tracks.push(track(`light_${r.id}`, "scale", DUR, (t) => Math.min(1, Math.max(0, (t - r.on) / 0.15)) * (t < DUR - 0.8 ? 1 : 0), 15));
  }

  // The load path: roof -> front and back walls -> footings -> ground.
  for (const s of [1, -1]) {
    for (const [xi, x] of [-2.4, 0, 2.4].entries()) {
      const pts = [
        [x, RIDGE + 0.45, s * 0.2],
        [x, EAVE + 0.55, s * (ZE + 0.1)],
        [x, EAVE - 0.1, s * (Z1 + 0.25)],
        [x, 0.2, s * (Z1 + 0.25)],
        [x, -0.6, s * (Z1 + 0.25)],
        [x, -1.1, s * (Z1 + 0.25)],
      ];
      const id = `load_${s > 0 ? "f" : "b"}${xi}`;
      const g = node(id, life, 0, -1.5, 0);
      tracks.push(...arrowStream(`${id}_a`, g, pts, 7, 8, DUR, M.load, 0.45));
    }
  }

  // The family: a cook in the kitchen, a reader on the sofa, a child going up and down the stairs.
  const fam = node("family", life, 0, -1.5, 0);
  person("cook", fam, { shirt: "#c8693a", pants: "#2b2b35", skin: 1, hair: "#1c1410" });
  const cookR = route([
    [0, -1.0, SLAB + 0.03, -1.75, Math.PI], [6.0, -1.0, SLAB + 0.03, -1.75], [6.8, -1.6, SLAB + 0.03, -1.75],
    [7.0, -1.6, SLAB + 0.03, -1.75, Math.PI], [10.0, -1.6, SLAB + 0.03, -1.75], [10.8, -1.0, SLAB + 0.03, -1.75],
    [11.0, -1.0, SLAB + 0.03, -1.75, Math.PI], [15.0, -1.0, SLAB + 0.03, -1.75], [16.6, -2.55, SLAB + 0.03, -1.55],
    [16.8, -2.55, SLAB + 0.03, -1.55, -Math.PI / 2], [18.6, -2.55, SLAB + 0.03, -1.55], [20.2, -1.0, SLAB + 0.03, -1.75],
    [20.4, -1.0, SLAB + 0.03, -1.75, Math.PI], [DUR, -1.0, SLAB + 0.03, -1.75],
  ], Math.PI);
  const cookTracks = walker("cook", cookR, DUR).filter((tr) => !tr.name.startsWith("cook_armR"));
  const atStove = (t) => (t < 6 || (t > 11 && t < 15) || t > 20.4 ? 1 : 0);
  cookTracks.push(track("cook_armR", "rotation", DUR, (t) => {
    const k = atStove(t);
    const w = cookR.walking(t) ? Math.sin(t * 9) * 0.4 : 0;
    return [-1.0 * k + w + (1 - k) * (t > 7 && t < 10 ? -0.8 + Math.sin(t * 6) * 0.2 : 0), 0, k * Math.sin(t * 4) * 0.35];
  }));
  tracks.push(...cookTracks);

  const reader = person("reader", fam, { shirt: "#5a8a5a", pants: "#3d5a80", skin: 2, hair: "#6b4428", sit: true, book: true });
  reader.position.set(2.4, SLAB + 0.03, -2.25);
  tracks.push(track("reader", "scale", DUR, () => 1));
  tracks.push(track("reader_armL", "rotation", DUR, () => [-1.15, 0, 0.15]));
  tracks.push(track("reader_armR", "rotation", DUR, (t) => {
    const p = (t % 6) / 6; // a page turn every 6 s
    const turn = p > 0.8 ? Math.sin(((p - 0.8) / 0.2) * Math.PI) : 0;
    return [-1.15 + turn * 0.3, 0, -0.15 - turn * 0.6];
  }));
  tracks.push(track("reader_head", "rotation", DUR, (t) => [0.25 + Math.sin((t / DUR) * Math.PI * 8) * 0.05, Math.sin((t / DUR) * Math.PI * 2) * 0.1, 0]));

  person("child", fam, { shirt: "#ffcc22", pants: "#3d5a80", skin: 3, hair: "#2b2118", h: 1.2 });
  const y0 = SLAB + 0.03;
  const y1 = DECK + 0.03;
  const sz = (STAIR.z0 + STAIR.z1) / 2;
  const childR = route([
    [0, -1.0, y0, 0.6], [1.5, -1.0, y0, 0.6], [4.0, -3.5, y0, 0.9], [5.0, -3.5, y0, sz], [5.3, STAIR.x0 - 0.05, y0 + 0.08, sz],
    [9.0, STAIR.x1, y1, sz], [10.0, 0.6, y1, sz], [12.0, 1.6, y1, 0.2], [14.0, 1.6, y1, 0.2], [16.0, 0.6, y1, sz],
    [17.0, STAIR.x1, y1, sz], [20.5, STAIR.x0 - 0.05, y0 + 0.08, sz], [20.8, -3.5, y0, sz], [21.8, -3.5, y0, 0.9],
    [23.5, -1.0, y0, 0.6], [DUR, -1.0, y0, 0.6],
  ], Math.PI / 2);
  tracks.push(...walker("child", childR, DUR, { rate: 11 }));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const HOUSE = {
  id: "house",
  world: "yard",
  build: buildHouse,
  clip: "how_it_works",
  available: true,
  display: 5.4,
  views: { explore: [4.6, 4.4, 7.2], how: [2.2, 3.8, 7.6], build: [7.5, 9.5, 11.5] },
  parts: ["excavation", "footings", "slab", "wall_frame", "roof_trusses", "roof_covering", "windows_doors", "services", "finishes"],
  steps: [["excavation"], ["footings"], ["slab"], ["wall_frame"], ["roof_trusses"], ["roof_covering"], ["windows_doors"], ["services"], ["finishes"]],
  tutorial: { parts: 6, tools: 5, steps: 6 },
};
