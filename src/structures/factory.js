// FACTORY: a single-storey steel portal-frame factory on a thick concrete slab, built in its real
// order, one node per layer. The front long wall is left open (a cutaway) so the production line
// can be seen. Units are metres; +z is the front, the loading dock is at the right gable (+x).
// How It Works (32 s loop): the roof's weight flows along the rafters and down the columns into the
// slab (lime arrows); boxes come out of the forming machine, ride the conveyor through the checking
// tunnel, a packer stacks them on a pallet, and a forklift carries the pallet into the truck at the
// dock and brings back an empty one. Warm air leaves through the roof vents.
import * as THREE from "three";
import { arrowStream, box, cyl, holedPanel, mat, merge, node, person, pipe, prism, route, span, track, vehicle, walker, beam } from "./sk.js";

const SLAB = 0.3; // floor slab top
const EAVE = 5.5; // rafter centreline at the column line
const RIDGE = 6.5; // rafter centreline at the apex
const ZC = 6; // column centreline (front and back)
const FRAMES = [-9, -3, 3, 9]; // portal frames, 6 m bays
const DUR = 32;
const SEC = Math.sqrt(37) / 6; // 1 / cos(roof pitch): rise 1 over run 6
const SIN = 1 / Math.sqrt(37);
const COS = 6 / Math.sqrt(37);
const yAt = (z) => EAVE + (ZC - Math.abs(z)) / ZC; // rafter centreline height
const ySheet = (z) => yAt(z) + 0.45 * SEC; // roof sheet centre (over rafter half-depth and purlins)
const ZE = 6.6; // roof edge (eave overhang)
const WALL = 6.46; // back wall / gable sheet line
const DOCK_DOOR = [-1.6, 1.6, SLAB, 4.3]; // right gable opening [from z, to z, y0, y1]
const SIDE_DOOR = [3.6, 4.6, SLAB, 2.4]; // left gable personnel door

// Production line (all in metres, world coordinates).
const BELT_Z = -2.0;
const BELT_TOP = 1.1;
const BELT_X0 = -6.1; // where the belt leaves machine A
const BELT_X1 = 4.0; // belt end
const BOX = 0.45; // carton size
const PALLET = [6.0, BELT_Z]; // packing spot
const TRUCK_X = 13.25; // truck centre (it faces +x, its open back to the dock)
const WELL_Y = SLAB - 1.65; // dock well floor: the truck bed (1.65 m up) is level with the factory floor

