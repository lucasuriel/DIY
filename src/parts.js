// The Parts Bench: not whole machines but the parts that make them work, one at a time. Each part
// opens like a machine (Explore, How It Works, Build, Test Me) and adds TRY IT: a small challenge
// where you change the part and see what happens. Each also lists the machines it's found in.
// The first part is the DC motor; the others wait in crates.
import { DCMOTOR } from "./parts/dcmotor.js";

const soon = (id) => ({ id, world: "parts", available: false, parts: [], steps: [] });

export const PARTS = [DCMOTOR, soon("gears"), soon("lever"), soon("crank"), soon("circuit"), soon("dynamo")];
