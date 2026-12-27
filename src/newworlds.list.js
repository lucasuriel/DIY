// The newer worlds and their machines, in the order the worlds come after the first seven.
import { TRAIN } from "./vehicles/train.js";
import { HELICOPTER } from "./vehicles/helicopter.js";
import { SCOOTER } from "./vehicles/scooter.js";
import { BOAT } from "./vehicles/boat.js";
import { BUS } from "./vehicles/bus.js";
import { WASHER } from "./home/washer.js";
import { MICROWAVE } from "./home/microwave.js";
import { TOILET } from "./home/toilet.js";
import { AIRCON } from "./home/aircon.js";
import { VACUUM } from "./home/vacuum.js";
import { SMARTPHONE } from "./tech/smartphone.js";
import { LAPTOP } from "./tech/laptop.js";
import { SPEAKER } from "./tech/speaker.js";
import { HEADPHONES } from "./tech/headphones.js";
import { CAMERA } from "./tech/camera.js";

export const NEW_WORLDS = [
  { id: "depot", theme: "depot", defs: [TRAIN, BUS, SCOOTER, HELICOPTER, BOAT] },
  { id: "home", theme: "home", defs: [WASHER, MICROWAVE, TOILET, AIRCON, VACUUM] },
  { id: "tech", theme: "tech", defs: [SMARTPHONE, LAPTOP, SPEAKER, HEADPHONES, CAMERA] },
];
