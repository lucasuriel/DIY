// SHOP: a single-storey steel-frame shop on a concrete slab, built in its real order, one node per
// layer. Steel columns stand only round the edge and the roof beams span the whole depth, so the
// floor inside is one open space. The front is a glass shopfront, so the shop can be seen into.
// Units are metres; +z is the front. How It Works (36 s loop): the roof's weight runs along the
// beams to the columns and down into the pads (lime arrows); shoppers browse and pay at the
// counter while the shopkeeper restocks a shelf.
import * as THREE from "three";
import { arrowStream, box, mat, merge, node, onBetween, person, route, span, track, walker } from "./sk.js";

const X1 = 6.4; // side column lines at +-X1
const XI = 2.15; // inner frame lines at +-XI
const FRAMES = [-X1, -XI, XI, X1];
const ZC = 4.45; // front and back column lines at +-ZC
const SLAB = 0.2; // slab top
const TOP = 4.5; // top of the steel
const BEAM = 0.45; // main beam depth
const PURL = 0.3; // secondary beam depth
const PARAPET = 4.9; // top of the wall panels
const GLASS_Z = 4.66; // shopfront plane
const TRANSOM = 3.3;
const DOOR = [-1.0, 1.0, 2.4]; // door opening x0, x1, head
const MULLIONS = [-6.55, -5.0, -3.5, -2.0, -1.0, 1.0, 2.0, 3.5, 5.0, 6.55];
const PADS = []; // column pad footings: [x, z]
for (const x of FRAMES) for (const z of [-ZC, ZC]) PADS.push([x, z]);
const PAD = 0.6; // half the pad width
const GROUND = { x0: -7.0, x1: 7.0, z0: -ZC - PAD, z1: 6.2, y0: -1.0 };

// Fit-out, plan rectangles [x0, x1, z0, z1]: three double-sided shelf units, the counter, stock.
const GONDOLAS = [[-5.0, -4.1], [-2.6, -1.7], [1.7, 2.6]].map(([a, b]) => [a, b, -2.6, 0.8]);
const COUNTER = [4.0, 4.8, 0.4, 2.6];
const STOCK = [-6.15, -5.2, -4.25, -3.45];
const WALL_SHELF = { z0: -4.3, z1: -3.85, runs: [[-4.9, -2.45], [-1.9, 1.9], [2.4, 6.15]] };
const DUR = 36;

/** A steel I-section from a to b along x or z: flanges w wide, depth d, top at yTop. */
function ibeam(parent, axis, c, a, b, yTop, d, w, m) {
  const put = (u0, u1, y0, y1, h) => (axis === "x" ? span(parent, [u0, y0, c - h], [u1, y1, c + h], m) : span(parent, [c - h, y0, u0], [c + h, y1, u1], m));
  put(a, b, yTop - 0.04, yTop, w / 2);
  put(a, b, yTop - d, yTop - d + 0.04, w / 2);
  put(a, b, yTop - d + 0.04, yTop - 0.04, 0.02);
}

