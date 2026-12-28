import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from '../context/LanguageContext';
import profile from '../data/profile';
import '../stylesheets/Menu.css';

const SECTIONS = ['works', 'about', 'contact'];

// Phone navigation: a sheet that comes down with a curved edge. It stays in
// the page while closed so it can also leave with an animation.
const Menu = ({
  open, onClose, goTo, resumeHref,
}) => {
  const { t } = useTranslation();
  const navCopy = t('nav');
  const first = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    // Focus waits for the sheet to become visible
    const focus = setTimeout(() => first.current?.focus({ preventScroll: true }), 60);
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(focus);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <div className={`menu${open ? ' is-open' : ''}`} id="menu" aria-hidden={!open}>
      <button type="button" className="menu_veil" aria-label={t('menu.closeAria')} tabIndex={-1} onClick={onClose} />
      <div className="menu_sheet">
        <ul className="menu_sections">
          {SECTIONS.map((id, index) => (
            <li key={id} style={{ '--i': index }}>
              <button type="button" ref={index === 0 ? first : undefined} onClick={() => goTo(id)}>
                <span>{navCopy[id]}</span>
                <FontAwesomeIcon icon={faArrowRight} />
              </button>
            </li>
          ))}
        </ul>
        <ul className="menu_links">
          {profile.links.map((link) => (
            <li key={link.label}>
              <a className="link" href={link.href} target="_blank" rel="noreferrer">{link.label}</a>
            </li>
          ))}
          <li>
            <a className="link" href={resumeHref} target="_blank" rel="noreferrer">{t('main.social.resumeLink')}</a>
          </li>
        </ul>
      </div>
    </div>
  );
};

Menu.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  goTo: PropTypes.func.isRequired,
  resumeHref: PropTypes.string.isRequired,
};

export default Menu;
