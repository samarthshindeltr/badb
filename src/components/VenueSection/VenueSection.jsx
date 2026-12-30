import { useState } from 'react';
import { Calendar, Clock, ExternalLink, Info, MapPin } from 'lucide-react';
import { eventConfig } from '../../config/eventConfig';
import OrnamentalDivider from '../OrnamentalDivider/OrnamentalDivider';
import './VenueSection.css';

export default function VenueSection() {
  const [noticeOpen, setNoticeOpen] = useState(false);

  function handleGetDirections() {
    if (eventConfig.venue.mapsUrl) {
      window.open(eventConfig.venue.mapsUrl, '_blank', 'noopener,noreferrer');
    } else {
      setNoticeOpen(true);
    }
  }

  return (
    <section id="venue" className="section venue">
      <div className="container">
        <header className="section-header gs-reveal">
          <span className="section-kicker">The Destination</span>
          <h2 className="section-title">{eventConfig.venue.name}</h2>
          <p className="venue__area-display">{eventConfig.venue.area}</p>
          <OrnamentalDivider tone="maroon" />
        </header>

        <div className="ornate-card venue__card gs-reveal">
          <div className="venue__visual">
            {eventConfig.venue.imageSrc ? (
              <img
                src={eventConfig.venue.imageSrc}
                alt={`${eventConfig.venue.name}, ${eventConfig.venue.area}`}
                className="venue__image"
              />
            ) : (
              <div className="venue__emblem" aria-hidden="true">
                <div className="venue__pin-orbit">
                  <MapPin size={44} strokeWidth={1.6} />
                </div>
                <p className="venue__emblem-name">{eventConfig.venue.name}</p>
                <p className="venue__emblem-area">{eventConfig.venue.area}</p>
              </div>
            )}
          </div>

          <div className="venue__info">
            <h3 className="venue__info-title">{eventConfig.venue.fullDisplay}</h3>

            <p className="venue__description">
              {eventConfig.venue.address || eventConfig.venue.description}
            </p>

            <div className="venue__meta-list">
              <div className="venue__meta-item">
                <Calendar size={18} aria-hidden="true" />
                <span>{eventConfig.schedule.dateDisplay}</span>
              </div>
              <div className="venue__meta-item">
                <Clock size={18} aria-hidden="true" />
                <span>{eventConfig.schedule.timeDisplay}</span>
              </div>
              <div className="venue__meta-item">
                <MapPin size={18} aria-hidden="true" />
                <span>{eventConfig.venue.fullDisplay}</span>
              </div>
            </div>

            <div className="venue__actions">
              <button
                type="button"
                className="btn-royal"
                onClick={handleGetDirections}
              >
                <MapPin size={17} aria-hidden="true" />
                <span>Get Directions</span>
                {eventConfig.venue.mapsUrl && <ExternalLink size={14} aria-hidden="true" />}
              </button>
            </div>

            {noticeOpen && !eventConfig.venue.mapsUrl && (
              <div className="venue__notice" role="status">
                <Info size={16} aria-hidden="true" />
                <p>
                  Map destination URL is not configured yet. Add the verified Google Maps link to{' '}
                  <code>eventConfig.venue.mapsUrl</code> in <code>src/config/eventConfig.js</code>.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
