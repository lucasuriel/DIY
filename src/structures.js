// The seven Civil Yard structures, in pedestal order. Words live in text/en.json under
// game.<id>.*; each available structure is built in code (src/structures/<id>.js) the way a machine
// comes from its model file: one node per layer, plus a "how_it_works" clip.
import { BRIDGE } from "./structures/bridge.js";
import { FACTORY } from "./structures/factory.js";
import { HOUSE } from "./structures/house.js";
import { METRO } from "./structures/metro.js";
import { ROAD } from "./structures/road.js";
import { SHOP } from "./structures/shop.js";
import { TOWER } from "./structures/tower.js";

export const STRUCTURES = [HOUSE, SHOP, FACTORY, ROAD, BRIDGE, TOWER, METRO];
