/* eslint-disable no-mixed-operators, max-len, object-curly-newline */
// What stands beside him in "About me": one landmark per skill group, in the
// order of data/skills.js. They share a stop and take turns there. The last
// group, biotechnology, is the DNA helix in landmarks.js.

const TAU = Math.PI * 2;
const { sin, cos } = Math;

const base = (b, w = 4.6, d = 2.6) => {
  b(0, -0.1, 0, w, 0.34, d, '#3b4a54');
  b(0, 0.22, 0, w - 0.7, 0.16, d - 0.6, '#4c5f6b');
};

// A neural network: signals travel from left to right
const LAYERS = [[1.5, 3.2, 4.9], [0.9, 2.45, 4, 5.5], [1.7, 3.2, 4.7], [3.2]];
const nodes = LAYERS.flatMap((ys, layer) => ys.map((y) => ({ x: -2.5 + layer * 1.66, y, layer })));
const links = nodes.flatMap((from) => nodes
  .filter((to) => to.layer === from.layer + 1)
  .map((to) => ({ from, to })));
const network = {
  height: 7,
  still(b) {
    base(b, 5.4);
    b(0, 0.36, 0, 0.3, 0.4, 0.3, '#4c5f6b');
    links.forEach(({ from, to }) => {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      b((from.x + to.x) / 2, (from.y + to.y) / 2 - 0.035, 0, Math.hypot(dx, dy), 0.07, 0.07, '#7f9cb0', { rz: Math.atan2(dy, dx) });
    });
  },
  live(b, t) {
    const wave = (t * 1.5) % 4.4;
    nodes.forEach(({ x, y, layer }) => {
      const heat = Math.max(0, 1 - Math.abs(wave - layer - 0.2) * 1.6);
      const size = 0.66 + heat * 0.16;
      b(x, y - size / 2, 0, size, size, size, layer === 3 ? '#b8f23f' : ['#e9eef0', '#90afc5', '#e8926b'][layer], { glow: heat * 0.85, ry: 0.4 });
    });
    links.forEach(({ from, to }, i) => {
      const along = wave - from.layer - 0.25 - (i % 3) * 0.08;
      if (along < 0 || along > 0.9) return;
      const k = along / 0.9;
      b(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - 0.09, 0.02, 0.18, 0.18, 0.18, '#b8f23f', { glow: 1 });
    });
  },
};

// Architecture: the layers of a system, opening up and closing again
const layers = {
  height: 7,
  still(b) { base(b); },
  live(b, t) {
    const open = 0.5 - cos(t * 0.9) * 0.5;
    const lift = (i) => 0.42 + i * (0.92 + open * 0.72);
    // Data
    b(0, lift(0), 0, 3.5, 0.5, 2.3, '#3f6d8f');
    [-1.05, 0, 1.05].forEach((x) => b(x, lift(0) + 0.5, 0.2, 0.72, 0.4, 0.9, '#5a8fb5'));
    // Logic
    b(0, lift(1), 0, 3.5, 0.34, 2.3, '#e8926b');
    [[-1.1, 0.5], [0.1, -0.4], [1.1, 0.5]].forEach(([x, z]) => b(x, lift(1) + 0.34, z, 0.56, 0.5, 0.56, '#f0b08f'));
    // AI
    b(0, lift(2), 0, 3.5, 0.34, 2.3, '#b8f23f');
    b(0, lift(2) + 0.34, 0, 1.1, 0.5, 1.1, '#d9f99a', { ry: t * 0.7, glow: 0.25 });
    // Interface
    b(0, lift(3), 0, 3.5, 0.3, 2.3, '#eef3f6');
    b(-0.7, lift(3) + 0.3, 0.1, 1.5, 0.1, 1.5, '#7a5cf0');
    b(0.85, lift(3) + 0.3, -0.3, 1.1, 0.1, 0.6, '#a5b2bd');
    b(0.85, lift(3) + 0.3, 0.55, 1.1, 0.1, 0.6, '#a5b2bd');
    [[-1.6, 1], [1.6, 1], [-1.6, -1], [1.6, -1]].forEach(([x, z]) => b(x, 0.4, z, 0.1, lift(3) - 0.3, 0.1, '#90afc5'));
  },
};

