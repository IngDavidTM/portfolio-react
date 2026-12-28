import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';

// The card leans towards the pointer, as if held from behind
const tilt = (event) => {
  if (event.pointerType !== 'mouse') return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--px', ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
  card.style.setProperty('--py', ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
};

const settle = (event) => {
  event.currentTarget.style.setProperty('--px', 0);
  event.currentTarget.style.setProperty('--py', 0);
};

const WorkCard = (work) => {
  const {
    image, srcSet, title, tags, onOpen, onFocus,
  } = work;
  return (
    <button
      type="button"
      className="work_card"
      onClick={onOpen}
      onPointerMove={tilt}
      onPointerLeave={settle}
      onFocus={(event) => {
        // Only keyboard focus should move the rail; a click opens the sheet instead
        if (event.currentTarget.matches(':focus-visible')) onFocus();
      }}
    >
      <span className="work_card_frame">
        <span className="work_card_bar" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <img
          src={image}
          srcSet={srcSet}
          sizes="(min-width: 1124px) 560px, (min-width: 768px) 600px, 80vw"
          width="1840"
          height="968"
          alt=""
          loading="lazy"
          decoding="async"
        />
      </span>
      <span className="work_card_meta">
        <span className="work_card_title">{title}</span>
        <span className="btn_icon goes-out" aria-hidden="true">
          <FontAwesomeIcon icon={faArrowRight} />
        </span>
      </span>
      <span className="work_card_tags">
        {tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </span>
    </button>
  );
};

export default WorkCard;
