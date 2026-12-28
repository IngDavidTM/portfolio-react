/* eslint-disable max-len */
import { child, euler, IDENTITY } from './math';

// Everything in the scene is a box. This collects them as flat instance data:
// position 3, half size 3, rotation 4, colour 3, glow 1, stop 1, order 1.
export const STRIDE = 16;

const cache = {};
const channel = (hex, at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2;
const colour = (hex) => {
  if (!cache[hex]) cache[hex] = [channel(hex, 1), channel(hex, 3), channel(hex, 5)];
  return cache[hex];
};

export const createBoxes = () => {
  const data = [];
  return {
    data,
    get count() { return data.length / STRIDE; },
    clear() { data.length = 0; },
    add(frame, w, h, d, hex, { glow = 0, stop = 0, order = 0 } = {}) {
      const c = colour(hex);
      data.push(
        frame.p[0], frame.p[1], frame.p[2],
        w / 2, h / 2, d / 2,
        frame.q[0], frame.q[1], frame.q[2], frame.q[3],
        c[0], c[1], c[2], glow, stop, order,
      );
    },
  };
};

// A brush draws boxes inside a frame. `y` is where the box stands, not its
// centre, so things are stacked the way you would stack real blocks.
export const brush = (boxes, frame, stop, height = 7) => {
  const draw = (x, y, z, w, h, d, hex, o = {}) => {
    const turned = o.rx || o.ry || o.rz ? euler(o.rx, o.ry, o.rz) : IDENTITY;
    boxes.add(
      child(frame, [x, y + h / 2, z], turned),
      w, h, d, hex,
      // Low blocks land first, so each landmark builds from the ground up
      { glow: o.glow, stop, order: Math.min(1, Math.max(0, (y / height) * 0.75) + Math.abs(Math.sin(x * 12.9 + y * 78.2 + z * 37.7)) * 0.25) },
    );
  };
  // Boxes that hang from a joint: `at` places it, `turn` rotates around it
  draw.joint = (at, turn) => brush(boxes, child(frame, at, turn), stop, height);
  return draw;
};
