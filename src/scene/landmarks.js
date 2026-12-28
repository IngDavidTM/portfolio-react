/* eslint-disable no-mixed-operators, max-len, object-curly-newline */
// One landmark per stop, in the order the page tells the story: the lake from
// the photo, the eleven projects (same order as data/projects.js), the DNA
// helix where it all started, and the camp by the contact form.
//
// `still` draws what does not move. `live` runs every frame while the stop is
// in view and draws the parts that do.

const TAU = Math.PI * 2;
const { sin, cos } = Math;

const ring = (count, draw) => {
  for (let i = 0; i < count; i += 1) draw((i / count) * TAU, i);
};

const lake = {
  still(b) {
    // Jetty into the lake
    for (let i = 0; i < 5; i += 1) b(-0.6, -0.12, 0.9 - i * 0.62, 1.5, 0.14, 0.54, i % 2 ? '#8a6a4b' : '#987555');
    [[-1.25, 0.9], [0.05, 0.9], [-1.25, -1.6], [0.05, -1.6]].forEach(([x, z]) => b(x, -0.9, z, 0.18, 1.25, 0.18, '#6b5039'));
  },
  live(b, t) {
    const boat = b.joint([2.6, -0.22 + sin(t * 1.3) * 0.06, -1.5], [0, sin(0.2) * 1, sin(t * 0.9) * 0.03, cos(0.2)]);
    boat(0, 0, 0, 2, 0.26, 0.86, '#a4483c');
    boat(0, 0.24, 0.4, 2.2, 0.2, 0.12, '#c25b4a');
    boat(0, 0.24, -0.4, 2.2, 0.2, 0.12, '#c25b4a');
    boat(1.1, 0.2, 0, 0.16, 0.3, 0.8, '#c25b4a');
    boat(-1.1, 0.2, 0, 0.16, 0.3, 0.8, '#c25b4a');
    boat(0.2, 0.22, 0, 0.3, 0.1, 0.74, '#d9b98a');
  },
};

// Asoma means "peeks out": a robot looking over a wall while five assistants talk
const asoma = {
  height: 6,
  still(b) {
    b(0, -0.1, 0.9, 5.6, 1.5, 0.8, '#33524a');
    b(-1.9, 1.35, 0.9, 1.6, 0.36, 0.84, '#3d6157');
    b(1.5, 1.35, 0.9, 2.2, 0.36, 0.84, '#3d6157');
    b(-2.9, -0.1, 0.5, 0.7, 0.9, 0.9, '#4b7266');
    b(2.95, -0.1, 0.6, 0.6, 0.6, 0.8, '#4b7266');
  },
  live(b, t) {
    const peek = -0.7 + sin(t * 0.9) * 0.75;
    const look = sin(t * 0.55) * 0.35;
    const head = b.joint([0, 1.2 + peek, -0.5], [0, sin(look / 2), 0, cos(look / 2)]);
    head(0, 0, 0, 2.5, 1.9, 1.7, '#12463b');
    head(0, 0.35, 0.8, 2.1, 1.2, 0.24, '#0a2620');
    const blink = sin(t * 1.7) > 0.985 ? 0.1 : 0.52;
    head(-0.5, 0.72 + (0.52 - blink) / 2, 0.92, 0.4, blink, 0.12, '#b8f23f', { glow: 1 });
    head(0.5, 0.72 + (0.52 - blink) / 2, 0.92, 0.4, blink, 0.12, '#b8f23f', { glow: 1 });
    head(0, 1.9, 0, 0.16, 0.6, 0.16, '#2b6457');
    head(0, 2.45, 0, 0.36, 0.36, 0.36, '#b8f23f', { glow: 0.6 + sin(t * 4) * 0.35 });
    head(-1.35, 0.6, 0, 0.24, 0.7, 0.7, '#2b6457');
    head(1.35, 0.6, 0, 0.24, 0.7, 0.7, '#2b6457');
    [-1.7, 1.7].forEach((x) => b(x, 1.36, 1.08, 0.6, 0.36, 0.5, '#2b6457'));
    ['#6fcf97', '#7aa7ff', '#e8926b', '#e9eef0', '#5a8df0'].forEach((hex, i) => {
      const a = (i / 4) * Math.PI;
      const y = 3.6 + sin(a) * 1.9 + sin(t * 1.6 + i * 1.3) * 0.16;
      const x = cos(a) * -2.7;
      b(x, y, -0.5, 0.86, 0.58, 0.3, hex);
      b(x + (x > 0 ? -0.22 : 0.22), y - 0.2, -0.5, 0.2, 0.24, 0.24, hex);
    });
  },
};

