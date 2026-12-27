// LOUDSPEAKER: a bookshelf speaker cut in half. Units are metres x 4; +z is the front.
// How It Works (12 s): the music signal (lime) comes from the amplifier, splits at the crossover (low
// notes to the big woofer, high notes to the small tweeter); current in the voice coil pushes it in
// and out of the magnet's gap, the coil drives the cone, and the cone pushes the air: sound waves
// (pale rings). The bass port lets the deepest notes out of the box.
import { arrowStream, box, cyl, lathe, node, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, def, finish, glowMat, go, mats, start } from "../kit2.js";

const S = 4;
const W = 0.2 * S, H = 0.32 * S, D = 0.24 * S;
const WY = 0.42 * S * 0.32 + 0.1; // woofer height
const TY = H - 0.22;
const pump = (t, f, a) => (go(t) > 0.05 ? a * go(t) * Math.sin(t * f) : 0);

function buildSpeaker() {
  const { scene, root, life, tracks } = start("speaker");
  const M = mats({
    wood: ["#8a5a34", { noise: 6, line: "#744a2a", every: 4 }], dark: "#2b2b35", cone: "#3a3834", magnet: "#5a5e66", copper: "#c27a3a",
    surround: "#1c1c22", board: "#2a6a3a", steel: "#9aa3a8", foam: "#4a4a58", gold: "#d0a040", spider: "#d0b070",
  });
  const sig = glowMat("#39FF14");
  const wave = glowMat("#E6E0D2", 0.6);

  // 1. CABINET: a strong wooden box, cut in half down the middle so you can see in.
  const cb = node("cabinet", root);
  box(cb, W, 0.03, D, M.wood, 0, 0.015, 0);
  box(cb, W, 0.03, D, M.wood, 0, H, 0);
  box(cb, 0.03, H, D, M.wood, -W / 2, H / 2, 0);
  box(cb, W, H, 0.03, M.wood, 0, H / 2, -D / 2);
  box(cb, 0.02, H - 0.1, D - 0.1, M.foam, -W / 2 + 0.03, H / 2, 0); // damping foam
  // 2. MAGNET: a strong ring magnet with a narrow gap for the coil.
  const mg = node("magnet", root);
  cyl(mg, 0.13, 0.08, M.magnet, 0, WY, D / 2 - 0.22, "z", 16);
  cyl(mg, 0.05, 0.1, M.steel, 0, WY, D / 2 - 0.18, "z", 12);
  // 3. VOICE COIL: copper wire wound on a tube that sits in the magnet's gap. Current makes it a magnet too.
  const vc = node("voice_coil", root);
  const vcm = node("coil_move", vc, 0, WY, D / 2 - 0.14);
  cyl(vcm, 0.055, 0.06, M.copper, 0, 0, 0, "z", 14);
  // 4. WOOFER CONE: the big paper cone, held by a springy spider and a rubber surround.
  const wf = node("woofer", root);
  const wm = node("cone_move", wf, 0, WY, D / 2 - 0.1);
  const shape = node("cone_shape", wm);
  shape.rotation.x = Math.PI / 2;
  lathe(shape, [[0.05, 0], [0.16, 0.06], [0.17, 0.065]], M.cone);
  ring(wm, 0.175, 0.012, M.surround, 0, 0, 0.065, "z", 20);
  cyl(wm, 0.045, 0.02, M.cone, 0, 0, 0.03, "z", 12); // dust cap
  ring(wf, 0.09, 0.008, M.spider, 0, WY, D / 2 - 0.12, "z", 16);
  ring(wf, 0.19, 0.012, M.dark, 0, WY, D / 2 - 0.03, "z", 20);
  // 5. TWEETER: a small dome for the high notes, with its own tiny coil and magnet.
  const tw = node("tweeter", root);
  cyl(tw, 0.06, 0.05, M.magnet, 0, TY, D / 2 - 0.06, "z", 14);
  const twm = node("dome_move", tw, 0, TY, D / 2 - 0.02);
  cyl(twm, 0.035, 0.02, M.steel, 0, 0, 0, "z", 12, 0.02);
  ring(tw, 0.05, 0.008, M.dark, 0, TY, D / 2 - 0.02, "z", 16);
  // 6. CROSSOVER: a small board that sends low notes to the woofer and high notes to the tweeter.
  const cr = node("crossover", root);
  box(cr, 0.12, 0.08, 0.006, M.board, 0, 0.2, -D / 2 + 0.03);
  cyl(cr, 0.02, 0.04, M.copper, -0.03, 0.2, -D / 2 + 0.05, "z", 10);
  cyl(cr, 0.012, 0.04, M.dark, 0.03, 0.2, -D / 2 + 0.05, "y", 8);
  // 7. BASS PORT: a tube that lets the air inside the box help with the deepest notes.
  const bp = node("port", root);
  cyl(bp, 0.035, 0.16, M.dark, 0, 0.12, D / 2 - 0.08, "z", 12);
  // 8. AMPLIFIER AND TERMINALS: the input on the back, where the music signal comes in.
  const am = node("amplifier", root);
  box(am, 0.16, 0.1, 0.03, M.dark, 0, 0.15, -D / 2 - 0.02);
  for (const x of [-0.04, 0.04]) cyl(am, 0.012, 0.03, x < 0 ? glowMat("#c8402e") : M.dark, x, 0.15, -D / 2 - 0.045, "z", 8);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("coil_move", "position", DUR, (t) => [0, WY, D / 2 - 0.14 + pump(t, 18, 0.015)], 60));
  tracks.push(track("cone_move", "position", DUR, (t) => [0, WY, D / 2 - 0.1 + pump(t, 18, 0.015)], 60));
  tracks.push(track("dome_move", "position", DUR, (t) => [0, TY, D / 2 - 0.02 + pump(t, 50, 0.004)], 60));
  const sg = node("signal", life);
  tracks.push(...arrowStream("in", sg, [[0, 0.15, -D / 2 - 0.08], [0, 0.2, -D / 2 + 0.06], [0, WY - 0.1, D / 2 - 0.24], [0, WY, D / 2 - 0.16]], 4, 1.2, DUR, sig, 0.025));
  tracks.push(...arrowStream("hi", sg, [[0.04, 0.24, -D / 2 + 0.06], [0.06, TY, D / 2 - 0.1], [0.02, TY, D / 2 - 0.05]], 3, 1, DUR, sig, 0.02));
  const sw = node("sound", life);
  for (let k = 0; k < 3; k++) {
    const r = node(`wave_${k}`, sw, 0, WY, D / 2 + 0.05);
    ring(r, 0.2, 0.008, wave, 0, 0, 0, "z", 24);
    tracks.push(track(`wave_${k}`, "position", DUR, (t) => [0, WY, D / 2 + 0.05 + ((t * 0.5 + k / 3) % 1) * 0.6], 30));
    tracks.push(track(`wave_${k}`, "scale", DUR, (t) => { const u = (t * 0.5 + k / 3) % 1; return go(t) > 0.1 ? [1 + u * 1.5, 1 + u * 1.5, 1] : 0.001; }, 30));
  }
  tracks.push(track("signal", "scale", DUR, (t) => (go(t) > 0.05 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const SPEAKER = def("speaker", "tech", buildSpeaker, ["cabinet", "magnet", "voice_coil", "woofer", "tweeter", "crossover", "port", "amplifier"], { display: 3.2, xray: ["cabinet"] });
