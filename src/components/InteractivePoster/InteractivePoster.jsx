import { eventConfig } from '../../config/eventConfig';
import './InteractivePoster.css';

/**
 * Precision hotspot map aligned strictly to the exact 720x1280 uploaded poster.
 * Hotspots are completely invisible by default so ZERO pixels of the poster change;
 * subtle antique-gold glow appears only on hover or keyboard focus.
 */
const HOTSPOTS = [
  {
    id: 'tagline',
    action: 'about',
    label: "NOT A WEDDING, IT'S A VIBE. — View event overview",
    style: { top: '4.2%', left: '12%', width: '76%', height: '5.5%' },
  },
  {
    id: 'hero-title',
    action: 'about',
    label: 'BAD BARAATIS — The Art of Baraati Madness (Click for event details)',
    style: { top: '9.8%', left: '8%', width: '84%', height: '33.6%' },
  },
  {
    id: 'date',
    action: 'date',
    label: '23RD JANUARY — View date and live countdown',
    style: { top: '44.2%', left: '8%', width: '41.5%', height: '9.4%' },
  },
  {
    id: 'time',
    action: 'time',
    label: '4PM ONWARDS — View event timing',
    style: { top: '44.2%', left: '50.5%', width: '41.5%', height: '9.4%' },
  },
  {
    id: 'venue-box',
    action: 'venue',
    label: 'VENUE: BOMBAY HOUSE CLUB, HINJEWADI — Open location in Google Maps',
    style: { top: '54.2%', left: '16%', width: '68%', height: '10.2%' },
  },
  {
    id: 'venue-art',
    action: 'venue',
    label: 'Bombay House Club illustration — Open location in Google Maps',
    style: { top: '64.6%', left: '7%', width: '86%', height: '14.2%' },
  },
  {
    id: 'dance-floor',
    action: 'dance-floor',
    label: 'DANCE FLOOR — View experience details',
    style: { top: '79.2%', left: '8%', width: '27.4%', height: '8.6%' },
  },
  {
    id: 'photobooth',
    action: 'photobooth',
    label: 'PHOTOBOOTH — Snap flash preview and view details',
    style: { top: '79.2%', left: '36.3%', width: '27.4%', height: '8.6%' },
  },
  {
    id: 'fun-games',
    action: 'fun-games',
    label: 'FUN GAMES — View experience details',
    style: { top: '79.2%', left: '64.6%', width: '27.4%', height: '8.6%' },
  },
  {
    id: 'tickets',
    action: 'tickets',
    label: 'GET TICKETS ON district (www.district.in) — Open ticket booking',
    style: { top: '88.3%', left: '14%', width: '72%', height: '9.6%' },
  },
];

export default function InteractivePoster({ onAction, finaleGlow }) {
  return (
    <main
      className={`poster-stage ${finaleGlow ? 'poster-stage--finale' : ''}`}
      aria-label="BAD BARAATIS Interactive Poster"
    >
      <div className="poster-canvas">
        <img
          src={eventConfig.poster.src}
          alt={eventConfig.poster.alt}
          width="720"
          height="1280"
          className="poster-canvas__img"
          draggable="false"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
        />

        {/* Invisible precision clickable regions mapped over every poster element */}
        {HOTSPOTS.map((spot) => (
          <button
            key={spot.id}
            type="button"
            className="poster-hotspot"
            style={spot.style}
            aria-label={spot.label}
            title={spot.label}
            onClick={() => onAction(spot.action)}
          />
        ))}
      </div>
    </main>
  );
}