// SIGUE connects organisations: six people holding hands
const sigue = {
  height: 4,
  still(b) {
    b(0, -0.1, 0, 5.2, 0.34, 3.4, '#5a2a86');
    b(0, 0.2, 0, 4.7, 0.16, 3, '#7a3bb0');
  },
  live(b, t) {
    const colours = ['#f0318c', '#ff8a3d', '#8d4fd6', '#ffc93d', '#2fb5a8', '#f0318c'];
    ring(6, (a, i) => {
      const turn = a + t * 0.35;
      const hop = Math.max(0, sin(t * 3 + i * Math.PI)) * 0.42;
      const x = cos(turn) * 1.8;
      const z = sin(turn) * 1.1;
      b(x, 0.36 + hop, z, 0.62, 1.05, 0.5, colours[i]);
      b(x, 1.46 + hop, z, 0.56, 0.56, 0.52, i % 2 ? '#c98f68' : '#8a5a3c');
      b(x, 1.9 + hop, z, 0.6, 0.2, 0.56, i % 3 ? '#2a2320' : '#5c3a26');
      const middle = turn + TAU / 12;
      b(cos(middle) * 1.6, 1.05 + hop * 0.5, sin(middle) * 0.96, 0.9, 0.16, 0.16, '#c98f68', {
        ry: -Math.atan2(cos(middle) * 1.1, -sin(middle) * 1.8),
      });
    });
    b(0, 2.9 + sin(t * 1.4) * 0.14, 0, 0.9, 0.9, 0.9, '#f0318c', { ry: t * 0.8, rx: 0.6 });
  },
};

// CASA: a certified home with solar panels and five levels that light up
const casa = {
  height: 6,
  still(b) {
    b(0, -0.1, 0, 6, 0.26, 3.6, '#8c9a72');
    b(-0.3, 0.1, 0, 4, 2.3, 2.8, '#f1e7d6');
    b(-0.3, 0.1, 0, 4.12, 0.4, 2.92, '#c9b79a');
    b(-0.3, 0.1, 1.42, 0.9, 1.6, 0.1, '#7b4e34');
    b(0.02, 0.8, 1.5, 0.1, 0.12, 0.08, '#e3c169');
    [-1.6, 1.1].forEach((x) => {
      b(x, 1, 1.42, 0.92, 0.9, 0.08, '#ffe3a1', { glow: 0.45 });
      b(x, 1, 1.47, 0.08, 0.9, 0.06, '#7b4e34');
      b(x, 0.86, 1.52, 1.1, 0.14, 0.24, '#7b4e34');
    });
    // Gabled roof, one course at a time
    for (let i = 0; i < 6; i += 1) b(-0.3, 2.36 + i * 0.27, 0, 4.7 - i * 0.02, 0.3, 3.5 - i * 0.6, i % 2 ? '#a8523a' : '#b85d42');
    b(-0.3, 3.95, 0, 4.8, 0.18, 0.34, '#8f4230');
    [-1.45, -0.3, 0.85].forEach((x) => {
      b(x, 2.86, 1.18, 1, 0.09, 1.25, '#1f3f66', { rx: 0.75 });
      b(x, 2.9, 1.22, 0.05, 0.1, 1.25, '#8fb4d6', { rx: 0.75 });
    });
    b(-1.6, 3.6, -0.4, 0.5, 1, 0.5, '#8f4230');
    b(2.7, 0.1, -0.4, 0.34, 1.5, 0.34, '#6d5038');
    b(2.7, 1.4, -0.4, 1.5, 1.1, 1.4, '#5f8f4e');
    b(2.6, 2.3, -0.4, 1.05, 0.8, 1, '#6fa25b');
    b(2.9, 1.9, 0.2, 0.7, 0.7, 0.6, '#7cb068');
  },
  live(b, t) {
    for (let i = 0; i < 5; i += 1) {
      const on = (t * 1.4) % 8 > i;
      b(1.75 + i * 0.34, 0.14, 1.55, 0.24, 0.3 + i * 0.13, 0.24, on ? '#7bd06a' : '#5c6b58', { glow: on ? 0.8 : 0 });
    }
  },
};

