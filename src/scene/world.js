/* eslint-disable no-mixed-operators, max-len, object-curly-newline */
import {
  child, clamp, quat, random,
} from './math';
import { brush } from './boxes';
import places from './landmarks';
import topics from './topics';

// A small round planet. The walker stays on top and the ground turns under him.
export const STOPS = 14;
export const RADIUS = 34;
export const STEP = (Math.PI * 2) / STOPS; // angle between two stops
export const PATH_Z = 1.3;

// The skill groups share the stop of the helix and take turns there, so there
// are more landmarks than stops. A box knows its landmark by index.
export const ABOUT = 12;
export const landmarks = [...places, ...topics];
export const stopOf = (landmark) => (landmark < STOPS ? landmark : ABOUT);
// Landmark for each skill group: the topics, then the helix
export const TOPICS = [...topics.map((_, i) => STOPS + i), ABOUT];
export const GROUND = landmarks.length; // index of everything that is always built

// Landmarks stand a little ahead of where the walker stops, behind the path
export const LANDMARK_AHEAD = 3.7;
const LANDMARK_Z = -3.1;

// The tangent frame on the surface at a given angle
export const surface = (angle, z = 0) => ({
  p: [Math.sin(angle) * RADIUS, Math.cos(angle) * RADIUS, z],
  q: quat([0, 0, 1], -angle),
});

export const landmarkFrame = (stop) => surface(stop * STEP + LANDMARK_AHEAD / RADIUS, LANDMARK_Z);

const GRASS = ['#7f9152', '#8a9a57', '#97a25c', '#748a4f', '#a5a562'];
const PATH = ['#b39a78', '#a98f6d', '#bca381'];
const STONE = ['#8f989c', '#7c868b', '#a2a9ab'];
const STRAW = ['#c9b877', '#b8ab69', '#d4c48a'];

const nearStop = (angle, stop) => {
  let distance = angle - stop * STEP;
  distance -= Math.round(distance / (Math.PI * 2)) * Math.PI * 2;
  return distance * RADIUS;
};

