// The five Space Port projects, in pedestal order. Words live in text/en.json under game.<id>.*;
// each one is built in code (src/space/<id>.js), like the Civil Yard's structures.
import { DISH } from "./space/dish.js";
import { ROCKET } from "./space/rocket.js";
import { ROVER } from "./space/rover.js";
import { SATELLITE } from "./space/satellite.js";
import { STATION } from "./space/station.js";

export const SPACE = [ROCKET, SATELLITE, ROVER, DISH, STATION];
