"use client";

/**
 * DIY: single-file app (Next.js App Router, drop in as app/page.tsx)
 *
 *   npm i three lucide-react
 *   npm i -D @types/three
 *
 * Seven machines load real models. Put these files in public/models/:
 *   robot-arm-parts.glb     23 parts, each already placed where it sits in the finished arm
 *   robot-arm-complete.glb  the finished arm in one piece (blueprint ghost and final look)
 *   motorcycle.glb, prosthetic-arm.glb, tablet.glb, laptop.glb, printer-3d.glb, bioreactor.glb
 *     one-piece models: they stay whole and their parts are clickable hotspots
 *
 * Plain three.js only: no @react-three/fiber or @react-three/drei, so there
 * are no React/R3F version-pairing problems.
 *
 * Sections: 1) vehicle data  2) 3D scene  3) workspace UI  4) landing page
 * Esc closes the workspace. Tailwind v3.4+ is required (h-dvh).
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import machinesData from "../data/machines.json";
import {
  ArrowLeft, ArrowRight, Bike, Bot, Car, Circle, Hammer, Hand,
  Home, Cog, Monitor, Zap, ChevronDown, ChevronUp, ChevronsLeft, ChevronsRight, Laptop, FlaskConical, Smartphone, Tablet, Layers, Menu, Minus, Move3d, PanelRight, Play, Plus, Printer, Wrench, X, BookOpen, Cpu, Settings, Crosshair, Pause, RotateCcw,
} from "lucide-react";
import { Button, IconButton, Card, Check, Input, Chip, Tag, Segmented, Progress, Range, Switch, Sheet, Kbd, Deco } from "./ui";

/* ------------------------------------------------------------------ */
/* 1. Vehicle data                                                    */
/* ------------------------------------------------------------------ */

type VehicleId = "car" | "moto" | "ev" | "arm" | "engine" | "prosthetic" | "house" | "phone" | "tablet" | "computer" | "pi" | "display" | "printer" | "reactor";
type Vec3 = [number, number, number];

/** Primitive used to compose a part.
 *  box: size [w, h, d] · cyl: [radius, height, optional bottom radius] · tor: [radius, tube] · sph: [radius] */
interface Shape {
  kind: "box" | "cyl" | "tor" | "sph";
  pos: Vec3;
  size: number[];
  rot?: Vec3;
  scale?: Vec3;
  /** overrides the part colour (tyres, glass, wires...) */
  color?: string;
  /** extra offset this shape travels at 100% explode, so one part can fan out */
  ex?: Vec3;
}

interface Part {
  id: string;
  name: string;
  spec: string;
  /** Plain-English: what it does and why it matters */
  what: string;
  /** What happens when this part fails */
  failure: string;
  color: string;
  /** below 1 draws the part see-through (body shells, sockets) */
  opacity?: number;
  /** Assembled position */
  position: Vec3;
  /** Direction and distance the part travels at 100% explode */
  explode: Vec3;
  shapes: Shape[];
  step: { title: string; instruction: string };
  /** for machines loaded from a GLB: the node in the parts file that is this part */
  node?: string;
}

/** A machine built from real 3D models instead of primitives.
 *  parts: one GLB whose nodes are the parts, already placed in their assembled spots.
 *  complete: the finished machine as one mesh, used as the blueprint ghost and the final look. */
interface ModelSource {
  /** leave out for a one-piece model: it then stays whole and its parts become hotspots (see spots) */
  parts?: string;
  /** the assembled one-piece model, swapped in once every part is placed.
   *  Leave it out when the parts are themselves the finished machine, so that
   *  nothing in the parts file disappears at the end. */
  complete?: string;
  /** model units to scene units */
  scale: number;
  /** one-piece models: where each part sits on the model, by part id: [x, y, z] in model units,
   *  plus an optional 4th number, the side to view it from in degrees (0 = front, 90 = its right, 180 = back) */
  spots?: Record<string, [number, number, number, number?]>;
}

/** Model sources and hotspot positions live in data/machines.json so they can be
 *  tuned without touching this file. See the _README key in there for the units. */
const MODELS = machinesData as unknown as Record<string, ModelSource>;

interface Vehicle {
  id: VehicleId;
  name: string;
  tagline: string;
  short: string;
  /** y of the floor grid */
  groundY: number;
  /** OrbitControls target */
  focus: Vec3;
  camera: Vec3;
  /** Parts are listed in assembly order */
  parts: Part[];
  model?: ModelSource;
}

const HALF_PI = Math.PI / 2;
const AX_X: Vec3 = [0, 0, HALF_PI]; // lays a cylinder along the x axis
const AX_Z: Vec3 = [HALF_PI, 0, 0]; // lays a cylinder along the z axis

const shape = (kind: Shape["kind"]) => (pos: Vec3, size: number[], o: Partial<Shape> = {}): Shape => ({ kind, pos, size, ...o });
const box = shape("box");
const cyl = shape("cyl");
const ring = shape("tor");
const ball = shape("sph");

/** tyre + rim + hub, axle along z */
const wheel = (x: number, y: number, z: number, r: number, w: number, ex?: Vec3): Shape[] => [
  cyl([x, y, z], [r, w], { rot: AX_Z, color: "#18181b", ex }),
  cyl([x, y, z], [r * 0.68, w + 0.02], { rot: AX_Z, color: "#d4d4d8", ex }),
  cyl([x, y, z], [r * 0.2, w + 0.06], { rot: AX_Z, color: "#71717a", ex }),
];
/** repeats a shape group at the four corners of a car */
const corners = (f: (x: number, sg: number) => Shape[]): Shape[] => [-1.45, 1.45].flatMap((x) => [1, -1].flatMap((sg) => f(x, sg)));

/** Compact way to write a part: the shapes, the explain-it text, then the assembly step. */
const part = (
  id: string, name: string, spec: string, color: string, explode: Vec3, shapes: Shape[],
  what: string, failure: string, title: string, instruction: string, opacity?: number,
): Part => ({ id, name, spec, what, failure, color, position: [0, 0, 0], explode, shapes, step: { title, instruction }, ...(opacity ? { opacity } : {}) });

/** A part that comes from a GLB file: its pose is baked into the file, so only the words and the explode direction live here. */
const mpart = (node: string, name: string, spec: string, explode: Vec3, what: string, failure: string, title: string, instruction: string): Part => ({
  id: node, node, name, spec, what, failure, color: "#94a3b8", position: [0, 0, 0], explode, shapes: [], step: { title, instruction },
});

/** Retired: the FANUC R-2000iC six-axis arm, replaced by the EEZYbotARM stepper arm built from
 *  real CAD (STEP + FreeCAD). Kept, not listed, per the never-delete rule. Its GLBs stay in
 *  public/models (robot-arm-parts.glb, robot-arm-complete.glb). */
const RETIRED_FANUC_ARM: Vehicle = {
  id: "arm",
  name: "The Robotic Arm",
  short: "Arm",
  tagline: "Six axes, one industrial arm",
  groundY: -1.5,
  focus: [0, 0.3, 0],
  camera: [5.6, 2.4, 5.2],
  model: { parts: "/models/robot-arm-parts.glb", complete: "/models/robot-arm-complete.glb", scale: 1.9 },
  parts: [
    mpart("base-housing", "Base Casting (J1)", "Cast base, bolts to the floor", [0, 0, -0.35],
      "The heavy foot of the robot. It bolts to the floor and holds the big ring bearing the whole arm turns on. That turn is axis 1 (J1): it swings the arm left and right.",
      "Loose anchor bolts let the base rock when the arm moves fast, and every position after that drifts. A worn J1 bearing shows up as play when you push the arm sideways.",
      "Anchor the base casting", "Set the base on a level pad and bolt it down with every anchor. Check it is level before anything else goes on. Any error here grows at the tip of the arm."),
    mpart("servo-motor-a", "J1 Servo Motor", "AC servo with encoder, drives axis 1", [0.55, 0, -0.2],
      "This motor turns the whole arm around its base. An encoder on its back counts the motor's position thousands of times per turn, so the controller always knows where J1 is.",
      "A failing encoder or cable stops the robot with a position alarm. A worn brake can let the arm drift when the power is off.",
      "Mount the J1 servo", "Bolt the motor onto the base and mesh its pinion with the J1 gear. Plug in the power and encoder cables, but leave them unpowered."),
    mpart("junction-box", "Shoulder Casting", "Cast turret that turns on J1", [0, 0.15, -0.55],
      "The turret that sits on the base and spins with J1. It carries the shoulder joint (J2) and anchors the lower arm and the counterbalance.",
      "A cracked casting is rare but serious. More often, loose bolts between the turret and its bearing cause a knock every time the arm reverses.",
      "Seat the shoulder casting", "Lower the casting onto the J1 bearing, line up the dowel pins, and torque the ring bolts in a star pattern."),
    mpart("bearing-hub-a", "J2 Main Bearing", "Crossed-roller bearing at the shoulder", [0.35, 0, 0.25],
      "The big bearing at the shoulder. It lets the lower arm tilt forward and back while carrying the weight and twist of everything above it.",
      "A worn bearing lets the arm sag and wobble at the tip. Grinding or uneven resistance when you turn the joint by hand means it is failing.",
      "Press in the J2 main bearing", "Clean the bore, press the bearing in square, and fit its retaining ring. It must turn smoothly with no rough spots."),
    mpart("gearbox-b", "J2 Reducer", "Cycloidal reducer, high ratio", [0.6, 0, 0.25],
      "A compact gearbox that trades motor speed for force. The motor spins fast and weak, and the reducer turns that into the slow, huge torque needed to lift the arm.",
      "Worn teeth add backlash: the arm can move a little without the motor turning, so positioning gets sloppy. Leaking grease is the early warning.",
      "Fit the J2 reducer", "Slide the reducer onto the bearing, line up its bolt circle, and torque the bolts evenly. Fill it with grease to the mark."),
    mpart("gearbox-a", "J2 Servo Motor", "AC servo with brake, drives axis 2", [0.9, 0, 0.25],
      "Drives the shoulder. It works the hardest of all six motors, because it lifts the whole arm plus whatever the tool is holding.",
      "An overloaded J2 motor overheats and trips. If its brake fails, the arm can drop when the power is cut, which is why brakes are tested regularly.",
      "Mount the J2 servo", "Bolt the motor to the reducer input and check the shaft is fully seated. Connect the power, brake and encoder cables."),
    mpart("lower-link", "Lower Arm Link (J2)", "Cast link, shoulder to elbow", [-0.45, 0.1, 0.35],
      "The long arm that rises from the shoulder to the elbow. Tilting it forward and back is what reaches the tool out and pulls it in.",
      "Hits and overloads can crack the casting near the pivots. A bent link throws every position off, so it gets replaced, not straightened.",
      "Hang the lower arm", "Lift the link with a sling, line its lower eye up with the J2 output, and bolt it on. Keep it supported until the counterbalance is in."),
    mpart("pivot-pin-a", "Shoulder Pivot Pin", "Hardened steel pin at J2", [-0.75, 0, 0.2],
      "The pin in the bottom eye of the lower arm. It locates the link on the shoulder so it pivots on exactly the right axis.",
      "A worn pin or bushing makes a clunk when the arm changes direction.",
      "Fit the shoulder pivot pin", "Grease the pin and push it through the lower eye. Fit the retaining clip."),
    mpart("pivot-pin-b", "Elbow Pivot Pin", "Hardened steel pin at J3", [-0.75, 0.15, -0.2],
      "The pin in the top eye of the lower arm, where the upper arm will pivot. This is the elbow, axis 3.",
      "Wear here shows up as play at the tool, multiplied by the length of the upper arm.",
      "Fit the elbow pivot pin", "Grease the pin and push it through the top eye. Fit the retaining clip."),
    mpart("connecting-rod", "Counterbalance Link", "Spring balancer link", [-0.7, -0.1, -0.25],
      "A helper that pulls against gravity. It carries part of the arm's weight so the J2 motor does not have to hold it all the time.",
      "A weak or leaking balancer makes J2 work harder, run hot, and drift when the arm is stretched out.",
      "Connect the counterbalance", "Attach the link between the back of the shoulder casting and the lower arm. Pre-load it to the specified force before you remove the arm support."),
    mpart("pivot-pin-c", "Counterbalance Pin", "Steel pin at the balancer end", [-0.95, 0, 0.1],
      "The pin that joins the counterbalance link to the arm. It carries the full balancer load.",
      "A dry or worn pin squeaks and wears the hole in the link into an oval.",
      "Pin the counterbalance", "Grease and fit the pin, then the clip. Swing the arm by hand and check the balancer moves freely."),
    mpart("upper-arm", "Upper Arm (J3)", "Cast arm, elbow to wrist", [0, 0.55, 0],
      "The arm that pivots at the elbow and carries the wrist out to the work. Raising and lowering it is axis 3.",
      "Collisions bend or crack it. Because it is long, even a tiny angle error at the elbow becomes millimetres at the tool.",
      "Fit the upper arm", "Lift the upper arm onto the elbow pin, line it up, and bolt it to the J3 output. Keep it supported until the J3 motor and brake are in."),
    mpart("servo-motor-c", "J3 Servo Motor", "AC servo with brake, drives axis 3", [0.6, 0.1, -0.25],
      "Drives the elbow. Its brake holds the upper arm in place when the power is off.",
      "A worn brake lets the upper arm creep down after shutdown. Encoder faults stop the robot with an alarm.",
      "Mount the J3 servo", "Bolt the motor to the side of the elbow and connect it. Test the brake by releasing it with the arm supported."),
    mpart("servo-motor-b", "J4 Servo Motor", "AC servo, drives the wrist roll", [0, 0.5, -0.5],
      "Sits at the back of the upper arm and drives a shaft through it, so the whole wrist can roll (axis 4). Putting the motor at the back also balances the arm.",
      "A worn shaft coupling shows up as play when the wrist rolls.",
      "Mount the J4 servo", "Bolt the motor to the back of the upper arm and couple it to the drive shaft."),
    mpart("bearing-hub-b", "J4 Harmonic Drive", "Strain-wave gear, almost no backlash", [0, 0.75, 0.25],
      "A clever gear with a flexible ring that gets squeezed into an oval as it turns. It gives a big reduction in a tiny space with almost no play, which the wrist needs to be precise.",
      "The flexible ring eventually fatigues and cracks. Old grease speeds this up, and it shows as rising vibration.",
      "Install the J4 harmonic drive", "Slide the harmonic drive into the front of the upper arm and couple it to the J4 shaft. Grease it to spec."),
    mpart("bearing-hub-c", "J4 Bearing", "Angular contact bearing", [0, 0.95, 0.4],
      "Supports the wrist as it rolls, taking the push and twist that come back from the tool.",
      "A worn bearing lets the wrist wobble, which ruins precise work like welding or glue dispensing.",
      "Fit the J4 bearing", "Press the bearing onto the wrist output and secure it with its lock nut."),
    mpart("wrist-bracket", "Wrist Housing (J4)", "Cast housing that rolls on J4", [0, 0.35, 0.55],
      "The housing that rolls on axis 4 and holds the last two joints close to the tool.",
      "When its seals fail, coolant and dust get into the wrist gears.",
      "Mount the wrist housing", "Bolt the housing to the J4 output and fit its seals."),
    mpart("wrist-motor-block", "Wrist Unit (J5)", "Bends the tool up and down", [0, 0.3, 0.85],
      "Bends the tool up and down (axis 5). Together with J4 and J6, it lets the tool point in any direction, just like your wrist.",
      "Hard knocks to the tool damage J5 first, because it is the nearest joint with a lot of leverage on it.",
      "Fit the wrist unit", "Mount the J5 unit in the wrist housing and connect its drive."),
    mpart("end-cap", "J5 Bearing Cap", "Seals and preloads the J5 bearing", [0.5, 0.3, 0.85],
      "Closes the side of the J5 joint, holding the bearing in place and keeping the grease in.",
      "A loose cap lets the bearing lose its preload, and the tool starts to rattle.",
      "Close the J5 bearing", "Fit the cap with a new seal and torque its screws evenly."),
    mpart("wrist-reducer", "J6 Gearset / Tool Flange", "Last axis, standard tool flange", [0, -0.1, 1.05],
      "The last axis spins the tool itself (axis 6). The flange on the end has a standard bolt pattern where grippers, welding torches or suction cups attach.",
      "A tool that is too heavy or sits off-center wears the J6 gears fast. Always stay inside the rated payload.",
      "Fit the J6 gearset and flange", "Mount the gearset on the wrist, then the tool flange. Check it turns freely through its full range."),
    mpart("control-board-a", "Servo Driver Board", "Amplifier for the six motors", [-0.3, 0.15, -0.55],
      "Turns the controller's commands into the high currents that drive each motor. On big robots it lives in a separate cabinet beside the arm.",
      "Overheating or a failed power transistor stops the robot with a servo alarm, so the cabinet fans and filters must stay clean.",
      "Install the servo driver board", "Slide the board into the controller cabinet and connect its power and motor outputs."),
    mpart("control-board-b", "Controller Board", "Main CPU and motion planning", [0.3, 0.15, -0.55],
      "The brain. It runs your program, works out every joint angle many times a second (inverse kinematics), and watches the safety circuits.",
      "If its memory or backup battery is lost, the robot can forget where its joints are and has to be re-calibrated.",
      "Install the controller board", "Fit the main board in the cabinet and connect the teach pendant and the safety circuits."),
    mpart("cable-harness", "Cable Harness", "Motor, encoder and brake cables", [0, 0, -0.45],
      "Carries power and signals between the cabinet and all six motors. Inside the arm, the cables flex every time a joint moves.",
      "Cables that rub or twist too much crack inside and cause on-and-off faults that are hard to find, so harnesses are replaced on a schedule.",
      "Route the cable harness", "Run the harness from the cabinet to the base, then up through the arm. Clamp it at every bracket so it only bends where it was designed to. Power up and test each axis slowly."),
  ],
};
void RETIRED_FANUC_ARM;

