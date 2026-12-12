// DISTILLATION COLUMN: separates a mixture of two liquids (here water and alcohol, as in making
// fuel ethanol) by their boiling points. The column's front is cut away to show its trays. Built in
// its real order: the skirt it stands on, the reboiler (the heater at the bottom), the column shell,
// the trays inside, the feed line with its preheater, the condenser at the top, the reflux drum,
// the pump and product lines, and the ladder and platforms. Units are metres; +z is the front.
// How It Works (24 s loop): the mixture (green) comes in halfway up. Steam heats the reboiler, so
// the liquid at the bottom boils. The vapour (yellow) bubbles up through holes in each tray, and
// the liquid (blue) flows down across each tray and over a little wall to the one below. On every
// tray the rising vapour and falling liquid swap: the alcohol, which boils easier, goes up; the
// water goes down. So the top gets richer in alcohol and cooler, the bottom richer in water and
// hotter (the glow up the column). At the top, the condenser turns the vapour to liquid; some goes
// back down as reflux to keep the trays working, and the rest is the product. Water leaves at the
// bottom.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, pipe, span, track, worker } from "../structures/sk.js";

const DUR = 24;
const CR = 0.42; // column radius
const Y0 = 0.7; // column bottom
const Y1 = 4.2; // column top
const NT = 8; // trays
const trayY = (k) => Y0 + 0.45 + k * ((Y1 - Y0 - 0.8) / (NT - 1));
const FEED = 4; // feed tray

