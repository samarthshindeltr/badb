import { useEffect, useState } from 'react';
import { Menu, Ticket, X } from 'lucide-react';
import { eventConfig } from '../../config/eventConfig';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'event-details', label: 'Event Details' },
  { id: 'experiences', label: 'Experiences' },
  { id: 'tickets', label: 'Tickets' },
  { id: 'venue', label: 'Venue' },
  { id: 'faqs', label: 'FAQs' },
];

export default function Navbar({ activeSection, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 36);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  function handleNavClick(e, targetId) {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(targetId);
  }

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner">
        <a
          href="#home"
          className="navbar__brand"
          onClick={(e) => handleNavClick(e, 'home')}
          aria-label="BAD BARAATIS Home"
        >
          <span className="navbar__monogram" aria-hidden="true">
            {eventConfig.brand.shortMonogram}
          </span>
          <span className="navbar__brand-text">
            <span className="navbar__brand-name">{eventConfig.brand.name}</span>
            <span className="navbar__brand-sub">{eventConfig.schedule.dateDisplay}</span>
          </span>
        </a>

        <nav className="navbar__desktop" aria-label="Primary navigation">
          <ul className="navbar__links">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`navbar__link ${activeSection === item.id ? 'navbar__link--active' : ''}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="navbar__cta btn-royal"
            onClick={() => onNavigate('tickets')}
          >
            <Ticket size={15} aria-hidden="true" />
            <span>Book Now</span>
          </button>
        </nav>

        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        id="mobile-nav-drawer"
        className={`navbar__mobile ${menuOpen ? 'navbar__mobile--open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <ul className="navbar__mobile-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                tabIndex={menuOpen ? 0 : -1}
                className={`navbar__mobile-link ${activeSection === item.id ? 'navbar__mobile-link--active' : ''}`}
                onClick={(e) => handleNavClick(e, item.id)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          tabIndex={menuOpen ? 0 : -1}
          className="btn-royal navbar__mobile-cta"
          onClick={() => {
            setMenuOpen(false);
            onNavigate('tickets');
          }}
        >
          <Ticket size={16} aria-hidden="true" />
          <span>Book Now</span>
        </button>
      </div>
    </header>
  );
}
