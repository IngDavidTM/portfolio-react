/* eslint-disable no-mixed-operators */
// The few vector and quaternion helpers the scene needs. Vectors are [x, y, z],
// quaternions [x, y, z, w], matrices column-major arrays of 16.

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Frame-rate independent easing towards a target
export const damp = (from, to, rate, dt) => lerp(to, from, Math.exp(-rate * dt));

export const quat = (axis, angle) => {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};

export const mul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];

export const rotate = (q, v) => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [
    v[0] + w * tx + y * tz - z * ty,
    v[1] + w * ty + z * tx - x * tz,
    v[2] + w * tz + x * ty - y * tx,
  ];
};

export const euler = (x = 0, y = 0, z = 0) => mul(
  mul(quat([0, 1, 0], y), quat([1, 0, 0], x)),
  quat([0, 0, 1], z),
);

export const IDENTITY = [0, 0, 0, 1];

// A frame is a position plus a rotation; children compose onto their parent
export const child = (frame, position, rotation = IDENTITY) => {
  const moved = rotate(frame.q, position);
  return {
    p: [frame.p[0] + moved[0], frame.p[1] + moved[1], frame.p[2] + moved[2]],
    q: rotation === IDENTITY ? frame.q : mul(frame.q, rotation),
  };
};

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0],
];
export const normalize = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

export const basis = (eye, target) => {
  const back = normalize(sub(eye, target));
  const right = normalize(cross([0, 1, 0], back));
  return { back, right, up: cross(back, right) };
};

export const view = (eye, { back, right, up }) => [
  right[0], up[0], back[0], 0,
  right[1], up[1], back[1], 0,
  right[2], up[2], back[2], 0,
  -dot(right, eye), -dot(up, eye), -dot(back, eye), 1,
];

export const multiply = (a, b) => {
  const out = new Array(16);
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1]
        + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  return out;
};

// Perspective whose centre sits at (cx, cy) in clip space instead of the middle
export const perspective = (fx, fy, cx, cy, near, far) => [
  fx, 0, 0, 0,
  0, fy, 0, 0,
  -cx, -cy, (far + near) / (near - far), -1,
  0, 0, (2 * far * near) / (near - far), 0,
];

export const orthographic = (half, near, far) => [
  1 / half, 0, 0, 0,
  0, 1 / half, 0, 0,
  0, 0, -2 / (far - near), 0,
  0, 0, -(far + near) / (far - near), 1,
];

// Small deterministic random so the planet is the same on every visit
export const random = (seed) => {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
};