const VEHICLES: Record<VehicleId, Vehicle> = {
  car: {
    id: "car",
    name: "The Automobile",
    tagline: "Powertrain to pavement",
    short: "Car",
    groundY: -0.9,
    focus: [0, 0, 0],
    camera: [5.2, 2.6, 8.2],
    parts: [
      {
        id: "chassis",
        name: "Chassis Frame",
        spec: "Ladder frame, high-strength steel",
        what: "The skeleton under the car. Everything else bolts to it, and it keeps the wheels lined up while carrying the weight of the engine, body and passengers.",
        failure: "A bent or rusted frame makes the car pull to one side and wear tires unevenly. A cracked rail can fold in a crash or under load.",
        color: "#71717a",
        position: [0, 0, 0],
        explode: [0, -0.7, 0],
        shapes: [
          box([0, -0.5, 0.55], [4.2, 0.12, 0.1]),
          box([0, -0.5, -0.55], [4.2, 0.12, 0.1]),
          ...[-1.9, -0.7, 0.4, 1.9].map((x) => box([x, -0.5, 0], [0.1, 0.1, 1.2])),
          box([0.3, -0.46, 0], [2.6, 0.03, 1.0], { color: "#3f3f46" }),
          cyl([-1.45, -0.5, 0], [0.04, 1.6], { rot: AX_Z, color: "#a1a1aa" }),
        ],
        step: {
          title: "Lay the frame on stands",
          instruction: "Set the frame level on stands and check the diagonals match. A twisted frame never drives straight.",
        },
      },
      {
        id: "block",
        name: "Engine Block",
        spec: "Inline-4, 2.0 L, cast aluminium",
        what: "The main body of the engine. Its cylinders are where fuel burns, and passages inside carry coolant and oil around them. Everything else bolts to it, so it has to stay rigid and shed heat.",
        failure: "A cracked block or blown head gasket mixes coolant with oil or leaks it into the cylinders. The engine overheats, loses compression, and can seize within minutes.",
        color: "#71717a",
        position: [0, 0, 0],
        explode: [-0.5, 0.8, 0],
        opacity: 0.5,
        shapes: [
          box([-1.4, -0.2, 0], [1.0, 0.55, 0.62]),
          box([-1.4, 0.13, 0], [1.0, 0.14, 0.62], { color: "#52525b" }),
        ],
        step: {
          title: "Mount the block on the stand",
          instruction: "Set the block on the engine stand, wipe the bores clean, and oil them lightly. Everything stacks on this, so check it sits flat.",
        },
      },
      {
        id: "pistons",
        name: "Pistons",
        spec: "Forged aluminium, 86 mm bore, 4 pcs",
        what: "Burning fuel pushes each piston down. A rod links it to the crankshaft, which turns that straight push into rotation. Rings on the edge seal the gap against the cylinder wall.",
        failure: "Worn rings let combustion gas leak past, so you lose power and burn oil. A broken piston can wreck the cylinder wall and end the engine.",
        color: "#38bdf8",
        position: [0, 0, 0],
        explode: [-0.5, 1.9, 0],
        shapes: [-0.36, -0.12, 0.12, 0.36].map((dx) => cyl([-1.4 + dx, -0.2, 0], [0.1, 0.36])),
        step: {
          title: "Install pistons with rings staggered",
          instruction: "Stagger the ring gaps, squeeze the rings with a ring compressor, and tap each piston in with the arrow facing the front. Torque rod bolts to your engine's spec (commonly 40–50 N·m).",
        },
      },
      {
        id: "transmission",
        name: "Transmission",
        spec: "6-speed manual, 3.6:1 first gear",
        what: "Gears let the engine stay in its best rev range while the car crawls or cruises. Low gears multiply torque for pulling away. High gears keep revs down on the highway.",
        failure: "Worn synchros make shifts grind. A stripped gear tooth drops the car out of gear or locks the driveline.",
        color: "#3b82f6",
        position: [0, 0, 0],
        explode: [0, 1, 0],
        shapes: [
          cyl([-0.35, -0.25, 0], [0.2, 0.8], { rot: AX_X }),
          cyl([-0.8, -0.25, 0], [0.3, 0.3], { rot: AX_X, color: "#0891b2" }),
          cyl([0.75, -0.4, 0], [0.05, 1.4], { rot: AX_X, color: "#a1a1aa" }),
        ],
        step: {
          title: "Mate the transmission to the engine",
          instruction: "Slide the input shaft into the clutch plate, then tighten the bell housing bolts evenly in a cross pattern to spec.",
        },
      },
      {
        id: "differential",
        name: "Differential",
        spec: "Open differential, 3.9:1 final drive",
        what: "In a turn the outside wheel travels farther than the inside one. Spider gears inside the differential let the two wheels spin at different speeds while still sharing engine power.",
        failure: "A worn or dry differential whines and clunks. If the spider gears break, drive to the wheels is lost or the wheels bind in corners.",
        color: "#34d399",
        position: [0, 0, 0],
        explode: [0.7, -0.5, 0],
        shapes: [
          ball([1.45, -0.5, 0], [0.3], { scale: [1, 0.9, 1.1] }),
          ring([1.45, -0.5, 0], [0.34, 0.05], { rot: [0, HALF_PI, 0], color: "#38bdf8" }),
          cyl([1.45, -0.5, 0], [0.05, 1.6], { rot: AX_Z, color: "#a1a1aa" }),
        ],
        step: {
          title: "Set the differential in its carrier",
          instruction: "Seat the carrier bearings, set ring-and-pinion backlash (typically 0.1–0.2 mm), and torque the ring gear bolts evenly.",
        },
      },
      {
        id: "caliper",
        name: "Brake Caliper",
        spec: "Floating 2-piston caliper, 300 mm rotor",
        what: "The caliper squeezes brake pads against a spinning rotor. Friction turns your speed into heat, and hydraulic fluid multiplies the force from your foot.",
        failure: "A seized caliper drags or pulls the car to one side. Air or leaking fluid makes the pedal go soft and stopping distance grows fast.",
        color: "#eef3fb",
        position: [0, 0, 0],
        explode: [0, 0, 0],
        shapes: corners((x, sg) => [
          cyl([x, -0.5, 0.72 * sg], [0.26, 0.04], { rot: AX_Z, color: "#a1a1aa", ex: [0, 0, 0.9 * sg] }),
          box([x, -0.26, 0.72 * sg], [0.2, 0.2, 0.14], { color: "#ef4444", ex: [0, 0, 0.9 * sg] }),
        ]),
        step: {
          title: "Mount the caliper over the rotor",
          instruction: "Slide the caliper over the pads and rotor, torque the mounting bolts to spec, then bleed the line until the pedal feels firm.",
        },
      },
      {
        id: "wheels",
        name: "Wheels & Tires",
        spec: "17-inch alloy, 225/45 tires",
        what: "Four patches of rubber, each about the size of your hand, are all that touch the road. Tire grip decides how hard you can brake, turn and accelerate.",
        failure: "Low or worn tires lose grip, stretch braking distance and can blow out at speed. A loose wheel nut can let a wheel come off.",
        color: "#d4d4d8",
        position: [0, 0, 0],
        explode: [0, 0, 0],
        shapes: corners((x, sg) => wheel(x, -0.5, 0.95 * sg, 0.4, 0.3, [0, 0, 1.7 * sg])),
        step: {
          title: "Bolt on the wheels",
          instruction: "Fit each wheel over the studs and tighten the lug nuts in a star pattern to spec (commonly 100–120 N·m).",
        },
      },
      {
        id: "body",
        name: "Body Shell",
        spec: "Unibody steel panels (shown see-through)",
        what: "The outer shell keeps weather out and shapes the airflow. Its crumple zones soak up a crash before it reaches the cabin.",
        failure: "Rust or crash damage weakens the structure, and bent panels leave gaps that leak water and noise.",
        color: "#93c5fd",
        opacity: 0.26,
        position: [0, 0, 0],
        explode: [0, 2.4, 0],
        shapes: [
          box([0, -0.15, 0], [4.3, 0.5, 1.8]),
          box([-1.4, 0.15, 0], [1.6, 0.16, 1.7]),
          box([1.65, 0.15, 0], [1.1, 0.14, 1.7]),
          ball([0.35, 0.2, 0], [1], { scale: [1.25, 0.42, 0.85] }),
          box([-2.2, -0.25, 0], [0.12, 0.2, 1.7]),
          box([2.2, -0.25, 0], [0.12, 0.2, 1.7]),
          ...[1, -1].flatMap((sg) => [
            box([-2.16, -0.05, 0.6 * sg], [0.06, 0.12, 0.3], { color: "#fde68a" }),
            box([2.16, -0.05, 0.6 * sg], [0.06, 0.12, 0.3], { color: "#ef4444" }),
          ]),
        ],
        step: {
          title: "Lower the body onto the frame",
          instruction: "Lower the body onto its mounts, line up the bolt holes, and tighten the mounts evenly.",
        },
      },
    ],
  },

  moto: {
    id: "moto",
    name: "The Motorcycle",
    tagline: "Chassis, engine and balance",
    short: "Moto",
    groundY: -1.1,
    focus: [0, 0.1, 0],
    camera: [-2.4, 1.0, 4.0],
    model: MODELS.moto,
    parts: [
      {
        id: "frame",
        name: "Frame",
        spec: "Steel trellis, 3-point engine mounts",
        what: "The skeleton. It holds the engine, wheels and rider in exact positions, and it decides how stiff the bike feels in a corner.",
        failure: "A bent or cracked frame makes the bike wobble and track crooked. A weld failure at speed can be catastrophic, so a damaged frame gets replaced, not straightened.",
        color: "#71717a",
        position: [0, 0, 0],
        explode: [0, 0.8, 0],
        shapes: [
          ...[1, -1].flatMap((sg) => [
            box([-0.15, 0.55, 0.22 * sg], [2.0, 0.09, 0.09], { rot: [0, 0, -0.08] }),
            box([-0.7, 0, 0.22 * sg], [1.41, 0.08, 0.08], { rot: [0, 0, -0.785] }),
            box([1.05, -0.33, 0.3 * sg], [0.92, 0.07, 0.07], { rot: [0, 0, -0.165] }),
            box([1.1, 0.43, 0.18 * sg], [0.7, 0.07, 0.07], { rot: [0, 0, -0.395] }),
          ]),
          cyl([-1.2, 0.68, 0], [0.07, 0.5], { rot: [0, 0, -0.35] }),
          ball([-0.5, 0.82, 0], [0.5], { scale: [0.9, 0.45, 0.55], color: "#38bdf8" }),
          box([0.85, 0.68, 0], [0.9, 0.1, 0.34], { color: "#27272a" }),
        ],
        step: {
          title: "Stand the frame on the rear stand",
          instruction: "Check the frame is straight and the engine mounts are clean. Every other part bolts to this.",
        },
      },
      {
        id: "engine",
        name: "Inline-Four Engine",
        spec: "Inline-four, about 1,000 cc, liquid cooled",
        what: "Four cylinders sit side by side across the frame. Small, fast-moving pistons let it rev very high, which is where a sportbike makes its power. On many bikes the engine is also a structural part of the chassis.",
        failure: "Overheating warps the heads and drops compression. An oil-starved crank can seize and lock the rear wheel.",
        color: "#38bdf8",
        position: [0, 0, 0],
        explode: [0, -1.1, 0],
        shapes: [
          ball([0, -0.25, 0], [0.38], { scale: [1.15, 0.9, 0.9] }),
          cyl([-0.2, 0.15, 0], [0.2, 0.6], { rot: [0, 0, 0.6] }),
          cyl([0.2, 0.15, 0], [0.2, 0.6], { rot: [0, 0, -0.6] }),
          box([0.55, -0.3, 0], [0.55, 0.35, 0.45], { color: "#52525b" }),
        ],
        step: {
          title: "Lift the engine into the frame",
          instruction: "Raise it on a jack, line up the three mounting points, and tighten the bolts in order to spec (commonly 40–60 N·m).",
        },
      },
      {
        id: "chain",
        name: "Chain Drive",
        spec: "520 chain, 15/45 teeth, rear wheel",
        what: "A chain carries power from the front sprocket to the rear wheel. Tooth counts set the gearing: more rear teeth means stronger acceleration but a lower top speed.",
        failure: "A loose or dry chain wears out sprockets and can jump off. A snapped chain whips around and can crack the engine case or lock the wheel.",
        color: "#3b82f6",
        position: [0, 0, 0],
        explode: [1.4, -0.3, 0.7],
        shapes: [
          ...wheel(1.5, -0.4, 0, 0.5, 0.2),
          ring([1.5, -0.4, 0.2], [0.17, 0.025]),
          ring([0.75, -0.3, 0.2], [0.1, 0.025]),
          box([1.125, -0.215, 0.2], [0.75, 0.03, 0.04], { rot: [0, 0, -0.04] }),
          box([1.125, -0.485, 0.2], [0.77, 0.03, 0.04], { rot: [0, 0, -0.22] }),
        ],
        step: {
          title: "Fit sprockets, chain and rear wheel",
          instruction: "Join the chain with its master link, set slack to about 25–35 mm, and line up the rear wheel so both sides match.",
        },
      },
      {
        id: "fork",
        name: "Front Fork Suspension",
        spec: "43 mm telescopic, 120 mm travel",
        what: "Two tubes slide inside each other with a spring and oil inside. The spring soaks up bumps, the oil damping stops the bike bouncing, and the fork steers the front wheel.",
        failure: "Leaking seals lose damping, so the front dives and wobbles under braking. A bent tube makes steering feel loose and twitchy.",
        color: "#34d399",
        position: [0, 0, 0],
        explode: [-1.6, -0.3, 0],
        shapes: [
          cyl([-1.49, 0.19, 0.2], [0.05, 1.25], { rot: [0, 0, -0.35], color: "#a1a1aa" }),
          cyl([-1.49, 0.19, -0.2], [0.05, 1.25], { rot: [0, 0, -0.35], color: "#a1a1aa" }),
          box([-1.27, 0.78, 0], [0.15, 0.08, 0.55], { color: "#52525b" }),
          ...wheel(-1.7, -0.4, 0, 0.5, 0.2),
          cyl([-1.7, -0.4, 0.13], [0.26, 0.02], { rot: AX_Z, color: "#a1a1aa" }),
        ],
        step: {
          title: "Slide the fork through the triple clamps",
          instruction: "Set fork height, then tighten the clamp bolts evenly (commonly 20–25 N·m) so the tubes can't slip.",
        },
      },
      {
        id: "handlebar",
        name: "Handlebar Assembly",
        spec: "Aluminium 22 mm bar, cable throttle",
        what: "Your steering lever and control center: throttle, front brake and clutch. Small inputs here lean the bike over because of the front-end geometry.",
        failure: "A loose clamp lets the bar twist. A stuck throttle cable keeps the engine revving. Check both before every ride.",
        color: "#eef3fb",
        position: [0, 0, 0],
        explode: [-0.3, 1.3, 0],
        shapes: [
          cyl([-1.22, 0.95, 0], [0.025, 1.1], { rot: AX_Z }),
          ...[1, -1].flatMap((sg) => [
            cyl([-1.22, 0.95, 0.6 * sg], [0.04, 0.22], { rot: AX_Z, color: "#27272a" }),
            box([-1.3, 0.98, 0.45 * sg], [0.2, 0.03, 0.03]),
          ]),
          ball([-1.45, 0.7, 0], [0.17], { color: "#fde68a" }),
        ],
        step: {
          title: "Clamp on the handlebar",
          instruction: "Center the bar on the top clamp, set lever angles, and torque the clamp bolts evenly (commonly 20–25 N·m).",
        },
      },
    ],
  },

  arm: {
    id: "arm",
    name: "The Robotic Arm",
    short: "Arm",
    tagline: "A desktop arm you can actually build",
    groundY: -1.4,
    focus: [0, 0.2, 0],
    camera: [4.4, 2.4, 5.4],
    model: MODELS.arm,
    parts: [
      mpart("base", "Base", "3D-printed housing, holds everything else", [0.0, -0.25, 0.0],
        "The box everything stands on. It holds the turntable bearing, the motors' weight and the electronics tray, and it keeps the arm from tipping when it reaches out.",
        "If the base flexes or rocks, the arm's tip wobbles and misses its target. Heavy reaches can tip a light base, which is why it is wide and low.",
        "Print and assemble the base", "Print the base parts, fit the brace, and set it on a flat surface. Check it does not rock before anything goes on top."),
      mpart("turntable", "Turntable", "Big printed gear on a ring of steel balls", [0.0, 0.17, 0.0],
        "The round plate the whole arm sits on. A big gear around its edge is turned by one motor, so the arm swings left and right. Steel balls between it and the base let it turn smoothly under load.",
        "Missing or dirty balls make it stick and jump. Teeth that mesh too loosely let the arm wobble side to side.",
        "Seat the turntable", "Drop the steel balls into their track, lower the turntable gear on top, and turn it by hand. It should spin freely with no gritty spots."),
      mpart("motors", "Stepper Motors", "3 x NEMA 17 (17HS19-2004S1), 1.8 deg per step", [0.35, 0.1, 0.0],
        "Three motors that turn in small, exact steps: 200 per turn. One swings the base, two lift and reach the arm. Because each step is a fixed angle, the controller knows where the arm is just by counting steps.",
        "Ask for too much force or speed and a stepper skips steps, so the arm silently ends up somewhere else. Limit switches exist to catch exactly that.",
        "Mount the three motors", "Bolt each motor to its mount, press the small gear onto each shaft, and check every gear meshes with its partner without binding."),
      mpart("main-arm", "Main Arm", "3D-printed lower link, driven by its own motor", [0.0, 0.3, 0.2],
        "The big arm that rises from the base. Its motor tips it forward and back, which mostly moves the gripper closer or further away.",
        "Prints with weak layer lines can crack here, since this part carries the most load. Loose pivot bolts add play you can feel at the tip.",
        "Fit the main arm", "Bolt the main arm to its pivot on the turntable, with a bearing in each side. It should swing without side play."),
      mpart("links", "Linkage Bars", "Parallel links that keep the gripper level", [-0.25, 0.35, 0.0],
        "A set of thin bars that form parallelograms with the arms. They are the clever part: they keep the gripper pointing the same way however the arm moves, so the motors stay down at the base.",
        "A bent or wrongly sized link makes the gripper tilt as the arm moves. Every pivot is a place for slop to build up.",
        "Connect the linkage", "Join the links at each pivot with a bolt and lock nut. Snug, not tight: each joint must still rotate freely."),
      mpart("forearm", "Forearm", "Horizontal arm that carries the gripper out", [0.0, 0.45, -0.15],
        "The upper arm that reaches out. The second reach motor drives it through the linkage, so together the two motors set both height and reach.",
        "Too much weight at the end of the forearm overloads the motors and they start missing steps.",
        "Fit the forearm", "Pin the forearm to the top of the main arm and to its link. Move the arm through its full range by hand to check nothing collides."),
      mpart("gripper", "Gripper", "Small servo opens and closes two geared fingers", [-0.4, 0.3, 0.0],
        "The hand. A small servo turns a gear, and two meshing gears make the fingers close together, so the object stays centred.",
        "Grip too hard and the servo stalls and heats up. Stripped plastic gear teeth are the usual failure.",
        "Fit the gripper", "Centre the servo first, then fit the gears so the fingers sit half open. Screw the claw onto the end of the forearm."),
      mpart("limit-switches", "Limit Switches", "3 roller micro switches, one per axis", [0.25, 0.25, 0.25],
        "Little switches that click when an axis reaches the end of its travel. On start-up the arm moves each axis until its switch clicks, so it knows exactly where 'home' is.",
        "A switch that never triggers lets the motor drive into the end stop. Loose wiring here gives random false 'home' signals.",
        "Mount the limit switches", "Fit each switch on its bracket so the moving part presses the roller just before the hard stop. Click each one by hand and check it."),
      mpart("electronics", "Controller Stack", "Arduino Uno R3 + CNC shield, 12 V supply", [0.0, -0.15, 0.4],
        "The brain and the muscles' power. The Arduino runs the program, the CNC shield carries one driver chip per motor that turns its signals into current pulses, and the 12 V supply powers it all.",
        "A driver set to too much current overheats; too little and the motors skip. Reversed power on the shield can destroy it in a second.",
        "Wire the controller", "Stack the CNC shield on the Arduino, plug in the drivers the right way round, set each driver's current, then connect motors, switches and finally power."),
      mpart("hardware", "Bolts & Bearings", "M3, M4 and M5 bolts, lock nuts, washers", [0.0, 0.55, 0.0],
        "Everything that holds it together and lets it turn. Lock nuts are used at the pivots because ordinary nuts shake loose as the arm moves back and forth.",
        "A loose pivot nut is the most common cause of a sloppy arm. Over-tightened, it locks the joint instead.",
        "Final check", "Go round every bolt once more. Every pivot should turn freely with no wobble. Then power up and home all three axes."),
    ],
  },

  engine: {
    id: "engine",
    name: "The Engine Core",
    short: "Engine",
    tagline: "How fire turns into rotation",
    groundY: -1.1,
    focus: [0, 0, 0],
    camera: [3.2, 2.0, 5.2],
    model: MODELS.engine,
    parts: [
      mpart("crankshaft", "Crankshaft", "One forged shaft, four crank throws", [0.0, -0.27, 0.0],
        "The heart of the engine. Pistons push down on its offset throws and it turns that pushing into spinning, the same way your legs turn bike pedals.",
        "Without oil its bearing surfaces score and seize. A crack usually starts at a sharp corner where a throw meets the shaft.",
        "Lay in the crankshaft", "Set the crankshaft in its main bearings, oil every journal, and turn it by hand. It must spin smoothly with no tight spots."),
      mpart("conrods", "Connecting Rods", "4 rods, one per cylinder", [0.0, 0.21, 0.24],
        "Each rod links a piston to the crankshaft. The small end rocks on the piston's pin, the big end wraps round a crank throw, and between them the up-and-down motion becomes rotation.",
        "A rod bearing starved of oil knocks, then fails. A bent rod changes the piston's height and can hit the valves.",
        "Fit the rods to the crank", "Oil the big-end bearing shells and seat each rod on its throw, all facing the same way."),
      mpart("rod-caps", "Rod Caps", "Bolted halves that close each big end", [0.0, -0.21, 0.24],
        "The bottom half of each rod's big end. It is machined together with the rod, so each cap only fits its own rod, the right way round.",
        "Swap two caps, or fit one backwards, and the bore is no longer round: the bearing fails fast.",
        "Close the big ends", "Match each cap to its rod by the marks, then tighten the bolts to the specified torque in two steps."),
      mpart("pistons", "Pistons", "4 x 85 mm aluminium pistons", [0.0, 0.36, 0.0],
        "The plungers the burning fuel pushes on. Here pistons 1 and 4 move together and 2 and 3 move together, half a turn apart, which keeps the engine balanced.",
        "Overheating can melt a hole in the crown. Wear lets them rock in the bore and knock when cold.",
        "Hang the pistons", "Check the arrow on each crown points to the front of the engine before you fit it to its rod."),
      mpart("wrist-pins", "Wrist Pins", "Hardened steel pin through each piston", [0.27, 0.27, 0.0],
        "A short steel tube through the piston and the rod's small end, the hinge that lets the rod swing while the piston goes straight up and down.",
        "A worn pin makes a light, fast tap. A loose clip lets the pin walk out and gouge the cylinder wall.",
        "Pin the pistons to the rods", "Oil the pin, slide it through piston and rod, and fit both clips with their gaps facing away from the slot."),
      mpart("rings", "Piston Rings", "12 rings: 3 per piston", [0.0, 0.54, 0.0],
        "Thin springy rings in grooves round each piston. The top two seal in the combustion pressure; the bottom one scrapes oil off the cylinder wall.",
        "Worn rings let pressure leak past and oil climb up to burn, which is the blue smoke from tired engines.",
        "Fit the rings", "Spread each ring just enough to slide it on, oil ring first. Turn the end gaps so they do not line up with each other."),
    ],
  },

  pi: {
    id: "pi",
    name: "The Raspberry Pi 4",
    short: "Pi 4",
    tagline: "A whole computer on one card",
    groundY: -0.6,
    focus: [0, -0.2, 0],
    camera: [2.6, 2.8, 3.6],
    model: MODELS.pi,
    parts: [
      mpart("board", "Circuit Board", "Multi-layer PCB, 85 x 56 mm", [0, -0.25, 0],
        "The green card everything is soldered to. Inside it are several layers of copper tracks, the wiring that connects every chip and port.",
        "A crack or a scratched track breaks a connection, often only some of the time, which is the hardest fault to find.",
        "Start with the bare board", "Hold it by the edges. Static from your fingers can damage the chips, so touch something metal first."),
      mpart("soc", "Processor (SoC)", "Broadcom BCM2711, 4 x Cortex-A72 cores", [0, 0.35, 0],
        "The brain. One chip holds the four processor cores, the graphics and the video decoders, which is why it is called a system on a chip.",
        "It slows itself down when it gets too hot. A heatsink or fan keeps it at full speed under load.",
        "Find the processor", "It is the chip under the metal lid near the middle. A small heatsink sticks straight onto it."),
      mpart("ram", "Memory (RAM)", "LPDDR4, 1 to 8 GB depending on model", [0.25, 0.35, 0],
        "The working memory, sitting right next to the processor so data has the shortest trip. Programs live here while they run.",
        "RAM can't be upgraded on a Pi: it is soldered on. Choose the size you need when you buy it.",
        "Find the memory", "The black chip beside the processor. Its size is printed on it."),
      mpart("wireless", "Wi-Fi & Bluetooth", "Dual-band 802.11ac, Bluetooth 5.0", [-0.25, 0.3, 0],
        "The radio, under its own metal can so it does not interfere with the rest of the board. The antenna is a tiny track on the board's edge.",
        "Metal cases block the signal. Put the Pi in a plastic case or use the Ethernet port if Wi-Fi is weak.",
        "Find the radio", "The small shiny square near the corner by the pins."),
      mpart("gpio", "GPIO Header", "40 pins: power, ground and programmable I/O", [-0.4, 0.35, 0],
        "The pins along the edge are how the Pi talks to the real world: LEDs, buttons, sensors, motors. Your code turns each pin on, off, or listens to it.",
        "The pins run at 3.3 V. Connect 5 V to one and you can destroy that pin, or the whole chip.",
        "Learn the header", "Pin 1 is the one with the square pad. Always count from there before you plug anything in."),
      mpart("usb-ports", "USB Ports", "2 x USB 3.0 (blue), 2 x USB 2.0", [0, 0.2, -0.45],
        "Four ports for keyboards, mice and drives. The blue ones are about ten times faster, so use them for storage.",
        "All four share the Pi's power. A power-hungry drive can make the whole board reset.",
        "Check the USB ports", "Blue for drives, black for keyboard and mouse."),
      mpart("ethernet", "Ethernet", "Gigabit wired network", [-0.25, 0.2, -0.5],
        "The wired network socket. Faster and steadier than Wi-Fi, which is why servers and robots usually use it.",
        "The little clip on the cable breaks easily, and then the plug falls out of its own accord.",
        "Find the network port", "The biggest metal block, beside the USB ports."),
      mpart("power-hdmi", "Power & Video", "USB-C 5 V 3 A in, 2 x micro-HDMI out", [0.45, 0.1, 0],
        "USB-C brings the power in. The two micro-HDMI ports drive one or two screens.",
        "A weak phone charger is the number one cause of random crashes. Use a 5 V 3 A supply.",
        "Find power and video", "USB-C nearest the corner, then the two micro-HDMI ports beside it."),
      mpart("audio-jack", "Audio Jack", "3.5 mm, stereo audio and composite video", [0.45, 0.15, -0.3],
        "Headphones plug in here. It can also send old-style analogue video to a TV.",
        "Analogue audio from a Pi can hiss. HDMI audio is cleaner.",
        "Find the audio jack", "The round socket at the end of the edge connectors."),
      mpart("camera-port", "Camera Port", "MIPI CSI, 15-pin ribbon", [0.3, 0.45, -0.2],
        "A flat slot for the camera's ribbon cable. The picture comes in over fast, low-voltage signal lines.",
        "Insert the ribbon backwards or not fully home and the camera simply is not found.",
        "Open the camera port", "Lift the little latch, slide the ribbon in with its contacts facing the right way, press the latch down."),
      mpart("display-port", "Display Port", "MIPI DSI, 15-pin ribbon", [-0.1, 0.45, 0.45],
        "The slot for a touchscreen like the 7-inch display in this sandbox. One ribbon carries the picture out.",
        "The same as the camera port: a ribbon not fully seated means a blank screen. The two slots look alike, so check the label.",
        "Open the display port", "Use the slot labelled DISPLAY, not CAMERA. Lift the latch, insert the ribbon, press the latch down."),
      mpart("microsd", "microSD Slot", "The Pi boots from this card", [0, -0.5, 0.3],
        "The Pi has no built-in drive: the operating system lives on a microSD card underneath.",
        "Pulling the power while it writes can corrupt the card. Shut down properly first.",
        "Insert the card", "Flash the operating system onto the card, then push it into the slot under the board, contacts facing the board."),
    ],
  },

  display: {
    id: "display",
    name: "The 7-inch Touchscreen",
    short: "Display",
    tagline: "800 x 480 IPS with touch, for the Pi",
    groundY: -1.0,
    focus: [0, 0.2, 0],
    // from behind and to one side: the board and its connectors are on the back
    camera: [-3.6, 1.8, -4.6],
    model: MODELS.display,
    parts: [
      mpart("screen", "IPS Panel & Touch Glass", "7 inch, 800 x 480, capacitive touch", [0, 0.7, 0.25],
        "The screen itself: a backlight, the IPS panel that makes the image, and a glass layer on top that senses your finger by the tiny charge it carries.",
        "Cracked glass stops touch working where the crack runs. Pressing hard on the panel leaves dark spots.",
        "Lay the panel face down", "Put it face down on something soft and clean. Everything else mounts on the back."),
      mpart("driver-board", "Driver Board", "Turns the Pi's signal into pixels", [0, 0, -0.15],
        "The board on the back. It takes the picture from the Pi and drives the panel line by line, and it reads the touch layer and reports where you tapped.",
        "Too little power gives flicker or a blank screen. Power it from a supply that can feed both the Pi and the display.",
        "Mount the driver board", "Line up the board on the back of the panel and fix it with its screws, without pinching any ribbon."),
      mpart("lcd-connector", "Panel Connector", "50-pin ZIF for the panel's ribbon", [-0.45, 0.15, -0.45],
        "The wide clip that holds the panel's flat ribbon. ZIF means zero insertion force: you open the latch, slide the ribbon in, and close it, with no pushing.",
        "An open latch or a crooked ribbon gives lines, wrong colours or nothing at all.",
        "Connect the panel", "Open the latch, slide the panel ribbon in straight and fully home, close the latch."),
      mpart("touch-connector", "Touch Connector", "6-pin ZIF for the touch glass", [0.45, 0.15, -0.45],
        "A small clip for the touch glass's own ribbon. Touch is a separate layer with its own wiring.",
        "If the picture works but touch does not, this ribbon is the first thing to check.",
        "Connect the touch layer", "Same as the panel: latch open, ribbon in, latch closed."),
      mpart("dsi-connector", "DSI Connector", "15-pin, matches the Pi's DISPLAY port", [0, -0.25, -0.5],
        "Where the ribbon from the Raspberry Pi plugs in. The same ribbon type fits the Pi's DISPLAY slot at the other end, so the two boards pair directly.",
        "A ribbon with its contacts facing the wrong way at either end gives a black screen, not damage, so just turn it round.",
        "Pair it with the Pi", "Run a 15-pin ribbon from here to the Pi's DISPLAY slot, contacts the right way at both ends, then power up."),
    ],
  },

  ev: {
    id: "ev",
    name: "The EV Front Corner",
    short: "EV",
    tagline: "Tesla Model 3 front suspension",
    groundY: -1.5,
    focus: [0, 0, 0],
    camera: [3.5, 1.5, 5.5],
    model: MODELS.ev,
    parts: [
      mpart("lower-arm", "Lower Control Arm", "Forged link with rubber bushings", [0.0, -0.21, 0.18],
        "The bottom link that holds the wheel in place. Its rubber bushings let it swing up and down while soaking up small vibrations before they reach the cabin.",
        "Worn bushings make clunks over bumps and let the wheel shift when braking, which also wears the tyre unevenly.",
        "Fit the lower arm", "Bolt the arm to the car at its bushings, but only tighten them once the car's weight is on the wheels, or the rubber is pre-twisted."),
      mpart("damper", "Damper", "Gas-charged shock absorber with fork", [0.0, 0.0, 0.27],
        "The tube in the middle. Oil forced through small holes inside slows the spring down so the car does not keep bouncing after a bump.",
        "A leaking damper lets the car float and bounce, and it takes longer to stop. Oil on the outside of the tube is the giveaway.",
        "Set the damper in place", "Stand the damper on the lower arm's mount through its fork and loosely fit the bolt."),
      mpart("spring", "Coil Spring", "Steel coil with seats top and bottom", [0.27, 0.06, 0.0],
        "The coil carries the car's weight. An EV is heavy because of its battery, so its springs are made to hold that extra weight while keeping the ride comfortable.",
        "A broken coil drops that corner of the car. A compressed spring stores a lot of energy: never take a strut apart without a proper spring compressor.",
        "Fit the spring", "With the spring compressed in a proper tool, seat it on its lower seat so the coil end sits in the step, then add the upper seat."),
      mpart("strut-cap", "Strut Top Mount", "Top plate, bearing and three studs", [0.0, 0.21, 0.0],
        "The top of the strut. Its bearing lets the whole spring and damper turn when you steer, and three studs fix it to the car.",
        "A worn top bearing creaks or clunks when you turn the wheel at low speed.",
        "Close the strut", "Fit the top mount over the damper rod, tighten the rod nut, and only then release the spring compressor, slowly."),
      mpart("tower-mount", "Body Mount Casting", "Aluminium casting the strut bolts into", [0.0, 0.36, 0.0],
        "The heavy casting at the top that ties the suspension to the car's body. All the force from bumps ends up here.",
        "Rare to fail, but corrosion where it meets the body, or overtightened bolts, can crack the area around it.",
        "Bolt up to the body", "Lift the strut into place and fit its three studs through the mount. Tighten the nuts to the specified torque."),
      mpart("upper-arm", "Upper Control Arm", "Wishbone with ball joint, mounted high", [-0.27, 0.33, 0.0],
        "A second arm, mounted high, that controls the wheel's tilt as it moves up and down. Two arms instead of one keep the tyre flat on the road through bumps and corners.",
        "A worn ball joint clunks and lets the wheel wander. Bent from hitting a kerb, it throws the alignment out.",
        "Fit the upper arm", "Bolt the arm to the mount, then connect its ball joint to the wheel hub (not in this model) and fit a new locking nut."),
      mpart("bolts", "Bolts & Nuts", "Standard high-strength fasteners", [0.0, 0.6, 0.0],
        "The fasteners that hold the corner together. Suspension bolts are high-strength and many are made to be used only once.",
        "A loose suspension bolt is dangerous. Many locking nuts cannot be reused, so they are always replaced.",
        "Torque everything", "With the car's weight on the wheels, tighten every bolt to its specified torque. Then get the wheel alignment checked."),
    ],
  },
  prosthetic: {
    id: "prosthetic",
    name: "The Prosthetic",
    short: "Prosthetic",
    tagline: "A cable-driven hand with muscle control",
    groundY: -1.1,
    focus: [0, 0.5, 0],
    // wide enough to take in the sensor band and battery standing either side
    camera: [1.4, 1.3, 8.6],
    model: MODELS.prosthetic,
    parts: [
      mpart("model_part2", "Socket", "Thermoformed shell, silicone liner", [0, -1.4, 0],
        "The custom cup the residual limb slides into. It spreads the load across the whole limb instead of one pressure point, and it is the only part made individually for one person.",
        "A bad fit causes sores and pain. A loose socket lets the whole arm rock, so the hand ends up somewhere other than where the wearer aimed it.",
        "Fit the socket to the limb", "Check the fit with the liner on. There should be firm contact all round and no hot spots. This is the part that gets remade as a limb changes shape."),
      mpart("model_part1", "Forearm Shell", "Moulded shell over the drive and battery", [1.4, 0, 0],
        "The body of the arm. It carries the motor that drives the fingers, the battery and the control board, and takes the load between the socket and the hand.",
        "A cracked shell lets the internals move, which throws off the tendon tension. The port on the side is a common wear point, since it is plugged and unplugged every day.",
        "Close up the forearm", "Seat the drive and battery in the shell, route the tendons clear of moving parts, and close it without pinching a cable."),
      mpart("model_part0", "Hand", "Cable-driven fingers, one drive motor", [0, 1.6, 0],
        "Four fingers and a thumb, all pulled by braided lines from a single motor. One motor closing every finger together is what keeps the hand light enough to wear all day.",
        "Frayed line makes the grip weak; a snapped one leaves a finger dead. Fingertips take the most abuse and are made to be replaced.",
        "Fit the hand", "Connect the tendons to the drive spool, set them so the fingers start fully open, and check the thumb clears the index finger as it closes."),
      mpart("emg", "Muscle Sensor", "2-channel EMG band, 20-450 Hz", [-1.1, 0, 0],
        "Two electrodes held against the skin by a band, worn on the limb inside the socket. A muscle gives off a tiny electrical signal when it tenses, and these pick it up: tense one muscle and the hand closes, tense the other and it opens. No nerve surgery, no implant.",
        "Sweat, or a band that has shifted, adds noise and the hand opens or closes when the wearer did not ask it to. Electrodes wear out and get replaced; the skin under them needs a rest.",
        "Fit the sensor band", "Place the electrodes over the muscle bellies, snug but not tight, then test each signal with the hand off. Mark the position so it goes back the same way tomorrow."),
      mpart("battery", "Battery Pack", "Rechargeable pack, about a day per charge", [1.1, 0, 0],
        "A rechargeable pack on a lead that runs to the forearm. A day of ordinary use is roughly one charge, so most people swap or charge it overnight. It is deliberately outside the arm, where it can be replaced without opening anything.",
        "An ageing pack makes the hand slow and weak before it fails outright, usually mid-grip. A swollen pack is replaced immediately, as with any lithium cell.",
        "Connect the battery", "Charge it fully, plug the lead into the forearm port, and check the hand runs a full open and close at speed before relying on it."),
    ],
  },

  house: {
    id: "house",
    name: "The House",
    short: "House",
    tagline: "From slab to roof, wires and pipes",
    groundY: -1,
    focus: [0, 0.7, 0],
    camera: [6.5, 3.8, 9],
    parts: [
      {
        id: "foundation",
        name: "Foundation Slab",
        spec: "4 in. concrete slab, 3,000 psi",
        what: "The foundation spreads the weight of the whole house over the ground so it can't sink or tilt. Everything above rests on it.",
        failure: "Cracks and settling tilt walls and doors, and a bad slab lets water and cold in.",
        color: "#71717a",
        position: [0, 0, 0],
        explode: [0, -0.8, 0],
        shapes: [box([0, -0.875, 0], [4.4, 0.25, 3.4])],
        step: { title: "Pour and level the slab", instruction: "Compact the ground, lay gravel and a vapor barrier, then pour the concrete and screed it flat." },
      },
      {
        id: "joists",
        name: "Floor Joists",
        spec: "2x10 lumber, 16 in. spacing",
        what: "Joists are the beams the floor sits on. They carry the weight of people and furniture sideways to the walls, so spacing and span matter.",
        failure: "Undersized or notched joists sag, make the floor bounce, and can crack under heavy loads.",
        color: "#c08a4a",
        position: [0, 0, 0],
        explode: [0, 0.3, 0],
        shapes: [
          ...[-1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8].map((x) => box([x, -0.65, 0], [0.08, 0.2, 3.0])),
          ...[1, -1].map((sg) => box([0, -0.65, 1.46 * sg], [4.0, 0.2, 0.08])),
          box([0, -0.53, 0], [4.0, 0.04, 3.0], { color: "#a16207" }),
        ],
        step: { title: "Lay the floor joists", instruction: "Set joists on edge at 16 in. spacing, nail them to the rim boards, and add the subfloor on top." },
      },
      {
        id: "walls",
        name: "Wall Framing",
        spec: "2x4 studs, 16 in. on center",
        what: "Studs stand up like ribs and carry the roof's weight down to the floor. Plates at the top and bottom tie them together.",
        failure: "A missing or cut stud lets the wall bow or buckle under the roof's weight.",
        color: "#d6a35c",
        position: [0, 0, 0],
        explode: [0, 1, 0],
        shapes: [
          ...[1.5, -1.5].flatMap((z) => [
            ...Array.from({ length: 9 }, (_, i) => box([-2 + i * 0.5, 0.55, z], [0.07, 2.1, 0.07])),
            box([0, 1.62, z], [4.1, 0.07, 0.1], { color: "#b8863f" }),
            box([0, -0.46, z], [4.1, 0.07, 0.1], { color: "#b8863f" }),
          ]),
          ...[2, -2].flatMap((x) => [
            ...Array.from({ length: 6 }, (_, i) => box([x, 0.55, -1.25 + i * 0.5], [0.07, 2.1, 0.07])),
            box([x, 1.62, 0], [0.1, 0.07, 3.1], { color: "#b8863f" }),
            box([x, -0.46, 0], [0.1, 0.07, 3.1], { color: "#b8863f" }),
          ]),
        ],
        step: { title: "Frame and raise the walls", instruction: "Nail studs between the plates, square each wall, raise it, and brace it before starting the next." },
      },
      {
        id: "roof",
        name: "Roof Trusses",
        spec: "Pre-built wood trusses, 24 in. spacing",
        what: "Each truss is a triangle: the rafters push out and the bottom chord pulls them in, so the roof holds itself up with no walls inside.",
        failure: "A damaged chord or loose connector lets the roof spread and sag, and heavy snow can collapse it.",
        color: "#e0b070",
        position: [0, 0, 0],
        explode: [0, 2.2, 0],
        shapes: [
          ...[-1.4, -0.7, 0, 0.7, 1.4].flatMap((z) => [
            box([-1.075, 2.2, z], [2.37, 0.09, 0.06], { rot: [0, 0, 0.435] }),
            box([1.075, 2.2, z], [2.37, 0.09, 0.06], { rot: [0, 0, -0.435] }),
            box([0, 1.68, z], [4.3, 0.07, 0.06]),
          ]),
          box([0, 2.7, 0], [0.08, 0.08, 3.1], { color: "#b8863f" }),
        ],
        step: { title: "Set the roof trusses", instruction: "Lift each truss onto the wall plates, fasten it with hurricane ties, and brace it straight." },
      },
      {
        id: "electrical",
        name: "Electrical Routing",
        spec: "14 AWG wire on 15 A circuits",
        what: "Wires run through holes in the studs to outlets, lights and the breaker panel. Each circuit has a breaker that cuts power before the wire overheats.",
        failure: "Overloaded or loose connections heat up and can start a fire, and a missing ground leaves a shock risk.",
        color: "#f59e0b",
        position: [0, 0, 0],
        explode: [0, 0.5, 2.2],
        shapes: [
          box([-1.85, 0.45, -1.42], [0.3, 0.5, 0.08], { color: "#94a3b8" }),
          box([0, 0.45, 1.42], [3.4, 0.03, 0.03]),
          box([0, 1.55, 0], [0.03, 0.03, 2.8]),
          ...[-1.5, 0, 1.5].flatMap((x) => [
            box([x, 0.22, 1.42], [0.03, 0.45, 0.03]),
            box([x, 0, 1.42], [0.12, 0.16, 0.05], { color: "#eef3fb" }),
          ]),
          ball([0, 1.45, 0], [0.12], { color: "#fde68a" }),
        ],
        step: { title: "Run the wiring", instruction: "Drill the studs, pull the cable, mount the boxes, and connect everything to the panel last." },
      },
      {
        id: "plumbing",
        name: "Plumbing Loops",
        spec: "1/2 in. PEX supply, 3 in. drain, 60 psi",
        what: "Pressurized supply pipes push hot and cold water to the fixtures. Sloped drain pipes carry waste away by gravity, and a vent lets air in so the water flows.",
        failure: "A leak soaks the walls and grows mold, and a blocked vent or flat drain backs up.",
        color: "#3b82f6",
        position: [0, 0, 0],
        explode: [0, 0.5, -2.2],
        shapes: [
          cyl([0, -0.1, -1.38], [0.04, 3.6], { rot: AX_X }),
          cyl([0, 0.05, -1.38], [0.04, 3.6], { rot: AX_X, color: "#ef4444" }),
          cyl([1.5, 0.5, -1.3], [0.09, 2.3], { color: "#9ca3af" }),
          cyl([0.4, -0.4, -1.3], [0.07, 2.2], { rot: AX_X, color: "#9ca3af" }),
          cyl([1.5, 2.3, -1.3], [0.06, 1.5], { color: "#9ca3af" }),
          cyl([-1.6, 0.05, -1.1], [0.28, 0.9], { color: "#cbd5e1" }),
        ],
        step: { title: "Run the plumbing", instruction: "Run the supply lines, slope the drains about 1/4 in. per foot, and pressure-test before closing the walls." },
      },
    ],
  },
  phone: {
    id: "phone",
    name: "The Smartphone",
    tagline: "Four layers in a glass sandwich",
    short: "Phone",
    groundY: -1.3,
    focus: [0, 0, 0],
    camera: [3.2, 1.2, 5.5],
    parts: [
      part("frame", "Frame & Back Glass", "Aluminium midframe, glass back", "#71717a", [0, 0, -0.9],
        [
          box([0, 0, -0.07], [1.2, 2.4, 0.03], { color: "#27272a" }),
          box([0, 1.2, 0], [1.2, 0.05, 0.16]), box([0, -1.2, 0], [1.2, 0.05, 0.16]),
          box([-0.6, 0, 0], [0.05, 2.4, 0.16]), box([0.6, 0, 0], [0.05, 2.4, 0.16]),
          box([-0.28, 0.85, -0.12], [0.5, 0.5, 0.06], { color: "#18181b" }),
          cyl([-0.38, 0.95, -0.16], [0.1, 0.04], { rot: AX_Z, color: "#1e3a8a" }),
          cyl([-0.18, 0.75, -0.16], [0.1, 0.04], { rot: AX_Z, color: "#1e3a8a" }),
        ],
        "The structure everything else sits in. The rails give it strength and also act as the antenna, and the back glass allows wireless charging.",
        "A bent frame cracks the display, and a cracked back glass lets water and dust reach the board.",
        "Lay out the frame", "Place the frame face-up on a clean mat and check the rails for bends. Fit the camera module and seal strip before anything else goes in."),
      part("board", "Logic Board", "SoC + 8 GB RAM, 5 nm", "#38bdf8", [0, 0.6, 0.7],
        [
          box([0, 0.7, -0.02], [1.0, 0.8, 0.03], { color: "#065f46" }),
          box([-0.2, 0.8, 0.01], [0.34, 0.34, 0.03], { color: "#18181b" }),
          box([0.25, 0.55, 0.01], [0.25, 0.2, 0.025], { color: "#a1a1aa" }),
        ],
        "The brain. The main chip runs apps, graphics and the modem, with memory stacked right on top of it to keep signals short.",
        "A cracked solder joint or water damage makes the phone reboot, lose signal or not turn on at all.",
        "Seat the logic board", "Connect the camera and antenna cables first, then press the board into the frame and tighten the screws in order. Do not force any connector."),
      part("battery", "Battery", "Li-ion, 4,500 mAh, 3.85 V", "#3b82f6", [0, -0.6, 0.8],
        [
          box([0, -0.4, -0.02], [0.95, 1.2, 0.07]),
          box([0, -0.4, 0.02], [0.6, 0.3, 0.005], { color: "#e4e4e7" }),
        ],
        "A flat lithium cell that holds the energy. A small protection chip stops it overcharging or overheating.",
        "A swollen or punctured cell can overheat and catch fire. Stop using a puffy battery right away.",
        "Fit the battery", "Stick the battery in the lower frame with its adhesive pull tabs, then plug in the connector last. Never press or bend the cell."),
      part("display", "Display", "6.1 in. OLED, 2556×1179", "#93c5fd", [0, 0, 1.8],
        [
          box([0, 0, 0.09], [1.14, 2.34, 0.03], { color: "#0b1220" }),
          box([0, 0, 0.108], [1.04, 2.2, 0.004], { color: "#1e3a8a" }),
          cyl([0, 1.05, 0.112], [0.05, 0.004], { rot: AX_Z, color: "#000000" }),
        ],
        "Each OLED pixel makes its own light, so black pixels are simply off. A touch layer on top senses your finger.",
        "A cracked panel shows dead lines or ghost touches. Water behind it dims or stains the pixels for good.",
        "Close the display", "Connect the display and touch cables, press the panel into the adhesive, and clamp it flat while it cures."),
    ],
  },
  tablet: {
    id: "tablet",
    name: "The Tablet",
    tagline: "A big screen over a bigger battery",
    short: "Tablet",
    groundY: -1.6,
    focus: [0, 0, 0],
    camera: [1.8, 0.4, 4.6],
    model: MODELS.tablet,
    parts: [
      part("chassis", "Aluminium Chassis", "Unibody aluminium, 5.9 mm", "#a1a1aa", [0, 0, -0.9],
        [
          box([0, 0, -0.06], [3.2, 2.2, 0.03]),
          box([0, 1.1, 0], [3.2, 0.05, 0.14]), box([0, -1.1, 0], [3.2, 0.05, 0.14]),
          box([-1.6, 0, 0], [0.05, 2.2, 0.14]), box([1.6, 0, 0], [0.05, 2.2, 0.14]),
        ],
        "A single milled block of aluminium. It keeps the thin body stiff and also pulls heat away from the chip.",
        "Bending the body flexes the display and board, which causes cracks and light bleeding at the edges.",
        "Prepare the chassis", "Clean the chassis, check that it sits flat, and fit the speaker and antenna strips along the edges."),
      part("board", "Logic Board", "Tablet SoC, 8 GB RAM, Wi-Fi 6E", "#38bdf8", [0.4, 0.7, 0.7],
        [
          box([1.2, 0, -0.02], [0.7, 1.8, 0.03], { color: "#065f46" }),
          box([1.2, 0.5, 0.01], [0.4, 0.4, 0.03], { color: "#18181b" }),
          box([1.2, -0.4, 0.01], [0.3, 0.3, 0.025], { color: "#a1a1aa" }),
        ],
        "A small board does the work of a computer: the chip, memory, storage and radios. The rest of the tablet is mostly screen and battery.",
        "Overheating throttles the chip and makes the tablet slow. A failed storage chip makes it boot loop.",
        "Seat the logic board", "Fit the board at the side, connect the antenna and battery flex cables, and screw it down in the marked order."),
      part("battery", "Battery Cells", "2 pouch cells, 28.6 Wh", "#3b82f6", [0, -0.6, 0.8],
        [
          box([-0.95, 0, -0.02], [0.85, 1.7, 0.06]),
          box([-0.05, 0, -0.02], [0.85, 1.7, 0.06]),
        ],
        "Two flat cells take up most of the inside. Charge is shared between them by a small controller.",
        "Cells that swell push the display away from the frame. Weak cells make the tablet shut off at 30%.",
        "Install the cells", "Place both cells in the bays, press them onto their adhesive strips, and join the flex cable without bending it sharply."),
      part("display", "Display", "11 in. LCD, touch digitiser", "#93c5fd", [0, 0, 1.8],
        [
          box([0, 0, 0.09], [3.14, 2.14, 0.03], { color: "#0b1220" }),
          box([0, 0, 0.108], [2.9, 1.94, 0.004], { color: "#1e3a8a" }),
          cyl([0, 1.0, 0.112], [0.03, 0.004], { rot: AX_Z, color: "#27272a" }),
        ],
        "A backlit LCD with a touch layer fused on top. The front camera sits in the top bezel.",
        "Pressure on a cracked panel spreads the damage. Water between the layers leaves bright patches.",
        "Bond the display", "Test the touch response before sealing. Then press the panel onto the frame and clamp it evenly until the adhesive sets."),
    ],
  },
  computer: {
    id: "computer",
    name: "The Laptop",
    tagline: "A whole computer in a slim case",
    short: "Laptop",
    groundY: -1.0,
    focus: [0, 0.2, 0],
    camera: [1.8, 2.0, 4.6],
    model: MODELS.computer,
    parts: [
      mpart("display", "Display", "13 in. backlit panel, thin bezel", [0, 0, 0],
        "The screen is a sandwich of a backlight, a liquid-crystal layer and color filters. Each pixel is a tiny shutter that lets more or less light through. The lid also hides the webcam and the Wi-Fi antennas.",
        "Pressure on the closed lid cracks the panel and leaves black blotches or lines. A pinched display cable in the hinge makes the picture flicker when you move the lid.",
        "Fit the display", "Seat the panel in the lid, route its cable through the hinge, and clip the bezel on. Never press on the middle of the panel."),
      mpart("hinge", "Hinge", "Steel friction hinge, carries the cables", [0, 0, 0],
        "Two small friction hinges hold the lid at any angle and carry the display and antenna cables through to the base. They are tight enough to stop the lid falling, and loose enough to open with one hand.",
        "A hinge that seizes can tear its mounting posts out of the case. Loose hinges let the lid wobble and wear the cables that pass through them.",
        "Bolt the hinges", "Screw each hinge to the lid and then to the base. Route the cables through the hinge channel before tightening, so nothing gets pinched."),
      mpart("keyboard", "Keyboard", "Scissor switches, backlit", [0, 0, 0],
        "Under each key is a small scissor mechanism and a rubber dome. Pressing the key squashes the dome onto a membrane and closes a circuit. A controller scans the grid of keys many times a second to see which are down.",
        "Spilled liquid shorts the membrane, so keys stop working or type the wrong letter. Crumbs under a key block the scissor and make it stick.",
        "Install the keyboard", "Lay the keyboard into the top case, fasten it down, and connect its ribbon cable to the board."),
      mpart("trackpad", "Trackpad", "Glass surface, multi-touch", [0, 0, 0],
        "A grid of sensors under the glass feels the tiny electrical change your fingertips cause. Software turns those readings into pointer movement, taps and gestures.",
        "A swelling battery underneath pushes the trackpad up, so it stops clicking. That is a warning sign to stop using the laptop.",
        "Fit the trackpad", "Set the trackpad into the palm rest, adjust it so the gap is even all round, and connect its cable."),
      mpart("board", "Logic Board & Processor", "CPU, memory and SSD on one board", [0, 0, 0],
        "The main board carries the processor, memory and storage. In thin laptops these are soldered on to save space, which keeps the laptop slim but makes it harder to upgrade.",
        "Heat and flexing can crack tiny solder joints and cause random crashes. Liquid that reaches the board corrodes it within days.",
        "Seat the logic board", "Lower the board into the base, connect the display, keyboard and trackpad cables, and screw it down. Connect the battery last."),
      mpart("cooling", "Cooling System", "Heat pipe, fins and fan", [0, 0, 0],
        "A copper heat pipe carries heat from the processor to a stack of thin fins. A fan blows air through the fins and out of the vents. Without it, the chip would overheat in seconds.",
        "Dust clogs the fins, so the fan runs loud and the laptop slows itself down to stay cool. Dried-out thermal paste has the same effect.",
        "Mount the cooler", "Put fresh thermal paste on the processor, set the heat pipe on top, and tighten its screws in the numbered order so the pressure is even."),
      mpart("battery", "Battery", "Lithium-ion cells under the palm rest", [0, 0, 0],
        "Several flat lithium cells sit under the palm rest. A small circuit balances them and stops them over-charging or running too low.",
        "Old cells hold less charge and can swell. A puffy battery lifts the trackpad or bends the case, and it must be replaced right away.",
        "Install the battery", "Lay the battery in its bay, screw it down, and connect it to the board. Do not bend or press on the cells."),
    ],
  },
  printer: {
    id: "printer",
    name: "The 3D Printer",
    tagline: "Melt, move, repeat",
    short: "3D Printer",
    groundY: -1.7,
    focus: [0, 0, 0],
    camera: [2.3, 1.2, 4.8],
    model: MODELS.printer,
    parts: [
      mpart("enclosure", "Frame & Enclosure", "Rigid shell with a glass door", [0, 0, 0],
        "A stiff box that holds everything square. The closed sides keep warm air in, which stops prints from warping, and the rigid frame lets the head move fast without shaking.",
        "A frame that is out of square makes parts lean. Opening the door mid-print lets in a draft that can warp the plastic.",
        "Square the frame", "Assemble the frame on a flat surface and check the corners with a square before you tighten the bolts."),
      mpart("bed", "Heated Bed", "Flexible steel plate, heats to about 100 °C", [0, 0, 0],
        "The warm, flat plate the plastic sticks to. In this printer the bed moves down a little after every layer, while the head moves side to side above it.",
        "A bed that is not level gives a first layer that is squashed on one side and loose on the other, so the print peels off.",
        "Mount and level the bed", "Fit the bed onto its lead screws, lay the build plate on top, and run the leveling routine."),
      mpart("motion", "Motion System", "CoreXY belts, linear rails, stepper motors", [0, 0, 0],
        "Two motors and a pair of long belts move the head left, right, forward and back. Because the motors stay still and only the light head moves, this layout can print very quickly.",
        "A slack belt makes layers shift sideways. Dirt on the rails makes the head stick and leaves ripples in the print.",
        "Fit the belts and rails", "Mount the rails, thread both belts, and tension them evenly. The head should glide with no rough spots."),
      mpart("toolhead", "Toolhead & Hotend", "0.4 mm nozzle, up to about 300 °C", [0, 0, 0],
        "Gears push plastic filament into a hot block, where it melts and comes out of the nozzle in a thin line. A fan cools the plastic the moment it is laid down.",
        "A clogged nozzle gives thin or missing lines. If the cooling fan stops, heat creeps up and jams the filament.",
        "Attach the toolhead", "Bolt the toolhead to its carriage, plug in the heater, sensor and fans, and clip the cable so it cannot touch the nozzle."),
      mpart("screen", "Controller & Screen", "Touchscreen, mainboard, Wi-Fi", [0, 0, 0],
        "The printer's brain. It reads the sliced file, sends exact steps to each motor, and holds the nozzle and bed at the right temperature. The screen is how you start, pause and tune a print.",
        "A loose heater wire is the classic fire risk, so the printer shuts down if the temperature stops rising as expected.",
        "Wire the controller", "Connect each motor, heater and sensor to its labeled port, then run the self-test before the first print."),
      mpart("filament", "Filament System", "Four spools, automatic color switching", [0, 0, 0],
        "Four spools sit in a dry box on top. The printer pulls one filament out and feeds in another to change color or material in the middle of a print.",
        "Damp filament pops and strings as it prints. A tangle on the spool stops the feed, and the print fails partway.",
        "Load the filament", "Place each spool on its rollers, feed the end into its inlet until the feeder grabs it, and close the lid to keep the filament dry."),
    ],
  },
  reactor: {
    id: "reactor",
    name: "The Bioreactor",
    tagline: "A steel home for living cells",
    short: "Bioreactor",
    groundY: -1.7,
    focus: [0, 0.1, 0],
    camera: [1.8, 1.0, 5.2],
    model: MODELS.reactor,
    parts: [
      mpart("vessel", "Culture Vessel", "Polished stainless steel, water jacket", [0, 0, 0],
        "The steel tank where the cells grow. A jacket around it carries warm or cool water to hold the broth at an exact temperature. Everything inside is smooth so it can be cleaned and sterilized with steam.",
        "A scratch or a bad weld gives bacteria a place to hide from cleaning. One stray microbe can out-grow the culture and ruin the whole batch.",
        "Set the vessel on its frame", "Bolt the vessel to the skid, connect the jacket water lines, and check every clamp and gasket. Pressure-test it before first use."),
      mpart("sightglass", "Sight Glass", "Toughened glass window", [0, 0, 0],
        "A window in the tank wall. It lets the operator see the liquid level, the foam and the color without opening the vessel and breaking sterility.",
        "A worn gasket here is a common leak and contamination point, so the seals are replaced on a schedule.",
        "Fit the sight glass", "Seat a new gasket, fit the glass, and tighten the ring evenly. Check for leaks during the pressure test."),
      mpart("agitator", "Agitator Drive", "Motor, sealed shaft and impellers", [0, 0, 0],
        "A motor on top turns a shaft with paddles inside the tank. Stirring keeps the cells, food and oxygen mixed evenly. The speed is a balance: fast enough to mix, gentle enough not to tear fragile cells.",
        "A leaking shaft seal lets germs in. Stirring too hard kills cells, and stirring too slowly starves them of oxygen.",
        "Mount the agitator", "Lower the shaft and impellers into the vessel, fit the seal, and bolt the motor on top. Turn it by hand to check it runs free."),
      mpart("probes", "Sensor Probes", "pH, dissolved oxygen, temperature", [0, 0, 0],
        "Probes reach through ports into the broth and measure acidity, oxygen and temperature all the time. The controller uses those readings to keep conditions steady.",
        "Probes drift, so they are calibrated before every batch. A wrong pH reading makes the controller add acid or base the culture does not need.",
        "Install the probes", "Calibrate each probe, slide it into its port, and tighten the fitting. Plug each cable into the matching input on the controller."),
      mpart("lines", "Gas & Feed Lines", "Filtered air, oxygen, CO₂ and nutrients", [0, 0, 0],
        "Tubes bring in filtered air and oxygen, which bubble up through the broth from a sparger at the bottom. Other lines add food, acid or base, and anti-foam in small measured doses.",
        "A wet or blocked air filter starves the culture of oxygen. A kinked feed tube stops the nutrients, and growth stalls.",
        "Connect the gas and feed lines", "Fit sterile filters on every gas line, connect the sparger, and run each feed tube through its pump. Label every line."),
      mpart("harvest", "Harvest Valve", "Sanitary valve, steam sterilizable", [0, 0, 0],
        "The valve at the bottom of the tank. It is used to take samples during the run and to drain the finished product at the end. It is sterilized with steam before each use.",
        "If the valve is not steamed properly before sampling, it carries contamination straight into the vessel.",
        "Fit the harvest valve", "Clamp the valve to the bottom outlet with a new gasket, and connect its steam and drain lines."),
      mpart("controller", "Control Tower", "Touchscreen, pumps and control loops", [0, 0, 0],
        "The brain of the system. It reads the probes and adjusts stirring, gas flow, heating and the feed pumps to hold every setting. It also records the whole batch for quality checks.",
        "A badly tuned control loop makes temperature or pH swing up and down. Losing the batch record can mean the product cannot be released.",
        "Wire the control tower", "Connect the probes, motor, valves and pumps to the tower. Run a water test to check every loop before adding cells."),
    ],
  },
};