// Concreto: a site going up, with a crane that keeps working
const concreto = {
  height: 7,
  still(b) {
    b(-0.6, -0.1, 0, 4.6, 0.3, 3.2, '#8f9496');
    [0, 1, 2].forEach((floor) => {
      const y = 0.2 + floor * 1.35;
      [[-2.4, 1.1], [-0.6, 1.1], [1.2, 1.1], [-2.4, -1.1], [-0.6, -1.1], [1.2, -1.1]].forEach(([x, z]) => {
        if (floor < 2 || x < 0.5) b(x, y, z, 0.32, 1.1, 0.32, '#b7bbbb');
      });
      if (floor < 2) b(-0.6, y + 1.1, 0, 4.3, 0.26, 2.9, '#a4a9aa');
    });
    b(-1.5, 4, 0, 2.5, 0.26, 2.9, '#a4a9aa');
    b(-1.5, 0.2, -0.9, 1.5, 1.1, 0.2, '#c4674a');
    b(0.35, 1.55, -0.9, 1.6, 0.8, 0.2, '#c4674a');
    [-2.2, -1.4, -0.7].forEach((x, i) => b(x, 4.24, 1, 0.07, 0.5 + i * 0.16, 0.07, '#d08a4a'));
    for (let i = 0; i < 9; i += 1) b(2.7, 0.1 + i * 0.68, -0.4, 0.52, 0.6, 0.52, i % 2 ? '#f2b632' : '#e2a41f');
    b(2.7, -0.1, -0.4, 1.4, 0.4, 1.4, '#7d8385');
    [0, 1, 2].forEach((i) => b(2.1 + i * 0.5, 0.1, 1.4, 0.42, 0.42, 0.42, i === 1 ? '#c4674a' : '#b0583d'));
  },
  live(b, t) {
    const swing = sin(t * 0.4) * 0.55;
    const jib = b.joint([2.7, 6.2, -0.4], [0, sin(swing / 2), 0, cos(swing / 2)]);
    jib(-1.6, 0.15, 0, 4.8, 0.26, 0.3, '#f2b632');
    jib(1.3, 0.1, 0, 1, 0.5, 0.6, '#7d8385');
    jib(0, 0, 0, 0.66, 0.8, 0.66, '#f2b632');
    jib(0.02, 0.2, 0.32, 0.4, 0.36, 0.08, '#a9d4ea');
    const reach = -2.4 + sin(t * 0.7) * 0.9;
    const drop = 1.1 + sin(t * 0.9) * 0.35;
    jib(reach, 0.1 - drop, 0, 0.05, drop, 0.05, '#4a5052');
    jib(reach, -0.12 - drop, 0, 1.2, 0.24, 0.7, '#a4a9aa');
  },
};