export function buildDistillation() {
  const scene = new THREE.Group();
  const root = node("distillation", scene);
  const M = {
    shell: mat("#d8d4ca", { noise: 4 }),
    inner: mat("#9aa3a8", { noise: 4 }),
    steel: mat("#9aa3a8", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    tray: mat("#7a7f84", { noise: 3 }),
    yellow: mat("#e0b040", { noise: 3 }),
    green: mat("#5ab05a", { noise: 3 }),
    blue: mat("#3a60c0", { noise: 3 }),
    steam: mat("#E6E0D2", { noise: 3 }),
    red: mat("#c8402e", { noise: 3 }),
    floor: mat("#5d6266", { noise: 5 }),
    concrete: mat("#a8a49a", { noise: 6 }),
    water: mat("#3a8ac8", { noise: 3 }),
    liq: mat("#6ab0e8", { plain: true, glow: "#3a90d8" }),
    vap: mat("#ffe066", { plain: true, glow: "#ffcc33" }),
    feed: mat("#7ae05a", { plain: true, glow: "#4ac83a" }),
    hot: mat("#ff6a3a", { plain: true, glow: "#ff4a1a", glass: 0.35 }),
    coolW: mat("#6ad0ff", { plain: true, glow: "#3ab0ff" }),
    steamF: mat("#f2f0e6", { plain: true, glow: "#d8d4ca" }),
  };

  // 1. SKIRT: a concrete pad and a steel skirt that hold the column upright.
  const sk = node("skirt", root);
  span(sk, [-2.0, -0.02, -1.2], [2.0, 0.0, 1.2], M.floor);
  span(sk, [-0.8, 0, -0.8], [0.8, 0.15, 0.8], M.concrete);
  cyl(sk, CR + 0.02, Y0 - 0.15, M.dark, 0, 0.15 + (Y0 - 0.15) / 2, 0, "y", 14);
  merge(sk);

  // 2. REBOILER: a heat exchanger beside the bottom. Steam in its tubes boils the liquid that
  // collects at the bottom of the column.
  const rb = node("reboiler", root);
  cyl(rb, 0.24, 1.0, M.shell, -1.05, 0.65, 0.0, "x", 12);
  for (const x of [-1.55, -0.55]) cyl(rb, 0.27, 0.05, M.steel, x, 0.65, 0, "x", 12);
  pipe(rb, [[-0.55, 0.65, 0], [-CR, 0.85, 0]], 0.07, M.steel, 6); // vapour back into the column
  pipe(rb, [[-0.3, Y0 + 0.05, 0.2], [-0.6, 0.45, 0.2], [-0.9, 0.45, 0.2]], 0.05, M.steel, 6); // liquid in
  pipe(rb, [[-1.6, 0.65, 0.1], [-1.8, 0.9, 0.3], [-1.8, 1.4, 0.3]], 0.05, M.steam, 6); // steam in
  pipe(rb, [[-1.4, 0.42, -0.1], [-1.4, 0.15, -0.3]], 0.04, M.steam, 6); // condensate out
  for (const [x, z] of [[-1.4, 0], [-0.7, 0]]) span(rb, [x - 0.05, 0.15, z - 0.15], [x + 0.05, 0.42, z + 0.15], M.steel);
  merge(rb);

  // 3. COLUMN: a tall steel shell with insulation, cut away at the front.
  const cl = node("column", root);
  const out = new THREE.Mesh(new THREE.LatheGeometry([[CR, Y0], [CR, Y1]].map(([r, y]) => new THREE.Vector2(r, y)), 16, 0.7, Math.PI * 2 - 1.4), M.shell);
  const inn = new THREE.Mesh(new THREE.LatheGeometry([[CR, Y1], [CR, Y0]].map(([r, y]) => new THREE.Vector2(r, y)), 16, 0.7, Math.PI * 2 - 1.4), M.inner);
  cl.add(out, inn);
  cyl(cl, CR, 0.05, M.shell, 0, Y0, 0, "y", 16);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(CR, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.shell);
  dome.position.y = Y1;
  cl.add(dome);
  merge(cl);

  // 4. TRAYS: steel plates full of small holes, each with a gap at one side (the downcomer) and a
  // low wall (the weir) that holds a layer of liquid on the tray for the vapour to bubble through.
  const tr = node("trays", root);
  for (let k = 0; k < NT; k++) {
    const y = trayY(k);
    const s = k % 2 ? 1 : -1; // the downcomer swaps sides each tray
    span(tr, [s > 0 ? -CR + 0.02 : -CR + 0.18, y, -CR + 0.1], [s > 0 ? CR - 0.18 : CR - 0.02, y + 0.03, CR - 0.1], M.tray);
    span(tr, [s * (CR - 0.2) - 0.015, y - 0.25, -CR + 0.1], [s * (CR - 0.2) + 0.015, y + 0.03, CR - 0.1], M.tray); // downcomer wall
    span(tr, [-s * (CR - 0.2) - 0.01, y + 0.03, -CR + 0.1], [-s * (CR - 0.2) + 0.01, y + 0.09, CR - 0.1], M.tray); // weir
    for (let i = 0; i < 4; i++) box(tr, 0.04, 0.005, 0.04, M.dark, -0.15 + i * 0.1 - s * 0.05, y + 0.032, 0.15);
  }
  merge(tr);

  // 5. FEED: the mixture comes in halfway up, through a preheater that warms it close to boiling.
  const fe = node("feed", root);
  const fy = trayY(FEED) + 0.15;
  const feedPts = [[1.7, 0.15, 0.5], [1.7, fy, 0.5], [1.2, fy, 0.3], [CR, fy, 0.1]];
  pipe(fe, feedPts, 0.05, M.green, 6);
  cyl(fe, 0.16, 0.7, M.shell, 1.7, 1.3, 0.5, "y", 10); // preheater
  merge(fe);

  // 6. CONDENSER: at the top, cooling-water tubes turn the vapour back into liquid.
  const cn = node("condenser", root);
  pipe(cn, [[0, Y1 + CR, 0], [0, Y1 + 0.6, 0], [0.6, Y1 + 0.6, 0]], 0.1, M.steel, 8);
  cyl(cn, 0.22, 1.1, M.shell, 1.15, Y1 + 0.6, 0, "x", 12);
  for (const x of [0.6, 1.7]) cyl(cn, 0.25, 0.05, M.steel, x, Y1 + 0.6, 0, "x", 12);
  pipe(cn, [[1.5, Y1 + 0.38, 0.1], [1.6, Y1 - 0.1, 0.4], [1.9, 0.15, 0.6]], 0.04, M.water, 5); // water in
  pipe(cn, [[0.8, Y1 + 0.82, 0.1], [0.9, Y1 + 1.0, 0.4], [1.95, Y1 + 0.9, 0.5], [2.0, 0.15, 0.4]], 0.04, M.water, 5); // water out
  merge(cn);

  // 7. REFLUX DRUM: catches the liquid from the condenser. A pump sends part back to the top tray
  // (the reflux) and the rest out as the product.
  const rd = node("refluxdrum", root);
  pipe(rd, [[1.7, Y1 + 0.38, 0], [1.75, Y1 - 0.4, -0.3]], 0.05, M.steel, 6);
  cyl(rd, 0.25, 0.9, M.shell, 1.35, Y1 - 0.55, -0.35, "x", 12);
  for (const x of [1.0, 1.65]) span(rd, [x - 0.04, Y1 - 0.8, -0.5], [x + 0.04, Y1 - 0.75, -0.2], M.steel);
  merge(rd);

  // 8. PRODUCTS: the pump and lines: reflux back into the top, alcohol out to its tank (yellow),
  // and water out of the bottom (blue).
  const pr = node("products", root);
  cyl(pr, 0.12, 0.2, M.dark, 1.2, 0.25, -0.8, "y", 8); // pump
  const REFLUX = [[1.35, Y1 - 0.8, -0.35], [1.3, 1.0, -0.6], [1.2, 0.35, -0.8], [0.9, 0.5, -0.7], [0.7, Y1 - 0.2, -0.3], [CR, Y1 - 0.2, -0.1]];
  pipe(pr, REFLUX, 0.04, M.yellow, 5);
  const DIST = [[1.2, 0.25, -0.8], [1.8, 0.25, -0.8], [1.8, 0.15, -0.4]];
  pipe(pr, DIST, 0.04, M.yellow, 5);
  cyl(pr, 0.25, 0.5, M.yellow, 1.8, 0.25, -0.15, "y", 10); // product drum
  const BOTT = [[0.2, Y0 - 0.05, 0.3], [0.5, 0.3, 0.7], [1.1, 0.25, 0.8]];
  pipe(pr, BOTT, 0.04, M.blue, 5);
  merge(pr);

  // 9. PLATFORMS: a caged ladder up the back and platforms with yellow rails for the operators.
  const pf = node("platforms", root);
  for (let y = 0.3; y < Y1 + 0.3; y += 0.3) box(pf, 0.36, 0.03, 0.03, M.steel, -0.1, y, -CR - 0.22);
  for (const x of [-0.28, 0.08]) span(pf, [x - 0.015, 0.15, -CR - 0.235], [x + 0.015, Y1 + 0.4, -CR - 0.205], M.steel);
  for (const y of [2.1, Y1 + 0.1]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(CR + 0.02, CR + 0.4, 16, 1, Math.PI * 0.05, Math.PI * 0.9), M.tray);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = y;
    pf.add(ring);
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI * 0.05 + (k / 8) * Math.PI * 0.9;
      box(pf, 0.03, 0.5, 0.03, M.yellow, Math.cos(a) * (CR + 0.38), y + 0.25, -Math.sin(a) * (CR + 0.38));
    }
  }
  merge(pf);

  // CREW: a chemist in a lab coat checks the product on a tablet, an operator walks the plant, and
  // another checks the valves on the platform.
  const cw = node("crew", root);
  worker("dist_chem", cw, 1.15, 1.25, -2.4, { vest: null, hat: null, coat: "#f2f0e6", shirt: "#3a60c0", tablet: true });
  worker("dist_op", cw, -1.1, 1.0, 2.6, { skin: 1 });
  worker("dist_top", cw, -0.55, -0.55, 0.9, { y: 2.13, skin: 3, shirt: "#5a5f64" });

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];

  // Hot at the bottom, cooler going up: a glow on each tray that gets weaker towards the top.
  for (let k = 0; k < NT; k++) {
    const g = node(`heat_${k}`, life, 0, trayY(k) + 0.06, 0);
    box(g, CR * 1.5, 0.06, CR * 1.4, M.hot);
    const w = 1 - k / NT;
    tracks.push(track(`heat_${k}`, "scale", DUR, (t) => { const v = w * (0.75 + 0.25 * Math.sin(t * 3 + k)); return [v + 0.05, 1, v + 0.05]; }, 15));
  }
  // Vapour bubbling up, liquid zig-zagging down over the weirs.
  const vapPts = [[0, Y0 + 0.2, 0.15]];
  for (let k = 0; k < NT; k++) vapPts.push([(k % 2 ? -0.1 : 0.1), trayY(k) + 0.12, 0.2]);
  vapPts.push([0, Y1 + 0.3, 0.1], [0, Y1 + 0.6, 0], [0.6, Y1 + 0.6, 0], [1.6, Y1 + 0.6, 0.1]);
  tracks.push(...arrowStream("vap", node("vapour", life), vapPts, 12, 4, DUR, M.vap, 0.1));
  const liqPts = [[CR - 0.05, Y1 - 0.2, 0.25]];
  for (let k = NT - 1; k >= 0; k--) {
    const s = k % 2 ? 1 : -1;
    liqPts.push([-s * (CR - 0.1), trayY(k) + 0.08, 0.25], [s * (CR - 0.1), trayY(k) + 0.08, 0.25], [s * (CR - 0.1), trayY(k) - 0.2, 0.25]);
  }
  liqPts.push([0.2, Y0 + 0.05, 0.3], ...BOTT.slice(1));
  tracks.push(...arrowStream("liq", node("liquid", life), liqPts, 14, 6, DUR, M.liq, 0.09));
  // The feed coming in, reflux going back, product out.
  tracks.push(...arrowStream("fd", node("feedflow", life), feedPts.map(([x, y, z]) => [x, y, z + 0.06]), 4, 3, DUR, M.feed, 0.1));
  tracks.push(...arrowStream("rf", node("reflux", life), [[1.7, Y1 + 0.38, 0.05], [1.75, Y1 - 0.35, -0.25], ...REFLUX.map(([x, y, z]) => [x, y, z + 0.06])], 6, 4, DUR, M.vap, 0.09));
  tracks.push(...arrowStream("pd", node("product", life), DIST.map(([x, y, z]) => [x, y + 0.08, z]), 2, 2, DUR, M.vap, 0.09));
  // Steam into the reboiler, cooling water through the condenser.
  tracks.push(...arrowStream("st", node("steamflow", life), [[-1.8, 1.4, 0.35], [-1.8, 0.9, 0.35], [-1.55, 0.65, 0.1], [-0.6, 0.65, 0.1]], 3, 2, DUR, M.steamF, 0.09));
  tracks.push(...arrowStream("cw", node("coolwater", life), [[1.9, 0.2, 0.65], [1.6, Y1 - 0.1, 0.45], [1.5, Y1 + 0.42, 0.15], [0.8, Y1 + 0.78, 0.15], [0.9, Y1 + 1.0, 0.45], [1.95, Y1 + 0.9, 0.55], [2.0, 0.2, 0.45]], 8, 6, DUR, M.coolW, 0.09));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const DISTILLATION = {
  id: "distillation",
  world: "chem",
  build: buildDistillation,
  clip: "how_it_works",
  available: true,
  display: 5.0,
  views: { explore: [0.4, 3.0, 6.6], how: [0.2, 2.8, 4.6], build: [7.5, 8.5, 11] },
  parts: ["skirt", "reboiler", "column", "trays", "feed", "condenser", "refluxdrum", "products", "platforms", "crew"],
  steps: [["skirt"], ["column"], ["trays"], ["reboiler"], ["feed"], ["condenser"], ["refluxdrum"], ["products"], ["platforms"], ["crew"]],
  tutorial: { parts: 7, tools: 6, steps: 6 },
};