/* ------------------------------------------------------------------ */
/* 2. 3D scene and workspace UI                                       */
/* ------------------------------------------------------------------ */

function makeGeometry(s: Shape): THREE.BufferGeometry {
  switch (s.kind) {
    case "box":
      return new THREE.BoxGeometry(s.size[0], s.size[1], s.size[2]);
    case "cyl":
      return new THREE.CylinderGeometry(s.size[0], s.size[2] ?? s.size[0], s.size[1], 32);
    case "tor":
      return new THREE.TorusGeometry(s.size[0], s.size[1], 16, 48);
    default:
      return new THREE.SphereGeometry(s.size[0], 32, 32);
  }
}

interface ViewportProps {
  vehicleId: VehicleId;
  count: number;
  explode: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** one-shot camera command: fly to a part, or back to the home view. A new nonce means a new command. */
  cmd: { nonce: number; kind: "focus"; id: string } | { nonce: number; kind: "reset" } | null;
  /** part highlighted from outside the canvas (hovering a row in the Components panel) */
  hoverId: string | null;
  view: { grid: boolean; autoRotate: boolean };
}

/* ------------------------------------------------------------------ */
/* Built-in GLB reader and studio lighting. No add-on imports,      */
/* so this runs anywhere plain three.js does, old releases included.   */
/* It reads what our model files use: float mesh attributes, one PBR   */
/* material with base colour, metal-rough and normal textures, and     */
/* node translate/rotate/scale.                                        */
/* ------------------------------------------------------------------ */

