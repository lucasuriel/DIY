// The newer worlds and their machines, in the order the worlds come after the first seven.
import { TRAIN } from "./vehicles/train.js";
import { HELICOPTER } from "./vehicles/helicopter.js";
import { SCOOTER } from "./vehicles/scooter.js";
import { BOAT } from "./vehicles/boat.js";
import { BUS } from "./vehicles/bus.js";

export const NEW_WORLDS = [
  { id: "depot", theme: "depot", defs: [TRAIN, BUS, SCOOTER, HELICOPTER, BOAT] },
];
