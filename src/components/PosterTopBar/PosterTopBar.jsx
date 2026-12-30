import { MapPin, Ticket } from 'lucide-react';
import { eventConfig } from '../../config/eventConfig';
import './PosterTopBar.css';

/**
 * Slim vintage cream-and-maroon top menu bar matching the exact poster palette.
 * Sits cleanly above the poster (zero overlap) with quick Location and Book Ticket actions.
 */
export default function PosterTopBar({ onBookClick, onLocationClick }) {
  function scrollToTop(e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <header className="poster-topbar" aria-label="Quick menu bar">
      <div className="poster-topbar__inner">
        <a
          href="#top"
          className="poster-topbar__brand"
          onClick={scrollToTop}
          aria-label="BAD BARAATIS — Scroll to top"
        >
          <span className="poster-topbar__monogram" aria-hidden="true">
            {eventConfig.brand.shortMonogram}
          </span>
          <span className="poster-topbar__name">{eventConfig.brand.name}</span>
        </a>

        <nav className="poster-topbar__actions" aria-label="Menu actions">
          <button
            type="button"
            className="poster-topbar__link-btn"
            onClick={onLocationClick}
            title={`Open ${eventConfig.venue.fullDisplay} in Google Maps`}
          >
            <MapPin size={15} aria-hidden="true" />
            <span>Location</span>
          </button>

          <button
            type="button"
            className="poster-topbar__book-btn"
            onClick={onBookClick}
          >
            <Ticket size={15} aria-hidden="true" />
            <span>Book Ticket</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