type GltfJson = {
  scene?: number;
  scenes?: { nodes?: number[] }[];
  nodes?: { name?: string; mesh?: number; children?: number[]; translation?: number[]; rotation?: number[]; scale?: number[]; matrix?: number[] }[];
  meshes?: { primitives: { attributes: Record<string, number>; indices?: number; material?: number; mode?: number }[] }[];
  accessors?: { bufferView?: number; byteOffset?: number; componentType: number; count: number; type: string; normalized?: boolean }[];
  bufferViews?: { byteOffset?: number; byteLength: number; byteStride?: number }[];
  materials?: {
    pbrMetallicRoughness?: { baseColorFactor?: number[]; metallicFactor?: number; roughnessFactor?: number; baseColorTexture?: TexInfo; metallicRoughnessTexture?: TexInfo };
    normalTexture?: TexInfo & { scale?: number };
    emissiveFactor?: number[];
    doubleSided?: boolean;
    alphaMode?: string;
  }[];
  textures?: { source?: number }[];
  images?: { bufferView?: number; mimeType?: string; uri?: string }[];
  buffers?: { byteLength: number; uri?: string }[];
};

type TexInfo = {
  index: number;
  extensions?: { KHR_texture_transform?: { offset?: number[]; scale?: number[]; rotation?: number } };
};

