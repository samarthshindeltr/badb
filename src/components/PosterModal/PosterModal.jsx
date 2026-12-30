import { useEffect } from 'react';
import {
  Calendar,
  Camera,
  Clock,
  Download,
  ExternalLink,
  Info,
  MapPin,
  Ticket,
  X,
} from 'lucide-react';
import { eventConfig, getEventTargetDate } from '../../config/eventConfig';
import Countdown from '../Countdown/Countdown';
import OrnamentalDivider from '../OrnamentalDivider/OrnamentalDivider';
import TicketBooking from '../TicketBooking/TicketBooking';
import './PosterModal.css';

function downloadCalendarFile() {
  const start = getEventTargetDate();
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const toIcs = (d) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BAD BARAATIS//Event//EN',
    'BEGIN:VEVENT',
    `DTSTART:${toIcs(start)}`,
    `DTEND:${toIcs(end)}`,
    `SUMMARY:${eventConfig.brand.name} — ${eventConfig.brand.subtitle}`,
    `LOCATION:${eventConfig.venue.fullDisplay}`,
    `DESCRIPTION:${eventConfig.brand.tagline} | Dance Floor, Photobooth, Fun Games. ${eventConfig.links.districtLabel} (${eventConfig.links.districtDisplay})`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'bad-baraatis.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function PosterModal({
  activeModal,
  onClose,
  onOpenModal,
  onFlash,
}) {
  useEffect(() => {
    if (!activeModal) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        // Let the inner TicketBooking demo modal close first when stacked
        if (document.querySelector('.tickets__demo-modal')) return;
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeModal, onClose]);

  if (!activeModal) return null;

  const isWide = activeModal === 'tickets';
  const experience = eventConfig.experiences.find((e) => e.id === activeModal);

  return (
    <div
      className="poster-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Event details"
      onClick={onClose}
    >
      <div
        className={`poster-modal ${isWide ? 'poster-modal--wide' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="poster-modal__close"
          onClick={onClose}
          aria-label="Close popup"
        >
          <X size={20} />
        </button>

        {/* ABOUT / TITLE HOTSPOT */}
        {activeModal === 'about' && (
          <div className="poster-modal__body">
            <p className="poster-modal__kicker">{eventConfig.brand.tagline}</p>
            <h2 className="poster-modal__title">{eventConfig.brand.name}</h2>
            <p className="poster-modal__subtitle">{eventConfig.brand.subtitle}</p>
            <OrnamentalDivider tone="gold" compact />

            <div className="poster-modal__facts">
              <div>
                <Calendar size={16} aria-hidden="true" />
                <span>{eventConfig.schedule.dateDisplay}</span>
              </div>
              <div>
                <Clock size={16} aria-hidden="true" />
                <span>{eventConfig.schedule.timeDisplay}</span>
              </div>
              <div>
                <MapPin size={16} aria-hidden="true" />
                <span>{eventConfig.venue.fullDisplay}</span>
              </div>
            </div>

            <p className="poster-modal__text">
              Featured highlights: <strong>Dance Floor</strong>, <strong>Photobooth</strong>, and{' '}
              <strong>Fun Games</strong>. Click any section directly on the poster to explore.
            </p>

            <div className="poster-modal__actions">
              <button
                type="button"
                className="btn-royal"
                onClick={() => onOpenModal('tickets')}
              >
                <Ticket size={16} aria-hidden="true" />
                <span>Get Tickets</span>
              </button>
              <button
                type="button"
                className="btn-outline-maroon"
                onClick={() => onOpenModal('venue')}
              >
                <MapPin size={15} aria-hidden="true" />
                <span>Venue</span>
              </button>
            </div>
          </div>
        )}

        {/* DATE & LIVE COUNTDOWN */}
        {activeModal === 'date' && (
          <div className="poster-modal__body">
            <p className="poster-modal__kicker">Save the Date</p>
            <h2 className="poster-modal__title">{eventConfig.schedule.dateDisplay}</h2>
            <p className="poster-modal__subtitle">{eventConfig.schedule.timeDisplay}</p>
            <OrnamentalDivider tone="gold" compact />

            <Countdown />

            <div className="poster-modal__actions">
              <button
                type="button"
                className="btn-outline-maroon"
                onClick={downloadCalendarFile}
              >
                <Download size={15} aria-hidden="true" />
                <span>Add to Calendar</span>
              </button>
              <button
                type="button"
                className="btn-royal"
                onClick={() => onOpenModal('tickets')}
              >
                <Ticket size={16} aria-hidden="true" />
                <span>Book Tickets</span>
              </button>
            </div>
          </div>
        )}

        {/* TIME */}
        {activeModal === 'time' && (
          <div className="poster-modal__body">
            <p className="poster-modal__kicker">Event Timing</p>
            <h2 className="poster-modal__title">{eventConfig.schedule.timeDisplay}</h2>
            <p className="poster-modal__subtitle">{eventConfig.schedule.dateDisplay}</p>
            <OrnamentalDivider tone="gold" compact />
            <p className="poster-modal__text">
              Doors and baraati madness begin at <strong>4 PM onwards</strong> on{' '}
              <strong>23rd January</strong> at <strong>{eventConfig.venue.fullDisplay}</strong>.
            </p>
            <div className="poster-modal__actions">
              <button
                type="button"
                className="btn-royal"
                onClick={() => onOpenModal('tickets')}
              >
                <Ticket size={16} aria-hidden="true" />
                <span>Book Tickets</span>
              </button>
              <button
                type="button"
                className="btn-outline-maroon"
                onClick={downloadCalendarFile}
              >
                <Download size={15} aria-hidden="true" />
                <span>Add to Calendar</span>
              </button>
            </div>
          </div>
        )}

        {/* VENUE */}
        {activeModal === 'venue' && (
          <div className="poster-modal__body">
            <p className="poster-modal__kicker">Venue</p>
            <h2 className="poster-modal__title">{eventConfig.venue.name}</h2>
            <p className="poster-modal__subtitle">{eventConfig.venue.area}</p>
            <OrnamentalDivider tone="gold" compact />

            <p className="poster-modal__text">
              {eventConfig.venue.address || eventConfig.venue.description}
            </p>

            {!eventConfig.venue.mapsUrl && (
              <div className="poster-modal__notice" role="status">
                <Info size={16} aria-hidden="true" />
                <span>
                  Exact Google Maps link is not configured yet. Add the verified destination URL
                  to <code>eventConfig.venue.mapsUrl</code> in <code>src/config/eventConfig.js</code>.
                </span>
              </div>
            )}

            <div className="poster-modal__actions">
              {eventConfig.venue.mapsUrl && (
                <a
                  href={eventConfig.venue.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-maroon"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
              )}
              <button
                type="button"
                className="btn-royal"
                onClick={() => onOpenModal('tickets')}
              >
                <Ticket size={16} aria-hidden="true" />
                <span>Get Tickets</span>
              </button>
            </div>
          </div>
        )}

        {/* EXPERIENCES: DANCE FLOOR / PHOTOBOOTH / FUN GAMES */}
        {experience && (
          <div className="poster-modal__body">
            <p className="poster-modal__kicker">{experience.badge}</p>
            <h2 className="poster-modal__title">{experience.title}</h2>
            <OrnamentalDivider tone="gold" compact />
            <p className="poster-modal__text">{experience.shortDescription}</p>

            <ul className="poster-modal__list">
              {experience.details.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>

            <p className="poster-modal__note">{experience.note}</p>

            <div className="poster-modal__actions">
              {experience.id === 'photobooth' && (
                <button
                  type="button"
                  className="btn-outline-maroon"
                  onClick={onFlash}
                >
                  <Camera size={16} aria-hidden="true" />
                  <span>Flash Again</span>
                </button>
              )}
              <button
                type="button"
                className="btn-royal"
                onClick={() => onOpenModal('tickets')}
              >
                <Ticket size={16} aria-hidden="true" />
                <span>Get Tickets</span>
              </button>
            </div>
          </div>
        )}

        {/* TICKET BOOKING (full interactive frontend booking flow inside modal!) */}
        {activeModal === 'tickets' && (
          <div className="poster-modal__tickets">
            <div className="poster-modal__district-bar">
              <span>Official ticket partner printed on poster:</span>
              <a
                href={eventConfig.links.districtUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="poster-modal__district-link"
              >
                <span>{eventConfig.links.districtDisplay}</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
            <TicketBooking />
          </div>
        )}
      </div>
    </div>
  );
}
