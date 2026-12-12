// MAGLEV HEART: a total artificial heart with one spinning part that floats on magnets and never
// touches anything, so nothing wears out. One rotor has blades on both faces: the front face pumps
// blood to the body (the left heart's job) and the back face pumps it to the lungs (the right
// heart's job). Shown the way engineers test one: on a mock circulation loop, with a "lungs" tank
// and a "body" tank standing in for the patient. Built in its real order: the stand, the housing
// (brushed titanium with a rose-gold back, clamped by a gold ring, with a glass window cut into its
// front cover), the motor coils, the magnetic bearings, the rotor, the inflow pipes with their mesh
// cuffs, the outflow grafts, the mock loop and the controller with its driveline and batteries.
// Units are metres, and the pump is shown about seven times its real size; +z is the front.
// How It Works (24 s loop): the coils spin the rotor about 2,000 times a minute (shown slowed). The
// bearing magnets hold it floating in the middle: the cyan ring is the gap, never closed. Red blood
// from the lungs tank comes in at the front, the front blades fling it out of the gold outlet into
// the aorta graft and round to the body tank. Dark blood from the body comes in at the back and
// goes out of the steel outlet to the lungs. Once a second the rotor shifts a little forward and
// back, which gives the flow a pulse, like a heartbeat.
import * as THREE from "three";
import { TAU, spin } from "../power/pk.js";
import { arrowStream, box, cyl, hose, mat, merge, node, span, track } from "../structures/sk.js";

const DUR = 24;
const C = [0, 1.35, 0]; // pump centre; its axis runs along z
const R = 0.5; // housing radius
const HZ = 0.2; // housing half-depth
const TX = 1.85; // tanks at ±TX
const rotorTurn = spin(0, 2, 22, 24, 30, DUR);
const WIN = [Math.PI * 0.9, Math.PI * 1.9]; // the window in the front cover (the lower half)
const at = (a, r, z) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, z];

/** A flat ring (or part ring) facing +z at depth z, seen from both sides. */
function ring(parent, r0, r1, z, m, start = 0, len = TAU, seg = 32) {
  for (const flip of [false, true]) {
    const mesh = new THREE.Mesh(new THREE.RingGeometry(r0, r1, seg, 1, start, len), m);
    mesh.position.set(C[0], C[1], z + (flip ? -0.001 : 0));
    if (flip) { mesh.rotation.y = Math.PI; mesh.scale.x = -1; }
    parent.add(mesh);
  }
}
/** A smooth shell turned round the pump's axis (z), from a profile of [radius, z] points. */
function shellZ(parent, profile, m, seg = 32) {
  const g = new THREE.Group();
  g.position.set(...C);
  g.rotation.x = Math.PI / 2;
  parent.add(g);
  const pts = profile.map(([r, z]) => new THREE.Vector2(r, z)); // the turned group maps the profile's y to +z
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, seg), m));
  g.add(new THREE.Mesh(new THREE.LatheGeometry([...pts].reverse(), seg), m));
}
/** A short outlet nozzle with grooves, from p pointing along dir. Returns its open end. */
function nozzle(parent, p, dir, len, r, m, mDark) {
  const g = new THREE.Group();
  g.position.set(...p);
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize());
  parent.add(g);
  const add = (geo, mm, y) => { const me = new THREE.Mesh(geo, mm); me.position.y = y; g.add(me); };
  add(new THREE.CylinderGeometry(r, r * 1.15, len, 16), m, len / 2);
  for (const y of [len * 0.55, len * 0.8]) add(new THREE.CylinderGeometry(r * 1.12, r * 1.12, 0.025, 16), m, y);
  add(new THREE.CylinderGeometry(r * 0.75, r * 0.75, 0.01, 16), mDark, len + 0.001);
  return new THREE.Vector3(...p).addScaledVector(new THREE.Vector3(...dir).normalize(), len).toArray();
}

