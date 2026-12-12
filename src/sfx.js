// Short snappy ZzFX blips. [volume, randomness, frequency, attack, sustain, release, shape,
// shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush]
export const SFX = {
  click: [0.7, 0, 900, 0, 0.01, 0.04, 2, 1.5],
  hover: [0.25, 0, 1300, 0, 0.004, 0.02, 1],
  tab: [0.6, 0, 520, 0, 0.02, 0.05, 2, 1, 0, 0, 260, 0.03],
  pick: [0.5, 0, 420, 0, 0.02, 0.05, 1, 1, 6],
  snap: [1.1, 0, 180, 0, 0.02, 0.12, 3, 2, -6, 0, 0, 0, 0, 0.6, 0, 0.2],
  wrong: [0.8, 0, 110, 0, 0.1, 0.12, 2, 2, -1, 0, 0, 0, 0.04, 0, 0, 0.3],
  blip: [0.15, 0.2, 760, 0, 0.008, 0.02, 1],
  explode: [0.9, 0, 300, 0, 0.05, 0.4, 4, 1, -2, 0, 0, 0, 0, 1],
};
export const FANFARE = [523, 659, 784, 1046, 784, 1046];
