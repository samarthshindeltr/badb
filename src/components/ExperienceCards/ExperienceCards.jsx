import { useEffect, useState } from 'react';
import { ArrowRight, Camera, Dices, Music, X } from 'lucide-react';
import { eventConfig } from '../../config/eventConfig';
import OrnamentalDivider from '../OrnamentalDivider/OrnamentalDivider';
import './ExperienceCards.css';

const ICON_MAP = {
  music: Music,
  camera: Camera,
  dices: Dices,
};

export default function ExperienceCards({ onBookClick }) {
  const [selectedExp, setSelectedExp] = useState(null);
  const [flashing, setFlashing] = useState(false);

  useEffect(() => {
    if (!selectedExp) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setSelectedExp(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedExp]);

  function triggerCameraFlash() {
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 420);
  }

  function handleOpenDetails(exp) {
    if (exp.id === 'photobooth') {
      triggerCameraFlash();
    }
    setSelectedExp(exp);
  }

  return (
    <section id="experiences" className="section experiences">
      {/* Camera flash overlay exclusively triggered by Photobooth interaction */}
      <div
        className={`camera-flash-overlay ${flashing ? 'camera-flash-overlay--active' : ''}`}
        aria-hidden="true"
      />

      <div className="container">
        <header className="section-header gs-reveal">
          <span className="section-kicker">Confirmed Poster Highlights</span>
          <h2 className="section-title">What&apos;s the Vibe?</h2>
          <OrnamentalDivider tone="maroon" />
          <p className="section-subtitle">
            Three signature baraati experiences straight from the official poster.
          </p>
        </header>

        <div className="experiences__grid">
          {eventConfig.experiences.map((exp) => {
            const Icon = ICON_MAP[exp.icon] || Music;
            return (
              <article
                key={exp.id}
                className={`ornate-card experience-card experience-card--${exp.id} gs-reveal-card`}
                onClick={() => handleOpenDetails(exp)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenDetails(exp);
                  }
                }}
                aria-label={`View details for ${exp.title}`}
              >
                <span className="experience-card__badge">{exp.badge}</span>

                <div className="experience-card__icon-wrap" aria-hidden="true">
                  <Icon size={34} strokeWidth={1.7} />
                </div>

                <h3 className="experience-card__title">{exp.title}</h3>
                <OrnamentalDivider tone="gold" compact />
                <p className="experience-card__desc">{exp.shortDescription}</p>

                <div className="experience-card__footer">
                  <span className="experience-card__action">
                    <span>{exp.id === 'photobooth' ? 'Snap & View Details' : 'View Details'}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Interactive Experience Detail Modal */}
      {selectedExp && (
        <div
          className="exp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exp-modal-title"
          onClick={() => setSelectedExp(null)}
        >
          <div
            className="exp-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="exp-modal__close"
              onClick={() => setSelectedExp(null)}
              aria-label="Close details modal"
            >
              <X size={20} />
            </button>

            <span className="exp-modal__badge">{selectedExp.badge}</span>
            <h3 id="exp-modal-title" className="exp-modal__title">
              {selectedExp.title}
            </h3>
            <OrnamentalDivider tone="gold" compact />

            <p className="exp-modal__lead">{selectedExp.shortDescription}</p>

            <ul className="exp-modal__list">
              {selectedExp.details.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>

            <p className="exp-modal__note">{selectedExp.note}</p>

            <div className="exp-modal__actions">
              {selectedExp.id === 'photobooth' && (
                <button
                  type="button"
                  className="btn-outline-maroon"
                  onClick={triggerCameraFlash}
                >
                  <Camera size={16} aria-hidden="true" />
                  <span>Test Flash</span>
                </button>
              )}
              <button
                type="button"
                className="btn-royal"
                onClick={() => {
                  setSelectedExp(null);
                  onBookClick();
                }}
              >
                <span>Get Your Tickets</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
