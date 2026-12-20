// Code-built parts added to the Workshop's loaded models, so each one is a whole, working system.
//
// CAR: its electrics (battery, alternator, fuse box, the engine computer, a wiring harness to the
// coils and the lights) and its ventilation (radiator and fan, coolant hoses, the cabin air system
// with its blower and dashboard vents, and the exhaust). The body shell is made see-through so the
// systems inside show. How It Works gains current (yellow) along the harness, cooling air (cyan)
// through the radiator, cabin air (pale blue) through the vents and exhaust (grey) out the back.
// The car points +x; its clip lasts 6 s.
//
// PRINTER: a cleaner print head in place of the original block: a carriage plate, the extruder
// motor and its drive gear, a finned heatsink, the heater block, a brass nozzle pointing at the
// bed, a fan with a shroud and a duct that blows on the fresh plastic.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, pipe, span, track } from "../structures/sk.js";

const TAU = Math.PI * 2;

export function carExtras(modelRoot, animations) {
  const clip = animations.find((c) => c.name === "how_it_works") ?? animations[0];
  const DUR = clip ? clip.duration : 6;
  const M = {
    battery: mat("#2b2b35", { noise: 3 }),
    plus: mat("#d04040", { noise: 2 }),
    minus: mat("#1c1c22", { plain: true }),
    loom: mat("#1c1c22", { plain: true }),
    wireR: mat("#d04040", { noise: 2 }),
    wireY: mat("#e0b040", { noise: 2 }),
    box: mat("#3a3834", { noise: 3 }),
    ecu: mat("#9aa3a8", { noise: 3 }),
    alu: mat("#b8bcc0", { noise: 3 }),
    rad: mat("#6a6f74", { noise: 5, line: "#4a4e52", every: 2 }),
    hoseH: mat("#2b2b35", { noise: 2 }),
    duct: mat("#5a5f64", { noise: 3 }),
    dash: mat("#2b2b35", { noise: 3 }),
    vent: mat("#1c1c22", { plain: true }),
    exhaust: mat("#7a6a5a", { noise: 5 }),
    head: mat("#fff2c8", { plain: true, glow: "#ffe9a8" }),
    tail: mat("#ff4a2a", { plain: true, glow: "#a01a0a" }),
    screen: mat("#1f4a6e", { plain: true }),
    current: mat("#ffe066", { plain: true, glow: "#ffcc33" }),
    air: mat("#6ad0ff", { plain: true, glow: "#3ab0ff" }),
    cabin: mat("#b8e8ff", { plain: true, glow: "#7ac8f0" }),
    fumes: mat("#a8acb0", { plain: true, glow: "#6a7078" }),
  };

  // The body shell becomes see-through, so the systems inside it show.
  modelRoot.traverse((o) => {
    if (o.isMesh && o.name.startsWith("body_shell")) {
      o.material = o.material.clone();
      o.material.transparent = true;
      o.material.opacity = 0.12;
    }
  });

  // ---------------------------------------------------------------- electrics
  const el = node("electrical", modelRoot);
  // Battery: 12 volts, front left, with red (+) and black (-) terminals.
  span(el, [1.75, 0.3, -0.64], [1.97, 0.5, -0.44], M.battery);
  cyl(el, 0.02, 0.03, M.plus, 1.8, 0.515, -0.6, "y", 6);
  cyl(el, 0.02, 0.03, M.minus, 1.92, 0.515, -0.6, "y", 6);
  // Alternator: a little generator the engine spins with a belt, to charge the battery.
  cyl(el, 0.06, 0.09, M.alu, 1.9, 0.34, -0.12, "x", 10);
  pipe(el, [[1.94, 0.34, -0.12], [1.94, 0.32, -0.05], [1.88, 0.37, 0.02]], 0.008, M.loom, 4); // belt
  // Fuse box: every circuit has a fuse, so a fault can't start a fire.
  span(el, [1.8, 0.48, 0.5], [1.96, 0.6, 0.62], M.box);
  // The engine computer (ECU), under the dashboard: it times the sparks and the fuel.
  span(el, [0.9, 0.55, 0.25], [1.02, 0.66, 0.42], M.ecu);
  // Wiring harness: battery to fuse box, fuse box to the ECU, ECU to the coils, and out to the
  // headlights and along the floor to the tail lights.
  const H1 = [[1.8, 0.53, -0.6], [1.8, 0.62, -0.3], [1.88, 0.62, 0.4], [1.88, 0.6, 0.5]];
  const H2 = [[1.8, 0.56, 0.5], [1.4, 0.78, 0.45], [1.05, 0.72, 0.4], [0.98, 0.66, 0.33]];
  const H3 = [[0.95, 0.66, 0.3], [1.2, 0.86, 0.1], [1.55, 0.82, -0.08]];
  const H4 = [[1.92, 0.58, 0.6], [2.0, 0.66, 0.62]];
  const H5 = [[1.9, 0.62, -0.42], [2.0, 0.66, -0.62]];
  const H6 = [[0.92, 0.58, 0.42], [0.6, 0.3, 0.55], [-1.8, 0.3, 0.55], [-2.0, 0.78, 0.62]];
  pipe(el, H1, 0.014, M.wireR, 4);
  for (const h of [H2, H3, H4, H5, H6]) pipe(el, h, 0.012, M.loom, 4);
  pipe(el, [[1.92, 0.5, -0.6], [2.0, 0.28, -0.6]], 0.012, M.loom, 4); // earth strap
  // Lights at each corner.
  for (const s of [-1, 1]) {
    box(el, 0.03, 0.08, 0.2, M.head, 2.05, 0.7, s * 0.62);
    box(el, 0.03, 0.07, 0.2, M.tail, -2.05, 0.82, s * 0.62);
  }
  merge(el);

  // ---------------------------------------------------------------- ventilation
  const vn = node("ventilation", modelRoot);
  // Radiator across the nose: hot coolant from the engine runs through its thin fins, and air
  // blowing through cools it.
  span(vn, [1.97, 0.26, -0.4], [2.02, 0.64, 0.4], M.rad);
  span(vn, [1.96, 0.62, -0.42], [2.03, 0.66, 0.42], M.box);
  span(vn, [1.96, 0.24, -0.42], [2.03, 0.27, 0.42], M.box);
  span(vn, [1.9, 0.27, -0.18], [1.96, 0.62, -0.16], M.box); // fan shroud sides
  span(vn, [1.9, 0.27, 0.16], [1.96, 0.62, 0.18], M.box);
  const fan = node("rad_fan", vn, 1.92, 0.45, 0);
  for (let k = 0; k < 5; k++) box(fan, 0.012, 0.15, 0.04, M.duct, 0, 0.07 * Math.cos((k / 5) * TAU), 0.07 * Math.sin((k / 5) * TAU), (k / 5) * TAU, 0, 0);
  cyl(fan, 0.03, 0.03, M.box, 0, 0, 0, "x", 8);
  // Coolant hoses: hot from the cylinder head to the radiator top, cool from the bottom back.
  pipe(vn, [[1.84, 0.68, 0.05], [1.92, 0.66, 0.12], [1.97, 0.6, 0.2]], 0.022, M.hoseH, 6);
  pipe(vn, [[1.97, 0.3, -0.25], [1.85, 0.28, -0.2], [1.72, 0.32, -0.15]], 0.022, M.hoseH, 6);
  // Cabin air: an intake at the bottom of the windscreen, a blower box with a heater core behind
  // the dashboard, and ducts to vents across the dash.
  span(vn, [1.08, 0.92, -0.5], [1.16, 0.96, 0.5], M.vent); // cowl intake
  span(vn, [0.86, 0.6, -0.45], [1.02, 0.8, -0.2], M.duct); // blower box
  pipe(vn, [[1.1, 0.92, -0.3], [1.04, 0.84, -0.32], [0.95, 0.8, -0.32]], 0.04, M.duct, 6);
  span(vn, [0.7, 0.72, -0.7], [0.88, 0.9, 0.7], M.dash); // dashboard
  for (const z of [-0.55, -0.15, 0.15, 0.55]) span(vn, [0.69, 0.8, z - 0.06], [0.7, 0.86, z + 0.06], M.vent);
  span(vn, [0.69, 0.78, 0.0], [0.7, 0.86, 0.1], M.screen);
  pipe(vn, [[0.86, 0.72, -0.32], [0.78, 0.76, -0.4], [0.75, 0.82, -0.55]], 0.025, M.duct, 5);
  pipe(vn, [[0.86, 0.72, -0.3], [0.78, 0.78, 0.0], [0.75, 0.82, 0.55]], 0.025, M.duct, 5);
  // Exhaust: from the engine, under the floor, through the silencer, out the back.
  const EX = [[1.45, 0.24, -0.25], [1.3, 0.16, -0.3], [0.2, 0.15, -0.3], [-1.35, 0.15, -0.3], [-1.85, 0.17, -0.3], [-2.12, 0.2, -0.3]];
  pipe(vn, EX, 0.028, M.exhaust, 6);
  span(vn, [-1.75, 0.1, -0.45], [-1.35, 0.24, -0.15], M.exhaust); // silencer
  pipe(vn, [[0.4, 0.15, -0.3], [0.2, 0.15, -0.3]], 0.05, M.exhaust, 6); // catalytic converter
  merge(vn);

  // ---------------------------------------------------------------- How It Works
  if (clip) {
    const flows = node("car_flows", modelRoot);
    const add = (name, pts, n, period, m, size) => clip.tracks.push(...arrowStream(name, node(name, flows), pts, n, period, DUR, m, size));
    add("cur1", [...H1, ...H2.slice(1), ...H3.slice(1)], 6, 2, M.current, 0.05);
    add("cur2", [[0.92, 0.58, 0.42], ...H6.slice(1)], 5, 2, M.current, 0.05);
    add("cool", [[2.15, 0.45, 0.1], [1.99, 0.45, 0.1], [1.9, 0.45, 0.05], [1.7, 0.5, 0.0]], 3, 2, M.air, 0.06);
    add("cool2", [[2.15, 0.35, -0.1], [1.99, 0.35, -0.1], [1.9, 0.38, -0.05], [1.7, 0.4, -0.05]], 3, 2, M.air, 0.06);
    add("cabin", [[1.12, 1.05, -0.3], [1.1, 0.92, -0.3], [0.95, 0.8, -0.32], [0.78, 0.78, 0.0], [0.72, 0.82, 0.2], [0.4, 0.86, 0.2]], 5, 3, M.cabin, 0.05);
    add("fumes", [...EX, [-2.4, 0.22, -0.3]], 6, 2, M.fumes, 0.05);
    clip.tracks.push(track("rad_fan", "rotation", DUR, (t) => [(t / DUR) * 12 * TAU, 0, 0], 30));
  }
}

