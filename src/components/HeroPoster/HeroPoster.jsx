import { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ExternalLink,
  Info,
  MapPin,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { eventConfig } from '../../config/eventConfig';
import './HeroPoster.css';

/**
 * The EXACT uploaded BAD BARAATIS poster IS the homepage.
 * No redesigned hero banner, no replacement heading, no cropping, no stretching.
 * All 6 interactive buttons sit cleanly below the poster so zero artwork is covered.
 */
export default function HeroPoster({ onBookClick, onNavigate }) {
  const [mapNotice, setMapNotice] = useState(false);

  function handleGetDirections() {
    if (eventConfig.venue.mapsUrl) {
      window.open(eventConfig.venue.mapsUrl, '_blank', 'noopener,noreferrer');
    } else {
      setMapNotice((open) => !open);
    }
  }

  return (
    <section
      id="home"
      className="hero-poster"
      aria-label="BAD BARAATIS Official Poster Homepage"
    >
      <div className="hero-poster__wrap">
        {/* Exact unmodified uploaded poster — full 720:1280 portrait ratio preserved */}
        <figure className="hero-poster__figure">
            <img
              src={eventConfig.poster.src}
              alt={eventConfig.poster.alt}
              width="720"
              height="1280"
              className="hero-poster__image"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
            />
        </figure>

        {/* Interactive Controls Directly Below the Poster (never covering artwork) */}
        <nav className="hero-poster__controls" aria-label="Quick poster actions">
          <button
            type="button"
            className="btn-royal hero-poster__primary-btn"
            onClick={onBookClick}
          >
            <Ticket size={18} aria-hidden="true" />
            <span>Book Now</span>
          </button>

          <div className="hero-poster__secondary-grid">
            <button
              type="button"
              className="hero-poster__action-btn"
              onClick={() => onNavigate('event-details')}
            >
              <Calendar size={15} aria-hidden="true" />
              <span>View Event Details</span>
            </button>

            <button
              type="button"
              className="hero-poster__action-btn"
              onClick={() => onNavigate('experiences')}
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>Explore Experiences</span>
            </button>

            <button
              type="button"
              className="hero-poster__action-btn"
              onClick={() => onNavigate('venue')}
            >
              <MapPin size={15} aria-hidden="true" />
              <span>View Venue</span>
            </button>

            <button
              type="button"
              className="hero-poster__action-btn"
              onClick={handleGetDirections}
            >
              <ExternalLink size={15} aria-hidden="true" />
              <span>Get Directions</span>
            </button>

            <button
              type="button"
              className="hero-poster__action-btn hero-poster__action-btn--accent"
              onClick={onBookClick}
            >
              <Ticket size={15} aria-hidden="true" />
              <span>Select Tickets</span>
            </button>
          </div>

          {mapNotice && !eventConfig.venue.mapsUrl && (
            <div className="hero-poster__map-notice" role="status">
              <Info size={15} aria-hidden="true" />
              <span>
                Venue map destination URL is not configured yet. Add the verified Google Maps link to{' '}
                <code>eventConfig.venue.mapsUrl</code> in <code>src/config/eventConfig.js</code>.
              </span>
            </div>
          )}

          <button
            type="button"
            className="hero-poster__scroll-cue"
            onClick={() => onNavigate('event-details')}
            aria-label="Scroll down to event details"
          >
            <span>Scroll to explore</span>
            <ChevronDown size={18} aria-hidden="true" />
          </button>
        </nav>
      </div>
    </section>
  );
}
