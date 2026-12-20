// The Bot Forge's seven robots: three from model files, four built in code.
import { ARM, PRINTER, PROSTHETIC } from "./machines.js";
import { DELTA } from "./robots/delta.js";
import { DRONE } from "./robots/drone.js";
import { HUMANOID } from "./robots/humanoid.js";
import { QUADRUPED } from "./robots/quadruped.js";

export const ROBOTS = [ARM, PRINTER, PROSTHETIC, HUMANOID, QUADRUPED, DRONE, DELTA];
