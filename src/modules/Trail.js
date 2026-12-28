import { useEffect, useRef } from 'react';
import trail from '../scene/trail';
import data from '../data/projects';
import { sectionTop } from '../utils/scroll';
import poster from '../images/trail.webp';
import '../stylesheets/Trail.css';

const DESKTOP = '(min-width: 1124px)';
const SLATE = [42, 49, 50];
const PAPER = [245, 245, 245];

// Where the page is, as a point on the walk: 0 is the lake (photo), 1 to 11
// the projects, 12 the DNA helix (about) and 13 the camp (contact)
const measurePage = () => {
  const works = document.getElementById('works');
  const stage = works.querySelector('.works_stage');
  return {
    sheet: stage.offsetHeight,
    railEnd: sectionTop('about') - stage.offsetHeight,
    works: sectionTop('works'),
    about: sectionTop('about'),
    contact: sectionTop('contact'),
    rail: works.querySelector('.works_viewport'),
  };
};

const placeOnTrail = (page) => {
  const y = window.scrollY;
  const share = (from, to) => Math.min(1, Math.max(0, (y - from) / Math.max(1, to - from)));
  const arrive = share(page.works - page.sheet, page.works);
  const pinned = page.railEnd - page.works > 2;
  // Without scroll timelines the rail is swiped sideways instead
  const slack = page.rail.scrollWidth - page.rail.clientWidth;
  const along = pinned
    ? share(page.works, page.railEnd)
    : page.rail.scrollLeft / Math.max(1, slack);
  // Leaving the projects takes him past the ones that were not swiped to
  const leave = share(page.railEnd, page.about);
  return arrive + Math.max(along, leave) * (data.length - 1)
    + leave + share(page.contact - page.sheet, page.contact);
};

const Trail = () => {
  const hero = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let scene = null;
    let cleanup = () => {};
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const begin = ({ default: createScene }) => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.className = 'trail_canvas';
      hero.current.appendChild(canvas);
      scene = createScene({ canvas, reduced });
      if (!scene) { canvas.remove(); return; } // no WebGL: the poster stays
      trail.scene = scene;
      scene.show(trail.topic);

      const desktop = window.matchMedia(DESKTOP);
      const homes = {
        hero: { host: hero.current, slot: document.querySelector('.main .trail_slot'), background: SLATE },
        works: { host: document.querySelector('.works_trail'), slot: document.querySelector('.works_trail'), background: PAPER },
        about: { host: document.querySelector('.about_trail'), slot: document.querySelector('.about_trail'), background: SLATE },
      };
      // The last project stays drawn on its sheet while he walks on the next one
      const trace = document.createElement('canvas');
      trace.className = 'trail_canvas trail_trace';
      let page = measurePage();
      let home = null;
      let queued = 0;

      // On phones the hero slides away, so the walk moves from sheet to sheet
      const whichHome = (y) => {
        if (desktop.matches || y < page.works - page.sheet) return 'hero';
        return y <= page.railEnd + 1 ? 'works' : 'about';
      };
      const settle = () => {
        queued = 0;
        const y = window.scrollY;
        const next = whichHome(y);
        if (next !== home) {
          home = next;
          homes[home].host.appendChild(canvas);
          scene.sitIn(homes[home].slot, homes[home].background);
          if (home === 'about') {
            scene.postcard(trace, PAPER, data.length);
            homes.works.host.appendChild(trace);
          } else trace.remove();
        }
        scene.walkTo(placeOnTrail(page));
        // Beside the dark about sheet the world has no edge to end at
        hero.current.classList.toggle('is-joined', y > page.about - page.sheet / 2
          && y < page.contact - page.sheet / 2);
        const seen = desktop.matches || y < page.contact;
        if (seen && !document.hidden) scene.start(); else scene.stop();
      };
      const queue = () => { if (!queued) queued = requestAnimationFrame(settle); };
      // The world fades out just under its slot, before it reaches the headline
      const setFloor = () => {
        const { offsetTop, offsetHeight } = homes.hero.slot;
        hero.current.style.setProperty('--floor', `${offsetTop + offsetHeight}px`);
      };
      const onResize = () => {
        page = measurePage();
        scene.redraw();
        queue();
      };

      const onMove = (event) => scene.point(event.clientX, event.clientY);
      const onLeave = () => scene.leave();
      const onDown = (event) => {
        scene.point(event.clientX, event.clientY);
        scene.grab(event.clientX);
      };
      const onUp = () => scene.release();
      const onTouchEnd = (event) => { if (event.pointerType !== 'mouse') scene.leave(); };

      const slots = Object.values(homes).map((place) => place.slot);
      slots.forEach((slot) => slot.addEventListener('pointerdown', onDown));
      page.rail.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', onResize);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointerup', onTouchEnd);
      window.addEventListener('pointercancel', onUp);
      document.documentElement.addEventListener('pointerleave', onLeave);
      document.addEventListener('visibilitychange', settle);
      canvas.addEventListener('webglcontextlost', () => {
        scene.stop();
        canvas.remove();
        hero.current?.classList.remove('is-live');
        trail.scene = null;
      });
      // The headline wraps differently in each language, and the slot with it
      const resized = new ResizeObserver(() => { setFloor(); scene.redraw(); });
      resized.observe(homes.hero.slot);
      settle();
      requestAnimationFrame(() => hero.current?.classList.add('is-live'));

      cleanup = () => {
        cancelAnimationFrame(queued);
        resized.disconnect();
        slots.forEach((slot) => slot.removeEventListener('pointerdown', onDown));
        page.rail.removeEventListener('scroll', queue);
        window.removeEventListener('scroll', queue);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointerup', onTouchEnd);
        window.removeEventListener('pointercancel', onUp);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        document.removeEventListener('visibilitychange', settle);
        trail.scene = null;
        scene.destroy();
        canvas.remove();
        trace.remove();
      };
    };

    // Text and links come first; the walk loads once the browser has a moment
    const load = () => import('../scene').then(begin).catch(() => {});
    const wait = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 1200 })
      : window.setTimeout(load, 250);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(wait);
      window.clearTimeout(wait);
      cleanup();
    };
  }, []);

  return (
    <div className="trail" ref={hero} aria-hidden="true">
      <img className="trail_poster" src={poster} alt="" width="1100" height="646" decoding="async" />
    </div>
  );
};

export default Trail;
