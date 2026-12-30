import { useCallback, useEffect, useRef, useState } from 'react';
import FireworksCanvas from './components/FireworksCanvas/FireworksCanvas';
import InteractivePoster from './components/InteractivePoster/InteractivePoster';
import PosterModal from './components/PosterModal/PosterModal';
import PosterTopBar from './components/PosterTopBar/PosterTopBar';
import { eventConfig } from './config/eventConfig';

export default function App() {
  const fireworksRef = useRef(null);
  const openingFiredRef = useRef(false);
  const finaleFiredRef = useRef(false);

  const [activeModal, setActiveModal] = useState(null);
  const [flashing, setFlashing] = useState(false);
  const [finaleGlow, setFinaleGlow] = useState(false);

  // FIREWORK 1: Golden & royal maroon 3D rocket ONCE when the website opens
  useEffect(() => {
    if (openingFiredRef.current) return undefined;
    const timer = window.setTimeout(() => {
      if (openingFiredRef.current) return;
      openingFiredRef.current = true;
      fireworksRef.current?.triggerOpeningShow();
    }, 260);
    return () => window.clearTimeout(timer);
  }, []);

  // FIREWORK 2: Massive electric-blue 3D explosion ONCE when user reaches the absolute bottom
  useEffect(() => {
    function checkAbsoluteBottom() {
      if (finaleFiredRef.current) return;
      const scrollBottom = window.scrollY + window.innerHeight;
      const pageBottom = document.documentElement.scrollHeight;
      if (pageBottom > window.innerHeight + 60 && scrollBottom >= pageBottom - 36) {
        finaleFiredRef.current = true;
        fireworksRef.current?.triggerFinaleShow();
        window.removeEventListener('scroll', checkAbsoluteBottom);
      }
    }

    window.addEventListener('scroll', checkAbsoluteBottom, { passive: true });
    return () => window.removeEventListener('scroll', checkAbsoluteBottom);
  }, []);

  const triggerFlash = useCallback(() => {
    setFlashing(true);
    window.setTimeout(() => setFlashing(false), 420);
  }, []);

  const openVenueLocation = useCallback(() => {
    if (eventConfig.venue.mapsUrl) {
      window.open(eventConfig.venue.mapsUrl, '_blank', 'noopener,noreferrer');
    } else {
      setActiveModal('venue');
    }
  }, []);

  const handlePosterAction = useCallback(
    (action) => {
      // Clicking BOMBAY HOUSE CLUB / HINJEWADI opens Google Maps directly
      if (action === 'venue') {
        openVenueLocation();
        return;
      }
      if (action === 'photobooth') {
        triggerFlash();
      }
      setActiveModal(action);
    },
    [openVenueLocation, triggerFlash],
  );

  const handleFinalePeak = useCallback(() => {
    setFinaleGlow(true);
  }, []);

  return (
    <div className="app-shell">
      {/* Slim vintage top menu bar with Location and Book Ticket button */}
      <PosterTopBar
        onBookClick={() => setActiveModal('tickets')}
        onLocationClick={openVenueLocation}
      />

      {/* Real-time 3D WebGL fireworks layer (non-blocking, ONLY 2 one-time shows) */}
      <FireworksCanvas ref={fireworksRef} onFinalePeak={handleFinalePeak} />

      {/* Camera flash exclusively triggered by clicking PHOTOBOOTH on the poster */}
      <div
        className={`camera-flash-overlay ${flashing ? 'camera-flash-overlay--active' : ''}`}
        aria-hidden="true"
      />

      {/* The ENTIRE website interface IS the exact uploaded poster */}
      <InteractivePoster
        onAction={handlePosterAction}
        finaleGlow={finaleGlow}
      />

      {/* Vintage poster-matched modals opened by clicking elements on the poster */}
      <PosterModal
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onOpenModal={(next) => {
          if (next === 'photobooth') triggerFlash();
          setActiveModal(next);
        }}
        onFlash={triggerFlash}
      />
    </div>
  );
}