type Typed = Float32Array | Uint32Array | Uint16Array | Uint8Array | Int16Array | Int8Array;
const GL_ARRAYS: Record<number, { new (n: number): Typed; BYTES_PER_ELEMENT: number }> = {
  5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array,
};
const GL_COMPONENTS: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const THREE_REV = parseInt(THREE.REVISION, 10) || 0;

/** marks a colour texture as sRGB on new three (colorSpace) and old three (encoding) */
function markSRGB(t: THREE.Texture) {
  const anyT = t as unknown as Record<string, unknown>;
  const anyThree = THREE as unknown as Record<string, unknown>;
  if ("colorSpace" in anyT && anyThree.SRGBColorSpace) anyT.colorSpace = anyThree.SRGBColorSpace;
}

/** Reads a .glb, or a .gltf/.json whose geometry is embedded as base64 or sits in its own file and whose
 *  textures are separate image files (the layout hosts that do not serve .glb need). */
async function loadGLB(url: string): Promise<THREE.Group> {
  const base = new URL(url, location.href);
  const res = await fetch(base.href);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const buf = await res.arrayBuffer();
  const dv = new DataView(buf);
  let json: GltfJson | null = null;
  let bin: ArrayBuffer | null = null;
  if (buf.byteLength >= 12 && dv.getUint32(0, true) === 0x46546c67) {
    for (let off = 12; off + 8 <= buf.byteLength; ) {
      const len = dv.getUint32(off, true);
      const kind = dv.getUint32(off + 4, true);
      if (kind === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, len)));
      else if (kind === 0x004e4942) bin = buf.slice(off + 8, off + 8 + len);
      off += 8 + len;
    }
  } else {
    const parsed: GltfJson = JSON.parse(new TextDecoder().decode(buf));
    json = parsed;
    const uri = parsed.buffers?.[0]?.uri;
    if (uri && uri.startsWith("data:")) {
      const raw = atob(uri.slice(uri.indexOf(",") + 1));
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      bin = bytes.buffer;
    } else if (uri) {
      const r = await fetch(new URL(uri, base).href);
      if (!r.ok) throw new Error(`${uri}: HTTP ${r.status}`);
      bin = await r.arrayBuffer();
    }
  }
  if (!json || !bin) throw new Error(`${url}: missing model data`);
  const gl = json;
  const data = bin;

  const accessor = (i: number): { array: Typed; size: number; normalized: boolean } => {
    const a = gl.accessors![i];
    const view = gl.bufferViews![a.bufferView ?? 0];
    const Ctor = GL_ARRAYS[a.componentType];
    const size = GL_COMPONENTS[a.type];
    const elem = Ctor.BYTES_PER_ELEMENT;
    const start = (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const stride = view.byteStride ?? 0;
    const out = new Ctor(a.count * size);
    if (!stride || stride === elem * size) {
      out.set(new (Ctor as unknown as { new (b: ArrayBuffer): Typed })(data.slice(start, start + a.count * size * elem)));
    } else {
      // interleaved: copy one element at a time
      const src = new Uint8Array(data);
      const tmp = new Uint8Array(elem * size);
      const one = new (Ctor as unknown as { new (b: ArrayBuffer): Typed })(tmp.buffer);
      for (let k = 0; k < a.count; k++) {
        tmp.set(src.subarray(start + k * stride, start + k * stride + elem * size));
        out.set(one, k * size);
      }
    }
    return { array: out, size, normalized: !!a.normalized };
  };

  const texCache = new Map<number, Promise<THREE.Texture>>();
  const texture = (info: TexInfo, srgb: boolean): Promise<THREE.Texture> => {
    const i = info.index;
    let p = texCache.get(i);
    if (!p) {
      p = (async () => {
        const img = gl.images![gl.textures![i].source ?? 0];
        const el = new Image();
        if (img.uri) {
          el.src = new URL(img.uri, base).href;
          await el.decode();
        } else {
          const view = gl.bufferViews![img.bufferView ?? 0];
          const blob = new Blob([data.slice(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)], { type: img.mimeType ?? "image/jpeg" });
          const src = URL.createObjectURL(blob);
          el.src = src;
          await el.decode();
          URL.revokeObjectURL(src);
        }
        const t = new THREE.Texture(el);
        t.flipY = false; // glTF images are stored top-down
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.needsUpdate = true;
        return t;
      })();
      texCache.set(i, p);
    }
    return p.then((t) => {
      if (srgb) markSRGB(t);
      // KHR_texture_transform: the UVs were packed into a smaller range and this undoes it
      const tf = info.extensions?.KHR_texture_transform;
      if (tf) {
        if (tf.offset) t.offset.fromArray(tf.offset);
        if (tf.scale) t.repeat.fromArray(tf.scale);
        if (tf.rotation) t.rotation = -tf.rotation;
        t.needsUpdate = true;
      }
      return t;
    });
  };

  const materials = await Promise.all(
    (gl.materials ?? [{}]).map(async (m) => {
      const pbr = m.pbrMetallicRoughness ?? {};
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color().fromArray(pbr.baseColorFactor ?? [1, 1, 1]),
        metalness: pbr.metallicFactor ?? 1,
        roughness: pbr.roughnessFactor ?? 1,
        side: m.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
        transparent: m.alphaMode === "BLEND",
      });
      if (pbr.baseColorTexture) mat.map = await texture(pbr.baseColorTexture, true);
      if (pbr.metallicRoughnessTexture) {
        // glTF packs roughness in green and metalness in blue, which is what three reads from these maps
        const mr = await texture(pbr.metallicRoughnessTexture, false);
        mat.metalnessMap = mr;
        mat.roughnessMap = mr;
      }
      if (m.normalTexture) {
        mat.normalMap = await texture(m.normalTexture, false);
        const k = m.normalTexture.scale ?? 1;
        mat.normalScale.set(k, THREE_REV < 151 ? -k : k); // older three expected the green channel flipped
      }
      return mat;
    }),
  );

  const build = (ni: number): THREE.Object3D => {
    const n = gl.nodes![ni];
    let obj: THREE.Object3D;
    if (n.mesh !== undefined) {
      const meshes = gl.meshes![n.mesh].primitives.map((prim) => {
        const g = new THREE.BufferGeometry();
        const map: Record<string, string> = { POSITION: "position", NORMAL: "normal", TEXCOORD_0: "uv" };
        Object.entries(prim.attributes).forEach(([k, idx]) => {
          if (!map[k]) return;
          const a = accessor(idx);
          g.setAttribute(map[k], new THREE.BufferAttribute(a.array, a.size, a.normalized));
        });
        if (prim.indices !== undefined) g.setIndex(new THREE.BufferAttribute(accessor(prim.indices).array, 1));
        if (!g.getAttribute("normal")) g.computeVertexNormals();
        return new THREE.Mesh(g, materials[prim.material ?? 0]);
      });
      if (meshes.length === 1) obj = meshes[0];
      else { obj = new THREE.Group(); meshes.forEach((m) => obj.add(m)); }
    } else obj = new THREE.Group();
    obj.name = n.name ?? "";
    if (n.matrix) new THREE.Matrix4().fromArray(n.matrix).decompose(obj.position, obj.quaternion, obj.scale);
    else {
      if (n.translation) obj.position.fromArray(n.translation);
      if (n.rotation) obj.quaternion.fromArray(n.rotation);
      if (n.scale) obj.scale.fromArray(n.scale);
    }
    (n.children ?? []).forEach((c) => obj.add(build(c)));
    return obj;
  };
  const root = new THREE.Group();
  (gl.scenes?.[gl.scene ?? 0]?.nodes ?? []).forEach((ni) => root.add(build(ni)));
  return root;
}

/** A soft studio for metal to reflect: a grey room with a few bright panels, pre-filtered for PBR. */
function makeStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const env = new THREE.Scene();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mats: THREE.Material[] = [];
  const add = (color: THREE.Color, pos: Vec3, size: Vec3, side: THREE.Side = THREE.FrontSide) => {
    const m = new THREE.MeshBasicMaterial({ color, side });
    mats.push(m);
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(...pos);
    mesh.scale.set(...size);
    env.add(mesh);
  };
  add(new THREE.Color(0x9aa4bd), [0, 2, 0], [14, 9, 14], THREE.BackSide); // walls
  add(new THREE.Color(17, 17, 18), [0, 6.2, 0], [6, 0.1, 4]); // overhead soft box
  add(new THREE.Color(8.5, 8.8, 9.6), [-6.8, 2.4, 1], [0.1, 3.5, 5]); // left panel
  add(new THREE.Color(5.6, 5.8, 6.6), [6.8, 2.8, -1], [0.1, 2.5, 3]); // right panel
  add(new THREE.Color(3.8, 4.1, 4.8), [0, 1.6, -6.8], [5, 2, 0.1]); // back panel
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.04).texture;
  pm.dispose();
  geo.dispose();
  mats.forEach((m) => m.dispose());
  return tex;
}

/** Frees everything a loaded GLB scene holds: geometry, materials and their textures. */
function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    (Array.isArray(m.material) ? m.material : [m.material]).forEach((mat) => {
      Object.values(mat).forEach((val) => { if (val instanceof THREE.Texture) val.dispose(); });
      mat.dispose();
    });
  });
}

