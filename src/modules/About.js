import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../context/LanguageContext';
import { scrollToTop, sectionTop } from '../utils/scroll';
import skillGroups from '../data/skills';
import trail from '../scene/trail';
import '../stylesheets/About.css';

// Vertical scroll spent on each group, in viewport heights
const SCROLL_PER_GROUP = 0.36;
const COUNT = skillGroups.length;

// Extra height the section has while its sheet stays pinned; none without
// scroll timelines or with reduced motion, and then the rows only take clicks
const pinnedDistance = (section) => section.offsetHeight - section.firstElementChild.offsetHeight;

const About = () => {
  const { t } = useTranslation();
  const copy = t('about');
  const section = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => { trail.show(active); }, [active]);

  useEffect(() => {
    // The contact sheet is timed off how long this one stays pinned
    document.documentElement.style.setProperty('--m', (COUNT * SCROLL_PER_GROUP).toFixed(2));

    let frame = 0;
    const read = () => {
      frame = 0;
      const extra = pinnedDistance(section.current);
      if (extra <= 2) return;
      const along = (window.scrollY - sectionTop('about')) / extra;
      setActive(Math.min(COUNT - 1, Math.max(0, Math.floor(along * COUNT))));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    window.addEventListener('scroll', onScroll, { passive: true });
    read();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const open = (index) => {
    const extra = pinnedDistance(section.current);
    if (extra <= 2) {
      setActive(index);
      return;
    }
    scrollToTop(sectionTop('about') + (extra * (index + 0.5)) / COUNT);
  };

  return (
    <section className="about" id="about" ref={section}>
      <div className="about_stage">
        {/* On phones the walk continues here after the projects */}
        <div className="walk_slot about_trail" aria-hidden="true" />
        <div className="about_intro">
          <h2>{copy.title}</h2>
          <p>{copy.paragraph}</p>
        </div>
        <ul className="topics">
          {skillGroups.map((group, index) => (
            <li key={group.key} className={`topic${index === active ? ' is-open' : ''}`}>
              <h3>
                <button
                  type="button"
                  aria-expanded={index === active}
                  aria-controls={`topic-${group.key}`}
                  onClick={() => open(index)}
                >
                  {copy.skills[group.key]}
                </button>
              </h3>
              <div className="topic_body" id={`topic-${group.key}`}>
                <div>
                  <p>{copy.proof[group.key]}</p>
                  <p className="topic_items">{group.items.join(', ')}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default About;
