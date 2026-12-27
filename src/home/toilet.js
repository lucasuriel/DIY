// TOILET AND PLUMBING: a flushing toilet and the pipes it needs. Units are metres; +z is the front.
// How It Works (12 s): the handle lifts the flapper (1 s), the cistern's water rushes into the bowl
// (blue), filling the S-bend until it overflows and starts a siphon that pulls everything down the
// waste pipe (brown) to the sewer; the flapper drops, the float falls and opens the fill valve, and
// clean water refills the cistern until the rising float shuts it off. The vent pipe lets air in.
import { arrowStream, box, cyl, node, pipe, track } from "../structures/sk.js";
import { DUR, def, finish, glowMat, mats, start } from "../kit2.js";
import { smooth } from "../power/pk.js";

const lift = (t) => (t > 1 && t < 3.2 ? smooth(Math.min(1, (t - 1) / 0.3)) : 0);
const tank = (t) => (t < 1.2 ? 1 : t < 3 ? 1 - smooth((t - 1.2) / 1.8) * 0.85 : t < 4 ? 0.15 : t < 10 ? 0.15 + 0.85 * smooth((t - 4) / 6) : 1);
const bowl = (t) => (t < 1.3 ? 1 : t < 2.4 ? 1 + 0.6 * smooth((t - 1.3) / 1.1) : t < 3.6 ? 1.6 - 1.4 * smooth((t - 2.4) / 1.2) : t < 6 ? 0.2 + 0.8 * smooth((t - 3.6) / 2.4) : 1);