// Engineering: three gears that mesh
const gear = (b, x, y, radius, teeth, turn, hex, dark) => {
  const wheel = b.joint([x, y, 0], [0, 0, sin(turn / 2), cos(turn / 2)]);
  const count = Math.round(radius * 8);
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * TAU;
    const w = (TAU * radius) / count + 0.12;
    wheel(cos(a) * radius * 0.84, sin(a) * radius * 0.84 - w / 2, 0, radius * 0.36, w, 0.62, hex, { rz: a });
  }
  for (let i = 0; i < teeth; i += 1) {
    const a = (i / teeth) * TAU;
    wheel(cos(a) * radius * 1.13, sin(a) * radius * 1.13 - 0.2, 0, 0.42, 0.4, 0.54, hex, { rz: a });
  }
  [0, 1].forEach((i) => wheel(0, -0.15, 0, radius * 1.5, 0.3, 0.4, dark, { rz: i * (Math.PI / 2) }));
  wheel(0, -0.3, 0, 0.6, 0.6, 0.8, dark);
};
const gears = {
  height: 7,
  still(b) {
    base(b, 5.2);
    b(-1, 0.3, -0.5, 0.5, 2.1, 0.3, '#4c5f6b');
    b(1.55, 0.3, -0.5, 0.5, 3.6, 0.3, '#4c5f6b');
  },
  live(b, t) {
    const turn = t * 0.55;
    gear(b, -1, 2.35, 1.55, 14, turn, '#e8743b', '#b9531f');
    gear(b, 1.55, 3.92, 1, 9, -turn * (14 / 9) + 0.2, '#90afc5', '#5f7f96');
    gear(b, 1.62, 1.55, 0.86, 8, -turn * (14 / 8) + 0.38, '#f0c24b', '#c0952a');
  },
};

// Cloud and data: two racks under a cloud, with data going up and down
const cloud = {
  height: 7,
  still(b) {
    base(b, 5);
    [-1.15, 1.15].forEach((x) => {
      b(x, 0.36, 0, 1.75, 3, 1.6, '#23303a');
      for (let i = 0; i < 4; i += 1) b(x, 0.52 + i * 0.7, 0.78, 1.5, 0.52, 0.12, '#3d4f5c');
    });
  },
  live(b, t) {
    [-1.15, 1.15].forEach((x, rack) => {
      for (let i = 0; i < 4; i += 1) {
        for (let k = 0; k < 3; k += 1) {
          const on = sin(t * (3 + k) + i * 2.1 + rack * 1.7 + k) > -0.2;
          b(x - 0.5 + k * 0.24, 0.7 + i * 0.7, 0.86, 0.13, 0.13, 0.06, k === 2 ? '#ffc04d' : '#4fcf8a', { glow: on ? 1 : 0 });
        }
        const load = 0.25 + (sin(t * 0.8 + i * 1.4 + rack) * 0.5 + 0.5) * 0.35;
        b(x + 0.62 - load / 2, 0.72 + i * 0.7, 0.86, load, 0.1, 0.05, '#7fc4ea', { glow: 0.6 });
      }
    });
    const sway = sin(t * 0.7) * 0.16;
    [[0, 5.05, 3.6, 0.8], [-0.75, 5.6, 1.6, 0.9], [0.6, 5.6, 1.9, 1.15], [0.2, 6.3, 0.9, 0.7]].forEach(([x, y, w, h]) => b(x + sway, y, 0, w, h, 1.3, '#eef3f6'));
    for (let i = 0; i < 6; i += 1) {
      const life = (t * 0.42 + i / 6) % 1;
      const rising = i % 2 === 0;
      b(rising ? -1.15 : 1.15, 3.4 + (rising ? life : 1 - life) * 1.6, 0, 0.26, 0.26, 0.26, rising ? '#b8f23f' : '#7fc4ea', { glow: 0.7, ry: life * 3 });
    }
  },
};

// Security: a padlock that opens for a moment and closes again
const padlock = {
  height: 6,
  still(b) {
    base(b, 4.4);
    b(0, 0.36, 0, 3.1, 2.5, 1.3, '#f0b93a');
    b(0, 0.36, 0, 3.22, 0.34, 1.42, '#c98f1f');
    b(0, 2.6, 0, 3.22, 0.26, 1.42, '#ffd56e');
    b(0, 1.5, 0.66, 0.62, 0.62, 0.08, '#4a3410');
    b(0, 0.96, 0.66, 0.3, 0.62, 0.08, '#4a3410');
  },
  live(b, t) {
    const cycle = (t * 0.4) % 2;
    const open = Math.min(1, Math.max(0, cycle < 1.4 ? (cycle - 0.9) * 7 : (1.7 - cycle) * 7));
    const y = 2.6 + open * 0.7;
    const steel = '#c3d2dc';
    [-0.95, 0.95].forEach((x) => b(x, y - (x < 0 ? 0.8 : 0.1), 0, 0.42, x < 0 ? 2.2 : 1.5, 0.42, steel));
    for (let i = 0; i <= 6; i += 1) {
      const a = (i / 6) * Math.PI;
      b(cos(a) * 0.95, y + 1.28 + sin(a) * 0.85, 0, 0.42, 0.56, 0.42, steel, { rz: a });
    }
    b(1.15, 2.1, 0.67, 0.28, 0.28, 0.08, open > 0.5 ? '#ff6b5e' : '#4fcf8a', { glow: 1 });
  },
};

export default [network, layers, gears, cloud, padlock];