export const buildWorld = (boxes) => {
  const next = random(20260228);
  const pick = (list) => list[Math.floor(next() * list.length)];

  // ---- Ground: a crust of tiles, with a path, and a lake by the first stop ----
  const columns = 142;
  const tile = (Math.PI * 2 * RADIUS) / columns;
  const rows = [];
  for (let z = 3.4; z > -8; z -= tile) rows.push(z);

  for (let c = 0; c < columns; c += 1) {
    const angle = (c / columns) * Math.PI * 2;
    const fromLake = nearStop(angle, 0) - 2.4;
    rows.forEach((z, row) => {
      const onPath = Math.abs(z - PATH_Z) < tile * 0.75;
      const shore = (fromLake / 8.6) ** 2 + ((z + 5.4) / 4.3) ** 2;
      const draw = brush(boxes, surface(angle, z), GROUND);
      if (shore < 1) {
        draw(0, -0.9, 0, tile * 1.02, 0.66, tile * 1.02, '#4d86a8', { glow: -1 });
        return;
      }
      const bump = onPath ? 0 : next() * 0.16;
      const top = shore < 1.35 ? pick(STONE) : pick(GRASS);
      draw(0, -0.8 + bump, 0, tile, 0.8, tile, onPath ? pick(PATH) : top);
      // Bare earth under the front edge
      if (row === 0) {
        const drop = 0.45 + next() * 0.6;
        draw(0, -0.8 - drop, -0.1, tile * 0.98, drop, tile * 0.9, next() > 0.5 ? '#5f4c3d' : '#6b5645');
      }
    });
  }

  // ---- Mountains: stepped peaks in two rows, higher around the lake ----
  const peaks = (count, z, low, high, wide, slopes, tops, snow) => {
    for (let i = 0; i < count; i += 1) {
      const angle = ((i + (next() - 0.5) * 0.7) / count) * Math.PI * 2;
      const lakeside = clamp(1.3 - Math.abs(nearStop(angle, 0) - 3) / 13);
      const height = low + next() * (high - low) + lakeside * 1.5;
      const width = wide * (0.75 + next() * 0.5) + lakeside * 1.5;
      const draw = brush(boxes, surface(angle, z - next() * 1.4), GROUND);
      const steps = Math.max(3, Math.round(height / 0.85));
      const turn = (next() - 0.5) * 0.9;
      const white = height > snow;
      for (let k = 0; k < steps; k += 1) {
        const up = k / steps;
        const w = width * (1 - up) ** 1.15 + 0.35;
        const hex = white && up > 0.62 ? '#e8eff3' : pick(up > 0.45 ? tops : slopes);
        draw((next() - 0.5) * 0.3, up * height - 0.9 * (k ? 0 : 1), 0, w, height / steps + (k ? 0.02 : 0.92), w * 0.62, hex, { ry: turn });
      }
    }
  };
  peaks(40, -9.2, 1, 2.7, 5.2, ['#5f7d58', '#688560', '#587451'], ['#6d8a66', '#76926d'], 99);
  peaks(30, -13, 3, 6.4, 8.6, ['#546f76', '#5c787f', '#4f6970'], ['#64828d', '#6f8d99', '#7c98a4'], 6.6);

  // ---- Paramo: tussock grass, frailejones and stones ----
  const clearOfLandmarks = (angle, z) => {
    if (z > -0.4) return true;
    for (let stop = 1; stop < STOPS; stop += 1) {
      if (Math.abs(nearStop(angle, stop) - LANDMARK_AHEAD) < 4) return false;
    }
    return Math.abs(nearStop(angle, 0) - 2.4) > 9;
  };
  const scatter = (count, place) => {
    for (let i = 0; i < count; i += 1) {
      const angle = next() * Math.PI * 2;
      const front = next() > 0.62;
      const z = front ? 2.9 + next() * 0.7 : -0.5 - next() * 6.6;
      if (clearOfLandmarks(angle, z)) place(brush(boxes, surface(angle, z), GROUND), front);
    }
  };
  scatter(230, (draw, front) => {
    const tall = front ? 0.45 : 0.85;
    for (let blade = 0; blade < 4; blade += 1) {
      draw((next() - 0.5) * 0.4, -0.05, (next() - 0.5) * 0.3, 0.09, tall * (0.6 + next() * 0.6), 0.09, pick(STRAW), {
        rz: (next() - 0.5) * 0.9, rx: (next() - 0.5) * 0.6,
      });
    }
  });
  scatter(64, (draw, front) => {
    const size = (front ? 0.35 : 0.6) * (0.6 + next());
    draw(0, -0.1, 0, size * 1.4, size, size * 1.1, pick(STONE), { ry: next() * 3 });
  });
  // Frailejon, the plant of the northern Andes: a woolly trunk and a rosette
  scatter(46, (draw, front) => {
    if (front) return;
    const tall = 0.9 + next() * 1.5;
    draw(0, 0, 0, 0.42, tall, 0.42, '#6d5a47');
    for (let leaf = 0; leaf < 8; leaf += 1) {
      const around = (leaf / 8) * Math.PI * 2;
      draw(Math.cos(around) * 0.42, tall - 0.02, Math.sin(around) * 0.42, 0.95, 0.13, 0.26, leaf % 2 ? '#a9b88c' : '#c0caa2', {
        ry: -around, rz: 0.5,
      });
    }
    draw(0, tall + 0.05, 0, 0.4, 0.42, 0.4, '#d9cf8d');
  });

  // ---- Clouds ----
  for (let i = 0; i < 17; i += 1) {
    const angle = (i / 17) * Math.PI * 2 + next() * 0.2;
    const frame = surface(angle, -9 - next() * 3);
    const draw = brush(boxes, child(frame, [0, 5.6 + next() * 1.3, 0]), GROUND);
    draw(0, 0, 0, 2.6 + next(), 0.6, 1, '#dfe7ec');
    draw(-0.4 + next() * 0.8, 0.4, 0, 1.4, 0.6, 0.9, '#eef3f6');
  }

  // ---- Landmarks ----
  landmarks.forEach((landmark, index) => {
    if (landmark.still) landmark.still(brush(boxes, landmarkFrame(stopOf(index)), index, landmark.height));
  });
};

// Instances sorted around the planet, so a frame only draws the visible slice
export const sortAround = (data, stride) => {
  const items = [];
  for (let i = 0; i < data.length; i += stride) {
    let angle = Math.atan2(data[i], data[i + 1]);
    if (angle < 0) angle += Math.PI * 2;
    items.push({ angle, at: i });
  }
  items.sort((a, b) => a.angle - b.angle);
  const sorted = new Float32Array(data.length);
  items.forEach(({ at }, index) => {
    for (let k = 0; k < stride; k += 1) sorted[index * stride + k] = data[at + k];
  });
  return { sorted, angles: items.map((item) => item.angle) };
};

const lowerBound = (list, value) => {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (list[mid] < value) lo = mid + 1; else hi = mid;
  }
  return lo;
};

export const visibleRanges = (angles, centre, half) => {
  const full = Math.PI * 2;
  const reach = clamp(half, 0, Math.PI);
  const from = (((centre - reach) % full) + full) % full;
  const to = from + reach * 2;
  const first = lowerBound(angles, from);
  if (to <= full) return [[first, lowerBound(angles, to) - first]];
  return [[first, angles.length - first], [0, lowerBound(angles, to - full)]];
};