/**
 * The printer's head, plus the filament's white guide tube from the spool to the head. The tube is
 * rebuilt whenever the head moves, so it always stays joined at both ends.
 */
export function printerExtras(e) {
  const t = e.getObjectByName("extruder_hotend");
  if (!t) return;
  const n = t.getObjectByName("extruder_hotend_fan");
  const r = t.getObjectByName("extruder_hotend_gear");
  t.traverse((e) => {
    if (e.isMesh) e.geometry = new THREE.BoxGeometry(0.00001, 0.00001, 0.00001);
  });
  const i = {
    plate: mat("#3A3834", {
      noise: 3,
    }),
    motor: mat("#2b2b35", {
      noise: 3,
    }),
    face: mat("#9aa3a8", {
      noise: 3,
    }),
    sink: mat("#b8bcc0", {
      noise: 3,
    }),
    block: mat("#d0d4d8", {
      noise: 2,
    }),
    brass: mat("#c8a050", {
      noise: 2,
    }),
    fanBody: mat("#1c1c22", {
      plain: true,
    }),
    blade: mat("#5a5f64", {
      noise: 2,
    }),
    duct: mat("#e0b040", {
      noise: 2,
    }),
    fil: mat("#39a0e8", {
      noise: 2,
    }),
    wire: mat("#d04040", {
      noise: 2,
    }),
  };
  const a = node("head_parts", t);
  span(a, [-0.032, -0.02, -0.022], [0.032, 0.035, -0.016], i.plate);
  span(a, [-0.021, 0.02, -0.016], [0.021, 0.062, 0.026], i.motor);
  span(a, [-0.021, 0.02, 0.026], [0.021, 0.062, 0.028], i.face);
  span(a, [0.021, 0.025, -0.012], [0.032, 0.055, 0.02], i.face);
  cyl(a, 0.0035, 0.015, i.fil, 0, 0.07, 0.005, "y", 6);
  cyl(a, 0.006, 0.01, i.face, 0, 0.072, 0.005, "y", 10);
  cyl(a, 0.008, 0.012, i.sink, 0, 0.012, 0.005, "y", 10);
  for (let e = 0; e < 4; e++) cyl(a, 0.013, 0.0025, i.sink, 0, -0.008 + e * 0.006, 0.005, "y", 12);
  span(a, [-0.012, -0.034, -0.006], [0.012, -0.02, 0.016], i.block);
  cyl(a, 0.003, 0.012, i.wire, -0.016, -0.027, 0.005, "x", 6);
  cyl(a, 0.004, 0.008, i.brass, 0, -0.038, 0.005, "y", 8);
  cyl(a, 0.004, 0.015, i.brass, 0, -0.049, 0.005, "y", 8, 0.0008);
  span(a, [-0.016, -0.03, 0.018], [0.016, 0.002, 0.024], i.fanBody);
  span(a, [-0.006, -0.045, 0.016], [0.006, -0.03, 0.022], i.duct);
  span(a, [-0.006, -0.05, 0.008], [0.006, -0.045, 0.022], i.duct);
  merge(a);
  if (n) {
    const e = node("fan_blades", n);
    for (let t = 0; t < 5; t++)
      box(
        e,
        0.004,
        0.012,
        0.002,
        i.blade,
        0.005 * Math.cos((t / 5) * TAU),
        0.005 * Math.sin((t / 5) * TAU),
        -0.002,
        0,
        0,
        (t / 5) * TAU + 0.4,
      );
    cyl(e, 0.004, 0.003, i.fanBody, 0, 0, -0.002, "z", 8);
    merge(e);
    n.position.set(0, -0.014, 0.028);
  }
  const o = node("filament_spool_tube", e);
  const s = new THREE.Vector3(0, 0.505, 0.03);
  cyl(o, 0.007, 0.012, i.face, s.x, s.y + 0.004, s.z, "y", 10);
  span(o, [-0.012, 0.49, 0.018], [0.012, 0.498, 0.042], i.plate);
  pipe(
    o,
    [
      [0, 0.507, -0.005],
      [0, 0.509, 0.02],
      [s.x, s.y + 0.01, s.z],
    ],
    0.0018,
    i.fil,
    4,
  );
  const c = mat("#eef2f4", {
    plain: true,
    glass: 0.45,
  });
  const l = new THREE.Vector3(0, 0.077, 0.005);
  const u = (e) =>
    new THREE.CatmullRomCurve3([
      s.clone(),
      s.clone().add(new THREE.Vector3(0, -0.05, 0.035)),
      e.clone().add(new THREE.Vector3(0, 0.08, 0.02)),
      e.clone(),
    ]);
  const d = () => {
    t.updateWorldMatrix(true, false);
    o.updateWorldMatrix(true, false);
    return o.worldToLocal(t.localToWorld(l.clone()));
  };
  e.updateMatrixWorld(true);
  let f = d();
  const p = new THREE.Mesh(new THREE.TubeGeometry(u(f), 28, 0.0042, 8), c);
  const m = new THREE.Mesh(new THREE.TubeGeometry(u(f), 28, 0.0018, 6), i.fil);
  p.name = "filament_spool_tube_ptfe";
  m.name = "filament_spool_tube_fil";
  o.add(p, m);
  p.onBeforeRender = () => {
    const e = d();
    if (e.distanceToSquared(f) < 1e-8) return;
    f = e;
    const t = e.distanceTo(s) > 0.6;
    const n = u(t ? s.clone().add(new THREE.Vector3(0, -0.001, 0.001)) : e);
    p.geometry.dispose();
    m.geometry.dispose();
    p.geometry = new THREE.TubeGeometry(n, 28, t ? 0.00001 : 0.0042, 8);
    m.geometry = new THREE.TubeGeometry(n, 28, t ? 0.00001 : 0.0018, 6);
  };
  if (r) {
    const e = node("gear_teeth", r);
    cyl(e, 0.008, 0.004, i.brass, 0, 0, 0, "x", 10);
    merge(e);
  }
}
