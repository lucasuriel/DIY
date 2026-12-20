// GROUND STATION: a big dish antenna that talks to satellites, built in its real order, one node per
// layer: the foundation, the pedestal, the turntable (it turns the dish left and right), the yoke
// (it tips the dish up and down), the reflector dish, the feed at its focus, and the control room.
// Units are metres; +z is the front.
// How It Works (24 s loop): a satellite crosses the night sky and the dish turns and tips to follow
// it. While the satellite is overhead, cyan signal arrows fall onto the dish, bounce off its curve
// and all meet at the feed (that's why dishes are curved). Then the signal runs down the cable to
// the control room, where a picture appears on the screen. The dish returns to rest at the end.
import * as THREE from "three";
import { arrowStream, box, cyl, mat, merge, node, onBetween, pipe, span, tabletRounds, track, worker } from "../structures/sk.js";

const DUR = 24;
const PED = 2.6; // pedestal top
const ELEV = 4.1; // elevation axis height (the dish tips about this line)
const P = new THREE.Vector3(0, ELEV, 0);
const RD = 2.7; // dish radius
const F = 2.3; // focal length
const VERT = 0.35; // dish vertex: this far from the axis along the dish's pointing direction
const HUT = { x: 5.2, z: 1.6 };
const REST = { az: 0, el: 0.75 }; // resting pose: tipped towards the front

const clamp01 = (k) => Math.min(1, Math.max(0, k));
const smooth = (k) => { const c = clamp01(k); return c * c * (3 - 2 * c); };
// The satellite's path across the sky: in from the left, a pause overhead, out to the right.
function sat(t) {
  let u;
  if (t < 2) u = -1.2;
  else if (t < 8) u = -1.2 + 1.45 * smooth((t - 2) / 6);
  else if (t < 16) u = 0.25;
  else if (t < 21) u = 0.25 + 1.0 * smooth((t - 16) / 5);
  else u = 1.25;
  return new THREE.Vector3(u * 6, 8.2 - Math.abs(u) * 1.6, -2.2);
}
// The dish's aim: follow the satellite while it's up, rest before and after.
function aim(t) {
  const d = sat(t).sub(P);
  const az = Math.atan2(d.x, d.z);
  const el = Math.acos(d.y / d.length());
  const k = onBetween(t, 1.2, 22.6, 1.4);
  return { az: REST.az + (az - REST.az) * k, el: REST.el + (el - REST.el) * k };
}
// Euler angles (x, y, z) for "tip by el about x, then turn by az about y" (what track() expects).
const qq = new THREE.Quaternion();
const qa = new THREE.Quaternion();
const eu = new THREE.Euler();
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
function tipTurn(az, el) {
  qq.setFromAxisAngle(Y, az).multiply(qa.setFromAxisAngle(X, el));
  eu.setFromQuaternion(qq, "XYZ");
  return [eu.x, eu.y, eu.z];
}
// A point given in the dish's own frame (axis = +y), placed in the world for a pose.
const tmpQ = new THREE.Quaternion();
function dishPoint(local, pose) {
  tmpQ.setFromAxisAngle(Y, pose.az).multiply(qa.setFromAxisAngle(X, pose.el));
  return new THREE.Vector3(...local).applyQuaternion(tmpQ).add(P);
}