export function buildMaglevHeart() {
  const scene = new THREE.Group();
  const root = node("maglevheart", scene);
  const M = {
    titan: mat("#c8ced2", { noise: 2 }),
    titanDark: mat("#8a9298", { noise: 3 }),
    rose: mat("#c0503a", { noise: 2 }),
    gold: mat("#d0a848", { noise: 2 }),
    screw: mat("#e8ecee", { noise: 1 }),
    dark: mat("#2b2b35", { noise: 3 }),
    hole: mat("#15151a", { plain: true }),
    copper: mat("#b0703a", { noise: 4 }),
    magN: mat("#c8402e", { noise: 2 }),
    magS: mat("#3a60c0", { noise: 2 }),
    blade: mat("#e8ecee", { noise: 2 }),
    mesh: mat("#f2f0e6", { noise: 3, line: "#d0ccc0", every: 2 }),
    graft: mat("#ece4d4", { noise: 3, line: "#d4c8b0", every: 2 }),
    window: mat("#cfe8f4", { plain: true, glass: 0.25 }),
    tank: mat("#cfe0e8", { plain: true, glass: 0.28 }),
    redBlood: mat("#d02030", { plain: true, glass: 0.85 }),
    darkBlood: mat("#8a2a50", { plain: true, glass: 0.9 }),
    tube: mat("#d8e8f0", { plain: true, glass: 0.5 }),
    plinth: mat("#3A3834", { noise: 3 }),
    floor: mat("#5d6266", { noise: 5 }),
    cable: mat("#E6E0D2", { noise: 2 }),
    belt: mat("#2b2b35", { noise: 3 }),
    screen: mat("#0f1f2a", { plain: true }),
    lime: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    gap: mat("#6ae8ff", { plain: true, glow: "#3ad0ff", glass: 0.7 }),
    field: mat("#ffe066", { plain: true, glow: "#ffcc33", glass: 0.6 }),
    oxy: mat("#ff4a5a", { plain: true, glow: "#ff2a3a" }),
    deoxy: mat("#9a6ae0", { plain: true, glow: "#6a3ab0" }),
  };

  // 1. STAND: a round plinth and a slim polished post with a cradle that holds the pump up in the
  // middle of the loop.
  const sd = node("stand", root);
  span(sd, [-2.6, -0.02, -0.9], [2.6, 0.0, 0.9], M.floor);
  cyl(sd, 0.42, 0.08, M.plinth, 0, 0.04, 0, "y", 24);
  cyl(sd, 0.36, 0.02, M.titanDark, 0, 0.09, 0, "y", 24);
  cyl(sd, 0.045, C[1] - R - 0.15, M.titan, 0, 0.1 + (C[1] - R - 0.15) / 2, 0, "y", 12);
  const cradle = new THREE.Mesh(new THREE.TorusGeometry(R + 0.04, 0.025, 6, 24, Math.PI * 0.5), M.titanDark);
  cradle.position.set(C[0], C[1], -0.05);
  cradle.rotation.z = Math.PI * 1.25;
  sd.add(cradle);
  merge(sd);

  // 2. HOUSING: titanium, polished smooth inside so blood never sits still and clots. The back
  // half is anodised rose gold; a gold ring with screws clamps the halves together. A glass window
  // in the front cover (lower left) shows the rotor.
  const hs = node("housing", root);
  shellZ(hs, [[0.0, -HZ], [R - 0.08, -HZ], [R - 0.02, -HZ + 0.03], [R, -HZ + 0.08], [R, -0.01]], M.rose);
  shellZ(hs, [[R, 0.01], [R, HZ - 0.06], [R - 0.02, HZ - 0.02], [R - 0.06, HZ]], M.titan);
  const band = new THREE.Mesh(new THREE.TorusGeometry(R + 0.005, 0.04, 8, 40), M.gold);
  band.position.set(C[0], C[1], 0.0);
  hs.add(band);
  ring(hs, R - 0.1, R - 0.05, HZ + 0.002, M.gold); // gold trim on the front face
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU + 0.2;
    const p = at(a, R - 0.075, HZ + 0.008);
    cyl(hs, 0.016, 0.014, M.screw, p[0], p[1], p[2], "z", 8);
    box(hs, 0.018, 0.005, 0.004, M.hole, p[0], p[1], p[2] + 0.008);
  }
  ring(hs, 0.13, R - 0.1, HZ, M.titan, WIN[1], TAU - (WIN[1] - WIN[0])); // front cover
  ring(hs, 0.13, R - 0.1, HZ, M.window, WIN[0], WIN[1] - WIN[0]); // window
  cyl(hs, 0.15, 0.06, M.titan, C[0], C[1], HZ + 0.03, "z", 24); // inlet bosses
  cyl(hs, 0.15, 0.06, M.titan, C[0], C[1], -HZ - 0.03, "z", 24);
  // A gold tab on the side, where the driveline plugs in.
  box(hs, 0.16, 0.22, 0.12, M.gold, C[0] + R + 0.06, C[1] - 0.18, -0.02);
  // The two outlets: gold to the body (front half), steel to the lungs (back half).
  const AOUT = nozzle(hs, at(Math.PI * 0.78, R - 0.02, 0.08), [-0.55, 0.85, 0.15], 0.26, 0.085, M.gold, M.hole);
  const POUT = nozzle(hs, at(Math.PI * 0.42, R - 0.02, -0.08), [0.25, 1, -0.15], 0.26, 0.085, M.titan, M.hole);
  merge(hs);

  // 3. COILS: the motor. Copper coils round the back make a turning magnetic field that drags the
  // rotor's magnets round.
  const co = node("coils", root);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU;
    const p = at(a, 0.28, -HZ + 0.07);
    box(co, 0.11, 0.11, 0.07, M.copper, p[0], p[1], p[2], 0, 0, a);
  }
  merge(co);

  // 4. BEARINGS: electromagnets round the rim, with gold-tipped sensors that measure where the
  // rotor is thousands of times a second and nudge it back to the middle.
  const br = node("bearings", root);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.3;
    const p = at(a, R - 0.06, 0);
    box(br, 0.06, 0.12, 0.18, M.dark, p[0], p[1], p[2], 0, 0, a);
    const q = at(a + 0.3, R - 0.05, 0.1);
    box(br, 0.03, 0.03, 0.03, M.gold, q[0], q[1], q[2]);
  }
  merge(br);

  // 5. ROTOR: the only moving part. A disc with curved blades on both faces and a ring of magnets
  // (red and blue, north and south) round its edge.
  const rt0 = node("rotor", root, ...C);
  const rt = node("rotor_spin", rt0);
  cyl(rt, 0.36, 0.05, M.gold, 0, 0, 0, "z", 32);
  cyl(rt, 0.08, 0.16, M.titan, 0, 0, 0, "z", 16);
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU;
    for (const s of [1, -1]) box(rt, 0.24, 0.018, 0.08, M.blade, Math.cos(a) * 0.19, Math.sin(a) * 0.19, s * 0.06, 0, 0, a + s * 0.45);
  }
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU;
    box(rt, 0.06, 0.07, 0.06, k % 2 ? M.magN : M.magS, Math.cos(a) * 0.385, Math.sin(a) * 0.385, 0, 0, 0, a);
  }
  merge(rt);

  // 6. CUFFS: soft mesh collars a surgeon sews onto what's left of the patient's own heart (the two
  // top chambers). A curved titanium pipe leads from each into the pump's centre: the front one
  // feeds the body side, the back one the lungs side.
  const cf = node("cuffs", root);
  const FIN = hose(cf, [[C[0], C[1], HZ + 0.06], [C[0], C[1], HZ + 0.2], [0.12, C[1] + 0.25, HZ + 0.3], [0.3, C[1] + 0.6, HZ + 0.22], [0.42, C[1] + 0.85, 0.3]], 0.09, M.titan, 16);
  const BIN = hose(cf, [[C[0], C[1], -HZ - 0.06], [C[0], C[1], -HZ - 0.2], [-0.12, C[1] + 0.25, -HZ - 0.3], [-0.3, C[1] + 0.6, -HZ - 0.22], [-0.42, C[1] + 0.85, -0.3]], 0.09, M.titan, 16);
  for (const p of [FIN[FIN.length - 1], BIN[BIN.length - 1]]) {
    cyl(cf, 0.1, 0.05, M.titan, p[0], p[1], p[2], "y", 16);
    cyl(cf, 0.12, 0.22, M.mesh, p[0], p[1] + 0.13, p[2], "y", 16, 0.2);
  }
  merge(cf);

  // 7. GRAFTS: woven fabric tubes from the two outlets: the aorta (to the body) and the pulmonary
  // artery (to the lungs), each curving down into the top of its tank.
  const gr = node("grafts", root);
  const AO = hose(gr, [AOUT, [AOUT[0] - 0.18, AOUT[1] + 0.28, AOUT[2] + 0.04], [-1.0, C[1] + 0.95, 0.12], [-TX + 0.15, C[1] + 0.65, 0.05], [-TX, C[1] + 0.42, 0]], 0.075, M.graft, 12);
  const PA = hose(gr, [POUT, [POUT[0] + 0.1, POUT[1] + 0.3, POUT[2] - 0.05], [1.0, C[1] + 1.0, -0.12], [TX - 0.15, C[1] + 0.65, -0.05], [TX, C[1] + 0.42, 0]], 0.075, M.graft, 12);
  merge(gr);

  // 8. LOOP: the mock patient. The right tank is the lungs (blood full of oxygen, bright red); the
  // left is the body (blood that has given up its oxygen, dark). Clear tubes carry blood back from
  // each tank to the cuffs, so it goes round and round, like real circulation.
  const lp = node("loop", root);
  for (const [x, m] of [[-TX, M.darkBlood], [TX, M.redBlood]]) {
    cyl(lp, 0.38, 0.08, M.plinth, x, 0.04, 0, "y", 20);
    cyl(lp, 0.05, 0.62, M.titan, x, 0.39, 0, "y", 10);
    cyl(lp, 0.37, 0.06, M.titanDark, x, 0.73, 0, "y", 24);
    cyl(lp, 0.35, 1.0, M.tank, x, 1.26, 0, "y", 24);
    cyl(lp, 0.33, 0.62, m, x, 1.07, 0, "y", 24);
    cyl(lp, 0.37, 0.06, M.titanDark, x, 1.79, 0, "y", 24);
  }
  const LTUBE = hose(lp, [[TX - 0.3, 0.95, 0.18], [1.3, 0.95, 0.5], [0.8, C[1] + 0.55, 0.6], [0.52, C[1] + 1.15, 0.38], [0.42, C[1] + 1.12, 0.3]], 0.05, M.tube, 12);
  const BTUBE = hose(lp, [[-TX + 0.3, 0.95, -0.18], [-1.3, 0.95, -0.5], [-0.8, C[1] + 0.55, -0.6], [-0.52, C[1] + 1.15, -0.38], [-0.42, C[1] + 1.12, -0.3]], 0.05, M.tube, 12);
  merge(lp);

  // 9. CONTROLLER: the patient wears this on a belt. It runs the motor and the bearings through a
  // cable that comes out through the skin (the driveline), powered by two swappable batteries.
  const ct = node("controller", root);
  const DL = hose(ct, [[C[0] + R + 0.14, C[1] - 0.25, -0.02], [C[0] + R + 0.3, C[1] - 0.6, 0.15], [0.75, 0.3, 0.5], [0.95, 0.2, 0.55]], 0.022, M.cable, 8);
  span(ct, [0.95, 0.0, 0.38], [1.45, 0.34, 0.72], M.belt);
  span(ct, [1.0, 0.16, 0.72], [1.4, 0.3, 0.73], M.screen);
  for (const x of [0.83, 1.57]) {
    span(ct, [x - 0.08, 0.0, 0.42], [x + 0.08, 0.28, 0.68], M.titanDark);
    box(ct, 0.06, 0.02, 0.02, M.lime, x, 0.24, 0.685);
  }
  merge(ct);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  // Spin, and once a second a small shift forward and back: the pulse.
  tracks.push(track("rotor_spin", "rotation", DUR, (t) => [0, 0, rotorTurn(t)], 30));
  tracks.push(track("rotor_spin", "position", DUR, (t) => [0, 0, 0.022 * Math.sin(t * TAU)], 30));
  // The gap: a cyan ring that shows the rotor never touches the housing.
  const gp = node("gap", life, ...C);
  gp.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 4, 40), M.gap));
  tracks.push(track("gap", "scale", DUR, (t) => { const s = 1 + 0.03 * Math.sin(t * 6); return [s, s, 1]; }, 30));
  // The coils light up in turn, chasing the rotor round.
  const fd = node("field", life, ...C);
  for (let k = 0; k < 3; k++) {
    const f = node(`field_${k}`, fd);
    box(f, 0.12, 0.12, 0.08, M.field, 0.28, 0, -HZ + 0.07);
    tracks.push(track(`field_${k}`, "rotation", DUR, (t) => [0, 0, rotorTurn(t) + (k * TAU) / 3], 30));
  }
  // Blood: from the lungs tank into the front, out of the gold outlet to the body tank; from the
  // body tank into the back, out of the steel outlet to the lungs tank.
  tracks.push(...arrowStream("ox", node("oxy", life), [...LTUBE, ...[...FIN].reverse(), [0.0, C[1], HZ - 0.02], [-0.2, C[1] + 0.2, HZ - 0.02], ...AO], 12, 4, DUR, M.oxy, 0.1));
  tracks.push(...arrowStream("dx", node("deoxy", life), [...BTUBE, ...[...BIN].reverse(), [0.0, C[1], -HZ + 0.02], [0.2, C[1] + 0.25, -HZ + 0.02], ...PA], 12, 4, DUR, M.deoxy, 0.1));
  // The controller's screen shows the pulse, and the driveline carries power.
  const sc = node("ctrl_beat", life, 1.2, 0.23, 0.735);
  box(sc, 0.3, 0.02, 0.005, M.lime);
  tracks.push(track("ctrl_beat", "scale", DUR, (t) => [1, 1 + 3 * Math.max(0, Math.sin(t * TAU)), 1], 30));
  tracks.push(...arrowStream("pw", node("power_in", life), [...DL].reverse(), 4, 2, DUR, M.field, 0.06));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const MAGLEVHEART = {
  id: "maglevheart",
  world: "chem",
  build: buildMaglevHeart,
  clip: "how_it_works",
  available: true,
  display: 4.2,
  views: { explore: [0.6, 2.3, 4.4], how: [0.3, 2.0, 3.0], build: [6.5, 7.5, 9.5] },
  parts: ["stand", "housing", "coils", "bearings", "rotor", "cuffs", "grafts", "loop", "controller"],
  steps: [["stand"], ["housing"], ["coils"], ["bearings"], ["rotor"], ["cuffs"], ["grafts"], ["loop"], ["controller"]],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};
