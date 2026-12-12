// SATELLITE: a small Earth-watching satellite, built in its real order, one node per layer. The
// gold-foil box (the bus) is open at the front so its insides can be seen: a battery on the bottom
// shelf, the flight computer above it, three reaction wheels at the top and a round fuel tank. A
// dish antenna and two solar wings fold out. Units are metres; +z is the front.
// How It Works (24 s loop): a small Earth floats to one side with a marker circling it: that's the
// satellite's orbit. In sunlight, yellow arrows hit the solar wings and lime power arrows run into
// the battery, whose lime bar fills. In Earth's shadow the sun goes out and the battery carries the
// satellite through the night, its bar shrinking. All the time, the reaction wheels spin to keep it
// pointed, the wings turn to follow the sun, and cyan data arrows stream from the dish down to a
// ground station on Earth. Once per orbit the thrusters puff to keep it at the right height.
import * as THREE from "three";
import { arrowStream, box, cyl, lathe, mat, merge, node, onBetween, pipe, span, track } from "../structures/sk.js";

const DUR = 24;
const B = 1.0; // half-size of the bus (x and z)
const Y0 = 0.5; // bus bottom (the launch-adapter ring is below)
const Y1 = 2.7; // bus top
const YC = (Y0 + Y1) / 2;
const WING = [1.25, 4.6]; // solar wing from / to (x, each side)
const EARTH = { x: -5.6, y: 3.4, z: -3.2, r: 1.5, orbit: 2.3 };
const SUN = [7.5, 5.6, 1.5];
const NIGHT = [11, 18]; // the part of each orbit spent in Earth's shadow

const clamp01 = (k) => Math.min(1, Math.max(0, k));
const smooth = (k) => { const c = clamp01(k); return c * c * (3 - 2 * c); };
const TAU = Math.PI * 2;
// The orbit marker's angle: the middle of the night is behind the Earth, away from the sun (+x).
const theta = (t) => TAU * (t / DUR) + Math.PI - TAU * ((NIGHT[0] + NIGHT[1]) / 2 / DUR);
const day = (t) => 1 - onBetween(t, NIGHT[0], NIGHT[1], 0.8);
// Battery charge: fills in sunlight, drains at night, and is back where it started at the end.
function charge(t) {
  if (t < NIGHT[0]) return 0.55 + 0.4 * smooth(t / NIGHT[0]);
  if (t < NIGHT[1]) return 0.95 - 0.45 * ((t - NIGHT[0]) / (NIGHT[1] - NIGHT[0]));
  return 0.5 + 0.05 * smooth((t - NIGHT[1]) / (DUR - NIGHT[1]));
}