export function buildDish() {
  const scene = new THREE.Group();
  const root = node("dish", scene);
  const M = {
    concrete: mat("#8f8a80", { noise: 7 }),
    dirt: mat("#a67c46", { noise: 9 }),
    ped: mat("#c3ccd0", { noise: 5, line: "#a9b3b8", every: 8 }),
    steel: mat("#7f8f9a", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    gear: mat("#c9a227", { noise: 4 }),
    motor: mat("#c8693a", { noise: 3 }),
    dish: mat("#E6E0D2", { noise: 5, line: "#c3bfb4", every: 4 }),
    rib: mat("#9aa3a8", { noise: 4 }),
    feed: mat("#a8402e", { noise: 3 }),
    hut: mat("#B3AA9D", { noise: 6 }),
    roof: mat("#5a6068", { noise: 4 }),
    door: mat("#6b4a2e", { noise: 5 }),
    lit: mat("#ffd27a", { plain: true, glow: "#ffb84d" }),
    screen: mat("#1f4a6e", { plain: true, glow: "#0f2a44" }),
    image: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    cable: mat("#1c1c22", { noise: 2 }),
    signal: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    sat: mat("#c9a227", { noise: 4 }),
    cell: mat("#2a4a8a", { noise: 3, line: "#7fa8d8", every: 4 }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    rack: mat("#2b2b35", { noise: 3, line: "#5a6068", every: 4 }),
  };

  // 1. FOUNDATION: a deep concrete block. The dish weighs as much as a truck and catches the wind
  // like a sail, so it needs a solid base that won't tip or settle.
  const fd = node("foundation", root);
  span(fd, [-7, -0.6, -4.5], [8, 0, 4.5], M.dirt);
  span(fd, [-2.2, -0.6, -2.2], [2.2, 0.35, 2.2], M.concrete);
  cyl(fd, 1.5, 0.12, M.concrete, 0, 0.41, 0, "y", 12);
  merge(fd);

  // 2. PEDESTAL: a tapering steel tower that lifts the dish clear of the ground. Inside it run the
  // cables and the stairs.
  const pd = node("pedestal", root);
  cyl(pd, 1.2, PED - 0.47, M.ped, 0, (0.47 + PED) / 2, 0, "y", 10, 0.85);
  box(pd, 0.7, 1.4, 0.05, M.dark, 0, 1.2, 1.08, -0.08, 0, 0); // access door
  pipe(pd, [[0.86, PED - 0.05, 0.27], [1.13, 1.15, 0.34]], 0.06, M.cable, 4); // cable conduit
  merge(pd);

  // 3. TURNTABLE: a big ring bearing with a gear round it, turned by a motor. It swings the whole
  // dish left and right to face any direction (that's called azimuth).
  const tt = node("turntable", root);
  cyl(tt, 1.05, 0.25, M.gear, 0, PED + 0.12, 0, "y", 16);
  cyl(tt, 1.15, 0.1, M.steel, 0, PED + 0.3, 0, "y", 16);
  span(tt, [-1.1, PED + 0.35, -0.9], [1.1, PED + 0.55, 0.9], M.steel);
  // The azimuth motor drives a small gear that walks round the big ring gear.
  box(tt, 0.35, 0.4, 0.35, M.motor, 1.05, PED + 0.3, 0.75);
  cyl(tt, 0.16, 0.22, M.steel, 0.92, PED + 0.12, 0.62, "y", 8);
  merge(tt);

  // 4. YOKE: two arms rising from the turntable that hold the dish's axle. A motor here tips the
  // dish up and down to any height in the sky (that's called elevation).
  const yk = node("yoke", root);
  for (const s of [-1, 1]) {
    span(yk, [s * 1.0 - 0.15, PED + 0.55, -0.35], [s * 1.0 + 0.15, ELEV + 0.2, 0.35], M.steel);
    cyl(yk, 0.28, 0.32, M.dark, s * 1.0, ELEV, 0, "x", 10);
  }
  box(yk, 0.35, 0.4, 0.35, M.motor, 1.3, ELEV - 0.5, 0);
  cyl(yk, 0.32, 0.12, M.gear, 1.22, ELEV, 0, "x", 12); // gear on the axle, turned by the motor
  pipe(yk, [[1.25, ELEV - 0.7, 0.05], [1.25, ELEV - 0.5, 0.05]], 0.05, M.steel, 4);
  // The signal cable comes off the axle in a loose loop (so the dish can tip) and down the arm.
  pipe(yk, [[1.2, ELEV + 0.05, 0.25], [1.35, ELEV - 0.2, 0.45], [1.2, PED + 0.9, 0.42], [0.85, PED + 0.6, 0.35], [0.6, PED + 0.55, 0.3]], 0.045, M.cable, 4);
  merge(yk);

  // 5. REFLECTOR: the curved dish. Its shape is a parabola: every signal that hits it bounces to the
  // same single point, so a faint signal from far away is gathered and made strong.
  const rf = node("reflector", root, P.x, P.y, P.z);
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const r = (i / 6) * RD;
    pts.push(new THREE.Vector2(Math.max(0.001, r), VERT + (r * r) / (4 * F)));
  }
  // Two skins: the back (outside) and the bright inside, each lit from its own side.
  rf.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 16), M.rib));
  const inner = pts.map((v) => new THREE.Vector2(v.x, v.y + 0.04)).reverse();
  rf.add(new THREE.Mesh(new THREE.LatheGeometry(inner, 16), M.dish));
  // Backing ribs and the hub that joins the dish to the axle.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rim = [Math.cos(a) * RD * 0.95, VERT + (RD * RD * 0.9) / (4 * F) - 0.12, Math.sin(a) * RD * 0.95];
    const mid = [Math.cos(a) * RD * 0.5, VERT + (RD * RD * 0.25) / (4 * F) - 0.12, Math.sin(a) * RD * 0.5];
    pipe(rf, [[0, VERT - 0.25, 0], mid, rim], 0.05, M.rib, 4);
  }
  cyl(rf, 0.55, 0.5, M.steel, 0, VERT - 0.2, 0, "y", 10);
  cyl(rf, 0.12, 2.0, M.dark, 0, 0, 0, "x", 8); // axle
  rf.rotation.set(...tipTurn(REST.az, REST.el));
  merge(rf);

  // 6. FEED: the receiver at the dish's focus, held up by three struts. The feed horn catches the
  // signal the dish reflects and sends it down the cable.
  const fe = node("feed", root, P.x, P.y, P.z);
  const FY = VERT + F;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    pipe(fe, [[Math.cos(a) * RD * 0.85, VERT + (RD * RD * 0.72) / (4 * F), Math.sin(a) * RD * 0.85], [0, FY - 0.15, 0]], 0.045, M.steel, 4);
  }
  cyl(fe, 0.28, 0.5, M.feed, 0, FY, 0, "y", 8, 0.12);
  cyl(fe, 0.12, 0.25, M.dark, 0, FY + 0.35, 0, "y", 8);
  span(fe, [-0.2, FY - 0.45, -0.2], [0.2, FY - 0.25, 0.2], M.dark); // low-noise amplifier
  const SY = VERT + (RD * RD * 0.72) / (4 * F);
  pipe(fe, [[0.06, FY - 0.45, 0.1], [0.07, SY + 0.05, RD * 0.85 - 0.06], [0.07, SY - 0.35, RD * 0.88], [0.07, VERT - 0.4, 0.6], [0.6, -0.05, 0.25], [1.15, 0, 0.25]], 0.035, M.cable, 4);
  fe.rotation.set(...tipTurn(REST.az, REST.el));
  merge(fe);

  // 7. CONTROL ROOM: a small building beside the dish, joined by a cable on a raised tray. Inside, receivers
  // turn the signal back into data, and the screens show what the satellite sent.
  const cr = node("control", root);
  span(cr, [HUT.x - 1.4, 0, HUT.z - 1.1], [HUT.x + 1.4, 2.2, HUT.z + 1.1], M.hut);
  span(cr, [HUT.x - 1.55, 2.2, HUT.z - 1.25], [HUT.x + 1.55, 2.35, HUT.z + 1.25], M.roof);
  span(cr, [HUT.x + 0.4, 0, HUT.z + 1.1], [HUT.x + 1.1, 1.8, HUT.z + 1.14], M.door);
  span(cr, [HUT.x - 1.1, 0.95, HUT.z + 1.1], [HUT.x - 0.1, 1.7, HUT.z + 1.14], M.screen);
  span(cr, [HUT.x - 1.2, 1.75, HUT.z + 1.1], [HUT.x, 1.8, HUT.z + 1.16], M.roof);
  span(cr, [HUT.x - 0.6, 2.35, HUT.z - 0.3], [HUT.x - 0.2, 2.8, HUT.z + 0.1], M.dark); // roof unit
  // The cable leaves the pedestal at a junction box and rides a raised tray on posts to the hut.
  const TRAY = [[1.12, 1.0, 0.34], [2.0, 0.8, 0.6], [3.0, 0.8, 1.35], [HUT.x - 1.4, 0.8, HUT.z]];
  span(cr, [1.0, 0.8, 0.15], [1.3, 1.2, 0.55], M.roof);
  box(cr, 0.06, 0.06, 0.03, M.led, 1.15, 1.1, 0.56);
  pipe(cr, TRAY, 0.07, M.cable, 4);
  for (const [x, , z] of TRAY.slice(1, 3)) span(cr, [x - 0.06, 0, z - 0.06], [x + 0.06, 0.76, z + 0.06], M.steel);
  span(cr, [HUT.x - 1.5, 0.6, HUT.z - 0.2], [HUT.x - 1.4, 1.0, HUT.z + 0.2], M.roof);
  // A window on the side shows the receiver racks inside, their lights blinking.
  span(cr, [HUT.x - 1.42, 1.0, HUT.z - 0.9], [HUT.x - 1.38, 1.8, HUT.z - 0.15], M.rack);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) box(cr, 0.03, 0.05, 0.08, M.led, HUT.x - 1.44, 1.15 + r * 0.25, HUT.z - 0.75 + c * 0.25);
  merge(cr);

  // ---------------------------------------------------------------- life (How It Works only)
  // CREW: the people who run the station. An engineer at the hut door checking the picture on a
  // tablet, and a technician at the foot of the pedestal who services the motors.
  const cw = node("crew", root);
  const lead = worker("dish_eng", cw, HUT.x - 0.4, HUT.z + 2.0, Math.PI + 0.3, { vest: null, hat: null, shirt: "#3a60c0", tablet: true });

  const life = node("life", root);
  life.scale.setScalar(0);
  life.add(cw); // people only appear in How It Works
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...tabletRounds(lead, DUR, { t0: 0 }));

  // The dish turns and tips to follow the satellite (turntable and yoke turn with it).
  tracks.push(track("reflector", "rotation", DUR, (t) => { const a = aim(t); return tipTurn(a.az, a.el); }, 20));
  tracks.push(track("feed", "rotation", DUR, (t) => { const a = aim(t); return tipTurn(a.az, a.el); }, 20));
  for (const id of ["turntable", "yoke"]) tracks.push(track(id, "rotation", DUR, (t) => [0, aim(t).az, 0], 20));

  // The satellite crossing the sky.
  const st = node("sky_sat", life);
  box(st, 0.5, 0.4, 0.4, M.sat);
  for (const s of [-1, 1]) span(st, [s * 0.27, -0.22, -0.02], [s * 1.3, 0.22, 0.02], M.cell);
  tracks.push(track("sky_sat", "position", DUR, (t) => sat(t).toArray(), 20));
  tracks.push(track("sky_sat", "scale", DUR, (t) => onBetween(t, 0.6, 22.4, 0.6), 20));

  // While it's overhead: signal arrows fall on the dish, bounce off and meet at the feed.
  const pose = aim(12);
  const S = sat(12);
  const sig = node("signal", life);
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([cx, cz], i) => {
    const r = RD * 0.75;
    const hit = dishPoint([cx * r, VERT + (r * r) / (4 * F), cz * r], pose);
    const focus = dishPoint([0, VERT + F, 0], pose);
    const from = hit.clone().add(S.clone().sub(P).normalize().multiplyScalar(4.2));
    tracks.push(...arrowStream(`sig_${i}`, sig, [from.toArray(), hit.toArray(), focus.toArray()], 2, 1.6, DUR, M.signal, 0.32));
  });
  tracks.push(track("signal", "scale", DUR, (t) => onBetween(t, 8.4, 15.6, 0.4), 20));

  // Then down the cable to the control room...
  const cb = node("cable_flow", life);
  tracks.push(...arrowStream("cab", cb, [[0.9, PED - 0.1, 0.27], [1.15, 1.1, 0.34], [2.0, 0.92, 0.6], [3.0, 0.92, 1.35], [HUT.x - 1.4, 0.92, HUT.z]], 3, 1.2, DUR, M.signal, 0.3));
  tracks.push(track("cable_flow", "scale", DUR, (t) => onBetween(t, 9.2, 16.4, 0.4), 20));
  // ...where a picture builds up on the screen, line by line.
  const pic = node("picture", life, HUT.x - 0.6, 1.0, HUT.z + 1.16);
  for (let i = 0; i < 5; i++) {
    const w = [0.5, 0.7, 0.85, 0.6, 0.35][i];
    const b = node(`picture_${i}`, pic, 0, 0.6 - i * 0.12, 0);
    box(b, w, 0.08, 0.02, M.image);
    tracks.push(track(`picture_${i}`, "scale", DUR, (t) => onBetween(t, 10.5 + i * 0.9, 20.5, 0.3), 20));
  }

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const DISH = {
  id: "dish",
  world: "space",
  build: buildDish,
  clip: "how_it_works",
  available: true,
  display: 5.8,
  views: { explore: [3.6, 3.6, 6.6], how: [1.6, 4.2, 8.6], build: [6.5, 8.5, 10.5] },
  parts: ["foundation", "pedestal", "turntable", "yoke", "reflector", "feed", "control"],
  steps: [["foundation"], ["pedestal"], ["turntable"], ["yoke"], ["reflector"], ["feed"], ["control"]],
  tutorial: { parts: 9, tools: 6, steps: 6 },
};
