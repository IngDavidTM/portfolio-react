import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { useTranslation } from '../context/LanguageContext';
import LanguageSwitch from './LanguageSwitch';
import '../stylesheets/Main.css';
import Menu from './Menu';
import Trail from './Trail';
import { scrollToSection } from '../utils/scroll';
import profile from '../data/profile';

const { links, resume } = profile;

const Main = () => {
  const [menu, setMenu] = useState(false);
  const { t, language } = useTranslation();
  const resumeHref = resume[language] || resume.en;
  const navCopy = t('nav');
  const mainCopy = t('main');

  // On phones the floating controls sit over each sheet's title, so they
  // slip away while scrolling down and come back on any scroll up
  const [navHidden, setNavHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - lastY) < 6) return;
        setNavHidden(y > lastY && y > 80);
        lastY = y;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Closing without choosing gives the focus back to the button that opened it
  const toggle = useRef(null);
  const closeMenu = useCallback(() => {
    setMenu(false);
    toggle.current?.focus({ preventScroll: true });
  }, []);
  const goTo = (id) => {
    scrollToSection(id);
    setMenu(false);
  };

  return (
    <>
      <nav className={navHidden && !menu ? 'is-hidden' : undefined}>
        <div className="nav_controls">
          <button
            ref={toggle}
            type="button"
            aria-label={menu ? t('menu.closeAria') : navCopy.openMenu}
            aria-expanded={menu}
            aria-controls="menu"
            className="btn_icon is-primary on-dark nav_toggle"
            onClick={() => setMenu(!menu)}
          >
            <span className="nav_bars" aria-hidden="true" />
          </button>
          <LanguageSwitch />
        </div>
        <ul className="nav_list">
          <li><button type="button" className="nav_works" onClick={() => goTo('works')}>{navCopy.works}</button></li>
          <li><button type="button" className="nav_about" onClick={() => goTo('about')}>{navCopy.about}</button></li>
          <li><button type="button" className="nav_contact" onClick={() => goTo('contact')}>{navCopy.contact}</button></li>
        </ul>
      </nav>
      <Menu open={menu} onClose={closeMenu} goTo={goTo} resumeHref={resumeHref} />
      <section className="main">
        <Trail />
        <div className="trail_slot" aria-hidden="true" />
        <header>
          <h1>
            <span className="line"><span>{mainCopy.headline.line1}</span></span>
            <span className="line line_soft"><span>{mainCopy.headline.line2}</span></span>
          </h1>
          <p className="main_lede">{mainCopy.description}</p>
        </header>
        <div className="main_footer">
          <a
            href="#contact"
            className="btn is-primary on-dark"
            onClick={(event) => { event.preventDefault(); goTo('contact'); }}
          >
            <span>{mainCopy.cta}</span>
            <FontAwesomeIcon icon={faArrowRight} />
          </a>
          <ul className="main_links">
            {links.map((link) => (
              <li key={link.label}>
                <a className="link" href={link.href} target="_blank" rel="noreferrer">{link.label}</a>
              </li>
            ))}
            <li>
              <a className="link" href={resumeHref} target="_blank" rel="noreferrer">{mainCopy.social.resumeLink}</a>
            </li>
          </ul>
        </div>
      </section>

    </>
  );
};

export default Main;