export function buildShop() {
  const scene = new THREE.Group();
  const root = node("shop", scene);
  const M = {
    dirt: mat("#4a3a2a", { noise: 10 }),
    topsoil: mat("#3a2e22", { noise: 10 }),
    concrete: mat("#9a958c", { noise: 7 }),
    slab: mat("#b5afa4", { noise: 6 }),
    paving: mat("#8a857c", { noise: 6, line: "#6e6a62", every: 4 }),
    steel: mat("#5f7f96", { noise: 4 }),
    plate: mat("#4a5a66", { noise: 3 }),
    brace: mat("#8c8f94", { noise: 3 }),
    deck: mat("#a7aaad", { noise: 4, line: "#7d8084", every: 3 }),
    membrane: mat("#3a3834", { noise: 5 }),
    panel: mat("#c9c3b6", { noise: 4, line: "#a8a296", every: 4 }),
    band: mat("#2f6f73", { noise: 4 }),
    trim: mat("#3a3834", { noise: 3 }),
    alu: mat("#B3AA9D", { noise: 3 }),
    glass: mat("#a9c6d0", { noise: 2, glass: 0.16 }),
    shelf: mat("#E6E0D2", { noise: 3 }),
    shelfBack: mat("#7E766C", { noise: 4 }),
    counter: mat("#8B6B4A", { noise: 8, line: "#74573a", every: 4 }),
    worktop: mat("#3A3834", { noise: 4 }),
    char: mat("#24242c", { noise: 3 }),
    carton: mat("#b08a5a", { noise: 8 }),
    lamp: mat("#E6E0D2", { noise: 2 }),
    goods: ["#c8693a", "#3d5a80", "#e0c050", "#5a8a5a", "#a04a5a", "#d8d0c0"].map((c) => mat(c, { noise: 4 })),
    lit: mat("#ffe9b0", { plain: true, glow: "#ffd27a" }),
    load: mat("#39FF14", { plain: true, glow: "#39FF14" }),
  };

  // 1. CONCRETE SLAB: the levelled ground, a concrete pad footing under each column, the floor slab
  // and the paved forecourt. The ground is cut flush with the side and back pads so they show.
  const sl = node("slab", root);
  const inPad = (x, z) => PADS.some(([px, pz]) => Math.abs(x - px) < PAD - 1e-3 && Math.abs(z - pz) < PAD - 1e-3);
  const xs = [...new Set([GROUND.x0, GROUND.x1, ...PADS.flatMap(([x]) => [x - PAD, x + PAD])])].filter((x) => x >= GROUND.x0 && x <= GROUND.x1).sort((a, b) => a - b);
  const zs = [...new Set([GROUND.z0, GROUND.z1, ...PADS.flatMap(([, z]) => [z - PAD, z + PAD])])].filter((z) => z >= GROUND.z0 && z <= GROUND.z1).sort((a, b) => a - b);
  span(sl, [GROUND.x0, GROUND.y0, GROUND.z0], [GROUND.x1, -0.9, GROUND.z1], M.dirt);
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < zs.length - 1; j++) {
      if (inPad((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2)) continue;
      span(sl, [xs[i], -0.9, zs[j]], [xs[i + 1], -0.06, zs[j + 1]], M.dirt);
      span(sl, [xs[i], -0.06, zs[j]], [xs[i + 1], 0, zs[j + 1]], M.topsoil);
    }
  }
  for (const [x, z] of PADS) span(sl, [x - PAD, -0.9, z - PAD], [x + PAD, 0, z + PAD], M.concrete);
  span(sl, [-6.7, -0.1, -4.75], [6.7, SLAB, 4.75], M.slab);
  span(sl, [-3.2, 0, 4.75], [3.2, SLAB, 6.1], M.paving);
  merge(sl);

  // 2. STEEL FRAME: eight columns round the edge on base plates, main beams spanning front to back,
  // edge beams, secondary beams between the frames, and cross-bracing in the back and side walls.
  const fr = node("steel_frame", root);
  for (const [x, z] of PADS) {
    span(fr, [x - 0.25, SLAB, z - 0.25], [x + 0.25, SLAB + 0.04, z + 0.25], M.plate);
    span(fr, [x - 0.13, SLAB + 0.04, z - 0.13], [x + 0.13, TOP, z + 0.13], M.steel);
  }
  for (const x of FRAMES) ibeam(fr, "z", x, -ZC + 0.13, ZC - 0.13, TOP, BEAM, 0.22, M.steel);
  for (const z of [-ZC, ZC]) for (let i = 0; i < 3; i++) ibeam(fr, "x", z, FRAMES[i] + 0.13, FRAMES[i + 1] - 0.13, TOP, BEAM, 0.2, M.steel);
  for (const z of [-3.0, -1.5, 0, 1.5, 3.0]) for (let i = 0; i < 3; i++) ibeam(fr, "x", z, FRAMES[i] + 0.11, FRAMES[i + 1] - 0.11, TOP, PURL, 0.14, M.steel);
  const rod = (a, b) => {
    const A = new THREE.Vector3(...a);
    const B = new THREE.Vector3(...b);
    const r = box(fr, 0.05, A.distanceTo(B), 0.05, M.brace);
    r.position.copy(A).add(B).multiplyScalar(0.5);
    r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  };
  const yb0 = SLAB + 0.3;
  const yb1 = TOP - BEAM - 0.1;
  rod([-XI + 0.15, yb0, -ZC], [XI - 0.15, yb1, -ZC]);
  rod([XI - 0.15, yb0, -ZC], [-XI + 0.15, yb1, -ZC]);
  for (const x of [-X1, X1]) {
    rod([x, yb0, -ZC + 0.15], [x, yb1, -0.05]);
    rod([x, yb0, -0.05], [x, yb1, -ZC + 0.15]);
    rod([x, yb0, ZC - 0.15], [x, yb1, 0.05]);
    rod([x, yb0, 0.05], [x, yb1, ZC - 0.15]);
  }
  merge(fr);

  // 3. ROOF DECK: profiled steel sheet on the beams, then insulation and a waterproof membrane.
  const rd = node("roof_deck", root);
  span(rd, [-6.55, TOP, -4.6], [6.55, TOP + 0.08, 4.6], M.deck);
  span(rd, [-6.55, TOP + 0.08, -4.6], [6.55, TOP + 0.2, 4.6], M.membrane);
  merge(rd);

  // 4. WALL PANELS: insulated panels fixed to the outside of the frame on the back and sides, and
  // the fascia band over the shopfront. They close the shop in but carry no roof.
  const wp = node("wall_panels", root);
  span(wp, [-6.72, SLAB, -4.72], [6.72, PARAPET, -4.6], M.panel);
  for (const s of [-1, 1]) span(wp, [s * 6.6, SLAB, -4.6], [s * 6.72, PARAPET, 4.72], M.panel);
  span(wp, [-6.6, TRANSOM, 4.6], [6.6, PARAPET, 4.72], M.panel);
  span(wp, [-6.62, 3.75, 4.72], [6.62, 4.25, 4.76], M.band);
  for (const [a, b] of [[[-6.76, PARAPET, -4.76], [6.76, PARAPET + 0.06, -4.56]], [[-6.76, PARAPET, 4.56], [6.76, PARAPET + 0.06, 4.76]]]) span(wp, a, b, M.trim);
  for (const s of [-1, 1]) span(wp, [s * 6.56, PARAPET, -4.56], [s * 6.76, PARAPET + 0.06, 4.56], M.trim);
  merge(wp);

  // 5. GLASS SHOPFRONT: aluminium mullions and rails with glass between, an automatic sliding door
  // standing open.
  const sf = node("shopfront", root);
  const zf = GLASS_Z;
  for (const x of MULLIONS) span(sf, [x - 0.05, SLAB, zf - 0.07], [x + 0.05, TRANSOM, zf + 0.07], M.alu);
  span(sf, [-6.6, TRANSOM - 0.08, zf - 0.07], [6.6, TRANSOM + 0.02, zf + 0.07], M.alu);
  span(sf, [-6.6, SLAB, zf - 0.07], [DOOR[0], SLAB + 0.12, zf + 0.07], M.alu);
  span(sf, [DOOR[1], SLAB, zf - 0.07], [6.6, SLAB + 0.12, zf + 0.07], M.alu);
  span(sf, [DOOR[0], DOOR[2], zf - 0.07], [DOOR[1], DOOR[2] + 0.1, zf + 0.07], M.alu);
  for (let i = 0; i < MULLIONS.length - 1; i++) {
    const [a, b] = [MULLIONS[i] + 0.05, MULLIONS[i + 1] - 0.05];
    const y0 = a > DOOR[0] - 0.1 && b < DOOR[1] + 0.1 ? DOOR[2] + 0.1 : SLAB + 0.12;
    span(sf, [a, y0, zf - 0.01], [b, TRANSOM - 0.08, zf + 0.01], M.glass);
  }
  // The two door leaves, slid open behind the fixed glass on each side.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-2.0, -1.0] : [1.0, 2.0];
    const z = zf - 0.16;
    span(sf, [a, SLAB + 0.02, z - 0.03], [b, SLAB + 0.1, z + 0.03], M.alu);
    span(sf, [a, DOOR[2] - 0.1, z - 0.03], [b, DOOR[2], z + 0.03], M.alu);
    span(sf, [a, SLAB + 0.1, z - 0.03], [a + 0.06, DOOR[2] - 0.1, z + 0.03], M.alu);
    span(sf, [b - 0.06, SLAB + 0.1, z - 0.03], [b, DOOR[2] - 0.1, z + 0.03], M.alu);
    span(sf, [a + 0.06, SLAB + 0.1, z - 0.01], [b - 0.06, DOOR[2] - 0.1, z + 0.01], M.glass);
  }
  span(sf, [-2.05, DOOR[2], zf - 0.24], [2.05, DOOR[2] + 0.12, zf - 0.08], M.trim);
  merge(sf);

  // 6. SHELVES AND COUNTER: shelf units with goods, wall shelving, the counter and till, stock
  // cartons, and the ceiling lights.
  const sc = node("shelves_counter", root);
  let gi = 0;
  const goods = (x0, x1, y, z0, z1) => {
    for (let x = x0 + 0.05; x < x1 - 0.2; x += 0.32) {
      const h = 0.18 + ((gi * 7) % 5) * 0.03;
      span(sc, [x, y, z0], [x + 0.24, y + h, z1], M.goods[gi++ % M.goods.length]);
    }
  };
  const LEVELS = [SLAB + 0.12, SLAB + 0.55, SLAB + 0.98, SLAB + 1.41];
  for (const [x0, x1, z0, z1] of GONDOLAS) {
    const xm = (x0 + x1) / 2;
    span(sc, [xm - 0.04, SLAB, z0], [xm + 0.04, SLAB + 1.7, z1], M.shelfBack);
    span(sc, [x0, SLAB, z0], [x1, SLAB + 0.12, z1], M.shelfBack);
    for (const z of [z0, z1]) span(sc, [x0, SLAB, z - 0.03], [x1, SLAB + 1.7, z + 0.03], M.shelf);
    for (const y of LEVELS) {
      span(sc, [x0, y - 0.03, z0], [x1, y, z1], M.shelf);
      for (const [a, b] of [[x0 + 0.04, xm - 0.06], [xm + 0.06, x1 - 0.04]]) {
        for (let z = z0 + 0.1; z < z1 - 0.3; z += 0.34) span(sc, [a, y, z], [b, y + 0.16 + ((gi * 3) % 4) * 0.04, z + 0.26], M.goods[gi++ % M.goods.length]);
      }
    }
  }
  for (const [a, b] of WALL_SHELF.runs) {
    span(sc, [a, SLAB, WALL_SHELF.z0], [b, SLAB + 1.9, WALL_SHELF.z0 + 0.06], M.shelfBack);
    for (const x of [a, b]) span(sc, [x - 0.03, SLAB, WALL_SHELF.z0], [x + 0.03, SLAB + 1.9, WALL_SHELF.z1], M.shelf);
    for (const y of [...LEVELS, SLAB + 1.84]) {
      span(sc, [a, y - 0.03, WALL_SHELF.z0], [b, y, WALL_SHELF.z1], M.shelf);
      if (y < SLAB + 1.8) goods(a, b, y, WALL_SHELF.z0 + 0.08, WALL_SHELF.z1 - 0.05);
    }
  }
  const [cx0, cx1, cz0, cz1] = COUNTER;
  span(sc, [cx0, SLAB, cz0], [cx1, SLAB + 0.95, cz1], M.counter);
  span(sc, [cx0 - 0.08, SLAB + 0.95, cz0 - 0.05], [cx1 + 0.05, SLAB + 1.0, cz1 + 0.05], M.worktop);
  span(sc, [cx0 + 0.3, SLAB + 1.0, 1.3], [cx0 + 0.65, SLAB + 1.12, 1.7], M.char);
  span(sc, [cx0 + 0.55, SLAB + 1.12, 1.35], [cx0 + 0.6, SLAB + 1.4, 1.65], M.char);
  // Stock cartons in the back corner.
  const [sx0, sx1, sz0, sz1] = STOCK;
  for (const [x, y, z, s] of [[sx0, SLAB, sz0, 0.45], [sx0 + 0.48, SLAB, sz0, 0.45], [sx0, SLAB, sz0 + 0.4, 0.4], [sx0 + 0.48, SLAB, sz0 + 0.4, 0.4], [sx0 + 0.05, SLAB + 0.45, sz0 + 0.02, 0.4], [sx0 + 0.5, SLAB + 0.45, sz0 + 0.05, 0.38]]) {
    span(sc, [x, y, z], [Math.min(sx1, x + s), y + s, Math.min(sz1, z + s)], M.carton);
  }
  // Ceiling lights hung from the secondary beams.
  for (const x of [-4.3, 0, 4.3]) for (const z of [-2.25, 0.75, 3.0]) span(sc, [x - 0.7, TOP - PURL - 0.12, z - 0.1], [x + 0.7, TOP - PURL - 0.06, z + 0.1], M.lamp);
  merge(sc);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root, 0, 1.5, 0);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // The lights come on as the clip starts and go off for a moment at the end.
  const lights = node("shop_lights", life, 0, -1.5, 0);
  lights.scale.setScalar(0);
  for (const x of [-4.3, 0, 4.3]) for (const z of [-2.25, 0.75, 3.0]) span(lights, [x - 0.65, TOP - PURL - 0.135, z - 0.08], [x + 0.65, TOP - PURL - 0.115, z + 0.08], M.lit);
  span(lights, [-6.2, SLAB + 0.005, -3.7], [6.2, SLAB + 0.01, 4.4], mat("#ffd27a", { plain: true, glow: "#3a2a0a", glass: 0.18 }));
  tracks.push(track("shop_lights", "scale", DUR, (t) => onBetween(t, 0.6, DUR - 0.6, 0.15), 15));

  // The load path: roof -> beams -> columns -> pads. Inner frames: under the beam and down the
  // column inside the shop. End frames: over the roof edge and down outside the side walls.
  const streams = [];
  for (const s of [1, -1]) {
    for (const x of [-XI, XI]) streams.push([[x, TOP - BEAM - 0.3, 0], [x, TOP - BEAM - 0.3, s * 3.65], [x, SLAB + 0.1, s * 3.65]]);
    for (const x of [-X1, X1]) {
      const xo = Math.sign(x) * 7.3;
      streams.push([[x, PARAPET + 0.4, 0], [x, PARAPET + 0.4, s * ZC], [xo, PARAPET + 0.4, s * ZC], [xo, -0.9, s * ZC]]);
    }
  }
  streams.forEach((pts, i) => {
    const id = `load_${i}`;
    const g = node(id, life, 0, -1.5, 0);
    tracks.push(...arrowStream(`${id}_a`, g, pts, 6, 12, DUR, M.load, 0.45));
  });

  const ppl = node("people", life, 0, -1.5, 0);
  const Y = SLAB;
  const E = Math.PI / 2; // facing +x
  const W = -Math.PI / 2; // facing -x
  const N = Math.PI; // facing into the shop (-z)

  // Shopper A: comes in, browses the left aisle, pays at the counter and leaves.
  person("shopperA", ppl, { shirt: "#c8693a", pants: "#2b2b35", skin: 0, hair: "#1c1410" });
  const aR = route([
    [0, 0.5, Y, 5.7, N], [5.0, 0.5, Y, 1.6], [9.0, -3.35, Y, 1.6], [12.0, -3.35, Y, -1.2],
    [12.1, -3.35, Y, -1.2, W], [15.5, -3.35, Y, -1.2], [15.6, -3.35, Y, -1.2, E], [18.0, -3.35, Y, -1.2],
    [21.0, -3.35, Y, 1.6], [27.5, 3.3, Y, 1.6], [27.6, 3.3, Y, 1.6, E], [30.5, 3.3, Y, 1.6],
    [33.0, 0.5, Y, 3.0], [35.6, 0.5, Y, 5.7], [35.7, 0.5, Y, 5.7, N], [DUR, 0.5, Y, 5.7],
  ], N);
  tracks.push(...walker("shopperA", aR, DUR));

  // Shopper B: browses the back wall, pays, goes out and comes straight back in.
  person("shopperB", ppl, { shirt: "#5a8a5a", pants: "#3d5a80", skin: 1, hair: "#2b2118", h: 1.65 });
  const bR = route([
    [0, 0.9, Y, -3.2, N], [4.0, 0.9, Y, -3.2], [6.4, 3.3, Y, -3.2], [11.2, 3.3, Y, 1.6],
    [11.3, 3.3, Y, 1.6, E], [14.5, 3.3, Y, 1.6], [17.5, 0.5, Y, 3.0], [20.5, 0.5, Y, 5.5],
    [21.4, -0.4, Y, 5.5], [21.5, -0.4, Y, 5.5, N], [22.0, -0.4, Y, 5.5], [25.0, -0.4, Y, 3.0],
    [30.4, 0, Y, -2.4], [31.6, 0.9, Y, -3.2], [31.7, 0.9, Y, -3.2, N], [DUR, 0.9, Y, -3.2],
  ], N);
  tracks.push(...walker("shopperB", bR, DUR));
  // Reaching up to the back shelf while browsing.
  const bArm = tracks.findIndex((tr) => tr.name === "shopperB_armR.quaternion");
  tracks[bArm] = track("shopperB_armR", "rotation", DUR, (t) => {
    const k = Math.max(onBetween(t, 0.5, 3.6, 0.4), onBetween(t, 32.2, DUR + 1, 0.4));
    return [(bR.walking(t) ? Math.sin(t * 9) * -0.4 : 0) - 1.9 * k, 0, 0];
  });

  // Cashier behind the counter, scanning while each shopper pays.
  const cashier = person("cashier", ppl, { shirt: "#2f6f73", pants: "#2b2b35", skin: 2, hair: "#6b4428" });
  cashier.position.set(5.6, Y, 1.5);
  cashier.rotation.y = W;
  const paying = (t) => Math.max(onBetween(t, 11.4, 14.3, 0.3), onBetween(t, 27.8, 30.3, 0.3));
  tracks.push(track("cashier", "scale", DUR, () => 1));
  tracks.push(track("cashier_armR", "rotation", DUR, (t) => [-1.1 * paying(t) + Math.sin(t * 7) * 0.25 * paying(t), 0, 0]));
  tracks.push(track("cashier_armL", "rotation", DUR, (t) => [-0.9 * paying(t), 0, 0]));
  tracks.push(track("cashier_head", "rotation", DUR, (t) => [0.2 * paying(t), Math.sin((t / DUR) * Math.PI * 4) * 0.25 * (1 - paying(t)), 0]));

  // Shopkeeper: takes a carton from the stock corner, fills the left shelf unit, twice per loop.
  const keeper = person("keeper", ppl, { shirt: "#e0c050", pants: "#3a3834", skin: 3, hair: "#1c1410" });
  const carton = node("keeper_box", keeper, 0, 1.0, 0.36);
  box(carton, 0.42, 0.32, 0.32, M.carton);
  const KX = -5.7;
  const kR = route([
    [0, -5.65, Y, -2.9, N], [3.0, -5.65, Y, -2.9], [5.3, KX, Y, -0.6], [5.4, KX, Y, -0.6, E], [12.0, KX, Y, -0.6],
    [14.3, -5.65, Y, -2.9], [14.4, -5.65, Y, -2.9, N], [17.0, -5.65, Y, -2.9], [20.1, KX, Y, 0.2], [20.2, KX, Y, 0.2, E],
    [27.0, KX, Y, 0.2], [30.3, -5.65, Y, -2.9], [30.4, -5.65, Y, -2.9, N], [DUR, -5.65, Y, -2.9],
  ], N);
  tracks.push(...walker("keeper", kR, DUR).filter((tr) => !tr.name.startsWith("keeper_arm")));
  const shelving = (t) => Math.max(onBetween(t, 5.5, 11.8, 0.4), onBetween(t, 20.3, 26.8, 0.4));
  const carrying = (t) => (t > 2.6 && t < 5.4) || (t > 16.6 && t < 20.2);
  const picking = (t) => Math.max(onBetween(t, 0.3, 3.0, 0.4), onBetween(t, 14.6, 17.0, 0.4), onBetween(t, 30.6, DUR + 1, 0.4));
  for (const side of [-1, 1]) {
    tracks.push(track(`keeper_arm${side < 0 ? "L" : "R"}`, "rotation", DUR, (t) => {
      if (carrying(t)) return [-1.1, 0, 0];
      const sh = shelving(t);
      const pk = picking(t);
      const wave = Math.sin(t * 5 + (side < 0 ? 0 : Math.PI)) * 0.25;
      return [-(1.35 + wave) * sh - (0.9 + wave * 0.6) * pk, 0, 0];
    }));
  }
  // The carton: picked up, carried, then emptied onto the shelf a little at a time.
  const boxScale = (t, t0, t1, t2) => {
    if (t < t0 - 0.3 || t > t2) return 0;
    if (t < t0) return (t - (t0 - 0.3)) / 0.3;
    if (t < t1) return 1;
    return Math.max(0, 1 - Math.floor(((t - t1) / (t2 - t1)) * 4) / 4);
  };
  tracks.push(track("keeper_box", "scale", DUR, (t) => Math.max(boxScale(t, 2.6, 6.0, 11.8), boxScale(t, 16.6, 20.8, 26.8)), 15));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const SHOP = {
  id: "shop",
  world: "yard",
  build: buildShop,
  clip: "how_it_works",
  available: true,
  display: 5.4,
  views: { explore: [4.6, 4.4, 7.2], how: [-0.3, 1.5, 5.0], build: [7.5, 9.5, 11.5] },
  parts: ["slab", "steel_frame", "roof_deck", "wall_panels", "shopfront", "shelves_counter"],
  steps: [["slab"], ["steel_frame"], ["roof_deck"], ["wall_panels"], ["shopfront"], ["shelves_counter"]],
  tutorial: { parts: 5, tools: 5, steps: 6 },
};
