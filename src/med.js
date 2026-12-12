// The Med Lab's five projects, one for each of the body's big systems: the heart, the lungs, the
// kidneys, the blood (and medicine in it), and seeing inside.
import { DIALYSIS } from "./med/dialysis.js";
import { ECG } from "./med/ecg.js";
import { INFUSION } from "./med/infusion.js";
import { ULTRASOUND } from "./med/ultrasound.js";
import { VENTILATOR } from "./med/ventilator.js";

export const MED = [ECG, VENTILATOR, DIALYSIS, INFUSION, ULTRASOUND];
