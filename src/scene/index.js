/* eslint-disable no-mixed-operators, max-len, no-param-reassign */
import {
  basis, clamp, damp, multiply, normalize, orthographic, perspective, smooth, view,
} from './math';
import { brush, createBoxes, STRIDE } from './boxes';
import createRenderer from './gl';
import {
  ABOUT, buildWorld, GROUND, LANDMARK_AHEAD, landmarkFrame, landmarks, RADIUS, sortAround, STEP,
  stopOf, STOPS, TOPICS, visibleRanges,
} from './world';
import drawWalker from './walker';

const DISTANCE = 36; // camera to the walker
const TARGET = [1.5, 2.75, -0.8];
const TALL = 8.7; // units that fit in the height of the slot
const WIDE = 12.5; // and at least in its width
const LAST = STOPS - 1;
const SUN = normalize([-0.55, 1, 0.8]);
const linear = (rgb) => rgb.map((v) => (v / 255) ** 2.2);

/*
 * The walk. `slot` is the empty box in the layout where the scene should sit;
 * the canvas is larger than it, so blocks can fly past its edges.
 *
 * `position` runs from 0 (the lake) to 13 (the camp) and the page sets it from
 * the scroll. Everything else here is how he gets there.
 */
const createScene = ({ canvas, reduced = false, onReady }) => {
  const renderer = createRenderer(canvas);
  if (!renderer) return null;

  const world = createBoxes();
  buildWorld(world);
  const { sorted, angles } = sortAround(world.data, STRIDE);
  renderer.setStill(sorted);
  const moving = createBoxes();

  let slot = null;
  let haze = [0.02, 0.03, 0.032];
  let wanted = 0; // where the scroll says he should be
  let topic = 0; // skill group shown at the about stop
  let position = 0;
  let speed = 0;
  let facing = Math.PI; // starts with his back turned, as in the photo
  let phase = 0;
  let stride = 0;
  let jumpAt = -10;
  let cheerAt = -10;
  let mail = 0;
  let posted = false;
  let talkUntil = -1;
  let talk = 0;
  let wave = 0;
  let sit = 0;
  let poke = 0;
  let orbit = 0;
  let orbitSpeed = 0;
  let dragging = null;
  let scattered = -1; // landmark that was just tapped
  let scatterAt = -10;
  let night = 0;
  let restless = 0; // time of the last interaction, to slow down when idle
  const pointer = {
    x: 0, y: 0, inside: false, ex: 0, ey: 0,
  };
  const look = { x: 0, y: 0 };
  const built = new Float32Array(GROUND + 1);
  built[GROUND] = 1;

  let time = 0;
  let last = 0;
  let request = 0;
  let running = false;
  let density = Math.min(window.devicePixelRatio || 1, 1.75);
  const pace = {
    frames: 0, time: 0, before: 0, settled: false,
  };
  let skipped = false;
  const size = {
    w: 0, h: 0, slotX: 0, slotY: 0, slotW: 1, slotH: 1,
  };

  const measure = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    // The sheets scale as they recede, so sizes come from layout, not the rect
    const scale = box.width / canvas.offsetWidth || 1;
    const target = slot ? slot.getBoundingClientRect() : box;
    size.w = canvas.offsetWidth;
    size.h = canvas.offsetHeight;
    size.slotX = (target.left - box.left) / scale;
    size.slotY = (target.top - box.top) / scale;
    size.slotW = target.width / scale;
    size.slotH = target.height / scale;
    const w = Math.round(size.w * density);
    const h = Math.round(size.h * density);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const step = (dt) => {
    // ---- Walking ----
    const target = wanted;
    const before = position;
    if (reduced) position = target;
    else {
      position = damp(position, target, 5.5, dt);
      if (Math.abs(target - position) < 0.0006) position = target;
    }
    const travelled = (position - before) * STEP * RADIUS;
    speed = dt > 0 ? damp(speed, travelled / dt, 14, dt) : 0;
    const fast = Math.abs(speed);
    stride = damp(stride, clamp(fast / 7, 0, 1) + clamp((fast - 14) / 30, 0, 1), 10, dt);
    // Legs keep up with the ground until that would look silly
    phase += clamp(travelled * 1.35, -22 * dt, 22 * dt);

    if (reduced) { speed = 0; stride = 0; phase = 0; }

    const walking = !reduced && fast > 0.5;
    const atCamp = smooth(12.75, 12.98, position);
    const greeting = time > 1.1 && time < 4.6;
    let turn;
    if (walking) turn = speed > 0 ? Math.PI / 2 : -Math.PI / 2;
    else if (time < talkUntil) turn = 0.3;
    else if (position < 0.35) turn = time < 1.1 && !reduced ? Math.PI : 0.1;
    else if (atCamp > 0.5) turn = 0.35;
    else turn = 0.62;
    if (time > 0.9 || reduced) facing = reduced ? turn : damp(facing, turn, walking ? 11 : 6, dt);

    sit = damp(sit, !walking && atCamp > 0.9 && time - cheerAt > 2.4 ? 1 : 0, 7, dt);
    wave = damp(wave, greeting && position < 0.35 && !walking ? 1 : 0, 8, dt);
    talk = damp(talk, time < talkUntil && !walking && !reduced ? 1 : 0, 9, dt);
    mail = damp(mail, posted ? 1 : 0, 6, dt);
    night = damp(night, atCamp, reduced ? 100 : 2.2, dt);

    // ---- Landmarks build as he approaches and come apart behind him ----
    landmarks.forEach((_, index) => {
      const stop = stopOf(index);
      let away = Math.abs(position - stop);
      away = Math.min(away, STOPS - away);
      let open = stop === 0 ? 1 : 1 - smooth(0.42, 0.95, away);
      if (stop === LAST && position < 1) open = 0;
      if (stop === ABOUT && index !== TOPICS[topic]) open = 0;
      if (index === scattered) {
        const since = time - scatterAt;
        if (since < 1.3) open *= since < 0.16 ? 1 - since * 3 : 0.52 + smooth(0.16, 1.3, since) * 0.48;
      }
      built[index] = reduced ? open : damp(built[index], open, stop === ABOUT ? 4.5 : 7, dt);
    });

    // ---- Pointer ----
    pointer.ex = damp(pointer.ex, pointer.x, 6, dt);
    pointer.ey = damp(pointer.ey, pointer.y, 6, dt);
    poke = damp(poke, pointer.inside && !reduced ? 1 : 0, 8, dt);
    if (!dragging) {
      orbitSpeed = damp(orbitSpeed, 0, 3, dt);
      orbit = damp(orbit + orbitSpeed * dt, 0, 1.1, dt);
    }
    const watch = walking ? 0 : 1;
    const idle = pointer.inside ? pointer.ex * 0.75 : Math.sin(time * 0.45) * 0.22;
    look.x = damp(look.x, watch * clamp(idle - facing * 0.45, -0.95, 0.95), 7, dt);
    look.y = damp(look.y, watch * (pointer.inside ? clamp(-pointer.ey * 0.35, -0.35, 0.35) : 0), 7, dt);
  };

  const camera = () => {
    const units = Math.min(size.slotH / TALL, size.slotW / WIDE);
    const yaw = orbit + (reduced ? 0 : pointer.ex * 0.06) - 0.06;
    const pitch = 0.17 + (reduced ? 0 : pointer.ey * 0.025);
    const eye = [
      TARGET[0] + Math.sin(yaw) * Math.cos(pitch) * DISTANCE,
      TARGET[1] + Math.sin(pitch) * DISTANCE,
      TARGET[2] + Math.cos(yaw) * Math.cos(pitch) * DISTANCE,
    ];
    const axes = basis(eye, TARGET);
    const fx = (2 * units * DISTANCE) / size.w;
    const fy = (2 * units * DISTANCE) / size.h;
    const cx = ((size.slotX + size.slotW / 2) / size.w) * 2 - 1;
    const cy = 1 - ((size.slotY + size.slotH / 2) / size.h) * 2;
    return {
      units,
      eye,
      axes,
      fx,
      fy,
      cx,
      cy,
      matrix: multiply(perspective(fx, fy, cx, cy, 8, 90), view(eye, axes)),
    };
  };

  const light = () => {
    const target = [1.5, 2, -2];
    const eye = target.map((v, i) => v + SUN[i] * 30);
    return multiply(orthographic(14.5, 5, 60), view(eye, basis(eye, target)));
  };
  const lightMatrix = light();

  const paint = () => {
    measure();
    if (!size.w || !size.h) return;
    const lens = camera();
    const { right, up, back } = lens.axes;
    const px = (pointer.ex - lens.cx) / lens.fx;
    const py = (pointer.ey - lens.cy) / lens.fy;
    const ray = normalize([0, 1, 2].map((i) => right[i] * px + up[i] * py - back[i]));

    moving.clear();
    landmarks.forEach((landmark, index) => {
      if (!landmark.live || built[index] < 0.02) return;
      const stop = stopOf(index);
      let away = Math.abs(position - stop);
      away = Math.min(away, STOPS - away);
      if (away > 1.1) return;
      landmark.live(brush(moving, landmarkFrame(stop), index, landmark.height), time, { mail });
    });
    const inJump = clamp((time - jumpAt) / 0.62);
    const cheer = 1 - smooth(1.6, 2.2, time - cheerAt);
    const hop = time - cheerAt < 1.8 ? Math.abs(Math.sin((time - cheerAt) * 5.2)) * 0.9 : 0;
    const angle = position * STEP;
    drawWalker(moving, {
      angle,
      facing,
      stride,
      phase,
      time: reduced ? 1.2 : time,
      sit,
      wave: reduced && position < 0.35 ? 1 : wave,
      talk,
      jump: Math.max(inJump < 1 ? Math.sin(inJump * Math.PI) * 1.5 : 0, hop),
      cheer: time - cheerAt < 2.4 ? cheer : 0,
      lookX: look.x,
      lookY: look.y,
    });
    renderer.setMoving(moving.data);

    const campX = Math.sin((LAST - position) * STEP) * RADIUS + LANDMARK_AHEAD - 1.6;
    const reach = (size.w / lens.units) * 0.62 + 5;
    renderer.render({
      camera: lens.matrix,
      light: lightMatrix,
      eye: lens.eye,
      ray,
      turn: angle,
      radius: RADIUS,
      time: reduced ? 0 : time,
      poke,
      built,
      sun: SUN,
      haze,
      night: night * 0.9,
      fire: [campX, 0.9, 0.6],
      flame: built[LAST] * (0.85 + Math.sin(time * 11) * 0.08 + Math.sin(time * 17.3) * 0.07),
    }, visibleRanges(angles, angle + 1.5 / RADIUS, reach / RADIUS));
  };

  const busy = () => time - restless < 1.5 || Math.abs(speed) > 0.05
    || Math.abs(wanted - position) > 0.001 || dragging || time < talkUntil + 1 || time < 5
    || time - cheerAt < 3 || time - scatterAt < 1.6;

  // Trade sharpness for smoothness on machines that cannot keep up. If fewer
  // pixels do not help (a 30 Hz screen, a throttled tab), give them back.
  const adapt = (elapsed) => {
    if (pace.settled || elapsed > 0.25) return;
    pace.frames += 1;
    pace.time += elapsed;
    if (pace.frames < 45) return;
    const average = pace.time / pace.frames;
    pace.frames = 0;
    pace.time = 0;
    if (pace.before) {
      if (average > pace.before * 0.88) {
        density /= 0.7;
        pace.settled = true;
        return;
      }
      pace.before = 0;
    }
    if (average > 0.024 && density > 0.8) {
      pace.before = average;
      density *= 0.7;
    }
  };

  const frame = (now) => {
    request = requestAnimationFrame(frame);
    // Nothing going on: half the frames are enough to breathe
    if (!busy() && !skipped) { skipped = true; return; }
    const usual = skipped ? 2 : 1;
    skipped = false;
    const elapsed = (now - last) / 1000;
    last = now;
    const dt = Math.min(0.05, elapsed);
    time += dt;
    step(dt);
    paint();
    adapt(elapsed / usual);
  };

  // With reduced motion there is no loop: each change draws a single still frame
  const still = () => {
    if (!reduced || !running) return;
    time = 10;
    step(1);
    paint();
  };

  const touch = () => { restless = time; };

  const api = {
    start() {
      if (running) return;
      running = true;
      if (reduced) still();
      else {
        last = performance.now();
        request = requestAnimationFrame(frame);
      }
      if (onReady) onReady();
    },
    stop() {
      running = false;
      cancelAnimationFrame(request);
    },
    // Move the canvas's attention to another empty box of the layout
    sitIn(element, background) {
      slot = element;
      haze = linear(background);
      still();
    },
    walkTo(value) {
      wanted = clamp(value, 0, LAST);
      touch();
      still();
    },
    // Swap the landmark at the about stop; he turns and tells you about it
    show(index) {
      if (index === topic) return;
      topic = index;
      talkUntil = time + 1.5;
      touch();
      still();
    },
    // Draws one stop on a 2D canvas, for a sheet he has already walked out of
    postcard(copy, background, stop) {
      const kept = {
        position, haze, facing, stride, built: built.slice(),
      };
      position = stop;
      haze = linear(background);
      facing = 0.62;
      stride = 0;
      built.fill(0);
      built[stop] = 1;
      built[GROUND] = 1;
      paint();
      copy.width = canvas.width;
      copy.height = canvas.height;
      copy.getContext('2d').drawImage(canvas, 0, 0);
      ({
        position, haze, facing, stride,
      } = kept);
      built.set(kept.built);
    },
    celebrate() {
      cheerAt = time;
      posted = true;
      touch();
      still();
    },
    point(clientX, clientY) {
      const box = canvas.getBoundingClientRect();
      pointer.x = ((clientX - box.left) / box.width) * 2 - 1;
      pointer.y = 1 - ((clientY - box.top) / box.height) * 2;
      pointer.inside = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1;
      if (pointer.inside) touch();
      if (dragging) {
        const delta = (clientX - dragging.x) / size.w;
        dragging.moved += Math.abs(clientX - dragging.x);
        dragging.x = clientX;
        orbitSpeed = -delta * 60;
        orbit = clamp(orbit - delta * 2.6, -0.9, 0.9);
      }
    },
    leave() { pointer.inside = false; },
    grab(clientX) { dragging = { x: clientX, moved: 0 }; },
    // Ends a drag; a tap that did not move makes him jump, or shakes the landmark
    release() {
      if (!dragging) return;
      const tapped = dragging.moved < 6;
      dragging = null;
      if (!tapped || reduced) return;
      touch();
      const walkerX = ((size.slotX + size.slotW / 2) / size.w) * 2 - 1
        - (1.5 * Math.min(size.slotH / TALL, size.slotW / WIDE) * 2) / size.w;
      const span = (4.4 * Math.min(size.slotH / TALL, size.slotW / WIDE)) / size.w;
      const stop = Math.round(position);
      if (Math.abs(pointer.x - walkerX) > span && stop > 0) {
        scattered = stop === ABOUT ? TOPICS[topic] : stop;
        scatterAt = time;
      } else jumpAt = time;
    },
    get position() { return position; },
    redraw: still,
    destroy() {
      api.stop();
      renderer.destroy();
    },
  };

  return api;
};

export default createScene;
