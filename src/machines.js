// The machines that come from model files, and the Workshop's list.
// Words live in text/en.json under game.<id>.*; this file holds structure only.
// parts: glTF node-name prefixes, matched in order (a node's name starts with the id).
// extras: code-built parts added to the loaded model (see workshop/extras.js).
// steps: the real build order; each step is the top-level nodes (name prefixes) placed together.

import { carExtras, printerExtras } from "./workshop/extras.js";
import { VEHICLES } from "./vehicles.js";

export const CAR = {
  id: "car",
  extras: carExtras,
  views: { explore: [3.8, 2.6, 4.6], how: [3.2, 2.4, 4.0] },
  model: "models/car.glb",
  clip: "how_it_works",
  available: true,
  parts: [
    "body_shell", "chassis_frame", "engine_block", "cylinder_head", "ignition_coil", "crankshaft",
    "piston", "connecting_rod", "gearbox", "differential", "drive_shaft", "strut", "spring",
    "knuckle", "brake_disc", "wheel", "electrical", "ventilation",
  ],
  steps: [
    ["chassis_frame"],
    ["strut_", "spring_"],
    ["engine_block", "crankshaft", "piston_", "connecting_rod_", "cylinder_head", "ignition_coil_"],
    ["gearbox", "differential", "drive_shaft_"],
    ["corner_"],
    ["electrical"],
    ["ventilation"],
    ["body_shell"],
  ],
  tutorial: { parts: 9, tools: 8, steps: 6 },
};

export const ARM = {
  id: "arm",
  world: "forge",
  model: "models/arm.glb",
  clip: "how_it_works",
  available: true,
  parts: [
    "base_plate", "stepper", "turntable", "lower_arm", "upper_arm", "linkage", "claw_servo", "claw",
    "microcontroller_board", "payload_block",
  ],
  steps: [
    ["base_plate", "stepper_base"],
    ["turntable"],
    ["stepper_shoulder", "stepper_elbow"],
    ["lower_arm"],
    ["upper_arm", "linkage_"],
    ["claw_servo", "claw"],
    ["microcontroller_board"],
  ],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};

export const PRINTER = {
  id: "printer",
  world: "forge",
  extras: printerExtras,
  model: "models/printer.glb",
  clip: "how_it_works",
  available: true,
  parts: [
    "aluminum_frame", "stepper", "lead_screw", "heated_bed", "printed_part", "x_gantry", "timing_belt",
    "pulley", "extruder_hotend", "control_box", "filament_spool",
  ],
  steps: [
    ["aluminum_frame"],
    ["stepper_y", "stepper_z", "lead_screw"],
    ["heated_bed", "printed_part"],
    ["x_gantry", "stepper_x"],
    ["timing_belt_", "pulley_"],
    ["extruder_hotend"],
    ["control_box"],
    ["filament_spool"],
  ],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};

export const PROSTHETIC = {
  id: "prosthetic",
  world: "forge",
  model: "models/prosthetic.glb",
  clip: "how_it_works",
  tilt: 0.6, // radians: forearm raised, hand up
  yaw: -1.65, // radians: shown side-on to the camera
  available: true,
  parts: [
    "socket", "emg_sensor_band", "forearm_shell", "battery_pack", "finger_motor", "finger", "thumb", "hand",
  ],
  steps: [
    ["socket"],
    ["emg_sensor_band"],
    ["forearm_shell"],
    ["battery_pack"],
    ["finger_motor_"],
    ["hand"],
  ],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};

export const BIOREACTOR = {
  id: "bioreactor",
  world: "chem",
  model: "models/bioreactor.glb",
  clip: "how_it_works",
  available: true,
  parts: [
    "control_base", "culture_vessel", "culture_medium", "bubble", "paddle_stirrer", "vessel_lid",
    "sensor_probe", "peristaltic_pump", "silicone_tubing",
  ],
  steps: [
    ["control_base"],
    ["culture_vessel", "culture_medium", "bubble_"],
    ["paddle_stirrer"],
    ["vessel_lid"],
    ["sensor_probe"],
    ["peristaltic_pump"],
    ["silicone_tubing"],
  ],
  tutorial: { parts: 8, tools: 6, steps: 6 },
};

// The Workshop's pedestals: the car and the other vehicles.
export const MACHINES = [CAR, ...VEHICLES];