// Stupendastic films architecture: a camera whose reels turn on their own
const stupendastic = {
  height: 6,
  still(b) {
    [[-0.9, 0.7, 0.24, -0.2], [0.9, 0.7, -0.24, -0.2], [0, -0.9, 0, 0.24]].forEach(([x, z, rz, rx]) => {
      b(x, -0.1, z, 0.2, 2.5, 0.2, '#3a4044', { rz: -rz, rx });
    });
    b(0, 2.1, 0, 0.7, 0.3, 0.7, '#50585c');
    b(0, 2.4, 0, 2.7, 1.5, 1.3, '#2c3236');
    b(0, 2.5, 0.68, 2.3, 1.1, 0.08, '#3a4247');
    b(-0.8, 3.3, 0.74, 0.24, 0.24, 0.1, '#ff4d3d', { glow: 0.9 });
    b(-1.7, 2.75, 0, 0.8, 0.8, 0.8, '#454d52');
    b(-2.2, 2.65, 0, 0.36, 1, 1, '#23282b');
    b(-2.4, 2.85, 0, 0.1, 0.6, 0.6, '#7fb2cf', { glow: 0.25 });
    b(1.55, 2.95, 0.2, 0.5, 0.5, 0.4, '#454d52');
    // Clapperboard
    b(2.3, 0, 1, 1.5, 1.05, 0.12, '#23282b', { rx: -0.16 });
    b(2.3, 1.05, 0.84, 1.5, 0.22, 0.12, '#f3f1ea', { rz: 0.22 });
    [-0.45, 0, 0.45].forEach((x) => b(2.3 + x, 1.06 + x * 0.22, 0.91, 0.2, 0.2, 0.04, '#23282b', { rz: 0.6 }));
  },
  live(b, t) {
    [[-0.72, 4.75, 0.92], [0.92, 4.6, 0.76]].forEach(([x, y, r], reel) => {
      const wheel = b.joint([x, y, 0], [0, 0, sin(t * 0.8 + reel), cos(t * 0.8 + reel)]);
      ring(10, (a) => wheel(cos(a) * r * 0.82, sin(a) * r * 0.82 - 0.17, 0, 0.5, 0.34, 0.42, '#e8743b', { rz: a + Math.PI / 2 }));
      ring(3, (a) => wheel(cos(a) * r * 0.4, sin(a) * r * 0.4 - 0.1, 0, r * 0.8, 0.2, 0.3, '#c95f2c', { rz: a }));
      wheel(0, -0.2, 0, 0.4, 0.4, 0.5, '#2c3236');
    });
  },
};

// Torre is, literally, a tower
const torre = {
  height: 7,
  still(b) {
    b(0, -0.1, 0, 4.2, 0.36, 3.2, '#4a545a');
    for (let i = 0; i < 5; i += 1) {
      const w = 2.7 - i * 0.26;
      b(0, 0.24 + i * 1.02, 0, w, 0.86, w * 0.86, i % 2 ? '#d9dfe2' : '#c8d0d4');
      b(0, 1.08 + i * 1.02, 0, w + 0.26, 0.18, w * 0.86 + 0.26, '#66737a');
      for (let k = -1; k <= 1; k += 1) {
        const lamp = (i * 3 + k * 5) % 4 !== 0;
        b(k * w * 0.29, 0.44 + i * 1.02, w * 0.43 + 0.01, w * 0.17, 0.42, 0.06, lamp ? '#d7f06a' : '#3f4a50', { glow: lamp ? 0.75 : 0 });
      }
    }
    b(0, 5.34, 0, 0.7, 0.4, 0.6, '#66737a');
    b(0, 5.68, 0, 0.14, 0.8, 0.14, '#66737a');
  },
  live(b, t) {
    const beat = Math.max(0, sin(t * 2.4));
    b(0, 6.4, 0, 0.34, 0.34, 0.34, '#d7f06a', { glow: 0.25 + beat * 0.75 });
    const climb = 0.4 + (sin(t * 0.7) * 0.5 + 0.5) * 3.7;
    b(1.62, 0.2, 0.2, 0.12, 5, 0.12, '#66737a');
    b(1.72, climb, 0.2, 0.56, 0.72, 0.6, '#e8926b');
  },
};

