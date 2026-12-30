import { Ticket } from 'lucide-react';
import { eventConfig } from '../../config/eventConfig';
import OrnamentalDivider from '../OrnamentalDivider/OrnamentalDivider';
import './GrandFinale.css';

/**
 * Final climax booking section sitting at the very end of the page.
 * Revealed cinematically by the single electric-blue 3D finale firework
 * when the visitor reaches the absolute bottom. No replay button.
 */
export default function GrandFinale({ illuminated, onBookClick }) {
  return (
    <section
      id="finale"
      className={`section finale ${illuminated ? 'finale--illuminated' : ''}`}
      aria-label="Final Booking Call to Action"
    >
      <div className="finale__electric-aura" aria-hidden="true" />

      <div className="container finale__container">
        <div className="finale__frame">
          <span className="finale__corner finale__corner--tl" aria-hidden="true" />
          <span className="finale__corner finale__corner--tr" aria-hidden="true" />
          <span className="finale__corner finale__corner--bl" aria-hidden="true" />
          <span className="finale__corner finale__corner--br" aria-hidden="true" />

          <p className="finale__kicker">{eventConfig.brand.name}</p>

          <h2 className="finale__headline">
            THE NIGHT IS YOURS.
            <br />
            THE MADNESS IS OURS.
          </h2>

          <OrnamentalDivider tone={illuminated ? 'electric' : 'gold'} />

          <p className="finale__subheadline">READY TO JOIN THE BARAAT?</p>

          <div className="finale__cta-wrap">
            <button
              type="button"
              className="finale__cta-btn"
              onClick={onBookClick}
            >
              <Ticket size={22} aria-hidden="true" />
              <span>Book Now</span>
            </button>
          </div>

          <OrnamentalDivider tone="gold" compact />
          <p className="finale__tagline">{eventConfig.brand.tagline}</p>
        </div>
      </div>
    </section>
  );
}
