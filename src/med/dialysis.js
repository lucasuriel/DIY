// DIALYSIS MACHINE: an artificial kidney, built in its real order, one node per layer: the patient's
// arm on its rest, the access (a joined artery and vein with two needles), the blood lines, the
// roller pump, the dialyzer (a tube of hollow fibres, cut away), the machine (its front cut away),
// the dialysis fluid and the controls. Units are metres; +z is the front.
// How It Works (24 s loop): the roller pump turns and squeezes the tube, drawing blood (red) out of
// the arm, up into the top of the dialyzer and down through thousands of hollow fibres. Clean
// fluid (cyan) flows the other way round the outside of the fibres. The fibre walls have holes so
// tiny that blood cells stay in but waste slips out: yellow specks cross the walls and leave with
// the used fluid (yellow) to the drain. The cleaned blood goes back into the arm through the
// second needle, past an air trap. The screen shows the blood flowing and the fluid balance.
import * as THREE from "three";
import { arrowStream, box, breathe, cyl, hose, mat, merge, node, pipe, span, track } from "../structures/sk.js";
import { TAU } from "../power/pk.js";
import { armPatient } from "./mk.js";

const DUR = 24;
const MX = 0.65; // machine centre x
const DZX = 0.0; // dialyzer x
const DY0 = 0.8; // dialyzer bottom
const DY1 = 1.6; // dialyzer top
const DR = 0.1; // dialyzer radius
const PUMP = [0.4, 1.45, 0.38]; // roller pump centre (on the machine's front)
const PATX = -1.75; // the patient's seat
// The needles' places on the forearm are worked out once the patient is seated.
let NA = [0, 0, 0]; // arterial needle (blood out)
let NV = [0, 0, 0]; // venous needle (blood back)

