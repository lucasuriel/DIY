// The Chem Plant's five projects, one for each big idea of chemical engineering: moving heat
// (the refrigerator), changing molecules with heat (pyrolysis), moving fluids (the maglev heart),
// separating mixtures (distillation) and electrochemistry (the electrolyzer).
import { DISTILLATION } from "./chem/distillation.js";
import { ELECTROLYZER } from "./chem/electrolyzer.js";
import { FRIDGE } from "./chem/fridge.js";
import { MAGLEVHEART } from "./chem/maglevheart.js";
import { PYROLYSIS } from "./chem/pyrolysis.js";

export const CHEM = [FRIDGE, PYROLYSIS, MAGLEVHEART, DISTILLATION, ELECTROLYZER];
