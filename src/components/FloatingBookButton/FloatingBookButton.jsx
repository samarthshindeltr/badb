import { Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import './FloatingBookButton.css';

export default function FloatingBookButton({ onBookClick, activeSection }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 340);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const hideOnBooking = activeSection === 'tickets';

  return (
    <button
      type="button"
      onClick={onBookClick}
      className={`floating-book-btn ${visible && !hideOnBooking ? 'floating-book-btn--visible' : ''}`}
      aria-label="Book your tickets now"
    >
      <Ticket size={18} aria-hidden="true" />
      <span>Book Now</span>
    </button>
  );
}
