/* eslint-disable no-mixed-operators, max-len, object-curly-newline */
import {
  child, clamp, euler, lerp, quat,
} from './math';
import { brush } from './boxes';
import { GROUND, PATH_Z, surface } from './world';

// David, dressed as in the photo beside him: grey beanie, wine-red quilted
// jacket, black backpack, navy trousers and orange boots.
const SKIN = '#d3a07c';
const SKIN_SHADE = '#c18d6a';
const BEANIE = '#78838e';
const BEANIE_RIB = '#5f6a76';
const BEANIE_KNIT = '#8b96a1';
const JACKET = '#8a3346';
const JACKET_SEAM = '#6f2637';
const TROUSERS = '#2f3b4c';
const BOOT = '#e2762b';
const SOLE = '#2b2624';
const PACK = '#1d2124';
const HAIR = '#1f1a18';

const { sin, cos, max, abs } = Math;

const drawWalker = (boxes, pose) => {
  const {
    angle, facing, stride, phase, time, sit, wave, talk, jump, lookX, lookY, cheer,
  } = pose;

  const breath = sin(time * 2.1) * 0.02;
  const bob = abs(cos(phase)) * 0.13 * stride;
  const run = clamp(stride - 1, 0, 1);
  const lift = jump + bob - sit * 0.98;
  const ground = surface(angle, PATH_Z);
  const body = child(ground, [0, lift, 0], quat([0, 1, 0], facing));

  // ---- Legs ----
  [-1, 1].forEach((side) => {
    const swing = sin(phase + (side > 0 ? Math.PI : 0));
    const hip = lerp(-swing * (0.62 + run * 0.35) * stride, -1.5, sit) - jump * 0.35 * side;
    const knee = lerp(max(0, cos(phase + (side > 0 ? Math.PI : 0))) * (0.75 + run * 0.6) * stride, 1.5, sit) + jump * 0.4;
    const thigh = child(body, [side * 0.33, 1.62, 0], euler(hip, 0, side * -0.03));
    brush(boxes, thigh, GROUND)(0, -0.78, 0, 0.56, 0.86, 0.62, TROUSERS);
    const shin = child(thigh, [0, -0.72, 0], euler(knee));
    const b = brush(boxes, shin, GROUND);
    b(0, -0.62, 0, 0.5, 0.7, 0.54, TROUSERS);
    b(0, -0.86, 0.06, 0.56, 0.34, 0.72, BOOT);
    b(0, -0.92, 0.08, 0.6, 0.12, 0.84, SOLE);
    b(0, -0.62, 0.02, 0.58, 0.1, 0.62, SOLE);
  });

  // ---- Torso ----
  const sway = sin(phase) * 0.09 * stride;
  const torso = child(body, [0, 1.55, 0], euler(0.09 * stride + run * 0.16 - sit * 0.06, sway, 0));
  const b = brush(boxes, torso, GROUND);
  b(0, -0.12, 0, 1.12, 0.26, 0.74, TROUSERS);
  [0, 1, 2, 3].forEach((i) => {
    b(0, 0.06 + i * 0.35, 0, 1.34 - abs(i - 1.6) * 0.05 + breath, 0.33, 0.86 + breath, JACKET);
    if (i) b(0, 0.02 + i * 0.35, 0, 1.24, 0.08, 0.78, JACKET_SEAM);
  });
  b(0, 1.42, 0, 0.72, 0.18, 0.62, JACKET);
  b(0, 0.1, 0.42, 0.07, 1.34, 0.06, JACKET_SEAM);
  [-0.42, 0.42].forEach((x) => b(x, 0.45, 0.42, 0.17, 1.02, 0.08, PACK));
  // Backpack
  b(0, 0.1, -0.68, 1.02, 1.32, 0.56, PACK);
  b(0, 0.2, -1, 0.78, 0.62, 0.2, '#2a3034');
  b(0, 0.8, -1.02, 0.5, 0.05, 0.08, '#cfd6da');
  b(0, 1.4, -0.66, 0.3, 0.14, 0.12, '#2a3034');

  // ---- Arms ----
  [-1, 1].forEach((side) => {
    const right = side < 0; // his right hand is the one that waves
    const swing = sin(phase + (side > 0 ? 0 : Math.PI));
    const up = right ? max(wave, cheer) : cheer;
    const gesture = talk * (0.55 + sin(time * 5 + side) * 0.32);
    const lean = lerp(-swing * 0.75 * stride - gesture - sit * 0.75, -0.15, up);
    const out = lerp(side * (0.09 + talk * 0.12), side * (2.55 + sin(time * 9) * 0.1), up);
    const shoulder = child(torso, [side * 0.76, 1.28, 0], euler(lean, 0, out));
    const sleeve = brush(boxes, shoulder, GROUND);
    sleeve(0, -0.62, 0, 0.4, 0.74, 0.46, JACKET);
    sleeve(0, -0.34, 0, 0.43, 0.07, 0.49, JACKET_SEAM);
    const bend = lerp(-0.3 - stride * 0.5 - gesture * 0.9 - sit * 0.5, right ? sin(time * 9) * 0.5 : 0, up);
    const elbow = child(shoulder, [0, -0.6, 0], up > 0.5 && right ? euler(0, 0, bend) : euler(bend));
    const hand = brush(boxes, elbow, GROUND);
    hand(0, -0.5, 0, 0.36, 0.58, 0.42, JACKET);
    hand(0, -0.74, 0.02, 0.3, 0.3, 0.34, SKIN);
  });

  // ---- Head ----
  const head = child(torso, [0, 1.58, 0.02], euler(lookY - stride * 0.05 + sin(time * 5) * 0.05 * talk, lookX - sway, 0));
  const h = brush(boxes, head, GROUND);
  h(0, -0.06, 0, 0.5, 0.2, 0.46, SKIN_SHADE);
  h(0, 0.08, 0, 1.24, 1.02, 1.12, SKIN);
  h(0, 0.36, -0.12, 1.32, 0.56, 1.0, HAIR);
  h(0, 0.36, 0.1, 1.24, 0.5, 0.94, SKIN);
  [-0.66, 0.66].forEach((x) => h(x, 0.38, 0.04, 0.12, 0.28, 0.26, SKIN_SHADE));
  h(0, 0.42, 0.6, 0.2, 0.2, 0.14, SKIN_SHADE);
  const blink = sin(time * 0.9) > 0.985 || sin(time * 0.37 + 2) > 0.995 ? 0.05 : 0.2;
  [-0.3, 0.3].forEach((x) => {
    h(x, 0.5 + (0.2 - blink) / 2, 0.57, 0.15, blink, 0.05, HAIR);
    // Glasses
    h(x, 0.78, 0.6, 0.44, 0.05, 0.06, HAIR);
    h(x, 0.42, 0.6, 0.44, 0.05, 0.06, HAIR);
    h(x - 0.21, 0.42, 0.6, 0.05, 0.4, 0.06, HAIR);
    h(x + 0.21, 0.42, 0.6, 0.05, 0.4, 0.06, HAIR);
    h(x * 2.13, 0.68, 0.3, 0.05, 0.06, 0.62, HAIR);
  });
  h(0, 0.66, 0.6, 0.16, 0.05, 0.06, HAIR);
  const mouth = talk > 0.3 ? 0.06 + abs(sin(time * 13)) * 0.12 : 0.06;
  h(0, 0.25 - mouth / 2, 0.57, talk > 0.3 ? 0.24 : 0.3, mouth, 0.05, '#7d4436');
  h(-0.16, 0.25, 0.57, 0.06, 0.06, 0.05, '#7d4436');
  h(0.16, 0.25, 0.57, 0.06, 0.06, 0.05, '#7d4436');
  // Fringe and sideburns, then the beanie with its folded brim
  h(0.08, 0.86, 0.52, 0.94, 0.14, 0.14, HAIR);
  h(-0.34, 0.8, 0.54, 0.3, 0.12, 0.1, HAIR);
  [-0.61, 0.61].forEach((x) => h(x, 0.5, 0.24, 0.1, 0.46, 0.3, HAIR));
  h(0, 0.96, -0.02, 1.46, 0.36, 1.32, BEANIE_RIB);
  for (let i = 0; i < 6; i += 1) h(-0.6 + i * 0.24, 0.98, 0.62, 0.1, 0.32, 0.07, BEANIE_KNIT);
  h(0, 1.3, -0.05, 1.32, 0.3, 1.18, BEANIE);
  h(0, 1.56, -0.09, 1.08, 0.24, 0.96, BEANIE);
  h(0, 1.76, -0.14, 0.66, 0.16, 0.6, BEANIE);
};

export default drawWalker;