// AliceTrader: live candles
const alicetrader = {
  height: 6,
  still(b) {
    b(0, -0.1, 0, 6.2, 0.36, 2.2, '#22264a');
    b(0, 0.24, -0.9, 6, 0.06, 0.1, '#5a62b8', { glow: 0.5 });
    [1.6, 3, 4.4].forEach((y) => b(0, y, -0.95, 6, 0.05, 0.05, '#5a62b8', { glow: 0.3 }));
  },
  live(b, t) {
    let price = 1.2;
    for (let i = 0; i < 8; i += 1) {
      const move = sin(t * 0.55 + i * 1.15) * 0.75 + sin(t * 1.25 + i * 2.3) * 0.36 + 0.24;
      const open = price;
      price = Math.min(4.7, Math.max(0.6, price + move));
      const low = Math.min(open, price);
      const tall = Math.max(0.16, Math.abs(price - open));
      const x = -2.55 + i * 0.73;
      const hex = price >= open ? '#3ecf8e' : '#ef5b6b';
      b(x, low, 0, 0.5, tall, 0.5, hex, { glow: 0.16 });
      b(x, low - 0.32, 0, 0.1, tall + 0.64, 0.1, hex, { glow: 0.16 });
    }
  },
};

// Pelom: a cafe table with its QR menu and the bell that calls the waiter
const QR = ['1110111', '1010101', '1110011', '0011100', '1110101', '1010010', '1110111'];
const pelom = {
  height: 5,
  still(b) {
    b(0, -0.1, 0, 2, 0.24, 1.6, '#4a3a30');
    b(0, 0.1, 0, 0.4, 1.4, 0.4, '#5e4a3d');
    b(0, 1.46, 0, 5.4, 0.26, 2.7, '#d8b88f');
    b(0, 1.36, 0, 5, 0.12, 2.4, '#b8946b');
    b(-1.35, 1.72, -0.3, 2.3, 2.5, 0.2, '#fbfaf6', { rx: -0.08 });
    b(-1.35, 1.7, -0.25, 1.2, 0.16, 0.8, '#4a3a30');
    QR.forEach((line, row) => line.split('').forEach((cell, column) => {
      if (cell === '1') b(-2.16 + column * 0.27, 3.72 - row * 0.27, -0.24 + row * 0.02, 0.25, 0.25, 0.08, '#23282b');
    }));
    // Burger
    b(1.25, 1.72, 0.1, 1.5, 0.12, 1.4, '#f3f1ea');
    b(1.25, 1.82, 0.1, 1.2, 0.26, 1.1, '#d99a4e');
    b(1.25, 2.06, 0.1, 1.26, 0.22, 1.16, '#6b3d28');
    b(1.25, 2.27, 0.1, 1.34, 0.09, 1.24, '#ffc93d');
    b(1.25, 2.35, 0.1, 1.38, 0.1, 1.28, '#7cb068');
    b(1.25, 2.44, 0.1, 1.24, 0.3, 1.14, '#e2a657');
    b(1.25, 2.72, 0.1, 0.96, 0.18, 0.88, '#eab469');
    [[-0.25, 0.2], [0.2, -0.1], [0.1, 0.32], [-0.1, -0.2]].forEach(([x, z]) => b(1.25 + x, 2.89, 0.1 + z, 0.1, 0.05, 0.07, '#fdf3d8'));
  },
  live(b, t) {
    const beat = (t * 0.5) % 2;
    const shake = beat < 0.5 ? sin(t * 38) * 0.14 * (0.5 - beat) * 2 : 0;
    const bell = b.joint([0.02, 1.72, 0.75], [0, 0, sin(shake), cos(shake)]);
    bell(0, 0, 0, 0.74, 0.1, 0.74, '#3a4044');
    bell(0, 0.1, 0, 0.62, 0.24, 0.62, '#e9c45c');
    bell(0, 0.32, 0, 0.42, 0.14, 0.42, '#f3d57e');
    bell(0, 0.46, 0, 0.12, 0.12, 0.12, '#3a4044');
  },
};

