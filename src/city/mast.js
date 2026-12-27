// PHONE MAST AND THE INTERNET: how a message leaves your phone and crosses the world. Units are
// metres x 0.1 (a model). How It Works (12 s): a phone sends radio waves (lime) to the mast's
// antennas; the radio unit turns them into light pulses in a glass fibre (pale blue) that runs under
// the street to a data centre, whose servers answer; the reply comes back the same way to the phone.
// The dish passes some traffic to the next mast through the air.
import { arrowStream, beam, box, cyl, node, person, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, TAU, def, finish, glowMat, go, mats, start } from "../kit2.js";

const MH = 3.6;

function buildMast() {
  const { scene, root, life, tracks } = start("mast");
  const M = mats({
    steel: "#9aa3a8", panel: "#E6E0D2", radio: "#5a5e66", dish: "#d8d4ca", cab: "#5a6a5a", concrete: ["#a49c8c", { noise: 6 }],
    ground: ["#7a5a3a", { noise: 8 }], fibre: "#e0b040", rack: "#1c1c22", building: ["#6a6e74", { noise: 4 }], phone: "#2b2b35", red: "#c8402e",
  });
  const radio = glowMat("#39FF14");
  const light = glowMat("#9ad8ff");

  // 1. MAST: a tall steel tower on a concrete base, so the antennas see over roofs and trees.
  const ms = node("mast_tower", root);
  box(ms, 0.8, 0.12, 0.8, M.concrete, 0, 0.06, 0);
  for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) beam(ms, [x * 1.6, 0.1, z * 1.6], [x * 0.5, MH, z * 0.5], 0.04, M.steel);
  for (let k = 1; k < 8; k++) { const y = 0.1 + (k * (MH - 0.1)) / 8; const w = 0.32 - (k / 8) * 0.22; for (const s of [-1, 1]) { box(ms, w * 2, 0.02, 0.02, M.steel, 0, y, s * w); box(ms, 0.02, 0.02, w * 2, M.steel, s * w, y, 0); } }
  box(ms, 0.02, 0.4, 0.02, M.red, 0, MH + 0.3, 0);
  box(ms, 0.06, 0.06, 0.06, glowMat("#ff3a2a"), 0, MH + 0.52, 0);
  // 2. ANTENNAS: three flat panels facing three ways, each covering a slice of the area around.
  const an = node("antennas", root);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; box(an, 0.08, 0.6, 0.24, M.panel, Math.cos(a) * 0.2, MH - 0.2, Math.sin(a) * 0.2, 0, -a, 0); }
  // 3. RADIO UNITS: boxes behind the antennas that turn radio signals into data and back.
  const ru = node("radios", root);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; box(ru, 0.12, 0.18, 0.1, M.radio, Math.cos(a) * 0.15, MH - 0.65, Math.sin(a) * 0.15); }
  // 4. DISH: a microwave link that beams traffic to the next mast in a straight line.
  const ds = node("dish", root);
  const dsh = node("dish_face", ds, 0.22, MH - 1.1, 0.0);
  cyl(dsh, 0.16, 0.06, M.dish, 0, 0, 0, "x", 14, 0.08);
  // 5. CABINET: the equipment at the bottom: power, batteries for power cuts, and the router.
  const cb = node("cabinet", root);
  box(cb, 0.4, 0.5, 0.3, M.cab, 0.65, 0.37, 0.35);
  box(cb, 0.08, 0.02, 0.005, glowMat("#39FF14"), 0.65, 0.5, 0.5);
  // 6. FIBRE: a glass fibre in a cable under the street. Data travels along it as flashes of light.
  const fb = node("fibre", root);
  box(fb, 4.2, 0.2, 0.6, M.ground, 2.2, -0.1, 0.9);
  box(fb, 3.6, 0.03, 0.03, M.fibre, 2.4, -0.08, 0.9);
  beam(fb, [0.65, 0.12, 0.4], [0.65, -0.08, 0.9], 0.03, M.fibre);
  // 7. DATA CENTRE: a building full of servers: computers that store websites, videos and messages.
  const dc = node("datacentre", root);
  box(dc, 1.2, 1.0, 1.0, M.building, 4.2, 0.5, 0.9);
  for (let k = 0; k < 3; k++) { box(dc, 0.25, 0.8, 0.3, M.rack, 3.85 + k * 0.33, 0.45, 1.41); for (let r = 0; r < 6; r++) box(dc, 0.04, 0.03, 0.01, glowMat(r % 2 ? "#39FF14" : "#4ab0ff"), 3.85 + k * 0.33, 0.15 + r * 0.12, 1.57); }
  // 8. PHONE: someone sending a message.
  const ph = node("phone_user", root);
  const p = person("caller", ph, { shirt: "#7a4aa8", h: 1.6 });
  p.scale.setScalar(0.6);
  p.position.set(-1.6, 0, 1.0);
  p.rotation.y = Math.PI * 0.6;
  box(ph, 0.04, 0.08, 0.02, M.phone, -1.45, 0.85, 1.05);

  // ---------------------------------------------------------------- How It Works
  const rd = node("airwaves", life);
  tracks.push(...arrowStream("up", rd, [[-1.45, 0.9, 1.05], [-0.8, 2.2, 0.6], [-0.15, MH - 0.2, 0.15]], 5, 1.5, DUR, radio, 0.08));
  tracks.push(...arrowStream("dishlink", rd, [[0.3, MH - 1.1, 0], [2.5, MH - 1.0, 0], [4.5, MH - 0.9, 0]], 4, 1.2, DUR, radio, 0.07));
  tracks.push(track("airwaves", "scale", DUR, (t) => (go(t) > 0.1 && t < 6.5 ? 1 : 0), 30));
  const fl = node("light", life);
  tracks.push(...arrowStream("tofibre", fl, [[0.12, MH - 0.6, 0.12], [0.6, 0.4, 0.4], [0.65, -0.06, 0.92], [4.0, -0.06, 0.92], [4.0, 0.4, 1.2]], 6, 1.5, DUR, light, 0.06));
  tracks.push(track("light", "scale", DUR, (t) => (t > 2 && t < 7 ? 1 : 0), 30));
  const bk = node("reply", life);
  tracks.push(...arrowStream("back", bk, [[4.0, 0.4, 0.8], [4.0, -0.04, 0.86], [0.7, -0.04, 0.86], [0.55, 0.4, 0.3], [0.1, MH - 0.3, 0.1], [-1.45, 0.92, 1.0]], 7, 2, DUR, light, 0.06));
  tracks.push(track("reply", "scale", DUR, (t) => (t > 6.5 && t < 11 ? 1 : 0), 30));
  void ring;
  return finish(scene, tracks);
}

export const MAST = def("mast", "city", buildMast, ["mast_tower", "antennas", "radios", "dish", "cabinet", "fibre", "datacentre", "phone_user"], { display: 4.6 });