export function buildSatellite() {
  const scene = new THREE.Group();
  const root = node("satellite", scene);
  const M = {
    foil: mat("#c9a227", { noise: 9, line: "#a87a10", every: 8 }),
    frame: mat("#B3AA9D", { noise: 4 }),
    shelf: mat("#5a6068", { noise: 4 }),
    inner: mat("#2b2b35", { noise: 3 }),
    cellBat: mat("#3a3a40", { noise: 3, line: "#5a6068", every: 4 }),
    batTop: mat("#a8402e", { noise: 3 }),
    board: mat("#1d6a3a", { noise: 4, line: "#2c8a4a", every: 4 }),
    chip: mat("#1c1c22", { noise: 2 }),
    wheel: mat("#7f8f9a", { noise: 4 }),
    hub: mat("#c8693a", { noise: 3 }),
    tank: mat("#9aa3a8", { noise: 4 }),
    nozzle: mat("#4a4a52", { noise: 3 }),
    dish: mat("#E6E0D2", { noise: 4 }),
    boom: mat("#7E766C", { noise: 3 }),
    cell: mat("#2a4a8a", { noise: 3, line: "#7fa8d8", every: 4 }),
    cellEdge: mat("#d8d4ca", { noise: 3 }),
    sea: mat("#2f6fb0", { noise: 5 }),
    land: mat("#4f8a4a", { noise: 6 }),
    shadow: mat("#0c0c11", { plain: true, glass: 0.55 }),
    sun: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
    sunRay: mat("#ffe066", { plain: true, glow: "#ffb34a" }),
    power: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    data: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    puff: mat("#E6E0D2", { plain: true, glow: "#7E766C", glass: 0.7 }),
    marker: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    station: mat("#ff4a2a", { plain: true, glow: "#a01a0a" }),
    cable: mat("#1c1c22", { plain: true }),
    pwrCable: mat("#a8402e", { noise: 2 }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    lens: mat("#7fd8ff", { plain: true, glow: "#1f4a6e" }),
    pcdu: mat("#5a6068", { noise: 4, line: "#7f8f9a", every: 4 }),
    line: mat("#B3AA9D", { noise: 2 }),
  };

  // 1. BUS: the satellite's body, a stiff aluminium box wrapped in gold foil that keeps it from
  // baking in the sun and freezing in the shade. It stands on the ring that held it in the rocket.
  const bus = node("bus", root);
  cyl(bus, 0.75, Y0, M.frame, 0, Y0 / 2, 0, "y", 12, 0.55);
  span(bus, [-B, Y0, -B], [B, Y0 + 0.08, B], M.frame); // floor
  span(bus, [-B, Y1 - 0.08, -B], [B, Y1, B], M.foil); // roof
  span(bus, [-B, Y0, -B], [B, Y1, -B + 0.06], M.foil); // back
  span(bus, [-B, Y0, -B], [-B + 0.06, Y1, B], M.foil); // left
  span(bus, [B - 0.06, Y0, -B], [B, Y1, B], M.foil); // right
  for (const x of [-B, B]) span(bus, [x - 0.07, Y0, B - 0.07], [x + 0.07, Y1, B + 0.07], M.frame); // front corner posts
  span(bus, [-B, Y1 - 0.12, B - 0.07], [B, Y1, B + 0.07], M.frame);
  span(bus, [-B + 0.06, 1.05, -B + 0.06], [B - 0.06, 1.1, B - 0.06], M.shelf); // shelves
  span(bus, [-B + 0.06, 1.75, -B + 0.06], [B - 0.06, 1.8, B - 0.06], M.shelf);
  merge(bus);

  // 2. BATTERY: rows of rechargeable cells on the bottom shelf. They store power from the sun so the
  // satellite keeps working in Earth's shadow, about a third of every orbit.
  const bt = node("battery", root);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    cyl(bt, 0.13, 0.42, M.cellBat, -0.55 + i * 0.3, Y0 + 0.3, -0.5 + j * 0.3, "y", 6);
    cyl(bt, 0.135, 0.05, M.batTop, -0.55 + i * 0.3, Y0 + 0.53, -0.5 + j * 0.3, "y", 6);
  }
  // The power control unit beside it: it takes the wings' electricity, charges the cells and
  // shares power out to everything else. Red power cables join it to the cells and the computer.
  span(bt, [0.35, Y0 + 0.08, -0.7], [0.85, Y0 + 0.42, -0.05], M.pcdu);
  for (let k = 0; k < 3; k++) box(bt, 0.06, 0.05, 0.03, M.led, 0.45 + k * 0.15, Y0 + 0.32, -0.04);
  pipe(bt, [[0.35, Y0 + 0.3, -0.4], [0.18, Y0 + 0.45, -0.4], [0.05, Y0 + 0.56, -0.4]], 0.03, M.pwrCable, 4);
  pipe(bt, [[0.6, Y0 + 0.42, -0.6], [0.6, 1.05, -0.75], [0.2, 1.12, -0.68]], 0.03, M.pwrCable, 4);
  merge(bt);

  // 3. COMPUTER: the flight computer on the middle shelf. It runs everything: pointing, power,
  // talking to the ground, and the camera or sensors that are the satellite's job.
  const cp = node("computer", root);
  span(cp, [-0.75, 1.1, -0.7], [0.2, 1.16, 0.4], M.board);
  for (let k = 0; k < 4; k++) box(cp, 0.05, 0.04, 0.05, M.led, -0.6 + k * 0.2, 1.19, 0.38);
  // Data cables: up the back wall to the reaction wheels and the radio.
  pipe(cp, [[-0.2, 1.16, -0.68], [-0.2, 1.7, -0.9], [-0.2, 2.05, -0.9], [0.05, 2.1, -0.6]], 0.025, M.cable, 4);
  pipe(cp, [[-0.6, 1.16, 0.3], [-0.85, 1.4, 0.45], [-0.75, 1.8, 0.45]], 0.025, M.cable, 4);
  // A star tracker on the roof: a camera that recognises star patterns, so the computer always
  // knows exactly which way the satellite is pointing.
  span(cp, [0.45, Y1, 0.45], [0.8, Y1 + 0.22, 0.8], M.frame);
  cyl(cp, 0.1, 0.1, M.lens, 0.625, Y1 + 0.27, 0.625, "y", 8);
  cyl(cp, 0.15, 0.18, M.inner, 0.625, Y1 + 0.4, 0.625, "y", 8, 0.18);
  for (const [x, z, w] of [[-0.45, -0.35, 0.3], [-0.05, -0.35, 0.22], [-0.45, 0.05, 0.22], [0.05, 0.1, 0.18]]) span(cp, [x, 1.16, z], [x + w, 1.22, z + w], M.chip);
  merge(cp);

  // 4. REACTION WHEELS: three spinning wheels at right angles. Spin one faster and the satellite
  // turns the other way, so it can point without using any fuel.
  const wh = node("wheels", root);
  const WH = [[-0.5, 2.25, -0.4, "x"], [0.05, 2.25, -0.4, "y"], [0.55, 2.25, -0.4, "z"]];
  WH.forEach(([x, y, z, ax], i) => {
    const w = node(`wheels_${i}`, wh, x, y, z);
    if (ax === "x") w.rotation.z = Math.PI / 2;
    if (ax === "z") w.rotation.x = Math.PI / 2;
    const spin = node(`wheels_${i}_spin`, w);
    cyl(spin, 0.26, 0.1, M.wheel, 0, 0, 0, "y", 10);
    box(spin, 0.4, 0.11, 0.08, M.hub);
    cyl(w, 0.06, 0.3, M.inner, 0, 0, 0, "y", 6);
    merge(spin);
    merge(w);
  });
  merge(wh);

  // 5. THRUSTERS: a round fuel tank inside and four small rocket nozzles at the bottom corners.
  // Short puffs nudge the satellite back up when the thin air high above Earth slows it down.
  const th = node("thrusters", root);
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), M.tank);
  tank.position.set(0.55, 1.42, -0.35);
  th.add(tank);
  cyl(th, 0.04, 0.12, M.nozzle, 0.55, 1.05, -0.35, "y", 6); // valve
  // The fuel line drops down the back wall and through the floor to a ring that feeds every nozzle.
  pipe(th, [[0.55, 1.0, -0.35], [0.55, 1.0, -0.88], [0.9, Y0 + 0.2, -0.88], [0.9, Y0 - 0.06, -0.8]], 0.03, M.line, 4);
  const RING = B - 0.2;
  pipe(th, [[-RING, Y0 - 0.06, -RING], [RING, Y0 - 0.06, -RING], [RING, Y0 - 0.06, RING], [-RING, Y0 - 0.06, RING], [-RING, Y0 - 0.06, -RING]], 0.03, M.line, 4);
  for (const [x, z] of [[-B + 0.2, -B + 0.2], [B - 0.2, -B + 0.2], [-B + 0.2, B - 0.2], [B - 0.2, B - 0.2]]) {
    cyl(th, 0.05, 0.12, M.nozzle, x, Y0 - 0.02, z, "y", 6);
    cyl(th, 0.1, 0.22, M.nozzle, x, Y0 - 0.17, z, "y", 6, 0.05);
  }
  merge(th);

  // 6. ANTENNA: a dish on a short mast on the roof, aimed at the ground. Data goes down to Earth as
  // radio waves, and commands come back up the same way.
  const an = node("antenna", root);
  // The radio transmitter sits inside on the top shelf; its cable runs up through the roof.
  span(an, [-0.85, 1.8, 0.15], [-0.35, 2.05, 0.7], M.pcdu);
  box(an, 0.06, 0.05, 0.03, M.led, -0.6, 1.95, 0.71);
  pipe(an, [[-0.45, 2.05, 0.3], [-0.3, Y1 - 0.08, 0.2]], 0.03, M.cable, 4);
  cyl(an, 0.07, 0.6, M.boom, -0.3, Y1 + 0.3, 0.2, "y", 6);
  const dg = node("antenna_dish", an, -0.3, Y1 + 0.65, 0.2);
  dg.rotation.set(0.2, 0, 0.9); // tilted towards the Earth (to the left)
  // The bowl: a cap of a sphere, with skins inside and out so it looks solid from every side.
  const bowl = node("antenna_bowl", dg, 0, 0.62, 0);
  bowl.rotation.x = Math.PI;
  const cap = [];
  for (let k = 0; k <= 4; k++) { const a = 0.01 + (k / 4) * 0.94; cap.push([0.62 * Math.sin(a), 0.62 * Math.cos(a)]); }
  lathe(bowl, cap, M.dish, 0, TAU, 10);
  cyl(dg, 0.03, 0.5, M.boom, 0, 0.25, 0, "y", 4);
  box(dg, 0.1, 0.1, 0.1, M.nozzle, 0, 0.52, 0);
  merge(dg);
  merge(an);

  // 7. SOLAR WINGS: two wings of solar cells on booms. Sunlight hitting the cells makes electricity
  // for everything on board and charges the battery. They turn to keep facing the sun.
  const pn = node("panels", root);
  for (const s of [-1, 1]) {
    const w = node(`panels_${s < 0 ? "L" : "R"}`, pn, s * B, YC + 0.1, 0);
    cyl(w, 0.05, WING[0] - B + 0.05, M.boom, s * ((WING[0] - B) / 2), 0, 0, "x", 6);
    for (let k = 0; k < 2; k++) {
      const x0 = WING[0] - B + k * ((WING[1] - WING[0]) / 2);
      const x1 = x0 + (WING[1] - WING[0]) / 2 - 0.06;
      span(w, [s < 0 ? -x1 : x0, -0.85, -0.03], [s < 0 ? -x0 : x1, 0.85, 0.03], M.cellEdge);
      span(w, [s < 0 ? -x1 + 0.06 : x0 + 0.06, -0.78, 0.0], [s < 0 ? -x0 - 0.06 : x1 - 0.06, 0.78, 0.045], M.cell);
    }
    merge(w);
    // The drive motor in the wall turns the wing to face the sun; power comes back in through it.
    cyl(pn, 0.13, 0.12, M.hub, s * (B + 0.06), YC + 0.1, 0, "x", 10);
    pipe(pn, [[s * (B - 0.08), YC + 0.1, 0.05], [s * (B - 0.12), YC - 0.3, 0.2], [s > 0 ? 0.88 : -0.88, Y0 + 0.5, 0.2], [s > 0 ? 0.8 : -0.2, Y0 + 0.42, -0.02]], 0.03, M.pwrCable, 4);
  }
  merge(pn);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  const gate = (name, fn) => track(name, "scale", DUR, fn, 20);

  // Reaction wheels spin (whole turns per loop, so it loops cleanly); the wings follow the sun.
  [3, 5, 4].forEach((n, i) => tracks.push(track(`wheels_${i}_spin`, "rotation", DUR, (t) => [0, (TAU * n * t) / DUR, 0], 30)));
  for (const s of [-1, 1]) tracks.push(track(`panels_${s < 0 ? "L" : "R"}`, "rotation", DUR, (t) => [0.35 * Math.sin(theta(t)), 0, 0], 20));

  // The little Earth, slowly turning, with a ground station and the orbit marker circling it.
  const ea = node("earth", life, EARTH.x, EARTH.y, EARTH.z);
  const spin = node("earth_spin", ea);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(EARTH.r, 12, 9), M.sea);
  spin.add(globe);
  for (const [a, b, s] of [[0.3, 0.4, 0.9], [2.1, -0.2, 0.7], [3.9, 0.6, 0.8], [5.0, -0.5, 0.6]]) {
    const l = box(spin, s, s * 0.7, 0.25, M.land, Math.cos(a) * EARTH.r * 0.92 * Math.cos(b), Math.sin(b) * EARTH.r * 0.92, Math.sin(a) * EARTH.r * 0.92 * Math.cos(b));
    l.lookAt(0, 0, 0);
  }
  box(spin, 0.22, 0.22, 0.22, M.station, EARTH.r * 0.98, 0.25, 0);
  tracks.push(track("earth_spin", "rotation", DUR, (t) => [0, (TAU * t) / DUR, 0], 10));
  // The night side: a dark half-shell on the side facing away from the sun.
  const sh = new THREE.Mesh(new THREE.SphereGeometry(EARTH.r + 0.03, 12, 9, Math.PI / 2, Math.PI), M.shadow);
  ea.add(sh);
  // Orbit ring and marker.
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    box(ea, 0.08, 0.03, 0.08, M.marker, Math.cos(a) * EARTH.orbit, 0, Math.sin(a) * EARTH.orbit);
  }
  const mk = node("orbit_marker", ea);
  box(mk, 0.3, 0.2, 0.2, M.foil);
  box(mk, 0.6, 0.02, 0.16, M.cell);
  tracks.push(track("orbit_marker", "position", DUR, (t) => [Math.cos(theta(t)) * EARTH.orbit, 0, -Math.sin(theta(t)) * EARTH.orbit], 20));

  // The sun: a bright block up to the right. It goes out while the satellite is in Earth's shadow.
  const sn = node("sun", life, ...SUN);
  box(sn, 1.0, 1.0, 1.0, M.sun);
  box(sn, 1.4, 0.3, 0.3, M.sun);
  box(sn, 0.3, 1.4, 0.3, M.sun);
  tracks.push(gate("sun", (t) => 0.15 + 0.85 * day(t)));

  // Sunlight to the wings, and power from the wings into the battery, in daylight only.
  const sl = node("sunlight", life);
  for (const s of [-1, 1]) {
    const px = s * (WING[0] + WING[1]) / 2;
    tracks.push(...arrowStream(`ray${s < 0 ? "L" : "R"}`, sl, [[SUN[0] - 0.6, SUN[1] - 0.4, SUN[2]], [px, YC + 0.4, 0.35]], 3, 2, DUR, M.sunRay, 0.4));
    tracks.push(...arrowStream(`pow${s < 0 ? "L" : "R"}`, sl, [[px, YC + 0.1, 0.12], [s * B, YC + 0.1, 0.12], [s * 0.4, Y0 + 0.55, 0.3]], 3, 2, DUR, M.power, 0.3));
  }
  tracks.push(gate("sunlight", day));

  // The battery's charge: a lime bar standing in front of the battery, filling and draining.
  const lv = node("charge", life, -0.95, Y0 + 0.1, B + 0.15);
  box(lv, 0.16, 1.0, 0.06, M.power, 0, 0.5, 0);
  tracks.push(gate("charge", (t) => [1, charge(t), 1]));

  // Data streaming down from the dish to the ground station, all the time.
  tracks.push(...arrowStream("data", life, [[-0.75, Y1 + 0.9, 0.25], [EARTH.x + EARTH.r + 0.4, EARTH.y + 0.4, EARTH.z + 0.3]], 4, 2, DUR, M.data, 0.35));

  // Once per orbit, the thrusters puff to keep the satellite up.
  const pf = node("puffs", life);
  [[-B + 0.2, -B + 0.2], [B - 0.2, -B + 0.2], [-B + 0.2, B - 0.2], [B - 0.2, B - 0.2]].forEach(([x, z], i) => {
    const p = node(`puff_${i}`, pf, x, Y0 - 0.45, z);
    box(p, 0.22, 0.4, 0.22, M.puff);
    tracks.push(track(`puff_${i}`, "position", DUR, (t) => [x, Y0 - 0.45 - 0.9 * clamp01((t - 20) / 1.2), z], 20));
  });
  tracks.push(gate("puffs", (t) => onBetween(t, 20, 21.4, 0.25)));

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const SATELLITE = {
  id: "satellite",
  world: "space",
  build: buildSatellite,
  clip: "how_it_works",
  available: true,
  display: 5.2,
  views: { explore: [2.2, 3.4, 6.2], how: [0.4, 3.8, 8.4], build: [6.5, 8.5, 10.5] },
  parts: ["bus", "battery", "computer", "wheels", "thrusters", "antenna", "panels"],
  steps: [["bus"], ["battery"], ["computer"], ["wheels"], ["thrusters"], ["antenna"], ["panels"]],
  tutorial: { parts: 10, tools: 6, steps: 6 },
};