export function buildFactory() {
  const scene = new THREE.Group();
  const root = node("factory", scene);
  const M = {
    dirt: mat("#4a3a2a", { noise: 10 }),
    topsoil: mat("#3a2e22", { noise: 10 }),
    gravel: mat("#6e6a62", { noise: 14 }),
    concrete: mat("#9a958c", { noise: 7 }),
    slab: mat("#b5afa4", { noise: 6 }),
    frame: mat("#5f7690", { noise: 4 }),
    plate: mat("#4a5a6c", { noise: 3 }),
    brace: mat("#3a3e44", { noise: 2 }),
    girt: mat("#c8c2b0", { noise: 3 }),
    sheet: mat("#7d8f8a", { noise: 5, line: "#6a7a75", every: 4 }),
    roof: mat("#6f777e", { noise: 5, line: "#5e656b", every: 4 }),
    trim: mat("#4a5258", { noise: 3 }),
    glass: mat("#a9c6d0", { noise: 2, glass: 0.4 }),
    rubber: mat("#24242c", { noise: 3 }),
    rail: mat("#8c8f94", { noise: 4 }),
    machA: mat("#3d6a5a", { noise: 5 }),
    machB: mat("#c8693a", { noise: 5 }),
    panel: mat("#E6E0D2", { noise: 3 }),
    char: mat("#24242c", { noise: 3 }),
    safety: mat("#ffb34a", { noise: 3 }),
    marking: mat("#ffb34a", { plain: true }),
    white: mat("#E6E0D2", { plain: true }),
    red: mat("#d83a2a", { plain: true, glow: "#801a10" }),
    green: mat("#5ad85a", { plain: true, glow: "#1a601a" }),
    lit: mat("#ffd27a", { plain: true, glow: "#ffb84d" }),
    pallet: mat("#a88a5a", { noise: 8 }),
    carton: mat("#b8875a", { noise: 6 }),
    raw: mat("#8c8f94", { noise: 6 }),
    door: mat("#9aa0a6", { noise: 4, line: "#868c92", every: 2 }),
    load: mat("#39FF14", { plain: true, glow: "#39FF14" }),
  };

  // 1. SLAB: the ground with a thick reinforced concrete slab on a compacted stone base. The front
  // is cut away so the slab's thickness shows. The notch on the right is left for the dock well.
  const sl = node("slab", root);
  const GX0 = -10.5;
  const GX1 = 17.5;
  const GZ0 = -7.5;
  const GZ1 = 7.0;
  span(sl, [GX0, -1.9, GZ0], [GX1, -1.65, GZ1], M.dirt);
  span(sl, [GX0, -1.65, GZ0], [9.25, -0.5, GZ1], M.dirt);
  span(sl, [9.25, -1.65, GZ0], [GX1, 0, -2.0], M.dirt);
  span(sl, [9.25, -1.65, 2.0], [GX1, 0, GZ1], M.dirt);
  // Dirt ring round the building, up to yard level.
  span(sl, [GX0, -0.5, GZ0], [-9.3, 0, GZ1], M.dirt);
  span(sl, [-9.3, -0.5, GZ0], [9.25, 0, -6.6], M.dirt);
  span(sl, [-9.3, -0.5, 6.6], [9.25, 0, GZ1], M.dirt);
  for (const [a, b] of [[[GX0, 0, GZ0], [-9.3, 0, GZ1]], [[-9.3, 0, GZ0], [9.25, 0, -6.6]], [[-9.3, 0, 6.6], [9.25, 0, GZ1]], [[9.25, 0, GZ0], [GX1, 0, -2.0]], [[9.25, 0, 2.0], [GX1, 0, GZ1]]]) {
    span(sl, [a[0], -0.05, a[2]], [b[0], 0.005, b[2]], M.topsoil);
  }
  span(sl, [-9.3, -0.5, -6.6], [9.25, -0.3, 6.6], M.gravel);
  span(sl, [-9.3, -0.3, -6.6], [9.25, SLAB, 6.6], M.slab);
  // Thickened pads under each column (hidden in the ground, as in a real slab).
  for (const x of FRAMES) for (const z of [-ZC, ZC]) span(sl, [x - 0.6, -1.1, z - 0.6], [x + 0.6, -0.3, z + 0.6], M.concrete);
  merge(sl);

  // 2. PORTAL FRAMES: steel columns and rafters joined rigidly at the knees and the apex, so each
  // frame spans the whole width with no posts in the middle. Eaves beams and cross bracing tie them.
  const pf = node("portal_frames", root);
  const iCol = (x, z, y0, y1, d = 0.45, w = 0.25) => {
    span(pf, [x - w / 2, y0, z - d / 2], [x + w / 2, y1, z - d / 2 + 0.04], M.frame);
    span(pf, [x - w / 2, y0, z + d / 2 - 0.04], [x + w / 2, y1, z + d / 2], M.frame);
    span(pf, [x - 0.025, y0, z - d / 2 + 0.04], [x + 0.025, y1, z + d / 2 - 0.04], M.frame);
  };
  const plateYZ = (pts, t, m, x) => prism(pf, pts.map(([z, y]) => [-z, y]), t, m, x, 0, 0, Math.PI / 2);
  for (const x of FRAMES) {
    for (const s of [-1, 1]) {
      iCol(x, s * ZC, SLAB + 0.04, yAt(ZC + 0.225) + 0.1);
      span(pf, [x - 0.3, SLAB, s * ZC - 0.35], [x + 0.3, SLAB + 0.04, s * ZC + 0.35], M.plate);
      for (const bx of [-0.18, 0.18]) for (const bz of [-0.26, 0.26]) box(pf, 0.05, 0.08, 0.05, M.brace, x + bx, SLAB + 0.08, s * ZC + bz);
      beam(pf, [x, yAt(ZC + 0.225), s * (ZC + 0.225)], [x, RIDGE, 0], 0.25, M.frame, 0.45);
      // Haunch: the deeper part of the rafter at the knee, where the bending is greatest.
      plateYZ([[s * (ZC - 0.225), EAVE - 1.0], [s * (ZC - 0.225), yAt(ZC - 0.225) - 0.2], [s * 4.4, yAt(4.4) - 0.2]], 0.22, M.frame, x);
    }
    // Apex haunch and plate.
    plateYZ([[-1.0, yAt(1.0) - 0.2], [1.0, yAt(1.0) - 0.2], [0, RIDGE - 0.55]], 0.22, M.frame, x);
    span(pf, [x - 0.15, RIDGE - 0.4, -0.04], [x + 0.15, RIDGE + 0.2, 0.04], M.plate);
  }
  // Gable wind posts each side of the doors.
  for (const x of [-9, 9]) for (const z of [-3, 3]) iCol(x, z, SLAB + 0.04, yAt(z) - 0.225, 0.3, 0.2);
  // Eaves beams along both sides.
  for (const s of [-1, 1]) span(pf, [-9.125, EAVE - 0.3, s * ZC - 0.1], [9.125, EAVE - 0.05, s * ZC + 0.1], M.frame);
  // Cross bracing in the two end bays: both long walls and the roof.
  for (const [xa, xb] of [[-9, -3], [3, 9]]) {
    for (const s of [-1, 1]) {
      const z = s * (ZC - 0.1);
      pipe(pf, [[xa + 0.15, SLAB + 0.4, z], [xb - 0.15, EAVE - 0.4, z]], 0.035, M.brace, 4);
      pipe(pf, [[xb - 0.15, SLAB + 0.4, z], [xa + 0.15, EAVE - 0.4, z]], 0.035, M.brace, 4);
      const lo = s * (ZC - 0.3);
      const hi = s * 0.3;
      pipe(pf, [[xa + 0.15, yAt(lo) - 0.25, lo], [xb - 0.15, yAt(hi) - 0.25, hi]], 0.035, M.brace, 4);
      pipe(pf, [[xb - 0.15, yAt(lo) - 0.25, lo], [xa + 0.15, yAt(hi) - 0.25, hi]], 0.035, M.brace, 4);
    }
  }
  merge(pf);

  // 3. WALL CLADDING: rails (girts) bolted across the columns, and steel sheets screwed to them on
  // the back wall and both gables. The front stays open: the cutaway. Openings for the dock door
  // and a side door.
  const cl = node("cladding", root);
  const wallTop = ySheet(WALL) - 0.04;
  for (const y of [1.6, 3.2, 4.8]) {
    span(cl, [-9.2, y - 0.05, -6.43], [9.2, y + 0.05, -6.23], M.girt);
    for (const [sx, hole] of [[1, DOCK_DOOR], [-1, SIDE_DOOR]]) {
      const x0 = sx * 9.13;
      const x1 = sx * 9.33;
      const parts = y > hole[2] && y < hole[3] ? [[-6.23, hole[0] - 0.1], [hole[1] + 0.1, 6.23]] : [[-6.23, 6.23]];
      for (const [z0, z1] of parts) span(cl, [Math.min(x0, x1), y - 0.05, z0], [Math.max(x0, x1), y + 0.05, z1], M.girt);
    }
  }
  holedPanel(cl, "x", -WALL, -9.38, 9.38, SLAB, wallTop, 0.05, M.sheet, []);
  holedPanel(cl, "z", 9.36, -WALL, WALL, SLAB, wallTop, 0.05, M.sheet, [DOCK_DOOR]);
  holedPanel(cl, "z", -9.36, -WALL, WALL, SLAB, wallTop, 0.05, M.sheet, [SIDE_DOOR]);
  for (const x of [-9.36, 9.36]) prism(cl, [[-WALL, wallTop - 0.01], [WALL, wallTop - 0.01], [0, ySheet(0) - 0.04]], 0.05, M.sheet, x, 0, 0, Math.PI / 2);
  // Trims round the openings and at the corners, and the side door.
  for (const [x, h] of [[9.39, DOCK_DOOR], [-9.39, SIDE_DOOR]]) {
    span(cl, [x - 0.03, h[2], h[0] - 0.1], [x + 0.03, h[3] + 0.1, h[0]], M.trim);
    span(cl, [x - 0.03, h[2], h[1]], [x + 0.03, h[3] + 0.1, h[1] + 0.1], M.trim);
    span(cl, [x - 0.03, h[3], h[0]], [x + 0.03, h[3] + 0.1, h[1]], M.trim);
  }
  span(cl, [-9.36, SIDE_DOOR[2], SIDE_DOOR[0]], [-9.33, SIDE_DOOR[3], SIDE_DOOR[1]], M.door);
  for (const x of [-9.38, 9.38]) span(cl, [x - 0.05, SLAB, -WALL - 0.05], [x + 0.05, wallTop, -WALL + 0.05], M.trim);
  merge(cl);

  // 4. ROOF: purlins across the rafters, then roof sheets with clear skylight panels, a ridge cap
  // and gutters with downpipes.
  const rf = node("roofing", root);
  for (const s of [-1, 1]) {
    for (const z of [6.0, 4.8, 3.6, 2.4, 1.2, 0.25]) {
      const y = yAt(z) + 0.325 * SEC;
      span(rf, [-9.4, y - 0.1, s * z - 0.05], [9.4, y + 0.1, s * z + 0.05], M.girt);
    }
  }
  const SKY = [[-8.0, -4.0], [-2.0, 2.0], [4.0, 8.0]];
  const L = ZE * SEC;
  for (const s of [-1, 1]) {
    const g = node(`roofing_${s > 0 ? "front" : "back"}`, rf);
    const U = new THREE.Vector3(s, 0, 0);
    const V = new THREE.Vector3(0, SIN, -s * COS);
    const W = new THREE.Vector3().crossVectors(U, V);
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(U, V, W));
    g.position.set(0, ySheet(ZE), s * ZE);
    const holes = SKY.map(([a, b]) => [a, b, 2.3, 3.9]);
    holedPanel(g, "x", 0, -9.6, 9.6, 0, L + 0.02, 0.05, M.roof, holes);
    for (const [a, b] of SKY) {
      span(g, [a, 2.3, -0.015], [b, 3.9, 0.015], M.glass);
      for (const v of [2.3, 3.9]) span(g, [a - 0.05, v - 0.05, 0], [b + 0.05, v + 0.05, 0.08], M.trim);
      for (const u of [a, b]) span(g, [u - 0.05, 2.3, 0], [u + 0.05, 3.9, 0.08], M.trim);
    }
    merge(g);
    // Gutter and verge trims.
    const ye = ySheet(ZE);
    span(rf, [-9.6, ye - 0.32, s * ZE - 0.02], [9.6, ye - 0.26, s * (ZE + 0.28)], M.trim);
    span(rf, [-9.6, ye - 0.32, s * (ZE + 0.25)], [9.6, ye - 0.05, s * (ZE + 0.29)], M.trim);
    for (const x of [-9.62, 9.62]) beam(rf, [x, ye + 0.02, s * ZE], [x, ySheet(0) + 0.02, 0], 0.06, M.trim, 0.14);
  }
  span(rf, [-9.6, ySheet(0) - 0.02, -0.35], [9.6, ySheet(0) + 0.1, 0.35], M.trim);
  for (const x of [-8.6, 8.6]) pipe(rf, [[x, ySheet(ZE) - 0.3, -ZE - 0.14], [x, 0.4, -ZE - 0.14], [x, 0.1, -ZE - 0.3]], 0.06, M.trim, 5);
  merge(rf);

  // 5. LOADING DOCK: a dock well dug so a truck's floor sits level with the factory floor, with a
  // concrete dock wall, rubber bumpers, a steel dock leveller plate, a roller door, a padded
  // shelter and a canopy, and safety rails round the well.
  const dk = node("loading_dock", root);
  span(dk, [9.25, -1.65, -2.0], [GX1, WELL_Y, 2.0], M.concrete);
  for (const s of [-1, 1]) {
    span(dk, [9.25, -1.65, s * 1.75], [GX1, 0.1, s * 2.0], M.concrete);
    // Safety rails along the top of the retaining walls.
    for (let x = 9.6; x <= GX1 - 0.1; x += 1.95) span(dk, [x - 0.04, 0.1, s * 1.9 - 0.04], [x + 0.04, 1.2, s * 1.9 + 0.04], M.safety);
    for (const y of [0.65, 1.15]) span(dk, [9.55, y - 0.03, s * 1.9 - 0.03], [GX1 - 0.05, y + 0.03, s * 1.9 + 0.03], M.safety);
  }
  span(dk, [9.25, -1.65, -2.0], [9.45, SLAB, 2.0], M.concrete);
  for (const z of [-0.9, 0.9]) span(dk, [9.45, -0.45, z - 0.18], [9.7, 0.1, z + 0.18], M.rubber);
  // Dock leveller: a hinged steel plate set in the floor, its lip resting on the truck bed.
  span(dk, [8.4, SLAB - 0.01, -1.05], [9.45, SLAB + 0.025, 1.05], M.rail);
  span(dk, [9.45, SLAB + 0.0, -1.0], [9.95, SLAB + 0.025, 1.0], M.rail);
  for (const z of [-1.05, 1.05]) span(dk, [8.4, SLAB, z - 0.06], [9.45, SLAB + 0.015, z + 0.06], M.marking);
  // Roller door, rolled up into its drum above the opening, and its side guides.
  span(dk, [8.7, DOCK_DOOR[3] + 0.1, DOCK_DOOR[0] - 0.25], [9.08, DOCK_DOOR[3] + 0.6, DOCK_DOOR[1] + 0.25], M.door);
  for (const z of [DOCK_DOOR[0] - 0.12, DOCK_DOOR[1] + 0.12]) span(dk, [8.95, SLAB, z - 0.06], [9.1, DOCK_DOOR[3] + 0.1, z + 0.06], M.trim);
  span(dk, [8.95, DOCK_DOOR[3] - 0.12, DOCK_DOOR[0]], [9.1, DOCK_DOOR[3] + 0.08, DOCK_DOOR[1]], M.door);
  // Padded dock shelter round the opening, outside.
  for (const s of [-1, 1]) span(dk, [9.42, SLAB, s * 1.35], [9.85, 3.6, s * 1.75], M.rubber);
  span(dk, [9.42, 3.25, -1.75], [9.85, 3.65, 1.75], M.rubber);
  // Canopy over the dock.
  span(dk, [9.42, 4.75, -2.3], [12.6, 4.88, 2.3], M.trim);
  for (const s of [-1, 1]) beam(dk, [9.45, 3.9, s * 2.1], [12.5, 4.75, s * 2.1], 0.08, M.frame, 0.08);
  box(dk, 0.3, 0.12, 0.3, M.lit, 9.7, 4.66, 0);
  merge(dk);

  // 6. PRODUCTION LINE: a forming machine, a belt conveyor through a checking tunnel to the packing
  // spot, a stack of empty pallets, a rack of raw material and painted floor lanes.
  const pl = node("production_line", root);
  // Machine A: forming machine (boxes come out of the slot in its right side).
  span(pl, [-8.4, SLAB, -3.1], [-6.1, 2.4, -0.9], M.machA);
  holedPanel(pl, "z", -6.0, -3.1, -0.9, SLAB, 2.4, 0.2, M.machA, [[BELT_Z - 0.38, BELT_Z + 0.38, BELT_TOP - 0.15, BELT_TOP + 0.6]]);
  span(pl, [-8.2, 2.4, -2.9], [-7.4, 3.1, -1.1], M.machA);
  cyl(pl, 0.3, 0.3, M.rail, -6.6, 2.55, BELT_Z, "y", 8);
  span(pl, [-7.6, 1.0, -0.9], [-6.6, 1.75, -0.78], M.panel);
  box(pl, 0.12, 0.12, 0.06, M.red, -6.85, 1.3, -0.75);
  for (const [i, m] of [M.green, M.lit, M.green].entries()) box(pl, 0.1, 0.1, 0.04, m, -7.4 + i * 0.18, 1.55, -0.76);
  // Conveyor: frame, belt, end drums, legs and drive motor.
  span(pl, [BELT_X0, BELT_TOP - 0.05, BELT_Z - 0.4], [BELT_X1, BELT_TOP, BELT_Z + 0.4], M.rubber);
  span(pl, [BELT_X0, BELT_TOP - 0.3, BELT_Z - 0.38], [BELT_X1 - 0.1, BELT_TOP - 0.26, BELT_Z + 0.38], M.rubber);
  for (const s of [-1, 1]) span(pl, [BELT_X0, BELT_TOP - 0.15, BELT_Z + s * 0.42 - 0.04], [BELT_X1, BELT_TOP + 0.05, BELT_Z + s * 0.42 + 0.04], M.rail);
  for (const x of [BELT_X0 + 0.05, BELT_X1 - 0.1]) cyl(pl, 0.12, 0.84, M.rail, x, BELT_TOP - 0.12, BELT_Z, "z", 8);
  for (let x = -5.4; x < BELT_X1; x += 1.5) {
    if (x > -2.2 && x < 0) continue; // inside the tunnel
    for (const s of [-1, 1]) span(pl, [x - 0.04, SLAB, BELT_Z + s * 0.42 - 0.04], [x + 0.04, BELT_TOP - 0.15, BELT_Z + s * 0.42 + 0.04], M.rail);
  }
  span(pl, [3.2, SLAB + 0.25, BELT_Z - 0.3], [3.8, BELT_TOP - 0.35, BELT_Z + 0.3], M.machA);
  box(pl, 0.1, 0.1, 0.1, M.red, BELT_X1 - 0.15, BELT_TOP + 0.12, BELT_Z + 0.42);
  // Machine B: a checking tunnel over the belt with a light curtain inside.
  for (const s of [-1, 1]) span(pl, [-2.0, SLAB, BELT_Z + s * 0.5], [-0.2, 1.8, BELT_Z + s * 0.75], M.machB);
  span(pl, [-2.0, 1.8, BELT_Z - 0.75], [-0.2, 2.05, BELT_Z + 0.75], M.machB);
  span(pl, [-1.15, 1.72, BELT_Z - 0.45], [-1.05, 1.8, BELT_Z + 0.45], M.lit);
  span(pl, [-1.6, 1.0, BELT_Z + 0.75], [-0.8, 1.6, BELT_Z + 0.82], M.panel);
  box(pl, 0.1, 0.1, 0.04, M.green, -1.2, 1.4, BELT_Z + 0.84);
  // Empty pallet stack by the dock.
  for (let i = 0; i < 4; i++) {
    const y = SLAB + i * 0.15;
    span(pl, [7.0, y + 0.12, 3.2], [8.2, y + 0.15, 4.2], M.pallet);
    for (const x of [7.05, 7.55, 8.05]) span(pl, [x, y, 3.2], [x + 0.1, y + 0.12, 4.2], M.pallet);
  }
  // Rack of raw material along the back wall.
  for (const x of [-8.6, -6.6, -4.6]) for (const z of [-5.75, -4.85]) span(pl, [x - 0.05, SLAB, z - 0.05], [x + 0.05, 3.2, z + 0.05], M.safety);
  for (const y of [SLAB + 0.15, 1.6, 3.0]) {
    span(pl, [-8.65, y - 0.06, -5.8], [-4.55, y + 0.06, -4.8], M.frame);
    if (y < 3) for (const x of [-7.6, -5.6]) span(pl, [x - 0.6, y + 0.06, -5.6], [x + 0.6, y + 0.7, -5.0], M.raw);
  }
  // Floor lanes: amber for the forklift, white for people.
  for (const z of [-1.15, 1.15]) span(pl, [4.9, SLAB, z - 0.05], [9.0, SLAB + 0.012, z + 0.05], M.marking);
  for (const [x0, x1, z0, z1] of [[5.35, 6.65, -2.75, -2.65], [5.35, 6.65, -1.35, -1.25], [5.35, 5.45, -2.75, -1.25], [6.55, 6.65, -2.75, -1.25]]) span(pl, [x0, SLAB, z0], [x1, SLAB + 0.012, z1], M.marking);
  for (const z of [-0.3, -1.12]) span(pl, [-5.6, SLAB, z - 0.04], [3.0, SLAB + 0.012, z + 0.04], M.white);
  merge(pl);

  // 7. ROOF VENTS: turbine ventilators on the ridge, spun by the wind and by warm air rising, and the
  // forming machine's extract duct out through the roof with a rain cowl.
  const rv = node("roof_vents", root);
  const ridgeTop = ySheet(0) + 0.1;
  const turbines = [-6, 0, 6];
  turbines.forEach((x, i) => {
    cyl(rv, 0.32, 0.45, M.rail, x, ridgeTop + 0.2, 0, "y", 8);
    span(rv, [x - 0.5, ridgeTop - 0.04, -0.5], [x + 0.5, ridgeTop + 0.02, 0.5], M.trim);
    const head = node(`vent_t${i}`, rv, x, ridgeTop + 0.75, 0);
    cyl(head, 0.42, 0.5, M.rail, 0, 0, 0, "y", 8);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      box(head, 0.06, 0.5, 0.18, M.girt, Math.sin(a) * 0.44, 0, Math.cos(a) * 0.44, 0, a + 0.5, 0);
    }
    cyl(head, 0.44, 0.2, M.rail, 0, 0.35, 0, "y", 8, 0.12);
  });
  const ductX = -6.6;
  const roofAtDuct = ySheet(BELT_Z);
  pipe(rv, [[ductX, 2.7, BELT_Z], [ductX, roofAtDuct + 0.9, BELT_Z]], 0.25, M.rail, 8);
  span(rv, [ductX - 0.45, roofAtDuct - 0.02, BELT_Z - 0.45], [ductX + 0.45, roofAtDuct + 0.14, BELT_Z + 0.45], M.trim);
  for (const s of [-1, 1]) for (const t of [-1, 1]) box(rv, 0.05, 0.5, 0.05, M.rail, ductX + s * 0.3, roofAtDuct + 1.1, BELT_Z + t * 0.3);
  cyl(rv, 0.55, 0.12, M.trim, ductX, roofAtDuct + 1.4, BELT_Z, "y", 8, 0.2);
  merge(rv);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root, 0, 1.5, 0);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  const crew = node("crew", life, 0, -1.5, 0);
  const smooth = (k) => k * k * (3 - 2 * k);
  const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const mod = (t) => ((t % DUR) + DUR) % DUR;

  // The truck, parked in the dock well with its open back against the bumpers.
  const truck = vehicle("truck", crew, "truck", "#3d5a80");
  const cargo = truck.children.find((c) => c.isMesh && c.geometry.parameters?.height === 2.4);
  if (cargo) truck.remove(cargo);
  const tb = mat("#B3AA9D", { noise: 4 });
  for (const s of [-1, 1]) {
    box(truck, 0.06, 2.8, 4.6, tb, s * 1.17, 1.65 + 1.4, -1.1);
    box(truck, 0.04, 2.6, 1.1, tb, s * 1.23, 1.65 + 1.4, -2.85); // rear doors, swung open flat
  }
  box(truck, 2.4, 2.8, 0.06, tb, 0, 1.65 + 1.4, 1.17);
  box(truck, 2.4, 0.06, 4.6, tb, 0, 4.42, -1.1);
  truck.position.set(TRUCK_X, WELL_Y, 0);
  truck.rotation.y = Math.PI / 2;

  // The forklift, with a fork carriage that lifts and a seated driver.
  const fl = vehicle("forklift", crew, "forklift", "#e0a020");
  const forks = node("forklift_lift", fl);
  const dark = mat("#1c1c22", { noise: 2 });
  box(forks, 0.9, 0.8, 0.04, dark, 0, 0.45, 1.43);
  for (const x of [-0.3, 0.3]) box(forks, 0.12, 0.05, 1.15, mat("#8c8f94", { noise: 2 }), x, 0.055, 2.03);
  box(fl, 0.5, 0.36, 0.35, dark, 0, 0.97 + 0.18, -0.08);
  const drv = person("fl_driver", fl, { shirt: "#ffb34a", pants: "#2b2b35", skin: 1, hair: "#1c1410", sit: true, hat: "#ffcc22" });
  drv.position.set(0, 0.97, 0.0);
  tracks.push(track("fl_driver_armL", "rotation", DUR, () => [-0.9, 0, 0.1]));
  tracks.push(track("fl_driver_armR", "rotation", DUR, () => [-0.9, 0, -0.1]));

  // Forklift trip: [t, x, z, yaw, lift]. It turns on the spot (forklifts steer tightly).
  const F = [
    [0, 6.0, 1.3, Math.PI, 0], [12.0, 6.0, 1.3, Math.PI, 0], [13.3, 6.0, 0, Math.PI, 0], [13.9, 6.0, 0, Math.PI, 0.15],
    [15.5, 6.0, 0, Math.PI / 2, 0.15], [20.0, 11.65, 0, Math.PI / 2, 0.15], [20.6, 11.65, 0, Math.PI / 2, 0],
    [21.6, 10.1, 0, Math.PI / 2, 0], [22.4, 10.1, 0, Math.PI / 2, 0], [23.4, 11.65, 0, Math.PI / 2, 0],
    [23.9, 11.65, 0, Math.PI / 2, 0.15], [28.4, 6.0, 0, Math.PI / 2, 0.15], [30.0, 6.0, 0, Math.PI, 0.15],
    [30.5, 6.0, 0, Math.PI, 0], [31.6, 6.0, 1.3, Math.PI, 0], [DUR, 6.0, 1.3, Math.PI, 0],
  ];
  const fk = (t) => {
    let i = 0;
    while (i < F.length - 2 && t > F[i + 1][0]) i++;
    const a = F[i];
    const b = F[i + 1];
    const k = smooth(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
    return { x: a[1] + (b[1] - a[1]) * k, z: a[2] + (b[2] - a[2]) * k, yaw: a[3] + (b[3] - a[3]) * k, lift: a[4] + (b[4] - a[4]) * k };
  };
  tracks.push(track("forklift", "position", DUR, (t) => { const p = fk(t); return [p.x, SLAB, p.z]; }, 20));
  tracks.push(track("forklift", "rotation", DUR, (t) => [0, fk(t).yaw, 0], 20));
  tracks.push(track("forklift_lift", "position", DUR, (t) => [0, fk(t).lift, 0], 20));
  {
    // Wheels roll forwards or backwards with the distance driven.
    const N = DUR * 20;
    const roll = [0];
    let prev = fk(0);
    for (let i = 1; i <= N; i++) {
      const p = fk((i / N) * DUR);
      roll.push(roll[i - 1] + (p.x - prev.x) * Math.sin(prev.yaw) + (p.z - prev.z) * Math.cos(prev.yaw));
      prev = p;
    }
    for (let w = 0; w < 4; w++) tracks.push(track(`forklift_w${w}`, "rotation", DUR, (t) => [roll[Math.round((t / DUR) * N)] / fl.userData.wheel, 0, 0], 20));
  }

  // The pallet: carried whenever the forks are in it, otherwise it stays where it was set down.
  const pal = node("pallet", crew);
  span(pal, [-0.5, 0.12, -0.6], [0.5, 0.15, 0.6], M.pallet);
  for (const x of [-0.5, -0.05, 0.4]) span(pal, [x, 0, -0.6], [x + 0.1, 0.12, 0.6], M.pallet);
  const carried = (t) => (t < 13.3 ? 13.3 : t > 20.6 && t < 23.4 ? 20.6 : t > 30.5 ? 30.5 : t);
  const palPose = (t) => {
    const p = fk(carried(t));
    return { pos: [p.x + 2.0 * Math.sin(p.yaw), SLAB + p.lift, p.z + 2.0 * Math.cos(p.yaw)], yaw: p.yaw };
  };
  tracks.push(track("pallet", "position", DUR, (t) => palPose(t).pos, 20));
  tracks.push(track("pallet", "rotation", DUR, (t) => [0, palPose(t).yaw, 0], 20));

  // The packer: picks each carton off the belt end, steps across and sets it on the pallet.
  const ARRIVE = [0.5, 3.5, 6.5, 9.5];
  const P = [4.25, SLAB, -1.25];
  const Q = [4.95, SLAB, -1.25];
  const yPick = Math.atan2(BELT_X1 - 0.15 - P[0], BELT_Z - P[2]);
  const yPlace = Math.atan2(PALLET[0] - Q[0], PALLET[1] - Q[2]);
  person("packer", crew, { shirt: "#3d5a80", pants: "#2b2b35", skin: 2, hair: "#2b2118", hat: "#ffcc22" });
  const pk = [[0, ...P, yPick]];
  for (const a of ARRIVE) pk.push([a + 0.6, ...P], [a + 1.4, ...Q, yPlace], [a + 2.2, ...Q], [a + 3.0, ...P, yPick]);
  pk.push([DUR, ...P]);
  const packR = route(pk, yPick);
  const busy = (t) => ARRIVE.some((a) => t > a - 0.1 && t < a + 2.3);
  tracks.push(...walker("packer", packR, DUR).filter((tr) => !tr.name.startsWith("packer_arm")));
  for (const side of ["L", "R"]) tracks.push(track(`packer_arm${side}`, "rotation", DUR, (t) => [busy(t) ? -1.2 : 0, 0, (side === "L" ? 1 : -1) * (busy(t) ? 0.15 : 0)]));
  const hands = (t) => {
    const p = packR.pos(t);
    const y = packR.yaw(t);
    return [p[0] + 0.42 * Math.sin(y), SLAB + 1.1, p[2] + 0.42 * Math.cos(y)];
  };

  // Cartons: ride the belt from inside machine A (hidden) to the end, then are carried to a slot
  // on the pallet, where an identical carton fixed to the pallet takes over.
  const T = 14; // seconds on the belt
  const XS = -7.0; // start, inside machine A
  const XE = BELT_X1 - 0.25;
  const SLOTS = [[-0.25, 0.3], [0.25, 0.3], [-0.25, -0.3], [0.25, -0.3]]; // pallet-local (x, z)
  const yBox = BELT_TOP + BOX / 2;
  ARRIVE.forEach((a, i) => {
    const slotW = [PALLET[0] - SLOTS[i][0], SLAB + 0.15 + BOX / 2, PALLET[1] - SLOTS[i][1]]; // pallet faces -z here
    const cb = node(`carton${i}`, crew);
    box(cb, BOX, BOX, BOX, M.carton);
    box(cb, BOX + 0.01, 0.06, 0.12, mat("#d8c8a0", { noise: 2 }), 0, BOX / 2 - 0.02, 0);
    const e = a - T;
    const pos = (t) => {
      const u = mod(t - e);
      if (u <= T) return [XS + ((XE - XS) * u) / T, yBox, BELT_Z];
      const tt = a + (u - T);
      if (tt <= a + 0.5) {
        const k = smooth((tt - a) / 0.5);
        const p = lerp([XE, yBox, BELT_Z], hands(a + 0.5), k);
        p[1] += Math.sin(k * Math.PI) * 0.15;
        return p;
      }
      if (tt <= a + 1.6) return hands(tt);
      if (tt <= a + 2.1) {
        const k = smooth((tt - a - 1.6) / 0.5);
        const p = lerp(hands(a + 1.6), slotW, k);
        p[1] += Math.sin(k * Math.PI) * 0.15;
        return p;
      }
      if (tt <= a + 2.4) return slotW;
      return [XS, yBox, BELT_Z];
    };
    tracks.push(track(`carton${i}`, "position", DUR, pos, 20));
    tracks.push(track(`carton${i}`, "scale", DUR, (t) => { const u = mod(t - e); return u > 0.5 && u < T + 2.1 ? 1 : 0; }, 20));
    // The carton on the pallet: there from the moment it is set down until it is inside the truck.
    const pb = node(`pallet_box${i}`, pal, SLOTS[i][0], 0.15 + BOX / 2, SLOTS[i][1]);
    box(pb, BOX, BOX, BOX, M.carton);
    box(pb, BOX + 0.01, 0.06, 0.12, mat("#d8c8a0", { noise: 2 }), 0, BOX / 2 - 0.02, 0);
    tracks.push(track(`pallet_box${i}`, "scale", DUR, (t) => (t >= a + 2.1 && t < 21.8 ? 1 : 0), 20));
  });

  // The machine operator watches machine A's panel and presses a button now and then.
  const op = person("operator", crew, { shirt: "#5a8a5a", pants: "#2b2b35", skin: 0, hair: "#2b2118", hat: "#ffcc22" });
  op.position.set(-7.1, SLAB, -0.32);
  op.rotation.y = Math.PI;
  tracks.push(track("operator_armR", "rotation", DUR, (t) => { const p = t % 8; const k = p > 5 && p < 6.4 ? Math.sin(((p - 5) / 1.4) * Math.PI) : 0; return [-1.25 * k, 0, 0]; }));
  tracks.push(track("operator_head", "rotation", DUR, (t) => [0.15, Math.sin((t / DUR) * Math.PI * 4) * 0.5, 0]));

  // The line checker walks the white lane, stopping at the tunnel and near the end of the belt.
  person("checker", crew, { shirt: "#c8693a", pants: "#3d5a80", skin: 3, hair: "#6b4428", hat: "#ffcc22" });
  const Z = -0.7;
  const checkR = route([
    [0, -4.6, SLAB, Z, Math.PI], [2.0, -4.6, SLAB, Z], [5.5, -1.1, SLAB, Z], [5.6, -1.1, SLAB, Z, Math.PI], [9.0, -1.1, SLAB, Z],
    [12.7, 2.6, SLAB, Z], [12.8, 2.6, SLAB, Z, Math.PI], [16.0, 2.6, SLAB, Z], [23.5, -4.6, SLAB, Z], [23.6, -4.6, SLAB, Z, Math.PI], [DUR, -4.6, SLAB, Z],
  ], Math.PI);
  tracks.push(...walker("checker", checkR, DUR));
  tracks.push(track("checker_head", "rotation", DUR, (t) => [checkR.walking(t) ? 0 : 0.3, checkR.walking(t) ? 0 : Math.sin((t / DUR) * Math.PI * 2 * 5) * 0.4, 0]));

  // The tunnel's warning beacon blinks while the line runs.
  const beacon = node("beacon", crew, -0.5, 2.12, BELT_Z);
  box(beacon, 0.16, 0.14, 0.16, mat("#ffb34a", { plain: true, glow: "#ffb34a" }));
  tracks.push(track("beacon", "scale", DUR, (t) => (Math.floor(t * 2) % 2 ? 1 : 0.001)));

  // The load path: roof -> rafters -> columns -> slab -> ground, on the two inner frames.
  for (const [xi, x] of [-3, 3].entries()) {
    for (const s of [1, -1]) {
      const pts = [[x, RIDGE - 0.75, s * 0.4], [x, EAVE - 0.95, s * 5.0], [x, EAVE - 1.4, s * 5.2], [x, SLAB + 0.3, s * 5.2], [x, -0.9, s * 5.2]];
      const id = `load_${xi}${s > 0 ? "f" : "b"}`;
      const g = node(id, life, 0, -1.5, 0);
      tracks.push(...arrowStream(`${id}_a`, g, pts, 6, 8, DUR, M.load, 0.9));
    }
  }
  // Warm air rising out through the turbines.
  turbines.forEach((x, i) => {
    const g = node(`air_${i}`, life, 0, -1.5, 0);
    tracks.push(...arrowStream(`air_${i}_a`, g, [[x, RIDGE - 0.8, 0], [x, ridgeTop + 2.6, 0]], 3, 8, DUR, M.load, 0.55));
    tracks.push(track(`vent_t${i}`, "rotation", DUR, (t) => [0, (t / DUR) * Math.PI * 2 * (10 + i), 0]));
  });

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const FACTORY = {
  id: "factory",
  world: "yard",
  build: buildFactory,
  clip: "how_it_works",
  available: true,
  display: 5.6,
  views: { explore: [3.0, 2.9, 5.4], how: [0.1, 1.75, 3.9], build: [7.5, 9.5, 11.5] },
  parts: ["slab", "portal_frames", "cladding", "roofing", "loading_dock", "production_line", "roof_vents"],
  steps: [["slab"], ["portal_frames"], ["cladding"], ["roofing"], ["loading_dock"], ["production_line"], ["roof_vents"]],
  tutorial: { parts: 9, tools: 5, steps: 6 },
};
