// The Chem Plant's six projects, one for each big idea of chemical engineering: moving heat
// (the refrigerator), changing molecules with heat (pyrolysis), moving fluids (the maglev heart),
// separating mixtures (distillation) electrochemistry (the electrolyzer) and growing cells (the
// bioreactor).
import { BIOREACTOR } from "./machines.js";
import { DISTILLATION } from "./chem/distillation.js";
import { ELECTROLYZER } from "./chem/electrolyzer.js";
import { FRIDGE } from "./chem/fridge.js";
import { MAGLEVHEART } from "./chem/maglevheart.js";
import { PYROLYSIS } from "./chem/pyrolysis.js";

export const CHEM = [FRIDGE, PYROLYSIS, MAGLEVHEART, BIOREACTOR, DISTILLATION, ELECTROLYZER];