export function buildDialysis() {
  const scene = new THREE.Group();
  const root = node("dialysis", scene);
  const M = {
    chair: mat("#3a6a8a", { noise: 4 }),
    steel: mat("#9aa3a8", { noise: 4 }),
    dark: mat("#2b2b35", { noise: 3 }),
    vein: mat("#8a5a7a", { noise: 3 }),
    tape: mat("#E6E0D2", { noise: 2 }),
    red: mat("#c8402e", { noise: 3 }),
    blue: mat("#3a60c0", { noise: 3 }),
    blood: mat("#9a1a2a", { plain: true, glass: 0.75 }),
    case: mat("#d8d4ca", { noise: 4 }),
    inside: mat("#5a6068", { noise: 4 }),
    pumpc: mat("#c8693a", { noise: 3 }),
    shell: mat("#cfe0e8", { plain: true, glass: 0.35 }),
    fibre: mat("#c85060", { noise: 2 }),
    fresh: mat("#7fd8ff", { plain: true, glass: 0.6 }),
    usedJ: mat("#e0b040", { noise: 3 }),
    acid: mat("#c8693a", { noise: 3 }),
    bicarb: mat("#3a60c0", { noise: 3 }),
    screen: mat("#0f1f2a", { plain: true }),
    led: mat("#39FF14", { plain: true, glow: "#39FF14" }),
    flowBlood: mat("#ff3a3a", { plain: true, glow: "#a81a1a" }),
    flowFresh: mat("#7fd8ff", { plain: true, glow: "#2a90e0" }),
    flowUsed: mat("#ffd24a", { plain: true, glow: "#a88010" }),
    waste: mat("#ffd24a", { plain: true, glow: "#ffb020" }),
  };

  // 1. ARMREST: the patient sits in a reclining chair for about four hours, three times a week,
  // with their arm resting out on a padded armrest.
  const ar = node("armrest", root);
  const pt = node("patient", root);
  const { point } = armPatient("dial_pt", pt, PATX, 0.05, M, { skin: "#c89a74" });
  // The chair was built into the patient's node; move it to the armrest layer.
  ar.add(...pt.children.filter((c) => c.isGroup && !c.name));
  merge(ar);

  // 2. ACCESS: a surgeon joins an artery to a vein in the arm (a fistula), so the vein grows big
  // and strong enough for fast blood flow. Two needles go in: one takes blood out, one returns it.
  NA = point(0.33, 0.07);
  NV = point(0.5, 0.07);
  const ac = node("access", root);
  hose(ac, [point(0.25, 0.07), point(0.4, 0.075), point(0.56, 0.07)], 0.018, M.vein, 6);
  for (const [n, m] of [[NA, M.red], [NV, M.blue]]) {
    box(ac, 0.08, 0.015, 0.07, M.tape, n[0], n[1] + 0.01, n[2]);
    cyl(ac, 0.008, 0.1, M.steel, n[0] + 0.03, n[1] + 0.025, n[2], "x", 4);
    box(ac, 0.04, 0.04, 0.04, m, n[0] + 0.09, n[1] + 0.035, n[2]);
  }
  merge(ac);

  // 3. BLOOD LINES: the red line carries blood out to the machine, the blue one brings it back,
  // past a drip chamber that traps any air bubble before it can reach the patient.
  const bl = node("bloodlines", root);
  const ART = hose(bl, [[NA[0] + 0.11, NA[1] + 0.035, NA[2]], [NA[0] + 0.35, NA[1] + 0.02, NA[2] + 0.12], [-0.4, 1.3, 0.48], [0.1, 1.6, 0.48], [PUMP[0] - 0.16, PUMP[1] - 0.12, PUMP[2] + 0.04]], 0.018, M.red, 6);
  const MID = hose(bl, [[PUMP[0] + 0.16, PUMP[1] - 0.12, PUMP[2] + 0.04], [0.3, 1.75, 0.4], [DZX + 0.1, 1.82, 0.12], [DZX, DY1 + 0.08, 0]], 0.018, M.red, 6);
  const VEN = hose(bl, [[DZX, DY0 - 0.08, 0], [DZX, 0.62, 0.15], [0.3, 0.75, 0.38], [0.3, 1.1, 0.42], [-0.3, 1.15, 0.5], [NV[0] + 0.35, NV[1] + 0.0, NV[2] + 0.14], [NV[0] + 0.11, NV[1] + 0.035, NV[2]]], 0.018, M.blue, 6);
  cyl(bl, 0.04, 0.16, M.shell, 0.3, 0.95, 0.4, "y", 8); // air trap
  cyl(bl, 0.035, 0.08, M.blood, 0.3, 0.92, 0.4, "y", 8);
  merge(bl);

  // 4. BLOOD PUMP: a roller pump. Rollers on a spinning arm press the tube flat against a curved
  // track and push the blood along, without the blood ever touching the pump itself.
  const pu = node("pump", root);
  span(pu, [PUMP[0] - 0.2, PUMP[1] - 0.2, PUMP[2] - 0.04], [PUMP[0] + 0.2, PUMP[1] + 0.2, PUMP[2]], M.dark);
  const track1 = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 4, 12, Math.PI), M.red);
  track1.position.set(...PUMP);
  track1.position.z += 0.04;
  track1.rotation.z = 0;
  pu.add(track1);
  merge(pu);
  const ro = node("pump_rotor", pu, PUMP[0], PUMP[1], PUMP[2] + 0.06);
  box(ro, 0.3, 0.05, 0.03, M.pumpc, 0, 0, 0);
  for (const s of [-1, 1]) cyl(ro, 0.04, 0.05, M.steel, s * 0.14, 0, 0.01, "z", 8);
  merge(ro);

  // 5. DIALYZER: the artificial kidney itself: a clear tube packed with thousands of hollow fibres
  // thinner than hairs. Blood runs down inside them, cleaning fluid runs up outside them.
  const dz = node("dialyzer", root);
  span(dz, [DZX + 0.08, DY0 + 0.1, -0.03], [DZX + 0.22, DY1 - 0.1, 0.03], M.steel); // clip
  cyl(dz, DR, DY1 - DY0, M.shell, DZX, (DY0 + DY1) / 2, 0, "y", 12);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU;
    cyl(dz, 0.008, DY1 - DY0 - 0.04, M.fibre, DZX + Math.cos(a) * 0.05, (DY0 + DY1) / 2, Math.sin(a) * 0.05, "y", 4);
  }
  cyl(dz, DR + 0.01, 0.06, M.red, DZX, DY1 + 0.02, 0, "y", 12);
  cyl(dz, DR + 0.01, 0.06, M.blue, DZX, DY0 - 0.02, 0, "y", 12);
  for (const y of [DY0 + 0.1, DY1 - 0.1]) cyl(dz, 0.025, 0.08, M.steel, DZX - DR - 0.03, y, 0, "x", 6); // fluid ports
  merge(dz);

  // 6. MACHINE: inside, it makes the cleaning fluid from purified water and two concentrates,
  // warms it to body temperature, and balances exactly how much goes in and out so it can take off
  // the extra water the patient's kidneys can't. The front is cut away.
  const mc = node("machine", root);
  span(mc, [MX - 0.45, 0.1, -0.38], [MX + 0.45, 1.95, -0.35], M.case); // back
  for (const x of [MX - 0.45, MX + 0.42]) span(mc, [x, 0.1, -0.38], [x + 0.03, 1.95, 0.35], M.case);
  span(mc, [MX - 0.45, 1.92, -0.38], [MX + 0.45, 1.95, 0.35], M.case);
  span(mc, [MX - 0.45, 0.1, -0.38], [MX + 0.45, 0.15, 0.35], M.case);
  span(mc, [MX - 0.45, 1.2, 0.3], [MX + 0.45, 1.92, 0.35], M.case); // front panel for the pump
  for (const [x, z] of [[-0.42, -0.28], [0.42, -0.28], [-0.42, 0.28], [0.42, 0.28]]) cyl(mc, 0.05, 0.06, M.dark, MX + x, 0.05, z, "x", 8);
  span(mc, [MX - 0.35, 0.2, -0.3], [MX - 0.05, 0.6, -0.05], M.inside); // heater
  span(mc, [MX + 0.02, 0.2, -0.3], [MX + 0.35, 0.55, -0.05], M.inside); // balancing chambers
  box(mc, 0.12, 0.12, 0.1, M.pumpc, MX + 0.2, 0.75, -0.15); // fluid pump
  pipe(mc, [[MX + 0.45, 0.4, -0.3], [MX + 0.8, 0.4, -0.5], [MX + 0.8, 0.0, -0.7]], 0.03, M.tape, 5); // water in
  merge(mc);

  // 7. FLUID: two jugs of concentrate (acid and bicarbonate) feed the machine; it mixes them with
  // water into the cleaning fluid. Lines take fresh fluid to the dialyzer and used fluid to the drain.
  const fl = node("dialysate", root);
  for (const [x, m] of [[MX - 0.25, M.acid], [MX + 0.0, M.bicarb]]) {
    span(fl, [x - 0.1, 0.15, 0.4], [x + 0.1, 0.55, 0.6], m);
    cyl(fl, 0.04, 0.06, M.dark, x, 0.58, 0.5, "y", 6);
    pipe(fl, [[x, 0.6, 0.5], [x, 0.7, 0.3], [x, 0.6, 0.1]], 0.015, M.dark, 4);
  }
  const FRESH = [[MX - 0.3, 0.8, -0.1], [MX - 0.45, 0.85, 0.1], [DZX - 0.2, 0.85, 0.1], [DZX - DR - 0.07, DY0 + 0.1, 0]];
  const USED = [[DZX - DR - 0.07, DY1 - 0.1, 0], [DZX - 0.25, 1.5, 0.1], [MX - 0.5, 1.1, 0.1], [MX - 0.3, 1.0, -0.1], [MX + 0.3, 0.9, -0.2], [MX + 0.5, 0.3, -0.36], [MX + 0.55, 0.05, -0.6]];
  pipe(fl, FRESH, 0.02, M.fresh, 5);
  pipe(fl, USED, 0.02, M.usedJ, 5);
  merge(fl);

  // 8. CONTROLS: the screen shows the blood flow, the pressures in every line and how much water
  // has been taken off. Alarms stop the pump at once if air or a leak is detected.
  const co = node("controls", root);
  span(co, [MX - 0.4, 1.95, -0.1], [MX + 0.4, 2.4, 0.0], M.dark);
  span(co, [MX - 0.35, 2.0, 0.0], [MX + 0.35, 2.35, 0.01], M.screen);
  box(co, 0.05, 0.05, 0.02, M.led, MX + 0.3, 2.38, 0.02);
  merge(co);

  // ---------------------------------------------------------------- life (How It Works only)
  const life = node("life", root);
  life.scale.setScalar(0);
  const tracks = [track("life", "scale", DUR, () => 1)];
  tracks.push(...breathe("dial_pt", DUR, { look: 0.15 }));

  tracks.push(track("pump_rotor", "rotation", DUR, (t) => [0, 0, -(12 * TAU * t) / DUR], 30));
  // Blood: out of the arm, through the pump, down through the fibres, back past the air trap.
  const bf = node("blood_flow", life);
  tracks.push(...arrowStream("art", bf, ART, 4, 2, DUR, M.flowBlood, 0.1));
  tracks.push(...arrowStream("mid", bf, [...MID, [DZX, (DY0 + DY1) / 2, 0.02], [DZX, DY0 - 0.08, 0.02]], 4, 2, DUR, M.flowBlood, 0.1));
  tracks.push(...arrowStream("ven", bf, VEN, 5, 2.4, DUR, M.flowBlood, 0.1));
  // Cleaning fluid: fresh in at the bottom, up round the fibres, used out at the top to the drain.
  const df = node("fluid_flow", life);
  tracks.push(...arrowStream("fresh", df, [...FRESH, [DZX - 0.08, DY0 + 0.15, 0.06], [DZX - 0.08, DY1 - 0.15, 0.06]], 4, 2, DUR, M.flowFresh, 0.1));
  tracks.push(...arrowStream("used", df, USED, 5, 2.4, DUR, M.flowUsed, 0.1));
  // Waste specks crossing the fibre walls, outwards, and rising with the fluid.
  const ws = node("waste", life);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const id = `waste_${i}`;
    const w = node(id, ws);
    box(w, 0.018, 0.018, 0.018, M.waste);
    tracks.push(track(id, "position", DUR, (t) => {
      const k = ((t / 1.6) + i / 8) % 1;
      const r = 0.02 + k * 0.07;
      return [DZX + Math.cos(a) * r, DY0 + 0.15 + (i / 8) * (DY1 - DY0 - 0.3) + k * 0.12, Math.sin(a) * r];
    }, 30));
  }
  // The screen: three bars (blood flow, fluid flow, water removed, which slowly grows).
  const sb = node("screen_bars", life, MX - 0.25, 2.05, 0.02);
  [0, 1, 2].forEach((k) => {
    const b = node(`bar_${k}`, sb, k * 0.2, 0, 0);
    box(b, 0.1, 0.25, 0.01, M.led, 0, 0.125, 0);
    tracks.push(track(`bar_${k}`, "scale", DUR, (t) => [1, k === 2 ? 0.1 + 0.85 * (t / DUR) : 0.8 + 0.05 * Math.sin(t * 2 + k), 1], 20));
  });

  const clip = new THREE.AnimationClip("how_it_works", DUR, tracks);
  return { scene, animations: [clip] };
}

export const DIALYSIS = {
  id: "dialysis",
  world: "med",
  build: buildDialysis,
  clip: "how_it_works",
  available: true,
  display: 3.6,
  views: { explore: [-0.2, 2.6, 5.4], how: [-0.5, 2.4, 4.6], build: [6.5, 8.5, 10.5] },
  parts: ["armrest", "patient", "access", "bloodlines", "pump", "dialyzer", "machine", "dialysate", "controls"],
  steps: [["armrest"], ["patient"], ["access"], ["machine"], ["pump"], ["dialyzer"], ["bloodlines"], ["dialysate"], ["controls"]],
  tutorial: { parts: 7, tools: 6, steps: 6 },
};