// Web Minds: a browser window that builds itself
const webminds = {
  height: 6,
  still(b) {
    b(0, -0.1, 0, 3, 0.3, 1.4, '#3a4550');
    b(0, 0.1, -0.1, 0.5, 0.9, 0.4, '#4c5964');
    b(0, 0.9, 0, 5.8, 3.9, 0.3, '#eef2f5');
    b(0, 4.3, 0.04, 5.8, 0.56, 0.34, '#33404b');
    ['#ff6b5e', '#ffc04d', '#4fcf8a'].forEach((hex, i) => b(-2.55 + i * 0.36, 4.47, 0.24, 0.22, 0.22, 0.08, hex));
    b(0.7, 4.46, 0.24, 3.4, 0.26, 0.06, '#566572');
  },
  live(b, t) {
    const cycle = (t * 0.35) % 2;
    const grow = (from) => Math.min(1, Math.max(0, (cycle < 1.7 ? cycle : (2 - cycle) * 5.6) * 2.4 - from));
    const block = (x, y, w, h, hex, from) => {
      const g = grow(from);
      if (g > 0.01) b(x - (w * (1 - g)) / 2, y, 0.2, w * g, h, 0.18, hex);
    };
    block(-1.35, 2.5, 2.5, 1.4, '#7a5cf0', 0);
    block(1.45, 3.55, 2.3, 0.3, '#33404b', 0.35);
    block(1.25, 3.1, 1.9, 0.2, '#a5b2bd', 0.6);
    block(1.35, 2.75, 2.1, 0.2, '#a5b2bd', 0.8);
    block(-1.9, 1.25, 1.4, 0.95, '#ffc04d', 1.1);
    block(-0.05, 1.25, 1.4, 0.95, '#4fcf8a', 1.35);
    block(1.8, 1.25, 1.4, 0.95, '#ff6b5e', 1.6);
    const x = 0.4 + sin(t * 0.9) * 1.8;
    const y = 2.1 + cos(t * 1.2) * 0.9;
    b(x, y, 0.6, 0.24, 0.62, 0.16, '#1b2122', { rz: 0.5 });
    b(x - 0.06, y + 0.36, 0.6, 0.5, 0.24, 0.16, '#1b2122', { rz: 0.5 });
  },
};

// CafExporto: a mug big enough to need a ladder, and a sack of beans
const cafexporto = {
  height: 5,
  still(b) {
    ring(14, (a) => b(-0.5 + cos(a) * 1.75, -0.05, sin(a) * 1.4, 0.95, 0.16, 0.6, '#e9e2d6', { ry: -a + Math.PI / 2 }));
    b(-0.5, -0.05, 0, 3, 0.2, 2.3, '#f4eee4');
    ring(14, (a, i) => {
      b(-0.5 + cos(a) * 1.3, 0.14, sin(a) * 1.12, 0.64, 2.5, 0.26, i % 2 ? '#f7f3ec' : '#efe8dc', { ry: -a + Math.PI / 2 });
      b(-0.5 + cos(a) * 1.31, 0.9, sin(a) * 1.13, 0.66, 0.55, 0.28, '#b4552f', { ry: -a + Math.PI / 2 });
    });
    b(-0.5, 0.2, 0, 1.9, 2.1, 1.6, '#4a2a1a');
    b(-0.5, 2.24, 0, 1.6, 0.08, 1.34, '#6e4127');
    b(1.15, 2, 0, 0.8, 0.28, 0.34, '#efe8dc');
    b(1.5, 1, 0, 0.28, 1.2, 0.34, '#efe8dc');
    b(1.15, 0.8, 0, 0.8, 0.28, 0.34, '#efe8dc');
    b(2.8, -0.1, -0.3, 1.5, 1.7, 1.2, '#b99768');
    b(2.8, 0.4, 0.33, 0.9, 0.7, 0.06, '#8a5a36');
    b(2.8, 1.55, -0.3, 1.1, 0.34, 0.9, '#a6855a');
    [[2.1, 1], [2.6, 1.25], [3.1, 0.95], [1.7, 1.3], [3.4, 1.3]].forEach(([x, z], i) => b(x, -0.02, z, 0.36, 0.22, 0.24, i % 2 ? '#5b321d' : '#6e4127', { ry: i }));
  },
  live(b, t) {
    for (let i = 0; i < 7; i += 1) {
      const life = (t * 0.32 + i / 7) % 1;
      const size = 0.16 + sin(life * Math.PI) * 0.36;
      b(-0.5 + sin(life * 5 + i * 2) * 0.42, 2.4 + life * 2.7, cos(i * 3) * 0.3, size, size, size, '#e6edf1', { ry: life * 3, rx: i });
    }
  },
};

