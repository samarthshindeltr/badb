import { Calendar, Clock, MapPin, Ticket } from 'lucide-react';
import { eventConfig } from '../../config/eventConfig';
import Countdown from '../Countdown/Countdown';
import OrnamentalDivider from '../OrnamentalDivider/OrnamentalDivider';
import './EventDetails.css';

export default function EventDetails({ onBookClick }) {
  const cards = [
    {
      id: 'date',
      label: 'The Date',
      value: eventConfig.schedule.dateDisplay,
      sub: `Configured year: ${eventConfig.schedule.eventYear} (editable)`,
      Icon: Calendar,
    },
    {
      id: 'time',
      label: 'The Time',
      value: eventConfig.schedule.timeDisplay,
      sub: 'Arrive early, stay loud.',
      Icon: Clock,
    },
    {
      id: 'venue',
      label: 'The Venue',
      value: eventConfig.venue.name,
      sub: eventConfig.venue.area,
      Icon: MapPin,
    },
  ];

  return (
    <section id="event-details" className="section event-details">
      <div className="container">
        <header className="section-header gs-reveal">
          <span className="section-kicker">{eventConfig.brand.subtitle}</span>
          <h2 className="section-title">Welcome to the Baraat!</h2>
          <OrnamentalDivider tone="maroon" />
          <p className="section-subtitle">
            <strong>{eventConfig.brand.name}</strong> — {eventConfig.brand.tagline}
          </p>
        </header>

        <div className="event-details__grid">
          {cards.map(({ id, label, value, sub, Icon }) => (
            <article key={id} className="ornate-card event-details__card gs-reveal-card">
              <div className="event-details__icon-ring" aria-hidden="true">
                <Icon size={26} strokeWidth={1.8} />
              </div>
              <p className="event-details__card-label">{label}</p>
              <h3 className="event-details__card-value">{value}</h3>
              <p className="event-details__card-sub">{sub}</p>
            </article>
          ))}
        </div>

        <div className="event-details__countdown-wrap gs-reveal">
          <Countdown />
        </div>

        <div className="event-details__cta-row gs-reveal">
          <button type="button" className="btn-royal" onClick={onBookClick}>
            <Ticket size={17} aria-hidden="true" />
            <span>Reserve Your Spot</span>
          </button>
          <span className="event-details__district-badge">
            {eventConfig.links.districtLabel}
          </span>
        </div>
      </div>
    </section>
  );
}
