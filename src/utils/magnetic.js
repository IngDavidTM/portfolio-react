/* eslint-disable no-param-reassign */

// The pill and round buttons lean towards a nearby mouse and spring back.
// They move with the `translate` property, so their own transforms stay intact.
const REACH = 32; // px beyond the button's edge where the pull starts
const PULL = 0.3;

const magnetic = () => {
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!mouse || reduced) return () => {};

  const moving = new Map();
  let request = 0;

  const tick = () => {
    request = 0;
    moving.forEach((s, element) => {
      s.vx = (s.vx + (s.tx - s.x) * 0.14) * 0.74;
      s.vy = (s.vy + (s.ty - s.y) * 0.14) * 0.74;
      s.x += s.vx;
      s.y += s.vy;
      const resting = !s.tx && !s.ty && Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) < 0.1;
      element.style.translate = resting ? '' : `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
      if (resting) moving.delete(element);
    });
    if (moving.size) request = requestAnimationFrame(tick);
  };

  const onMove = (event) => {
    // A button never moves while the mouse is busy with another control, and
    // where several are close together only the nearest one answers
    const control = event.target.closest?.('a, button, input, textarea');
    let nearest = null;
    let best = Infinity;
    const offsets = new Map();
    document.querySelectorAll('.btn:not(:disabled), button.btn_icon').forEach((element) => {
      const box = element.getBoundingClientRect();
      const state = moving.get(element);
      // Distance from the button at rest, not from where the pull has it
      const dx = event.clientX - (box.left + box.width / 2 - (state ? state.x : 0));
      const dy = event.clientY - (box.top + box.height / 2 - (state ? state.y : 0));
      const gap = Math.hypot(
        Math.max(0, Math.abs(dx) - box.width / 2),
        Math.max(0, Math.abs(dy) - box.height / 2),
      );
      if (gap > REACH || gap >= best || (control && control !== element)) return;
      best = gap;
      nearest = element;
      offsets.set(element, [dx, dy]);
    });

    moving.forEach((state, element) => {
      if (element === nearest) return;
      state.tx = 0;
      state.ty = 0;
    });
    if (nearest) {
      const [dx, dy] = offsets.get(nearest);
      const state = moving.get(nearest) || {
        x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0,
      };
      state.tx = dx * PULL * 0.6;
      state.ty = dy * PULL;
      moving.set(nearest, state);
    }
    if (moving.size && !request) request = requestAnimationFrame(tick);
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  return () => {
    window.removeEventListener('pointermove', onMove);
    cancelAnimationFrame(request);
  };
};

export default magnetic;