// Yanua is a biotechnology portfolio: a microscope and its test tubes
const yanua = {
  height: 6,
  still(b) {
    b(-0.9, -0.1, 0, 2.9, 0.42, 2, '#e7ecef');
    b(-0.9, 0.3, 0, 2.5, 0.16, 1.7, '#cfd8dd');
    b(0.1, 0.4, -0.3, 0.6, 2.7, 0.8, '#e7ecef');
    b(-0.1, 2.9, -0.2, 1.3, 0.55, 0.8, '#e7ecef');
    b(-1.05, 1.42, 0, 1.7, 0.16, 1.4, '#33404b');
    b(-1.05, 1.57, 0, 0.8, 0.05, 0.4, '#8fd6c4', { glow: 0.5 });
    b(-1.05, 0.46, 0, 0.6, 0.34, 0.6, '#ffe9a8', { glow: 0.85 });
    const tube = b.joint([-0.95, 3, 0], [0, 0, sin(-0.14), cos(-0.14)]);
    tube(0, -1.05, 0, 0.36, 0.7, 0.36, '#aeb9c0');
    tube(0, -0.4, 0, 0.62, 1.8, 0.62, '#33404b');
    tube(0, 1.35, 0, 0.44, 0.62, 0.44, '#e7ecef');
    tube(0, 1.9, 0, 0.6, 0.2, 0.6, '#23282b');
    b(0.5, 1.9, -0.3, 0.3, 0.6, 0.6, '#33404b');
    // Rack
    b(2.2, 0.86, 0, 2.2, 0.16, 0.9, '#a77e55');
    b(2.2, -0.1, 0, 2.2, 0.16, 0.9, '#a77e55');
    [1.15, 3.25].forEach((x) => b(x, -0.1, 0, 0.16, 1.1, 0.9, '#8f6a46'));
  },
  live(b, t) {
    ['#6fd3b8', '#f0318c', '#ffc04d'].forEach((hex, i) => {
      const x = 1.6 + i * 0.6;
      const level = 0.75 + sin(t * 1.2 + i * 2) * 0.16;
      b(x, 0.08, 0, 0.32, level, 0.32, hex, { glow: 0.42 });
      b(x, 0.08 + level, 0, 0.36, 1.5 - level, 0.36, '#dfe9ee');
      const rise = (t * 0.5 + i * 0.33) % 1;
      b(x, 1.7 + rise * 1.1, 0, 0.18 * (1 - rise) + 0.04, 0.18 * (1 - rise) + 0.04, 0.18 * (1 - rise) + 0.04, hex, { glow: 0.6 });
    });
  },
};