/** WebGL viewport: scene, orbit/zoom/pinch controls, hover and click picking. */
function Viewport({ vehicleId, count, explode, selectedId, onSelect, cmd, hoverId: extHover, view }: ViewportProps) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState<"idle" | "loading" | "error">("idle");
  const labels = useRef(new Map<string, HTMLButtonElement>()); // hotspot name tags, positioned by the render loop
  // the render loop reads the latest props from here, so the scene is built once per vehicle
  const live = useRef({ count, explode, selectedId, onSelect, cmd, hoverId: extHover, view });
  live.current = { count, explode, selectedId, onSelect, cmd, hoverId: extHover, view };

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const v = VEHICLES[vehicleId];

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // keeps bright parts from clipping to white
    renderer.toneMappingExposure = 0.9;
    const dom = renderer.domElement;
    dom.style.cssText = "display:block;width:100%;height:100%;touch-action:none;cursor:grab;";
    el.appendChild(dom);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    // three.js before r155 lit scenes about PI times brighter and point lights did not fade with distance,
    // so the same numbers blow everything out to white there (chat previews often run an old release)
    const legacy = THREE_REV < 155;
    const lit = (physical: number, distanceSq = 1) => (legacy ? physical / distanceSq / Math.PI : physical);
    scene.add(new THREE.AmbientLight(0xdbe7ff, lit(0.5)));
    const sun = new THREE.DirectionalLight(0xffffff, lit(1.6));
    sun.position.set(6, 9, 6);
    scene.add(sun);
    const rim = new THREE.PointLight(0xf6f6f8, lit(30, 56));
    rim.position.set(-6, 2, -4);
    scene.add(rim);
    const fill = new THREE.PointLight(0xb8c4d4, lit(20, 62));
    fill.position.set(6, -1, 5);
    scene.add(fill);
    const grid = new THREE.GridHelper(24, 48, 0x0f6b03, 0x241d2c);
    grid.position.y = v.groundY;
    scene.add(grid);

    /* parts */
    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const picks: THREE.Mesh[] = [];
    type Rig = {
      part: Part;
      group: THREE.Object3D;
      solids: Map<string, THREE.MeshStandardMaterial>;
      ghost: THREE.MeshBasicMaterial;
      meshes: { m: THREE.Mesh; solid: THREE.Material; base: THREE.Vector3; ex: THREE.Vector3 }[];
      k: number;
      base: THREE.Vector3;
      dir: THREE.Vector3;
      /** hotspot on a one-piece model */
      dot?: { mat: THREE.MeshBasicMaterial; halo: THREE.MeshBasicMaterial; from?: number };
    };
    let rigs: Rig[] = [];
    const tour = !!v.model && !v.model.parts; // one-piece model explored through hotspots
    let unit = 1; // scene units per model unit; explode vectors live in model units
    let disposed = false;
    const owned: THREE.Object3D[] = []; // loaded GLB scenes, disposed with the view
    let envTex: THREE.Texture | null = null;
    /* the finished machine: a faint blueprint while you build, the real thing once it is complete */
    let complete: { root: THREE.Object3D; meshes: { m: THREE.Mesh; solid: THREE.Material | THREE.Material[] }[]; blueprint: THREE.MeshBasicMaterial } | null = null;
    let completeMode: "hidden" | "blueprint" | "solid" | "" = "";
    const stage = v.model ? 1.15 : 1.8;
    if (!v.model) rigs = v.parts.map((p) => {
      const group = new THREE.Group();
      group.position.set(...p.position);
      const op = p.opacity ?? 1;
      const solids = new Map<string, THREE.MeshStandardMaterial>();
      const solidFor = (c: string) => {
        let m = solids.get(c);
        if (!m) {
          m = new THREE.MeshStandardMaterial({ color: c, metalness: 0.2, roughness: 0.45, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
          solids.set(c, m);
          mats.push(m);
        }
        return m;
      };
      const ghost = new THREE.MeshBasicMaterial({ color: 0xa8ff8f, wireframe: true, transparent: true, opacity: 0.5 });
      mats.push(ghost);
      const meshes = p.shapes.map((s) => {
        const g = makeGeometry(s);
        geos.push(g);
        const solid = solidFor(s.color ?? p.color);
        const m = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(g, solid);
        m.position.set(...s.pos);
        if (s.rot) m.rotation.set(...s.rot);
        if (s.scale) m.scale.set(...s.scale);
        m.userData.partId = p.id;
        m.userData.op = op;
        group.add(m);
        picks.push(m);
        return { m, solid, base: new THREE.Vector3(...s.pos), ex: new THREE.Vector3(...(s.ex ?? [0, 0, 0])) };
      });
      scene.add(group);
      return { part: p, group, solids, ghost, meshes, k: 0, base: new THREE.Vector3(...p.position), dir: new THREE.Vector3(...p.explode) };
    });

    if (v.model) {
      const model = v.model;
      unit = model.scale;
      // metal needs something to reflect, or it renders almost black
      const env = makeStudioEnvironment(renderer);
      envTex = env;
      const reflect = (m: THREE.Material) => {
        const sm = m as THREE.MeshStandardMaterial;
        if (!sm.isMeshStandardMaterial) return;
        sm.envMap = env;
        sm.envMapIntensity = 1.25;
      };
      setLoading("loading");
      Promise.all([
        model.parts ? loadGLB(model.parts) : Promise.resolve(null),
        model.complete ? loadGLB(model.complete) : Promise.resolve(null),
      ])
        .then(([partsScene, completeScene]) => {
          if (disposed) {
            if (partsScene) disposeTree(partsScene);
            if (completeScene) disposeTree(completeScene);
            return;
          }
          if (partsScene) owned.push(partsScene);
          if (completeScene) owned.push(completeScene);
          const root = new THREE.Group();
          root.scale.setScalar(unit);
          root.position.y = v.groundY;
          scene.add(root);
          const byName = new Map<string, THREE.Object3D>();
          partsScene?.traverse((o) => { if (o.name) byName.set(o.name, o); });
          if (!partsScene) {
            // one-piece model: each part is a glowing dot on the model, drawn on top so it is never hidden
            const dotGeo = new THREE.SphereGeometry(1, 20, 14);
            geos.push(dotGeo);
            rigs = v.parts.flatMap((p) => {
              const at = model.spots?.[p.id];
              if (!at) return [];
              const group = new THREE.Group();
              group.position.set(at[0], at[1], at[2]);
              root.add(group);
              const mat = new THREE.MeshBasicMaterial({ color: 0x39ff14, depthTest: false, transparent: true });
              const halo = new THREE.MeshBasicMaterial({ color: 0x39ff14, depthTest: false, depthWrite: false, transparent: true, opacity: 0.28 });
              const ghost = new THREE.MeshBasicMaterial();
              mats.push(mat, halo, ghost);
              const core = new THREE.Mesh(dotGeo, mat);
              core.renderOrder = 11;
              const ring = new THREE.Mesh(dotGeo, halo);
              ring.scale.setScalar(2.4);
              ring.renderOrder = 10;
              ring.userData.partId = p.id; // the larger halo is the click target
              ring.userData.op = 2;
              picks.push(ring);
              group.add(ring, core);
              return [{ part: p, group, solids: new Map(), ghost, meshes: [], k: 0, base: group.position.clone(), dir: new THREE.Vector3(), dot: { mat, halo, from: at[3] } }];
            });
          } else rigs = v.parts.flatMap((p) => {
            const node = byName.get(p.node ?? p.id);
            if (!node) return [];
            // wrap each node so the explode offset moves the wrapper and the node keeps its baked pose
            const group = new THREE.Group();
            root.add(group);
            group.add(node);
            const solids = new Map<string, THREE.MeshStandardMaterial>();
            const ghost = new THREE.MeshBasicMaterial({ color: 0xa8ff8f, transparent: true, opacity: 0.2, depthWrite: false });
            mats.push(ghost);
            const meshes: Rig["meshes"] = [];
            node.traverse((o) => {
              const m = o as THREE.Mesh;
              if (!m.isMesh) return;
              // a material per part, so highlighting one part does not light up the rest
              const solid = (m.material as THREE.MeshStandardMaterial).clone();
              reflect(solid);
              solids.set(m.uuid, solid);
              mats.push(solid);
              m.material = solid;
              m.userData.partId = p.id;
              m.userData.op = 1;
              picks.push(m);
              meshes.push({ m, solid, base: m.position.clone(), ex: new THREE.Vector3() });
            });
            return [{ part: p, group, solids, ghost, meshes, k: 0, base: new THREE.Vector3(), dir: new THREE.Vector3(...p.explode) }];
          });
          const blueprint = new THREE.MeshBasicMaterial({ color: 0x39ff14, transparent: true, opacity: 0.08, depthWrite: false });
          mats.push(blueprint);
          // A machine whose parts are themselves the finished thing has no separate
          // complete model. Without one the parts simply stay on screen when
          // assembled, instead of being swapped for a one-piece version that would
          // not contain them.
          if (completeScene) {
            const cm: { m: THREE.Mesh; solid: THREE.Material | THREE.Material[] }[] = [];
            completeScene.traverse((o) => {
              const m = o as THREE.Mesh;
              if (!m.isMesh) return;
              (Array.isArray(m.material) ? m.material : [m.material]).forEach(reflect);
              cm.push({ m, solid: m.material });
            });
            root.add(completeScene);
            complete = { root: completeScene, meshes: cm, blueprint };
          }
          setLoading("idle");
        })
        .catch(() => { if (!disposed) setLoading("error"); });
    }

    /* orbit camera (spherical coordinates around the focus point) */
    const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
    const focus = new THREE.Vector3(...v.focus);
    const sph = new THREE.Spherical().setFromVector3(new THREE.Vector3(...v.camera).sub(focus));
    const applyCamera = () => {
      camera.position.setFromSpherical(sph).add(focus);
      camera.lookAt(focus);
    };
    /* camera fly-to: the loop eases focus / radius (and angles for a reset) toward this goal; any user input cancels it */
    let goal: { focus: THREE.Vector3; radius: number; theta?: number; phi?: number } | null = null;
    let lastCmd = 0;
    const startReset = () => {
      const home = new THREE.Spherical().setFromVector3(new THREE.Vector3(...v.camera).sub(new THREE.Vector3(...v.focus)));
      goal = { focus: new THREE.Vector3(...v.focus), radius: home.radius, theta: home.theta, phi: home.phi };
    };

    /* picking */
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hoverId: string | null = null;
    const pick = (e: PointerEvent): string | null => {
      const r = dom.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      // solid parts win over see-through ones (so you can click an engine inside the body shell)
      const hit = ray.intersectObjects(picks, false).sort((a, b) => (b.object.userData.op - a.object.userData.op) || a.distance - b.distance)[0];
      return (hit?.object.userData.partId as string | undefined) ?? null;
    };

    /* pointer input: 1 pointer rotates, 2 pointers pinch-zoom */
    const ptrs = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let pinch = 0;
    const spread = () => {
      const [a, b] = [...ptrs.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const onDown = (e: PointerEvent) => {
      goal = null;
      dom.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
      if (ptrs.size === 2) pinch = spread();
    };
    const onMove = (e: PointerEvent) => {
      const prev = ptrs.get(e.pointerId);
      if (!prev) {
        hoverId = pick(e);
        dom.style.cursor = hoverId ? "pointer" : "grab";
        return;
      }
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      prev.x = e.clientX;
      prev.y = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (ptrs.size === 1) {
        sph.theta -= dx * 0.008;
        sph.phi = clamp(sph.phi - dy * 0.008, 0.15, Math.PI * 0.52);
      } else if (ptrs.size === 2) {
        const d = spread();
        sph.radius = clamp((sph.radius * pinch) / d, 1.2, 26);
        pinch = d;
      }
    };
    const onUp = (e: PointerEvent) => {
      if (ptrs.size === 1 && moved < 5) live.current.onSelect(pick(e));
      ptrs.delete(e.pointerId);
    };
    const onLeave = () => {
      hoverId = null;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      goal = null;
      sph.radius = clamp(sph.radius * (1 + e.deltaY * 0.0012), 1.2, 26);
    };
    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("pointermove", onMove);
    dom.addEventListener("pointerup", onUp);
    dom.addEventListener("pointercancel", onUp);
    dom.addEventListener("pointerleave", onLeave);
    dom.addEventListener("wheel", onWheel, { passive: false });

    /* keyboard: W/A/S/D walk the view across the floor, Q/E lower and raise it, Shift is faster, R recentres */
    const keys = new Set<string>();
    let fast = false;
    const typing = (t: EventTarget | null) => {
      const n = t as HTMLElement | null;
      return !!n && (n.tagName === "TEXTAREA" || (n.tagName === "INPUT" && (n as HTMLInputElement).type !== "range") || n.isContentEditable);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      fast = e.shiftKey;
      if (k === "r") startReset();
      else if (k.length === 1 && "wasdqe".includes(k)) {
        keys.add(k);
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      fast = e.shiftKey;
      keys.delete(e.key.toLowerCase());
    };
    const onBlur = () => keys.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    const fwd = new THREE.Vector3();
    const side = new THREE.Vector3();
    const [fx, fy, fz] = v.focus;

    /* sizing */
    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    /* hotspots: fly to a dot, turning to the side it is best seen from */
    const dotPos = new THREE.Vector3();
    const aimAtDot = (r: Rig) => {
      r.group.getWorldPosition(dotPos);
      const from = r.dot?.from;
      goal = { focus: dotPos.clone(), radius: clamp(unit * 1.15, 1.6, 22), ...(from !== undefined ? { theta: (from * Math.PI) / 180, phi: 1.2 } : {}) };
    };
    let lastSel: string | null = null;
    let labelW = 0;
    let labelH = 0;
    const tags: { el: HTMLButtonElement; x: number; y: number }[] = [];

    /* render loop */
    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const ease = 1 - Math.exp(-6 * dt);
      const { count: placed, explode: spreadAmt, selectedId: sel } = live.current;
      const c = live.current.cmd;
      if (c && c.nonce !== lastCmd) {
        lastCmd = c.nonce;
        if (c.kind === "reset") startReset();
        else {
          const i = rigs.findIndex((r) => r.part.id === c.id);
          if (i >= 0 && rigs[i].dot) aimAtDot(rigs[i]);
          else if (i >= 0) {
            const r = rigs[i];
            // aim where the part is heading (installed spot or staging spot), not where it is mid-flight
            r.group.updateWorldMatrix(true, true);
            const box = new THREE.Box3().setFromObject(r.group);
            box.translate(r.dir.clone().multiplyScalar(((i < placed ? spreadAmt : stage) - r.k) * unit));
            goal = { focus: box.getCenter(new THREE.Vector3()), radius: clamp(box.getSize(new THREE.Vector3()).length() * 1.35, 1.6, 22) };
          }
        }
      }
      if (tour && sel !== lastSel) {
        // picking a hotspot anywhere (dot, label, list, footer) flies the camera to it
        lastSel = sel;
        const r = rigs.find((x) => x.part.id === sel);
        if (r) aimAtDot(r);
      }
      if (tour) { labelW = dom.clientWidth; labelH = dom.clientHeight; }
      rigs.forEach((r, i) => {
        const installed = i < placed;
        // parts that are not installed float out in a staging position
        r.k += ((installed ? spreadAmt : stage) - r.k) * ease;
        r.group.position.copy(r.base).addScaledVector(r.dir, r.k);
        r.meshes.forEach((x) => {
          x.m.position.copy(x.base).addScaledVector(x.ex, r.k);
          x.m.material = installed ? x.solid : r.ghost;
        });
        const isSel = r.part.id === sel;
        const isHover = r.part.id === (hoverId ?? live.current.hoverId);
        r.solids.forEach((sm) => {
          sm.emissive.set(isSel ? 0x062a01 : isHover ? 0x041c01 : 0x000000);
          sm.emissiveIntensity = isSel ? 0.7 : isHover ? 0.4 : 0;
        });
        r.ghost.color.set(isSel ? 0x39ff14 : 0xa8ff8f);
        if (r.dot) {
          // keep the dot the same size on screen however far the camera is
          r.group.getWorldPosition(dotPos);
          const dist = camera.position.distanceTo(dotPos);
          r.group.scale.setScalar((dist * 0.0085 * (isSel ? 1.5 : isHover ? 1.25 : 1)) / unit);
          r.dot.mat.color.set(isSel ? 0xffffff : 0x39ff14);
          r.dot.halo.opacity = isSel ? 0.6 : isHover ? 0.45 : 0.24 + 0.1 * Math.sin(clock.elapsedTime * 3 + i);
          const el = labels.current.get(r.part.id);
          if (el) {
            dotPos.project(camera);
            const show = dotPos.z < 1 && (labelW >= 640 || isSel || isHover);
            el.style.display = show ? "inline-flex" : "none";
            if (show) {
              tags.push({ el, x: ((dotPos.x + 1) / 2) * labelW + 14, y: ((1 - dotPos.y) / 2) * labelH });
              el.style.borderColor = isSel ? "#39ff14" : isHover ? "rgba(168,255,143,0.6)" : "";
              el.style.color = isSel ? "#ffffff" : "";
              el.style.zIndex = isSel ? "2" : "1";
            }
          }
        }
      });
      if (tags.length) {
        // name tags that would overlap are pushed down, top to bottom, so every one stays readable
        tags.sort((a, b) => a.y - b.y);
        for (let a = 0; a < tags.length; a++) {
          for (let b = 0; b < a; b++) {
            const near = Math.abs(tags[a].x - tags[b].x) < Math.max(tags[a].el.offsetWidth, tags[b].el.offsetWidth) + 8;
            if (near && tags[a].y - tags[b].y < 26) tags[a].y = tags[b].y + 26;
          }
          tags[a].el.style.transform = `translate(${tags[a].x}px, ${tags[a].y}px) translateY(-50%)`;
        }
        tags.length = 0;
      }
      if (complete) {
        // finished and closed up: show the one-piece model; otherwise the parts, over a faint blueprint while building
        const done = placed >= rigs.length && rigs.length > 0;
        const settled = rigs.every((r) => Math.abs(r.k - spreadAmt) < 0.01);
        const mode = tour || (done && spreadAmt < 0.005 && settled && !sel) ? "solid" : done ? "hidden" : "blueprint";
        if (mode !== completeMode) {
          completeMode = mode;
          const cpl = complete;
          cpl.root.visible = mode !== "hidden";
          cpl.meshes.forEach((x) => { x.m.material = mode === "solid" ? x.solid : cpl.blueprint; x.m.renderOrder = mode === "solid" ? 0 : 1; });
          rigs.forEach((r) => { r.group.visible = tour || mode !== "solid"; });
        }
      }
      grid.visible = live.current.view.grid;
      if (goal) {
        const g = goal;
        const k = 1 - Math.exp(-5 * dt);
        focus.lerp(g.focus, k);
        sph.radius += (g.radius - sph.radius) * k;
        if (g.theta !== undefined && g.phi !== undefined) {
          const d = g.theta - sph.theta;
          sph.theta += Math.atan2(Math.sin(d), Math.cos(d)) * k;
          sph.phi += (g.phi - sph.phi) * k;
        }
        if (focus.distanceTo(g.focus) < 0.01 && Math.abs(g.radius - sph.radius) < 0.02) goal = null;
      } else if (live.current.view.autoRotate && ptrs.size === 0) {
        sph.theta += dt * 0.3;
      }
      if (keys.size) {
        goal = null;
        camera.getWorldDirection(fwd);
        fwd.y = 0;
        if (fwd.lengthSq() > 1e-4) {
          fwd.normalize();
          side.set(-fwd.z, 0, fwd.x);
          const step = (fast ? 9 : 4) * dt * clamp(sph.radius / 8, 0.5, 2);
          if (keys.has("w")) focus.addScaledVector(fwd, step);
          if (keys.has("s")) focus.addScaledVector(fwd, -step);
          if (keys.has("d")) focus.addScaledVector(side, step);
          if (keys.has("a")) focus.addScaledVector(side, -step);
        }
        const lift = (fast ? 6 : 3) * dt;
        if (keys.has("e")) focus.y += lift;
        if (keys.has("q")) focus.y -= lift;
        focus.set(clamp(focus.x, fx - 14, fx + 14), clamp(focus.y, v.groundY, fy + 8), clamp(focus.z, fz - 14, fz + 14));
      }
      applyCamera();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      disposed = true;
      owned.forEach(disposeTree);
      envTex?.dispose();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      ro.disconnect();
      dom.removeEventListener("pointerdown", onDown);
      dom.removeEventListener("pointermove", onMove);
      dom.removeEventListener("pointerup", onUp);
      dom.removeEventListener("pointercancel", onUp);
      dom.removeEventListener("pointerleave", onLeave);
      dom.removeEventListener("wheel", onWheel);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      grid.geometry.dispose();
      (grid.material as THREE.Material).dispose();
      renderer.dispose();
      el.removeChild(dom);
    };
  }, [vehicleId]);

  return (
    <div ref={host} className="ws" style={{ position: "absolute", inset: 0, overflow: "hidden" }} role="group" aria-label={`Interactive 3D model of ${VEHICLES[vehicleId].name}`}>
      {!failed && loading === "idle" && VEHICLES[vehicleId].model?.spots &&
        VEHICLES[vehicleId].parts.filter((p) => VEHICLES[vehicleId].model?.spots?.[p.id]).map((p) => (
          <button
            key={p.id}
            ref={(el) => { if (el) labels.current.set(p.id, el); else labels.current.delete(p.id); }}
            onClick={() => live.current.onSelect(p.id)}
            style={{ position: "absolute", left: 0, top: 0, display: "none" }}
            className="studio-hotspot"
          >
            {p.name}
          </button>
        ))}
      {!failed && loading !== "idle" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          {loading === "loading" ? (
            <p className="flex items-center gap-3 text-[15px] text-ws-text-2" role="status">
              <span className="studio-spinner" aria-hidden />
              Loading the 3D model…
            </p>
          ) : (
            <div className="ui-card max-w-sm p-5 text-center">
              <p className="text-[16px] font-semibold text-ink">No 3D model here</p>
              <p className="t-body mt-2">
                A preview can&rsquo;t load model files. Run the site with the <code className="num rounded bg-raised px-1 py-0.5 text-[13px]">.glb</code> files in <code className="num rounded bg-raised px-1 py-0.5 text-[13px]">public/models</code> to see it.
              </p>
              <p className="mt-3 text-[14px] text-ink-3">The part list, tour and guide cards still work.</p>
            </div>
          )}
        </div>
      )}
      {failed && (
        <div className="flex h-full items-center justify-center p-6">
          <div className="ui-card max-w-sm p-5 text-center">
            <p className="text-[16px] font-semibold text-ink">3D isn&rsquo;t available</p>
            <p className="t-body mt-2">Your browser couldn&rsquo;t start WebGL. Turn on hardware acceleration or try another browser. You can still use the parts list and assembly steps below.</p>
          </div>
        </div>
      )}
    </div>
  );
}


type GuideTab = "what" | "fails" | "build";
const GUIDE_TABS: { id: GuideTab; label: string }[] = [
  { id: "what", label: "What it does" },
  { id: "fails", label: "If it fails" },
  { id: "build", label: "Assembly" },
];

interface GuideProps {
  part: Part;
  installed: boolean;
  tab: GuideTab;
  onTab: (t: GuideTab) => void;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  /** where this part sits in the assembly order, for the Assembly tab */
  stepNo: number;
  total: number;
  prevName?: string;
  nextName?: string;
  onStep: (dir: -1 | 1) => void;
  /** true once the person has resized the card: the body then fills the card instead of using fixed heights */
  sized?: boolean;
  /** pointer handlers that make the header a drag handle */
  headerProps?: React.HTMLAttributes<HTMLDivElement>;
  /** resize grip, drawn in the card's corner */
  grip?: ReactNode;
}

/** Splits an instruction into separate lines. Only breaks before a capital letter, so "16 in. spacing" stays whole. */
const splitSentences = (t: string) => t.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean);

