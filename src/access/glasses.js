// GLASSES: a pair of glasses in front of a big model eye, to show how they fix short sight. Units
// are metres x 20; light travels along -x into the eye. How It Works (12 s): light from something far
// away (amber) enters a short-sighted eye; the eye is a little too long, so the rays meet in front of
// the retina and the picture is blurry (red spot, 1-5 s); at 5.5 s the glasses slide on, their
// concave lenses spread the rays a little, and now they meet exactly on the retina: sharp (lime).
import { arrowStream, box, cyl, node, track } from "../structures/sk.js";
import { ring } from "../vehicles/kit.js";
import { DUR, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const EYE = [-0.6, 1.0]; // eye centre (x, y)
const ER = 0.45; // eye radius
const on = (t) => (t < 5.2 ? 0 : t < 6 ? smooth((t - 5.2) / 0.8) : t < 11 ? 1 : 1 - smooth(t - 11));

function buildGlasses() {
  const { scene, root, life, tracks } = start("glasses");
  const M = mats({
    frame: "#2b2b35", lens: ["#9ac8e8", { plain: true, glass: 0.4 }], steel: "#9aa3a8", pad: ["#E6E0D2", { plain: true, glass: 0.7 }],
    white: "#f2f0e6", iris: "#3a60c0", pupil: "#0c0c14", retina: "#c8604a", nerve: "#e0b040", clens: ["#d8e8f0", { plain: true, glass: 0.6 }], stand: "#5a5e66",
  });
  const ray = glowMat("#ffb34a", 0.85);
  const blur = glowMat("#ff4a2a", 0.8);
  const sharp = glowMat("#39FF14");

  // 1. EYE: a model eye, cut in half: the clear cornea and lens at the front, the retina at the back.
  const ey = node("eye", root);
  cyl(ey, ER, 0.02, M.white, EYE[0], EYE[1], -0.02, "z", 24); // the back half of the eye, cut flat
  ring(ey, ER, 0.03, M.white, EYE[0], EYE[1], 0, "z", 24);
  ring(ey, ER - 0.03, 0.02, M.retina, EYE[0] - 0.03, EYE[1], 0, "z", 24, Math.PI * 1.1).rotation.z = Math.PI * 0.45;
  cyl(ey, 0.14, 0.04, M.iris, EYE[0] + ER - 0.02, EYE[1], 0, "x", 16);
  cyl(ey, 0.06, 0.045, M.pupil, EYE[0] + ER - 0.02, EYE[1], 0, "x", 12);
  cyl(ey, 0.12, 0.08, M.clens, EYE[0] + ER - 0.12, EYE[1], 0, "x", 14);
  cyl(ey, 0.05, 0.3, M.nerve, EYE[0] - ER - 0.12, EYE[1], 0, "x", 8);
  cyl(ey, 0.04, 0.9, M.stand, EYE[0], 0.45, -0.05, "y", 8);
  box(ey, 0.5, 0.05, 0.5, M.stand, EYE[0], 0.025, 0);
  // The two spots on the retina: blurry before glasses, sharp after.
  const bs = node("blur_spot", ey, EYE[0] - ER + 0.05, EYE[1], 0.03);
  cyl(bs, 0.08, 0.01, blur, 0, 0, 0, "x", 12);
  const ss = node("sharp_spot", ey, EYE[0] - ER + 0.05, EYE[1], 0.03);
  cyl(ss, 0.025, 0.01, sharp, 0, 0, 0, "x", 10);
  // The glasses, which slide in from the right.
  const gl = node("glasses_move", root, 0.6, EYE[1], 0);
  // 2. FRAME: holds the lenses at exactly the right spot in front of each eye.
  const fr = node("frame", gl);
  for (const z of [-0.32, 0.32]) ring(fr, 0.2, 0.025, M.frame, 0, 0, z, "x", 20);
  box(fr, 0.03, 0.04, 0.24, M.frame, 0, 0.08, 0);
  // 3. LENSES: concave lenses, thinner in the middle, which spread the light out a little.
  const ln = node("lenses", gl);
  for (const z of [-0.32, 0.32]) cyl(ln, 0.19, 0.035, M.lens, 0, 0, z, "x", 18);
  // 4. HINGES: tiny screws that let the arms fold.
  const hg = node("hinges", gl);
  for (const z of [-0.54, 0.54]) cyl(hg, 0.025, 0.06, M.steel, -0.02, 0.06, z, "y", 8);
  // 5. TEMPLES: the arms that hook over your ears.
  const tp = node("temples", gl);
  for (const z of [-0.55, 0.55]) { box(tp, 1.2, 0.03, 0.025, M.frame, -0.62, 0.06, z); box(tp, 0.2, 0.03, 0.025, M.frame, -1.25, -0.02, z).rotation.z = 0.6; }
  // 6. NOSE PADS: soft pads that rest on your nose and spread the weight.
  const np = node("nose_pads", gl);
  for (const z of [-0.14, 0.14]) box(np, 0.05, 0.08, 0.03, M.pad, -0.04, -0.08, z);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("glasses_move", "position", DUR, (t) => [EYE[0] + ER + 0.35 + (1 - on(t)) * 1.2, EYE[1], 0.32], 30));
  tracks.push(track("blur_spot", "scale", DUR, (t) => (on(t) < 0.5 ? 1 : 0.001), 30));
  tracks.push(track("sharp_spot", "scale", DUR, (t) => (on(t) >= 0.5 ? 1 : 0.001), 30));
  const lt = node("light", life);
  // Without glasses: the rays meet early, inside the eye, then spread into a blur on the retina.
  const bL = node("rays_blur", lt);
  for (const dy of [-0.12, 0.12]) tracks.push(...arrowStream(`b${dy}`, bL, [[EYE[0] + 2.0, EYE[1] + dy, 0.02], [EYE[0] + ER - 0.12, EYE[1] + dy, 0.02], [EYE[0] - 0.1, EYE[1], 0.02], [EYE[0] - ER + 0.06, EYE[1] - dy * 0.7, 0.02]], 4, 1.6, DUR, ray, 0.04));
  // With glasses: spread a little by the lens, they meet right on the retina.
  const sL = node("rays_sharp", lt);
  for (const dy of [-0.12, 0.12]) tracks.push(...arrowStream(`s${dy}`, sL, [[EYE[0] + 2.0, EYE[1] + dy, 0.02], [EYE[0] + ER + 0.35, EYE[1] + dy, 0.02], [EYE[0] + ER - 0.12, EYE[1] + dy * 1.25, 0.02], [EYE[0] - ER + 0.06, EYE[1], 0.02]], 4, 1.6, DUR, ray, 0.04));
  tracks.push(track("rays_blur", "scale", DUR, (t) => (on(t) < 0.5 ? 1 : 0), 30));
  tracks.push(track("rays_sharp", "scale", DUR, (t) => (on(t) >= 0.5 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const GLASSES = def("glasses", "access", buildGlasses, ["eye", "frame", "lenses", "hinges", "temples", "nose_pads"], { display: 3.4 });