// Where it started: biotechnology
const PAIRS = [['#e8743b', '#5a8df0'], ['#6fcf97', '#f0c24b'], ['#5a8df0', '#e8743b'], ['#f0c24b', '#6fcf97']];
const helix = {
  height: 8,
  still(b) {
    b(0, -0.1, 0, 3.6, 0.36, 2.8, '#3b4a54');
    b(0, 0.24, 0, 2.8, 0.2, 2.1, '#4c5f6b');
  },
  live(b, t) {
    const turns = 14;
    for (let i = 0; i < turns; i += 1) {
      const a = i * 0.42 + t * 0.6;
      const y = 0.8 + i * 0.42;
      const x = cos(a) * 1.45;
      const z = sin(a) * 1.45;
      const [left, right] = PAIRS[(i * 7) % 4];
      b(x, y, z, 0.52, 0.42, 0.52, '#eef3f6', { ry: -a });
      b(-x, y, -z, 0.52, 0.42, 0.52, '#90afc5', { ry: -a });
      b(x * 0.45, y + 0.12, z * 0.45, 1.1, 0.18, 0.18, left, { ry: -a, glow: 0.12 });
      b(-x * 0.45, y + 0.12, -z * 0.45, 1.1, 0.18, 0.18, right, { ry: -a, glow: 0.12 });
    }
  },
};

// The end of the walk: a tent, a fire and a mailbox
const camp = {
  height: 5,
  still(b) {
    for (let i = 0; i < 9; i += 1) {
      const w = 3.1 - i * 0.33;
      b(0.7, -0.05 + i * 0.3, -0.7, w, 0.32, 2.7, i % 2 ? '#e2803a' : '#ea8d47');
      if (i < 7) b(0.7, -0.05 + i * 0.3, 0.67, Math.max(0.12, w * 0.42), 0.32, 0.06, '#3a2a22');
    }
    b(0.7, 2.6, -0.7, 0.34, 0.18, 2.9, '#f6c08e');
    // Mailbox
    b(3.1, -0.1, 1.4, 0.2, 1.5, 0.2, '#7a5b40');
    b(3.1, 1.36, 1.4, 0.72, 0.62, 1.05, '#90afc5');
    b(3.1, 1.92, 1.4, 0.56, 0.14, 1.05, '#a9c3d5');
    b(3.1, 1.46, 1.95, 0.5, 0.42, 0.04, '#5f7f96');
    // The log he sits on
    b(-3.7, -0.08, 4.1, 1.9, 0.56, 0.6, '#7a5b40');
    b(-3.7, 0.4, 4.1, 1.8, 0.12, 0.5, '#8f6d4e');
    // Fire ring
    ring(8, (a) => b(-1.6 + cos(a) * 0.62, -0.08, 3.1 + sin(a) * 0.5, 0.34, 0.26, 0.3, '#7c868b', { ry: a }));
    b(-1.6, 0, 3.1, 0.95, 0.18, 0.2, '#5e4332', { ry: 0.6 });
    b(-1.6, 0.08, 3.1, 0.95, 0.18, 0.2, '#6d5038', { ry: -0.7 });
  },
  live(b, t, { mail }) {
    ring(6, (a, i) => {
      const life = (t * 1.3 + i / 6) % 1;
      const size = (1 - life) * 0.42;
      b(-1.6 + cos(a) * 0.2 * (1 - life), 0.2 + life * 1.15, 3.1 + sin(a) * 0.14, size, size * 1.3, size, life < 0.4 ? '#ffd35c' : '#ff7a2f', { glow: 1, ry: life * 4 });
    });
    const flag = b.joint([3.5, 1.5, 1.2], [sin(-0.7 * (1 - mail)), 0, 0, cos(-0.7 * (1 - mail))]);
    flag(0, 0, 0, 0.07, 0.75, 0.1, '#c0392f');
    flag(0, 0.5, 0.18, 0.07, 0.28, 0.4, '#d94a3d');
    // Stars
    for (let i = 0; i < 16; i += 1) {
      const x = -9 + ((i * 7.3) % 19);
      const y = 5 + ((i * 3.7) % 4.6);
      const size = 0.07 + Math.max(0, sin(t * 1.6 + i * 2.1)) * 0.08;
      b(x, y, -7, size, size, size, '#ffffff', { glow: 1 });
    }
  },
};

export default [
  lake, asoma, sigue, casa, concreto, stupendastic, torre,
  alicetrader, pelom, webminds, cafexporto, yanua, helix, camp,
];