/** Assembly notes: step counter, title, then one line per instruction, with previous/next step buttons. */
function AssemblyNotes({ part, stepNo, total, prevName, nextName, onStep, sized }: Pick<GuideProps, "part" | "stepNo" | "total" | "prevName" | "nextName" | "onStep" | "sized">) {
  return (
    <div className={sized ? "flex min-h-0 flex-1 flex-col" : ""}>
      <div className={`studio-guide-body ${sized ? "min-h-0 flex-1" : "max-h-44"}`}>
        <p className="t-label">Step <span className="num">{stepNo} / {total}</span></p>
        <p className="mt-1 text-[16px] font-semibold text-ink">{part.step.title}</p>
        <ul className="studio-notes mt-2 grid gap-1.5">
          {splitSentences(part.step.instruction).map((line) => (
            <li key={line}><span>{line}</span></li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-line px-2 py-1 pr-7">
        <Button variant="ghost" size="sm" onClick={() => onStep(-1)} disabled={!prevName} title={prevName}>
          <ArrowLeft /> Previous
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onStep(1)} disabled={!nextName} title={nextName}>
          Next <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

/** Small card: one short section at a time, collapsible, closable. */
function GuidePanel({ part, installed, tab, onTab, open, onToggle, onClose, stepNo, total, prevName, nextName, onStep, sized, headerProps, grip }: GuideProps) {
  const body = tab === "what" ? part.what : part.failure;
  return (
    <aside aria-label="Ziji's tips (preview)" className="ui-sheet studio-guide relative">
      <div {...headerProps} title="Drag to move · double-click to reset" className="studio-guide-head">
        <span className="studio-avatar" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="t-label">Ziji&rsquo;s tips (preview)</p>
          <p className="truncate text-[15px] font-semibold text-ink">{part.name}</p>
        </div>
        {installed ? <Check label="Installed" /> : <span className="h-[22px] w-[22px] shrink-0 rounded-full border border-line-strong" role="img" aria-label="Not installed" />}
        <IconButton label={open ? "Collapse guide" : "Expand guide"} onClick={onToggle}>
          {open ? <ChevronDown /> : <ChevronUp />}
        </IconButton>
        <IconButton label="Close guide" onClick={onClose}>
          <X />
        </IconButton>
      </div>
      {open && (
        <div className={`border-t border-line ${sized ? "flex min-h-0 flex-1 flex-col" : ""}`}>
          <div className="shrink-0 px-3 pt-3">
            <Segmented role="tablist" label="Guide sections" options={GUIDE_TABS.map((t) => ({ value: t.id, label: t.label }))} value={tab} onChange={onTab} />
          </div>
          {tab === "build" ? (
            <AssemblyNotes part={part} stepNo={stepNo} total={total} prevName={prevName} nextName={nextName} onStep={onStep} sized={sized} />
          ) : (
            <p className={`studio-guide-body t-body ${sized ? "min-h-0 flex-1" : "max-h-40"}`}>
              <span className="mb-1 block text-[13px] text-ink-3">{part.spec}</span>
              {body}
            </p>
          )}
        </div>
      )}
      {open && grip}
    </aside>
  );
}

const TOOLBAR_GROUPS: { label: string; ids: VehicleId[] }[] = [
  { label: "Transport", ids: ["car", "moto", "engine"] },
  { label: "EV", ids: ["ev"] },
  { label: "Machines", ids: ["arm", "printer", "prosthetic", "reactor"] },
  { label: "Electronics", ids: ["pi", "display", "phone", "tablet", "computer"] },
  { label: "Structures", ids: ["house"] },
];
const ASSET_ICON: Record<VehicleId, ReactNode> = {
  car: <Car />, moto: <Bike />, arm: <Bot />,
  prosthetic: <Hand />, house: <Home />, phone: <Smartphone />,
  tablet: <Tablet />, computer: <Laptop />, printer: <Printer />,
  reactor: <FlaskConical />, engine: <Cog />, pi: <Cpu />, display: <Monitor />, ev: <Zap />,
};

/* ------------------------------------------------------------------ */
/* Left rail: five buttons that open flyout panels (same pattern as    */
/* the Learn Arduino app). Zoom-to-part lives in the Components panel. */
/* ------------------------------------------------------------------ */

type RailPanel = "home" | "lessons" | "components" | "player" | "settings";

const RAIL_ITEMS: { id: RailPanel; label: string; icon: ReactNode }[] = [
  { id: "home", label: "Machines", icon: <Home /> },
  { id: "lessons", label: "Lessons", icon: <BookOpen /> },
  { id: "components", label: "Components", icon: <Cpu /> },
  { id: "player", label: "Player", icon: <Play /> },
  { id: "settings", label: "Settings", icon: <Settings /> },
];

const RAIL_W = { open: 184, closed: 60 }; // px

function SideRail({ expanded, onExpand, panel, onPanel }: { expanded: boolean; onExpand: () => void; panel: RailPanel | null; onPanel: (p: RailPanel | null) => void }) {
  return (
    <nav aria-label="Workspace tools" className="studio-rail" style={{ width: expanded ? RAIL_W.open : RAIL_W.closed }}>
      <button
        onClick={onExpand}
        aria-expanded={expanded}
        aria-label={expanded ? "Collapse rail" : "Expand rail"}
        title={expanded ? "Collapse" : "Expand"}
        className={`studio-rail-item ${expanded ? "" : "is-icon"}`}
      >
        {expanded ? <ChevronsLeft /> : <ChevronsRight />}
        {expanded && <span className="truncate">Collapse</span>}
      </button>
      <div className="mx-2 my-1 border-t border-line" aria-hidden />
      {RAIL_ITEMS.map((it) => {
        const on = panel === it.id;
        return (
          <button
            key={it.id}
            onClick={() => onPanel(on ? null : it.id)}
            aria-pressed={on}
            aria-label={it.label}
            title={it.label}
            className={`studio-rail-item ${expanded ? "" : "is-icon"}`}
          >
            {it.icon}
            {expanded && <span className="truncate">{it.label}</span>}
          </button>
        );
      })}
    </nav>
  );
}

/** Shared frame for every flyout: a sheet beside the rail with title, small count, close button, scrolling body. */
function PanelShell({ title, meta, expanded, onClose, children }: { title: string; meta?: ReactNode; expanded: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <Sheet title={title} meta={meta} onClose={onClose} className="studio-flyout" style={{ left: (expanded ? RAIL_W.open : RAIL_W.closed) + 24 }}>
      <div className="studio-flyout-body">{children}</div>
    </Sheet>
  );
}

function MachinesPanel({ current, onSwitch, onExit, ...shell }: { current: VehicleId; onSwitch: (v: VehicleId) => void; onExit: () => void; expanded: boolean; onClose: () => void }) {
  return (
    <PanelShell title="Machines" meta={`${Object.keys(VEHICLES).length} available`} {...shell}>
      {TOOLBAR_GROUPS.map((g) => (
        <div key={g.label} className="mb-1">
          <p className="t-label studio-group">{g.label}</p>
          {g.ids.map((id) => (
            <button key={id} onClick={() => onSwitch(id)} aria-current={current === id} className="ui-row">
              <span className="ui-row__icon">{ASSET_ICON[id]}</span>
              <span className="ui-row__text">
                <span className="ui-row__title">{VEHICLES[id].name}</span>
                <span className="ui-row__sub">{VEHICLES[id].tagline}</span>
              </span>
              {current === id && <Check label="Current machine" />}
            </button>
          ))}
        </div>
      ))}
      <div className="px-2 pb-2 pt-3">
        <Button variant="secondary" size="sm" block onClick={onExit}>
          <ArrowLeft /> Back to catalog
        </Button>
      </div>
    </PanelShell>
  );
}

function LessonsPanel({ parts, count, selectedId, onGo, ...shell }: { parts: Part[]; count: number; selectedId: string | null; onGo: (id: string) => void; expanded: boolean; onClose: () => void }) {
  return (
    <PanelShell title="Lessons" meta={`${count} / ${parts.length} done`} {...shell}>
      {parts.map((p, i) => {
        const done = i < count;
        const isNext = i === count;
        return (
          <button key={p.id} onClick={() => onGo(p.id)} className={`ui-row ${selectedId === p.id ? "is-selected" : ""}`}>
            {done ? <span className="grid h-9 w-9 place-items-center"><Check label="Done" /></span> : <span className="ui-row__icon num text-[13px]">{i + 1}</span>}
            <span className="ui-row__text">
              <span className="ui-row__title">{p.step.title}</span>
              <span className="ui-row__sub">{p.name}</span>
            </span>
            {isNext && <Tag>Next</Tag>}
          </button>
        );
      })}
    </PanelShell>
  );
}

function ComponentsPanel({ parts, count, selectedId, onZoom, onHover, onFit, ...shell }: { parts: Part[]; count: number; selectedId: string | null; onZoom: (id: string) => void; onHover: (id: string | null) => void; onFit: () => void; expanded: boolean; onClose: () => void }) {
  return (
    <PanelShell title="Components" meta={`${count} in view`} {...shell}>
      {parts.map((p, i) => {
        const installed = i < count;
        return (
          <button
            key={p.id}
            onClick={() => onZoom(p.id)}
            onMouseEnter={() => onHover(p.id)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(p.id)}
            onBlur={() => onHover(null)}
            aria-label={`Zoom to ${p.name}`}
            className={`ui-row ${selectedId === p.id ? "is-selected" : ""}`}
          >
            <span className="ui-row__icon"><Crosshair /></span>
            <span className="ui-row__text">
              <span className="ui-row__title" style={installed ? undefined : { color: "var(--text-3)" }}>{p.name}</span>
              <span className="ui-row__sub">{installed ? p.spec : `${p.spec} · not installed`}</span>
            </span>
          </button>
        );
      })}
      <div className="px-2 pb-2 pt-3">
        <Button variant="secondary" size="sm" block onClick={onFit}>
          <RotateCcw /> Show whole machine
        </Button>
      </div>
    </PanelShell>
  );
}

function PlayerPanel({ playing, onToggle, onRestart, speed, onSpeed, count, total, stepTitle, tour, ...shell }: { tour?: boolean; playing: boolean; onToggle: () => void; onRestart: () => void; speed: number; onSpeed: (s: number) => void; count: number; total: number; stepTitle?: string; expanded: boolean; onClose: () => void }) {
  return (
    <PanelShell title="Player" meta={`${count} / ${total} ${tour ? "visited" : "placed"}`} {...shell}>
      <div className="grid gap-4 px-2 pb-2 pt-1">
        <p className="t-body">{tour ? "Take the guided tour. The camera visits each part in turn and opens its notes." : "Watch the machine build itself. Each part flies in, the camera follows, and the assembly notes open for that step."}</p>
        <Progress value={count} max={total} label="Player progress" />
        <p className="text-[14px] text-ink-2">{stepTitle ? <>Next: <b className="font-semibold text-neon-text">{stepTitle}</b></> : tour ? "Tour complete." : "Fully assembled."}</p>
        <div className="flex gap-2">
          {/* secondary, not neon: the bottom bar already holds this screen's one primary action */}
          <Button variant="secondary" className="flex-1" onClick={onToggle}>
            {playing ? <><Pause /> Pause</> : <><Play /> {count >= total ? "Replay" : count > 0 ? "Resume" : "Play"}</>}
          </Button>
          <IconButton label="Restart" outline onClick={onRestart} className="h-[52px] w-[52px]">
            <RotateCcw />
          </IconButton>
        </div>
        <Segmented label="Speed" options={[0.5, 1, 2].map((s) => ({ value: s, label: <span className="num">{s}×</span> }))} value={speed} onChange={onSpeed} />
      </div>
    </PanelShell>
  );
}

type ViewSettings = { grid: boolean; autoRotate: boolean };

function SettingsPanel({ view, onView, showGuide, onGuide, onReset, ...shell }: { view: ViewSettings; onView: (v: ViewSettings) => void; showGuide: boolean; onGuide: (v: boolean) => void; onReset: () => void; expanded: boolean; onClose: () => void }) {
  return (
    <PanelShell title="Settings" {...shell}>
      <Switch on={view.grid} onChange={(grid) => onView({ ...view, grid })} label="Floor grid" hint="Shows the reference grid under the machine." />
      <Switch on={view.autoRotate} onChange={(autoRotate) => onView({ ...view, autoRotate })} label="Auto-rotate" hint="Slowly spins the view while you are not touching it." />
      <Switch on={showGuide} onChange={onGuide} label="Guide card" hint="The card that opens when you pick a part." />
      <div className="px-2 py-2">
        <Button variant="secondary" size="sm" block onClick={onReset}>
          <RotateCcw /> Reset camera
        </Button>
      </div>
      <div className="mx-2 mb-1 mt-3 border-t border-line pt-3">
        <p className="t-label pb-2">Controls</p>
        <ul className="grid gap-2 text-[14px] text-ink-2">
          <li className="flex items-center justify-between"><span>Orbit</span><span>Drag</span></li>
          <li className="flex items-center justify-between"><span>Zoom</span><span>Scroll or pinch</span></li>
          <li className="flex items-center justify-between"><span>Move</span><span className="flex gap-1"><Kbd>W</Kbd><Kbd>A</Kbd><Kbd>S</Kbd><Kbd>D</Kbd></span></li>
          <li className="flex items-center justify-between"><span>Down / up</span><span className="flex gap-1"><Kbd>Q</Kbd><Kbd>E</Kbd></span></li>
          <li className="flex items-center justify-between"><span>Recentre</span><Kbd>R</Kbd></li>
        </ul>
      </div>
    </PanelShell>
  );
}

/** Where the guide card sits inside the stage, in px. null = the default corner spot. */
type GuideBox = { x: number; y: number; w: number; h: number | null };

/** Wraps the guide card so it can be dragged by its header and resized from the corner grip. */
function FloatingGuide({ box, setBox, ...guide }: GuideProps & { box: GuideBox | null; setBox: (b: GuideBox | null) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const op = useRef<{ mode: "drag" | "size"; dx: number; dy: number; w: number; h: number; x: number; y: number } | null>(null);
  const clamp = (n: number, a: number, b: number) => Math.min(Math.max(n, a), Math.max(a, b));

  /** current size and place relative to the stage; also pins the card there so it stops following the default CSS spot */
  const grab = (e: React.PointerEvent, mode: "drag" | "size") => {
    const el = ref.current;
    const stage = el?.offsetParent as HTMLElement | null;
    if (!el || !stage) return;
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const x = box?.x ?? r.left - s.left;
    const y = box?.y ?? r.top - s.top;
    op.current = { mode, dx: e.clientX, dy: e.clientY, w: box?.w ?? r.width, h: box?.h ?? r.height, x, y };
    setBox({ x, y, w: box?.w ?? r.width, h: box?.h ?? null });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    e.stopPropagation();
  };
  const move = (e: React.PointerEvent) => {
    const o = op.current;
    const stage = ref.current?.offsetParent as HTMLElement | null;
    if (!o || !stage) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    const mx = e.clientX - o.dx;
    const my = e.clientY - o.dy;
    if (o.mode === "drag") {
      setBox({ x: clamp(o.x + mx, 0, sw - o.w), y: clamp(o.y + my, 0, sh - 48), w: o.w, h: box?.h ?? null });
    } else {
      setBox({ x: o.x, y: o.y, w: clamp(o.w + mx, 260, Math.min(560, sw - o.x)), h: clamp(o.h + my, 170, sh - o.y) });
    }
  };
  const release = () => {
    op.current = null;
  };

  // a window resize could strand the card off-screen, so it goes back to its default spot
  useEffect(() => {
    const reset = () => setBox(null);
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, [setBox]);

  const placed = box
    ? { left: box.x, top: box.y, width: box.w, height: guide.open && box.h ? box.h : undefined }
    : undefined;

  return (
    <div ref={ref} style={placed} className={box ? "absolute z-10" : "absolute bottom-3 left-[84px] right-3 z-10 lg:left-auto lg:right-3 lg:w-[22rem]"}>
      <GuidePanel
        {...guide}
        sized={!!box?.h && guide.open}
        headerProps={{ onPointerDown: (e) => { if (!(e.target as HTMLElement).closest("button")) grab(e, "drag"); }, onPointerMove: move, onPointerUp: release, onPointerCancel: release, onDoubleClick: () => setBox(null) }}
        grip={
          <div
            onPointerDown={(e) => grab(e, "size")}
            onPointerMove={move}
            onPointerUp={release}
            onPointerCancel={release}
            onDoubleClick={() => setBox(null)}
            title="Drag to resize · double-click to reset"
            aria-label="Resize guide card"
            className="studio-grip"
          >
            <span />
          </div>
        }
      />
    </div>
  );
}

function Studio({ vehicleId, onSwitch, onExit, toolbarOpen, onToolbar, view, onView }: { vehicleId: VehicleId; onSwitch: (v: VehicleId) => void; onExit: () => void; toolbarOpen: boolean; onToolbar: () => void; view: ViewSettings; onView: (v: ViewSettings) => void }) {
  const v = VEHICLES[vehicleId];
  const n = v.parts.length;
  const [count, setCount] = useState(n); // number of parts currently installed
  const [explode, setExplode] = useState(0); // 0 = the finished product, fully closed up
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panel, setPanel] = useState<RailPanel | null>(null); // which rail flyout is open
  const [cmd, setCmd] = useState<ViewportProps["cmd"]>(null); // camera commands for the viewport
  const [hoverId, setHoverId] = useState<string | null>(null); // part highlighted from the Components list
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showGuide, setShowGuide] = useState(true);
  const [tab, setTab] = useState<GuideTab>("what");
  const [guideOpen, setGuideOpen] = useState(true);
  const [guideBox, setGuideBox] = useState<GuideBox | null>(null); // where the person dragged / sized the card

  // Esc: first closes the guide card, then leaves the workspace
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (panel) setPanel(null);
      else if (selectedId) setSelectedId(null);
      else onExit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit, selectedId, panel]);

  const selectedIdx = v.parts.findIndex((p) => p.id === selectedId);
  const selected = selectedIdx >= 0 ? v.parts[selectedIdx] : null;
  const tour = !!v.model && !v.model.parts; // one-piece model: explore hotspots, nothing to assemble
  const next = count < n ? v.parts[count] : null;
  const progressValue = tour ? Math.max(0, selectedIdx + 1) : count;

  /** picking a part opens its card on the first tab */
  const selectPart = (id: string | null) => {
    setSelectedId(id);
    if (id) {
      setTab("what");
      setGuideOpen(true);
    }
  };

  /** previous / next step in the Assembly tab; stays on that tab so the notes read as one sequence */
  const goStep = (dir: -1 | 1) => {
    const target = v.parts[selectedIdx + dir];
    if (target) setSelectedId(target.id);
  };

  const fly = (id: string) => setCmd({ nonce: Math.random(), kind: "focus", id });
  const resetView = () => setCmd({ nonce: Math.random(), kind: "reset" });
  /** Components panel: pick the part, open its card, and fly the camera to it */
  const zoomTo = (id: string) => {
    selectPart(id);
    fly(id);
  };
  /** Lessons panel: same, but open the card on the Assembly tab */
  const goLesson = (id: string) => {
    setSelectedId(id);
    setTab("build");
    setGuideOpen(true);
    fly(id);
  };

  /** Player: places one part per tick, flies to it, and opens its assembly notes */
  useEffect(() => {
    if (!playing) return;
    if (tour) {
      // guided tour: visit the next hotspot, stop after the last one
      const t = setTimeout(() => {
        const nextPart = v.parts[selectedIdx + 1];
        if (!nextPart) { setPlaying(false); return; }
        setSelectedId(nextPart.id);
        setTab("what");
        setGuideOpen(true);
      }, selectedIdx < 0 ? 400 : 3200 / speed);
      return () => clearTimeout(t);
    }
    if (count >= n) {
      const t = setTimeout(() => { setPlaying(false); resetView(); }, 1400 / speed);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      const p = v.parts[count];
      setSelectedId(p.id);
      setTab("build");
      setGuideOpen(true);
      setCount(count + 1);
      fly(p.id);
    }, 1300 / speed);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, count, speed, n, v, tour, selectedIdx]);
  const restartPlayer = () => {
    if (tour) { setSelectedId(null); resetView(); setPlaying(true); return; }
    setCount(0);
    setExplode(0);
    setSelectedId(null);
    resetView();
    setPlaying(true);
  };
  const togglePlayer = () => {
    if (playing) setPlaying(false);
    else if (tour ? selectedIdx >= n - 1 : count >= n) restartPlayer();
    else setPlaying(true);
  };

  const assemble = () => {
    setPlaying(false);
    if (!next) return;
    setSelectedId(next.id);
    setCount(count + 1);
    if (count + 1 === n) setExplode(0); // last part in: close everything up into the finished product
  };
  const disassemble = () => {
    setPlaying(false);
    if (count === 0) return;
    setSelectedId(v.parts[count - 1].id);
    setCount(count - 1);
  };

  // what the bottom-bar buttons would do, and why they cannot when they cannot
  const backDisabled = tour ? selectedIdx <= 0 : count === 0;
  const fwdDisabled = tour ? selectedIdx >= n - 1 : !next;

  return (
    <div className="studio">
      {/* top bar */}
      <header className="studio-top">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onExit} title="Back to catalog (Esc)">
            <ArrowLeft /> Back
          </Button>
          <div className="min-w-0">
            <h1 className="studio-title">{v.name}</h1>
            <p className="studio-sub hidden sm:block">{v.tagline}</p>
          </div>
        </div>
        <div className="hidden items-center gap-2 lg:flex">
          <IconButton label="Guide card" outline pressed={showGuide} onClick={() => setShowGuide((x) => !x)}>
            <PanelRight />
          </IconButton>
        </div>
      </header>

      {/* stage: the Workshop. The 3D view fills it; white panels float over its edges */}
      <main className="studio-stage ws-stage">
        <Viewport vehicleId={vehicleId} count={count} explode={explode} selectedId={selectedId} onSelect={selectPart} cmd={cmd} hoverId={hoverId} view={view} />

        <SideRail expanded={toolbarOpen} onExpand={onToolbar} panel={panel} onPanel={setPanel} />
        {panel === "home" && <MachinesPanel current={vehicleId} onSwitch={onSwitch} onExit={onExit} expanded={toolbarOpen} onClose={() => setPanel(null)} />}
        {panel === "lessons" && <LessonsPanel parts={v.parts} count={count} selectedId={selectedId} onGo={goLesson} expanded={toolbarOpen} onClose={() => setPanel(null)} />}
        {panel === "components" && <ComponentsPanel parts={v.parts} count={count} selectedId={selectedId} onZoom={zoomTo} onHover={setHoverId} onFit={resetView} expanded={toolbarOpen} onClose={() => { setPanel(null); setHoverId(null); }} />}
        {panel === "player" && <PlayerPanel playing={playing} onToggle={togglePlayer} onRestart={restartPlayer} speed={speed} onSpeed={setSpeed} tour={tour} count={tour ? selectedIdx + 1 : count} total={n} stepTitle={tour ? v.parts[selectedIdx + 1]?.name : next?.step.title} expanded={toolbarOpen} onClose={() => setPanel(null)} />}
        {panel === "settings" && <SettingsPanel view={view} onView={onView} showGuide={showGuide} onGuide={setShowGuide} onReset={resetView} expanded={toolbarOpen} onClose={() => setPanel(null)} />}

        {/* guide card: appears only when a part is selected, small and in the corner */}
        {showGuide && selected && (
          <FloatingGuide
            box={guideBox}
            setBox={setGuideBox}
            part={selected}
            installed={selectedIdx >= 0 && selectedIdx < count}
            tab={tab}
            onTab={setTab}
            open={guideOpen}
            onToggle={() => setGuideOpen((o) => !o)}
            onClose={() => setSelectedId(null)}
            stepNo={selectedIdx + 1}
            total={n}
            prevName={v.parts[selectedIdx - 1]?.step.title}
            nextName={v.parts[selectedIdx + 1]?.step.title}
            onStep={goStep}
          />
        )}

        {/* explode control and controls hint */}
        <div className="pointer-events-none absolute inset-x-0 top-3 flex flex-col items-center gap-2 lg:bottom-3 lg:top-auto">
          {!tour && (
            <Card className="studio-explode pointer-events-auto">
              <label htmlFor="explode" className="flex items-center justify-between text-[14px] font-semibold text-ink">
                <span className="flex items-center gap-2"><Layers className="h-4 w-4 text-ink-3" /> Exploded view</span>
                <span className="num text-[13px] text-ink-2">{Math.round(explode * 100)}%</span>
              </label>
              <div className="mt-2">
                <Range id="explode" label="Exploded view" value={Math.round(explode * 100)} onChange={(x) => setExplode(x / 100)} />
              </div>
            </Card>
          )}
          <p className="studio-hint hidden lg:block">Drag to orbit · Scroll to zoom · WASD to move (Shift = faster, Q/E down/up, R recentre) · Click a {tour ? "hotspot" : "part"}</p>
        </div>
      </main>

      {/* bottom: assembly tracker. Holds the screen's one primary action. */}
      <footer className="studio-bottom">
        <Progress value={progressValue} max={n} label={tour ? "Tour progress" : "Assembly progress"} className="studio-progress" />
        <div className="mx-auto flex max-w-screen-2xl flex-col gap-3 xl:flex-row xl:items-center">
          <ol className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1">
            {v.parts.map((p, i) => (
              <li key={p.id} className="shrink-0">
                <Chip
                  selected={selectedId === p.id}
                  next={!tour && i === count}
                  done={!tour && i < count}
                  n={i + 1}
                  onClick={() => selectPart(p.id)}
                >
                  {p.name}
                </Chip>
              </li>
            ))}
          </ol>
          <div className="flex shrink-0 items-center gap-2">
            <span className="mr-1 hidden text-[14px] text-ink-2 sm:block">{tour ? <><span className="num">{n}</span> parts</> : <><span className="num">{count} / {n}</span> placed</>}</span>
            <Button
              variant="secondary"
              onClick={tour ? () => { setPlaying(false); goStep(-1); } : disassemble}
              disabled={backDisabled}
              title={backDisabled ? (tour ? "This is the first part" : "Nothing is placed yet") : undefined}
            >
              {tour ? <><ArrowLeft /> Previous</> : <><Minus /> Disassemble</>}
            </Button>
            <Button
              variant="primary"
              onClick={tour ? () => { setPlaying(false); selectPart(v.parts[selectedIdx + 1]?.id ?? null); } : assemble}
              disabled={fwdDisabled}
              title={fwdDisabled ? (tour ? "That was the last part" : "Every part is placed") : undefined}
            >
              {tour ? <>Next part <ArrowRight /></> : <><Plus /> Assemble</>}
            </Button>
          </div>
        </div>
        <div className="mx-auto max-w-screen-2xl">
          {tour ? (
            <p className="studio-status">
              {selected ? <b>Part <span className="num">{selectedIdx + 1} / {n}</span>: {selected.name}</b> : <b>Click a glowing dot on the model, or press Next part to start the tour.</b>}
            </p>
          ) : next ? (
            <button
              onClick={() => { setSelectedId(next.id); setTab("build"); setGuideOpen(true); }}
              className="studio-status block max-w-full text-left"
              title="Show the instructions for this step"
            >
              <b>Step <span className="num">{count + 1} / {n}</span>: {next.step.title}</b>
              <span className="text-ink-3"> · tap for instructions</span>
            </button>
          ) : (
            <p className="studio-status"><b>Fully assembled.</b> Drag the exploded view slider to inspect it, or disassemble to start over.</p>
          )}
        </div>
      </footer>
    </div>
  );
}

function InteractiveWorkspace({ vehicleId, onExit }: { vehicleId: VehicleId; onExit: () => void }) {
  const [id, setId] = useState<VehicleId>(vehicleId);
  const [toolbarOpen, setToolbarOpen] = useState(false); // rail expanded; lives here so it survives switching machines
  const [view, setView] = useState<ViewSettings>({ grid: true, autoRotate: false });
  // key resets assembly state when the vehicle changes
  return <Studio key={id} vehicleId={id} onSwitch={setId} onExit={onExit} toolbarOpen={toolbarOpen} onToolbar={() => setToolbarOpen((o) => !o)} view={view} onView={setView} />;
}

/* ------------------------------------------------------------------ */
/* 3. Landing page                                                    */
/* ------------------------------------------------------------------ */

