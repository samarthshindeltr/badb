import { useEffect, useRef } from 'react';
import { Calendar, ExternalLink, Instagram, Mail, MapPin, Ticket } from 'lucide-react';
import { createGoldenDust } from '../../animations/particleEffects';
import { eventConfig } from '../../config/eventConfig';
import OrnamentalDivider from '../OrnamentalDivider/OrnamentalDivider';
import './Footer.css';

export default function Footer({ onBookClick, onNavigate }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    return createGoldenDust(canvasRef.current, { count: 36 });
  }, []);

  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <canvas ref={canvasRef} className="footer__particles" aria-hidden="true" />
      <div className="footer__top-border" aria-hidden="true" />

      <div className="container footer__container">
        <div className="footer__grid">
          {/* Brand Column */}
          <div className="footer__brand">
            <h2 className="footer__title">{eventConfig.brand.name}</h2>
            <p className="footer__subtitle">{eventConfig.brand.subtitle}</p>
            <p className="footer__tagline">{eventConfig.brand.tagline}</p>
            <button type="button" className="btn-gold footer__cta" onClick={onBookClick}>
              <Ticket size={16} aria-hidden="true" />
              <span>Book Now</span>
            </button>
          </div>

          {/* Event Details Column */}
          <div className="footer__col">
            <h3 className="footer__col-heading">Event Info</h3>
            <ul className="footer__info-list">
              <li>
                <Calendar size={16} aria-hidden="true" />
                <span>{eventConfig.schedule.dateDisplay} • {eventConfig.schedule.timeDisplay}</span>
              </li>
              <li>
                <MapPin size={16} aria-hidden="true" />
                <span>{eventConfig.venue.fullDisplay}</span>
              </li>
            </ul>
            <div className="footer__quick-links">
              <a href="#home" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>Home</a>
              <a href="#event-details" onClick={(e) => { e.preventDefault(); onNavigate('event-details'); }}>Details</a>
              <a href="#experiences" onClick={(e) => { e.preventDefault(); onNavigate('experiences'); }}>Experiences</a>
              <a href="#tickets" onClick={(e) => { e.preventDefault(); onNavigate('tickets'); }}>Tickets</a>
              <a href="#venue" onClick={(e) => { e.preventDefault(); onNavigate('venue'); }}>Venue</a>
              <a href="#faqs" onClick={(e) => { e.preventDefault(); onNavigate('faqs'); }}>FAQs</a>
            </div>
          </div>

          {/* Configurable Links / Placeholders Column */}
          <div className="footer__col">
            <h3 className="footer__col-heading">Connect &amp; Tickets</h3>
            <ul className="footer__placeholder-list">
              <li>
                <ExternalLink size={16} aria-hidden="true" />
                {eventConfig.links.districtUrl ? (
                  <a href={eventConfig.links.districtUrl} target="_blank" rel="noopener noreferrer">
                    {eventConfig.links.districtLabel}
                  </a>
                ) : (
                  <span>District Ticket Link — Placeholder</span>
                )}
              </li>
              <li>
                <Instagram size={16} aria-hidden="true" />
                {eventConfig.links.instagramUrl ? (
                  <a href={eventConfig.links.instagramUrl} target="_blank" rel="noopener noreferrer">
                    {eventConfig.links.instagramHandle}
                  </a>
                ) : (
                  <span>Instagram — {eventConfig.links.instagramHandle}</span>
                )}
              </li>
              <li>
                <Mail size={16} aria-hidden="true" />
                {eventConfig.links.contactEmail ? (
                  <a href={`mailto:${eventConfig.links.contactEmail}`}>
                    {eventConfig.links.contactEmail}
                  </a>
                ) : (
                  <span>{eventConfig.links.contactNote}</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        <OrnamentalDivider tone="gold" />

        <div className="footer__bottom">
          <p>© {currentYear} {eventConfig.brand.name}. All rights reserved.</p>
          <p className="footer__bottom-note">
            Frontend demonstration build — update placeholders in src/config/eventConfig.js.
          </p>
        </div>
      </div>
    </footer>
  );
}
