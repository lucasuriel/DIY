// HEARING AID: a behind-the-ear hearing aid, made 25 times bigger and cut open, beside an ear.
// How It Works (12 s): sound waves (pale) reach the two microphones; the processor makes quiet sounds
// louder, keeps loud ones comfortable and turns down steady noise; the amplified signal (lime) drives
// the receiver, a tiny speaker, and the sound travels down the tube into the ear canal (blue).
import { arrowStream, box, cyl, node, pipe, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, def, finish, glowMat, go, mats, start } from "../kit2.js";

const S = 25;

function buildHearingAid() {
  const { scene, root, life, tracks } = start("hearingaid");
  const M = mats({
    shell: "#c8a080", ear: "#d8a888", canal: "#a86a50", board: "#2a6a3a", chip: "#1c1c22", copper: "#c27a3a", steel: "#9aa3a8",
    cell: "#d0a040", tube: ["#E6E0D2", { plain: true, glass: 0.6 }], dome: "#E6E0D2", button: "#2b2b35",
  });
  const sound = glowMat("#E6E0D2", 0.6);
  const sig = glowMat("#39FF14");
  const loud = glowMat("#4ab0ff");

  // 1. EAR: a model of the outer ear and the start of the ear canal, for scale.
  const er = node("ear", root);
  box(er, 0.3, 1.5, 0.1, M.ear, 0.3, 0.9, -0.3);
  ring(er, 0.32, 0.08, M.ear, 0.3, 1.05, -0.22, "z", 16);
  cyl(er, 0.08, 0.5, M.canal, 0.3, 0.95, -0.5, "z", 10);
  // 2. CASE: the curved shell that sits behind the ear, cut open.
  const cs = node("case", root);
  box(cs, 0.012 * S, 0.035 * S, 0.008 * S, M.shell, -0.2, 0.95, -0.2);
  box(cs, 0.012 * S, 0.008 * S, 0.008 * S, M.shell, -0.2, 0.95 + 0.0175 * S, -0.2);
  // 3. MICROPHONES: two tiny mics, front and back, so it can tell which way a sound comes from.
  const mc = node("microphones", root);
  for (const y of [0.015, -0.005]) cyl(mc, 0.0015 * S, 0.003 * S, M.steel, -0.2, 0.95 + y * S, -0.2 + 0.0045 * S, "z", 8);
  // 4. PROCESSOR: a tiny computer that boosts the quiet sounds you can't hear, and calms the noise.
  const pc = node("processor", root);
  box(pc, 0.008 * S, 0.012 * S, 0.001 * S, M.board, -0.2, 0.95 + 0.004 * S, -0.2);
  box(pc, 0.004 * S, 0.004 * S, 0.002 * S, M.chip, -0.2, 0.95 + 0.005 * S, -0.2 + 0.001 * S);
  // 5. RECEIVER: a tiny speaker that turns the signal back into sound.
  const rc = node("receiver", root);
  const rm = node("receiver_move", rc, -0.2, 0.95 - 0.008 * S, -0.2);
  box(rm, 0.005 * S, 0.004 * S, 0.004 * S, M.copper, 0, 0, 0);
  // 6. BATTERY: a small button cell at the bottom, or a rechargeable cell.
  const bt = node("battery", root);
  cyl(bt, 0.004 * S, 0.003 * S, M.cell, -0.2, 0.95 - 0.014 * S, -0.2, "z", 12);
  // 7. TUBE AND DOME: a thin clear tube over the ear carrying the sound to a soft dome in the canal.
  const tb = node("tube", root);
  pipe(tb, [[-0.2, 0.95 + 0.0185 * S, -0.2], [0.0, 1.62, -0.22], [0.35, 1.35, -0.25], [0.3, 0.97, -0.38]], 0.025, M.tube);
  cyl(tb, 0.06, 0.06, M.dome, 0.3, 0.95, -0.42, "z", 10, 0.03);
  // 8. CONTROLS: a button for volume and programmes (quiet room, noisy street, music).
  const ct = node("controls", root);
  box(ct, 0.004 * S, 0.006 * S, 0.003 * S, M.button, -0.2 - 0.004 * S, 0.95 + 0.01 * S, -0.2);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("receiver_move", "scale", DUR, (t) => 1 + (go(t) > 0.1 ? 0.12 * Math.sin(t * 30) : 0), 60));
  const sd = node("sound_in", life);
  for (let k = 0; k < 3; k++) {
    const r = node(`snd_${k}`, sd, -1.0, 1.25, -0.2);
    ring(r, 0.1, 0.01, sound, 0, 0, 0, "x", 16);
    tracks.push(track(`snd_${k}`, "position", DUR, (t) => [-1.4 + ((t * 0.5 + k / 3) % 1) * 1.0, 1.25, -0.2 + 0.11], 30));
  }
  const sg = node("signal", life);
  tracks.push(...arrowStream("mic", sg, [[-0.2, 1.33, -0.07], [-0.2, 1.05, -0.08], [-0.2, 0.75, -0.08]], 3, 1, DUR, sig, 0.03));
  tracks.push(...arrowStream("out", sg, [[-0.2, 1.42, -0.2], [0.0, 1.62, -0.22], [0.35, 1.35, -0.25], [0.3, 0.97, -0.38], [0.3, 0.95, -0.7]], 4, 1.4, DUR, loud, 0.035));
  tracks.push(track("signal", "scale", DUR, (t) => (go(t) > 0.1 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const HEARINGAID = def("hearingaid", "access", buildHearingAid, ["ear", "case", "microphones", "processor", "receiver", "battery", "tube", "controls"], { display: 3.2, xray: ["case"] });
