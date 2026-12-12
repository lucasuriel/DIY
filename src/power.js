// The Power Yard's seven machines, in the order power flows: make it (generator, wind, solar),
// move it (transformer, pylon), store it (grid battery) and use it (motor).
import { GENERATOR } from "./power/generator.js";
import { GRIDBATTERY } from "./power/gridbattery.js";
import { MOTOR } from "./power/motor.js";
import { PYLON } from "./power/pylon.js";
import { SOLAR } from "./power/solar.js";
import { TRANSFORMER } from "./power/transformer.js";
import { WIND } from "./power/wind.js";

export const POWER = [GENERATOR, WIND, SOLAR, TRANSFORMER, PYLON, GRIDBATTERY, MOTOR];