function buildToilet() {
  const { scene, root, life, tracks } = start("toilet");
  const M = mats({
    china: "#f2f0e6", seat: "#E6E0D2", dark: "#2b2b35", steel: "#b3b8bd", pipe: "#d8d4ca", waste: "#6a6058", copper: "#c27a3a",
    red: "#c8402e", float: "#e0b040", tile: ["#b8c4ca", { noise: 2, line: "#a8b4ba", every: 4 }], floor: "#8a8274",
  });
  const clean = glowMat("#4ab0ff", 0.7);
  const flowC = glowMat("#7ac0e8");
  const flowW = glowMat("#a8865a");

  // 1. PIPES: the clean supply (copper), the waste pipe to the sewer and the vent up through the roof.
  const pp = node("pipes", root);
  pipe(pp, [[0.25, 0.15, -0.35], [0.25, 0.15, -0.5], [0.25, -0.1, -0.5]], 0.012, M.copper);
  pipe(pp, [[0, 0.02, -0.1], [0, -0.2, -0.1], [0, -0.2, -0.6], [-0.5, -0.2, -0.6], [-0.5, -0.35, -0.6]], 0.05, M.waste);
  pipe(pp, [[0, -0.2, -0.6], [0, 1.1, -0.6]], 0.04, M.waste);
  cyl(pp, 0.06, 0.06, M.waste, 0, 1.12, -0.6, "y", 8);
  // 2. BOWL AND S-BEND: the china bowl, shaped into a U-shaped trap that always holds water to block smells.
  const bw = node("bowl", root);
  cyl(bw, 0.18, 0.35, M.china, 0, 0.18, 0.15, "y", 16, 0.2);
  cyl(bw, 0.2, 0.04, M.china, 0, 0.38, 0.17, "y", 16);
  box(bw, 0.2, 0.3, 0.2, M.china, 0, 0.15, -0.1);
  pipe(bw, [[0, 0.22, 0.12], [0, 0.06, 0.0], [0, 0.1, -0.1], [0, 0.18, -0.12], [0, 0.04, -0.12]], 0.03, M.china);
  const bwl = node("bowl_water", bw, 0, 0.2, 0.15);
  cyl(bwl, 0.13, 0.04, clean, 0, 0, 0, "y", 14);
  // 3. SEAT AND LID.
  const st = node("seat", root);
  const hinge = node("lid", st, 0, 0.41, -0.05);
  box(hinge, 0.38, 0.025, 0.42, M.seat, 0, 0, 0.21);
  // 4. CISTERN: the tank of clean water behind the bowl, cut away to show its insides.
  const cs = node("cistern", root);
  box(cs, 0.44, 0.02, 0.18, M.china, 0, 0.42, -0.42);
  box(cs, 0.02, 0.4, 0.18, M.china, -0.22, 0.62, -0.42);
  box(cs, 0.44, 0.4, 0.02, M.china, 0, 0.62, -0.51);
  box(cs, 0.46, 0.03, 0.2, M.china, 0, 0.83, -0.42);
  const tw = node("tank_water", cs, 0, 0.43, -0.42);
  box(tw, 0.4, 0.3, 0.16, clean, 0, 0.15, 0);
  // 5. FLUSH VALVE AND FLAPPER: a rubber flap over the hole in the cistern floor. Lift it and the water rushes out.
  const fv = node("flush_valve", root);
  cyl(fv, 0.04, 0.2, M.steel, -0.08, 0.53, -0.42, "y", 10);
  const fl = node("flapper", fv, -0.08, 0.44, -0.38);
  box(fl, 0.1, 0.015, 0.1, M.red, 0, 0, -0.04);
  // 6. HANDLE AND CHAIN: the lever outside lifts a chain that pulls the flapper up.
  const hd = node("handle", root, -0.17, 0.78, -0.33);
  box(hd, 0.1, 0.02, 0.02, M.steel, 0.04, 0, 0);
  box(hd, 0.006, 0.28, 0.006, M.steel, 0.09, -0.14, -0.04);
  // 7. FILL VALVE AND FLOAT: when the water drops, the float drops and opens the valve; when it rises, it shuts it.
  const fi = node("fill_valve", root);
  cyl(fi, 0.02, 0.36, M.dark, 0.13, 0.6, -0.42, "y", 8);
  const flt = node("float", fi, 0.13, 0.7, -0.42);
  cyl(flt, 0.04, 0.06, M.float, 0, 0, 0, "y", 10);

  // ---------------------------------------------------------------- How It Works
  tracks.push(track("handle", "rotation", DUR, (t) => [0, 0, -0.4 * lift(t)], 30));
  tracks.push(track("flapper", "rotation", DUR, (t) => [-1.1 * lift(t), 0, 0], 30));
  tracks.push(track("tank_water", "scale", DUR, (t) => [1, Math.max(0.02, tank(t)), 1], 30));
  tracks.push(track("float", "position", DUR, (t) => [0.13, 0.48 + 0.25 * tank(t), -0.42], 30));
  tracks.push(track("bowl_water", "scale", DUR, (t) => [1, Math.max(0.1, bowl(t)), 1], 30));
  const a = node("flush", life);
  tracks.push(...arrowStream("rush", a, [[-0.08, 0.46, -0.38], [-0.08, 0.4, -0.2], [0, 0.36, 0.05], [0, 0.24, 0.15]], 3, 0.8, DUR, flowC, 0.03));
  tracks.push(track("flush", "scale", DUR, (t) => (t > 1.2 && t < 3 ? 1 : 0), 30));
  const w = node("waste", life);
  tracks.push(...arrowStream("away", w, [[0, 0.2, 0.12], [0, 0.06, 0], [0, 0.18, -0.12], [0, -0.2, -0.1], [0, -0.2, -0.6], [-0.5, -0.2, -0.6]], 4, 1, DUR, flowW, 0.035));
  tracks.push(track("waste", "scale", DUR, (t) => (t > 2.3 && t < 3.8 ? 1 : 0), 30));
  const r = node("refill", life);
  tracks.push(...arrowStream("in", r, [[0.25, -0.05, -0.5], [0.25, 0.15, -0.45], [0.13, 0.75, -0.42], [0.13, 0.5, -0.38]], 3, 1, DUR, flowC, 0.03));
  tracks.push(track("refill", "scale", DUR, (t) => (t > 3.4 && t < 10 ? 1 : 0), 30));
  return finish(scene, tracks);
}

export const TOILET = def("toilet", "home", buildToilet, ["pipes", "bowl", "seat", "cistern", "flush_valve", "handle", "fill_valve"], {
  display: 3.2,
  xray: ["cistern", "bowl"],
});