const NAV_LINKS = [
  { label: "Machines", href: "#masterclasses" },
  { label: "The method", href: "#method" },
  { label: "Hardware bridge", href: "#hardware" },
];

type Build = {
  icon: ReactNode;
  name: string;
  domain: string;
  description: string;
  accent: "emerald" | "cyan";
  vehicle?: VehicleId;
};

const BUILDS: Build[] = [
  {
    icon: <Car className="h-6 w-6" />,
    name: "The Automobile",
    vehicle: "car",
    domain: "Automotive Engineering",
    description:
      "Follow power from the first combustion stroke to the tire. Strip down the powertrain, learn why piston geometry sets an engine's character, then rebuild the transmission and differential so you can feel how torque gets split in a corner.",
    accent: "emerald",
  },
  {
    icon: <Bike className="h-6 w-6" />,
    name: "The Motorcycle",
    vehicle: "moto",
    domain: "Chassis & Kinematics",
    description:
      "Bolt an engine block into a frame, run the chain drive, and tune suspension geometry. Find out why a bike stays upright, how rake and trail change steering, and what happens to the load when you brake hard.",
    accent: "cyan",
  },
  {
    icon: <Zap className="h-6 w-6" />,
    name: "The EV Front Corner",
    vehicle: "ev",
    domain: "Electric Vehicles",
    description:
      "Take apart the front suspension of a Tesla Model 3, from real CAD: the coil spring that carries a heavy battery car, the damper that stops it bouncing, and the two arms that keep the tyre flat through a corner.",
    accent: "cyan",
  },
  {
    icon: <Cog className="h-6 w-6" />,
    name: "The Engine Core",
    vehicle: "engine",
    domain: "Internal Combustion",
    description:
      "Build the rotating heart of a four-cylinder engine: crankshaft, rods, pistons, pins and rings. See how pistons pushing down become a shaft spinning round.",
    accent: "emerald",
  },
  {
    icon: <Bot className="h-6 w-6" />,
    name: "The Robotic Arm",
    vehicle: "arm",
    domain: "Mechatronics & Robotics",
    description:
      "Build a desktop robot arm from real CAD: a printed base and turntable, three stepper motors, parallel links that keep the gripper level, limit switches and the Arduino that runs it. Every part is one you can print or buy.",
    accent: "emerald",
  },
  {
    icon: <Hand className="h-6 w-6" />,
    name: "The Prosthetic",
    vehicle: "prosthetic",
    domain: "Biomechanics",
    description:
      "Build a cable-driven hand where one tendon curls one finger. Design a socket that spreads load across the limb instead of one pressure point, and close the loop with a muscle sensor that tells the hand when to grip.",
    accent: "cyan",
  },
  {
    icon: <Home className="h-6 w-6" />,
    name: "The House",
    vehicle: "house",
    domain: "Civil & Structural Engineering",
    description:
      "Frame the walls, size the joists, and trace how every pound of roof ends up in the ground. Then run electrical circuits through the studs and lay out a plumbing system that holds pressure and drains cleanly.",
    accent: "emerald",
  },
  {
    icon: <Cpu className="h-6 w-6" />,
    name: "The Raspberry Pi 4",
    vehicle: "pi",
    domain: "Embedded Computing",
    description: "A full computer on a card. Find the processor, memory, radio and every port, then learn what the 40 GPIO pins let you build.",
    accent: "cyan",
  },
  {
    icon: <Monitor className="h-6 w-6" />,
    name: "The 7-inch Touchscreen",
    vehicle: "display",
    domain: "Displays & Interfaces",
    description: "Open a Pi touchscreen: the IPS panel, the touch glass, the driver board and the ribbon that pairs it with the Raspberry Pi.",
    accent: "emerald",
  },
  {
    icon: <Smartphone className="h-6 w-6" />,
    name: "The Smartphone",
    vehicle: "phone",
    domain: "Consumer Electronics",
    description: "Open up a phone layer by layer: frame, logic board, battery, display. See why each sits where it does and what fails first.",
    accent: "cyan",
  },
  {
    icon: <Tablet className="h-6 w-6" />,
    name: "The Tablet",
    vehicle: "tablet",
    domain: "Hardware Repair",
    description: "A big screen over a bigger battery. Learn how thin devices stay stiff, stay cool, and still come apart for repair.",
    accent: "emerald",
  },
  {
    icon: <Laptop className="h-6 w-6" />,
    name: "The Laptop",
    vehicle: "computer",
    domain: "Computer Hardware & IT",
    description: "Explore a laptop from lid to battery: display, hinge, keyboard, logic board, cooling and cells. See how much engineering fits in a slim case.",
    accent: "cyan",
  },
  {
    icon: <Printer className="h-6 w-6" />,
    name: "The 3D Printer",
    vehicle: "printer",
    domain: "Manufacturing & Mechatronics",
    description: "Explore an enclosed multi-color printer: frame, heated bed, fast belt-driven motion, toolhead and a four-spool filament system.",
    accent: "emerald",
  },
  {
    icon: <FlaskConical className="h-6 w-6" />,
    name: "The Bioreactor",
    vehicle: "reactor",
    domain: "Bioprocess Engineering",
    description: "Tour a stainless steel bioreactor: vessel, agitator, probes, gas lines and control tower. Learn how living cells are kept fed, warm and sterile at scale.",
    accent: "cyan",
  },
];

const STEPS: { n: string; icon: ReactNode; title: string; body: string; soon?: boolean }[] = [
  {
    n: "01",
    icon: <Move3d className="h-5 w-5" />,
    title: "Tear it down",
    body: "Orbit it. Zoom in. Pull every part loose. Tap one to see what it does, why it’s there, and what breaks without it.",
  },
  {
    n: "02",
    icon: <Wrench className="h-5 w-5" />,
    title: "Put it back",
    body: "Snap each part home in the right order. Get it wrong and the build tells you what’s in the way. Torque, fit, tolerance: you pick it up as you go.",
  },
  {
    n: "03",
    icon: <Hammer className="h-5 w-5" />,
    title: "Make your own",
    body: "Blank canvas. Real goals. Run the sim and see if it holds. This is where you find out what you actually know.",
    // the free-build sim is not built yet, so this card says so (section 10)
    soon: true,
  },
];

const HARDWARE_FILES = [
  { name: "differential_housing.stl", meta: "3D-print ready, 0.2 mm layers" },
  { name: "arm_base_bracket.step", meta: "Editable in Fusion, SolidWorks, FreeCAD" },
  { name: "bill_of_materials.csv", meta: "Parts, links and quantities" },
  { name: "stepper_wiring.svg", meta: "Microcontroller pinout and schematic" },
];

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/** The DIY wordmark, in Geist Medium. */
function Logo() {
  return (
    <a href="#top" className="dx-logo" aria-label="DIY Sandbox, home">
      <span className="dx-logo-name">DIY Sandbox</span>
      <span className="dx-logo-tag">Build · break · learn</span>
    </a>
  );
}

function Nav({ onLaunch, showCta }: { onLaunch: (v: VehicleId) => void; showCta: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="dx-header">
      <div className="dx-wrap dx-header-in">
        <Logo />
        <nav className="dx-links" aria-label="Main">
          {NAV_LINKS.map((l) => <a key={l.href} className="ui-nav__link" href={l.href}>{l.label}</a>)}
        </nav>
        <div className="dx-header-end">
          <p className="dx-meta"><span className="num">10</span> machines · free to try</p>
          <span className={cx("dx-header-cta", showCta && "is-on")} aria-hidden={!showCta}>
            <Button variant="primary" size="sm" onClick={() => onLaunch("car")} tabIndex={showCta ? 0 : -1}>
              <Hammer /> Start building
            </Button>
          </span>
          <IconButton className="dx-burger" outline label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X /> : <Menu />}
          </IconButton>
        </div>
      </div>
      {open && (
        <div className="dx-mobile">
          <nav className="dx-wrap" aria-label="Mobile">
            {NAV_LINKS.map((l) => <a key={l.href} className="dx-mlink" href={l.href} onClick={() => setOpen(false)}>{l.label}</a>)}
            <Button variant="primary" block onClick={() => { setOpen(false); onLaunch("car"); }}>
              <Hammer /> Start building
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}

/** Exploded differential, drawn for the Workshop stage. Toggle slides the parts apart along the axle. */
function DifferentialView({ exploded }: { exploded: boolean }) {
  const t = (x: number, y = 0) => ({
    transform: `translate(${exploded ? x : 0}px, ${exploded ? y : 0}px)`,
    transition: "transform 900ms cubic-bezier(0.2, 0, 0, 1)",
  });
  return (
    <svg viewBox="0 0 520 300" className="h-full w-full" role="img" aria-label="Exploded view of a differential: ring gear, carrier, spider gears and side gears">
      <defs>
        <pattern id="dx-grid" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M 26 0 L 0 0 0 26" fill="none" stroke="#241D2C" strokeWidth="1" />
        </pattern>
        <filter id="dx-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="520" height="300" fill="url(#dx-grid)" opacity="0.8" />
      {/* axle */}
      <line x1="20" y1="150" x2="500" y2="150" stroke="#3a3242" strokeWidth="2" strokeDasharray="4 6" />
      {/* left axle shaft + side gear */}
      <g style={t(-95)}>
        <rect x="70" y="140" width="80" height="20" rx="4" fill="#1B1621" stroke="#4a4252" />
        <polygon points="150,118 190,132 190,168 150,182" fill="#241D2C" stroke="#A8FF8F" strokeWidth="1.5" />
      </g>
      {/* right axle shaft + side gear */}
      <g style={t(95)}>
        <rect x="370" y="140" width="80" height="20" rx="4" fill="#1B1621" stroke="#4a4252" />
        <polygon points="370,118 330,132 330,168 370,182" fill="#241D2C" stroke="#A8FF8F" strokeWidth="1.5" />
      </g>
      {/* ring gear + carrier */}
      <g style={t(0, 0)}>
        <circle cx="260" cy="150" r="82" fill="#1B1621" stroke="#A8FF8F" strokeWidth="2" strokeDasharray="7 4" opacity="0.9" />
        <circle cx="260" cy="150" r="60" fill="#0B0B0F" stroke="#4a4252" strokeWidth="1.5" />
      </g>
      {/* spider gears: the part being explained, so the one place neon glows */}
      <g style={t(0, -52)} filter="url(#dx-glow)">
        <circle cx="260" cy="150" r="16" fill="#0F6B03" stroke="#39FF14" strokeWidth="1.5" />
      </g>
      <g style={t(0, 52)} filter="url(#dx-glow)">
        <circle cx="260" cy="150" r="16" fill="#0F6B03" stroke="#39FF14" strokeWidth="1.5" />
      </g>
      <line x1="260" y1="100" x2="260" y2="200" stroke="#39FF14" strokeWidth="2" opacity="0.7" />
      <g style={t(0, -52)} className="pointer-events-none">
        <circle cx="260" cy="150" r="26" fill="none" stroke="#39FF14" strokeWidth="1" opacity="0.7">
          <animate attributeName="r" values="22;30;22" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0;0.8" dur="2.4s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>
  );
}

/** The product shot: a Workshop window sitting on the light page. */
function HeroPreview() {
  const [exploded, setExploded] = useState(true);
  return (
    <div className="dx-preview">
      <div className="dx-preview-frame ws">
        <div className="dx-preview-bar">
          <div className="dx-preview-dots" aria-hidden><span /><span /><span /></div>
          <p className="t-label truncate">The Automobile / Teardown / Differential</p>
          <Tag>Live preview</Tag>
        </div>
        <div className="dx-preview-split">
          <div className="dx-preview-stage ws-stage">
            <DifferentialView exploded={exploded} />
            <div className="dx-explode">
              <Button variant="secondary" size="sm" aria-pressed={exploded} onClick={() => setExploded((v) => !v)}>
                <Layers /> {exploded ? "Reassemble" : "Explode view"}
              </Button>
            </div>
            <div className="dx-tip">
              <div className="dx-tip-head">
                <span className="dx-tip-dot" aria-hidden />
                <span className="t-label">Ziji&rsquo;s tips (preview)</span>
              </div>
              <p className="t-body">
                This is the differential. It lets your inside wheels spin slower than your outside wheels when taking a curve. Strip it down to see the spider gears inside.
              </p>
            </div>
          </div>
          <aside className="dx-preview-parts" aria-label="Parts list">
            <p className="t-label">Parts in this view</p>
            <ul>
              {["Ring gear", "Carrier", "Spider gears (2)", "Side gears (2)", "Axle shafts (2)"].map((p, i) => (
                <li key={p} className={i === 2 ? "is-on" : undefined}><i aria-hidden />{p}</li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}

const HERO_STEPS = [
  { n: 1, label: "Pick a machine", href: "#masterclasses" },
  { n: 2, label: "Pull it apart", href: "#method" },
  { n: 3, label: "Build it back", href: "#method" },
];

function Hero({ onLaunch, ctaRef }: { onLaunch: (v: VehicleId) => void; ctaRef: React.RefObject<HTMLDivElement> }) {
  const delay = (ms: number) => ({ animationDelay: `${ms}ms` });
  return (
    <section id="top" className="dx-hero" aria-labelledby="hero-title">
      <div className="dx-wrap">
        <h1 id="hero-title" className="t-h1 dx-rise">
          <span>Learn the trade,</span>
          <span>bolt by bolt,</span>
          <span>before day one.</span>
        </h1>
        <p className="t-lead dx-rise" style={delay(120)}>
          Pick a machine. Tear it down in 3D. Rebuild it step by step, with a tip for every part. No lectures. No guesswork.
        </p>
        <div ref={ctaRef} className="dx-actions dx-rise" style={delay(200)}>
          <Button variant="primary" onClick={() => onLaunch("car")}><Hammer /> Start building</Button>
          <Button variant="secondary" href="#masterclasses">See the <span className="num">10</span> machines <ArrowRight /></Button>
        </div>
        <ol className="dx-steps dx-rise" style={delay(280)} aria-label="How it works">
          {HERO_STEPS.map((s) => (
            <li key={s.n}><a href={s.href}><b>{s.n}</b>{s.label}</a></li>
          ))}
        </ol>
      </div>
      <div className="dx-wrap"><HeroPreview /></div>
    </section>
  );
}

function BuildCard({ b, n, onLaunch }: { b: Build; n: number; onLaunch: (v: VehicleId) => void }) {
  return (
    <Card as="article" className="dx-card">
      <div className="dx-card-top">
        <span className="dx-ico" aria-hidden>{b.icon}</span>
        <span className="dx-num num">{String(n).padStart(2, "0")}</span>
      </div>
      <p className="dx-domain">{b.domain}</p>
      <h3>{b.name}</h3>
      <p className="t-body">{b.description}</p>
      <Button variant="ghost" onClick={() => b.vehicle && onLaunch(b.vehicle)} disabled={!b.vehicle} reason={b.vehicle ? undefined : "This machine isn’t built yet."}>
        {b.vehicle ? "Open in sandbox" : "Coming soon"} <ArrowRight />
      </Button>
    </Card>
  );
}

function Catalog({ onLaunch }: { onLaunch: (v: VehicleId) => void }) {
  return (
    <section id="masterclasses" className="dx-section" aria-labelledby="catalog-title">
      <div className="dx-wrap">
        <div className="dx-head">
          <h2 id="catalog-title" className="t-h2">Ten machines.<br />Zero lectures.</h2>
          <p className="t-lead">Pick one. Pull it apart. Find out why it works.</p>
        </div>
        <div className="dx-grid">
          {BUILDS.map((b, i) => (
            <div key={b.name} className={i < 3 || i > 6 ? "dx-span2" : "dx-span3"}>
              <BuildCard b={b} n={i + 1} onLaunch={onLaunch} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Method() {
  return (
    <section id="method" className="dx-section" aria-labelledby="method-title">
      <div className="dx-wrap">
        <div className="dx-head">
          <h2 id="method-title" className="t-h2">Take it apart. Put it back.<br />Then prove it.</h2>
          <p className="t-lead">The same three moves run through every machine, so you always know what’s next.</p>
        </div>
        <ol className="dx-method">
          {STEPS.map((s) => (
            <Card as="li" key={s.n} className="dx-card">
              <span className="dx-bignum" aria-hidden>{s.n}</span>
              <span className="dx-ico" aria-hidden>{s.icon}</span>
              <h3>{s.title}{s.soon && <Tag>Coming soon</Tag>}</h3>
              <p className="t-body">{s.body}</p>
            </Card>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* Exports are planned, not built. Nothing here may look downloadable (section 10). */
function HardwareBridge() {
  return (
    <section id="hardware" className="dx-section" aria-labelledby="hardware-title">
      <div className="dx-wrap">
        <Card className="dx-bridge">
          <div>
            <Tag>Preview: export coming soon</Tag>
            <h2 id="hardware-title" className="t-h2">From screen<br />to workbench.</h2>
            <p className="t-lead">Finished a build on screen? Make the real one. Print the parts, buy the rest, wire it up.</p>
            <ul className="dx-ticks" aria-label="Planned for each export">
              {["Print-ready STL and STEP files", "A parts list with sizes and quantities", "Wiring diagrams, pin by pin"].map((t) => (
                <li key={t}><Circle aria-hidden /><span>{t}</span></li>
              ))}
            </ul>
            <div className="dx-bridge-action">
              <Button variant="secondary" disabled reason="Exports aren’t built yet. This shows what one will contain.">
                See a sample export
              </Button>
            </div>
          </div>
          <div className="ui-card dx-files" style={{ boxShadow: "none", background: "var(--raised)" }}>
            <p className="t-label">Export · Robotic arm · planned</p>
            <ul>
              {HARDWARE_FILES.map((f) => (
                <li key={f.name}>
                  <div style={{ minWidth: 0 }}><code>{f.name}</code><small>{f.meta}</small></div>
                  <Tag>Coming soon</Tag>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </section>
  );
}

/*
 * The waitlist is not connected to anything yet. A form that looks live but drops
 * signups loses real people, so the field and button stay disabled, with the reason
 * shown, until there is a real destination.
 */
function CTAAndFooter() {
  return (
    <>
      <section id="cta" className="dx-cta" aria-labelledby="cta-title">
        <div className="dx-wrap">
          <h2 id="cta-title" className="t-h2">Don’t make your first try<br />your first day.</h2>
          <p className="t-lead">The waitlist opens soon. Get in first when the next machines drop.</p>
          <form className="dx-form" onSubmit={(e) => e.preventDefault()} aria-describedby="waitlist-reason">
            <Input label="Email address" hideLabel type="email" placeholder="you@email.com" disabled aria-describedby="waitlist-reason" />
            <Button variant="primary" disabled aria-describedby="waitlist-reason">
              Waitlist opening soon
            </Button>
          </form>
          {/* the reason sits under the whole row, so it never squeezes the field */}
          <p id="waitlist-reason" className="ui-reason" style={{ marginTop: "var(--s-3)" }}>
            Signups aren’t connected yet, so nothing entered here would be saved.
          </p>
        </div>
      </section>

      <footer className="dx-footer">
        <div className="dx-wrap dx-footer-in">
          <div className="dx-footer-brand">
            <Logo />
            <small>© <span className="num">{new Date().getFullYear()}</span> DIY Sandbox</small>
          </div>
          <ul>{[["Masterclasses", "#masterclasses"], ["Privacy", "#"], ["Terms", "#"], ["Contact", "#"]].map(([l, href]) => <li key={l}><a href={href}>{l}</a></li>)}</ul>
          <ul className="dx-socials">{["X", "YouTube", "Discord"].map((s) => <li key={s}><a href="#" aria-label={s}>{s}</a></li>)}</ul>
        </div>
      </footer>
    </>
  );
}

/* Newsreader is only for Ziji's big moments, so it loads after mount and never delays
   the page. Geist is self-hosted through next/font in the layout. */
function useSerifFont() {
  useEffect(() => {
    const href = "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap";
    if (document.querySelector(`link[href="${href}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }, []);
}

export default function LandingPage() {
  const [active, setActive] = useState<VehicleId | null>(null);
  const [heroCtaGone, setHeroCtaGone] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);
  useSerifFont();

  // one neon primary on screen: the nav pill appears only once the hero's pill has scrolled away
  useEffect(() => {
    const el = ctaRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setHeroCtaGone(!e.isIntersecting), { rootMargin: "-64px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [active]);

  if (active) return <InteractiveWorkspace vehicleId={active} onExit={() => setActive(null)} />;

  return (
    <main className="dx-page">
      <Nav onLaunch={setActive} showCta={heroCtaGone} />
      <Hero onLaunch={setActive} ctaRef={ctaRef} />
      <Catalog onLaunch={setActive} />
      <Method />
      <HardwareBridge />
      <CTAAndFooter />
      {/* decorative: never a button (section 6). Becomes the neon 3D wrench in Task D. */}
      <Deco className="dx-fab"><Wrench /></Deco>
    </main>
  );
}
