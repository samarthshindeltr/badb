import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  Minus,
  Plus,
  Ticket,
  X,
} from 'lucide-react';
import { eventConfig, formatCurrency } from '../../config/eventConfig';
import OrnamentalDivider from '../OrnamentalDivider/OrnamentalDivider';
import './TicketBooking.css';

const INITIAL_FORM = {
  fullName: '',
  mobile: '',
  email: '',
};

function isValidPhone(raw) {
  const digits = raw.replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 12;
}

export default function TicketBooking() {
  const enabledCategories = useMemo(
    () => eventConfig.tickets.categories.filter((c) => c.enabled),
    [],
  );

  const [selectedId, setSelectedId] = useState(enabledCategories[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  useEffect(() => {
    if (!demoModalOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') setDemoModalOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [demoModalOpen]);

  const selectedTicket = enabledCategories.find((c) => c.id === selectedId) || null;
  const totalAmount = selectedTicket ? selectedTicket.price * quantity : 0;

  // Progress steps based on actual form state
  const step1Done = Boolean(selectedTicket && quantity >= 1);
  const step2Done =
    form.fullName.trim().length >= 2 &&
    isValidPhone(form.mobile) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());

  function handleSelectTicket(id) {
    setSelectedId(id);
    if (quantity < 1) setQuantity(1);
  }

  function decrementQty() {
    setQuantity((q) => Math.max(1, q - 1));
  }

  function incrementQty() {
    setQuantity((q) => Math.min(eventConfig.tickets.maxPerOrder, q + 1));
  }

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function validateForm() {
    const nextErrors = {};
    if (!selectedTicket) {
      nextErrors.ticket = 'Please select a ticket category.';
    }
    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Enter your full name (at least 2 characters).';
    }
    if (!isValidPhone(form.mobile)) {
      nextErrors.mobile = 'Enter a valid 10-digit mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;
    setDemoModalOpen(true);
  }

  function handleDistrictClick() {
    if (eventConfig.links.districtUrl) {
      window.open(eventConfig.links.districtUrl, '_blank', 'noopener,noreferrer');
    } else {
      setDemoModalOpen(true);
    }
  }

  return (
    <section id="tickets" className="section tickets">
      <div className="container">
        <header className="section-header gs-reveal">
          <span className="section-kicker">Interactive Booking Preview</span>
          <h2 className="section-title">Get Ready for the Madness</h2>
          <OrnamentalDivider tone="maroon" />
          <p className="section-subtitle">
            RESERVE YOUR SPOT AT {eventConfig.brand.name}.
          </p>
        </header>

        {/* Honest Frontend-Only Notice */}
        <div className="tickets__demo-notice gs-reveal" role="note">
          <Info size={18} aria-hidden="true" />
          <p>{eventConfig.tickets.demoBanner}</p>
        </div>

        {/* Clear Booking Progress Indicators */}
        <ol className="tickets__progress gs-reveal" aria-label="Booking progress">
          <li className={`tickets__step ${step1Done ? 'tickets__step--active' : ''}`}>
            <span className="tickets__step-num">{step1Done ? <CheckCircle2 size={16} /> : '1'}</span>
            <span className="tickets__step-text">Select Tickets</span>
          </li>
          <li className="tickets__step-connector" aria-hidden="true" />
          <li className={`tickets__step ${step2Done ? 'tickets__step--active' : step1Done ? 'tickets__step--current' : ''}`}>
            <span className="tickets__step-num">{step2Done ? <CheckCircle2 size={16} /> : '2'}</span>
            <span className="tickets__step-text">Your Details</span>
          </li>
          <li className="tickets__step-connector" aria-hidden="true" />
          <li className={`tickets__step ${demoModalOpen ? 'tickets__step--active' : ''}`}>
            <span className="tickets__step-num">3</span>
            <span className="tickets__step-text">Demo Summary</span>
          </li>
        </ol>

        {/* Ticket Category Cards */}
        <div className="tickets__categories" role="radiogroup" aria-label="Ticket categories">
          {enabledCategories.map((cat) => {
            const isSelected = cat.id === selectedId;
            return (
              <div
                key={cat.id}
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                className={`ornate-card ticket-card ${isSelected ? 'ticket-card--selected' : ''}`}
                onClick={() => handleSelectTicket(cat.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectTicket(cat.id);
                  }
                }}
              >
                <div className="ticket-card__top">
                  <span className="ticket-card__tag">{cat.tag}</span>
                  {isSelected && (
                    <span className="ticket-card__selected-pill">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      Selected
                    </span>
                  )}
                </div>

                <h3 className="ticket-card__name">{cat.name}</h3>

                <div className="ticket-card__price-row">
                  <span className="ticket-card__price">{formatCurrency(cat.price)}</span>
                  <span className="ticket-card__price-note">placeholder / pass</span>
                </div>

                <p className="ticket-card__availability">{cat.availability}</p>
                <p className="ticket-card__desc">{cat.description}</p>

                <button
                  type="button"
                  className={isSelected ? 'btn-royal ticket-card__btn' : 'btn-outline-maroon ticket-card__btn'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectTicket(cat.id);
                  }}
                >
                  <Ticket size={15} aria-hidden="true" />
                  <span>{isSelected ? 'Selected' : 'Select Ticket'}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Interactive Quantity + Guest Form + Live Booking Summary */}
        <div className="tickets__workspace">
          <form className="tickets__form ornate-card" onSubmit={handleSubmit} noValidate>
            <div className="tickets__form-header">
              <h3 className="tickets__panel-title">Guest &amp; Ticket Details</h3>
              <p className="tickets__panel-sub">
                Adjust quantity and enter guest information for the live booking summary.
              </p>
            </div>

            <div className="tickets__qty-box">
              <div>
                <p className="tickets__field-label">Selected Category</p>
                <p className="tickets__selected-name">
                  {selectedTicket ? selectedTicket.name : 'None selected'}
                </p>
              </div>

              <div className="tickets__qty-control" aria-label="Ticket quantity">
                <button
                  type="button"
                  className="tickets__qty-btn"
                  onClick={decrementQty}
                  disabled={quantity <= 1}
                  aria-label="Decrease ticket quantity"
                >
                  <Minus size={16} />
                </button>
                <span className="tickets__qty-val" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="tickets__qty-btn"
                  onClick={incrementQty}
                  disabled={quantity >= eventConfig.tickets.maxPerOrder}
                  aria-label="Increase ticket quantity"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="tickets__fields">
              <div className="tickets__field">
                <label htmlFor="bb-fullName" className="tickets__field-label">
                  Full Name *
                </label>
                <input
                  id="bb-fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  className={`tickets__input ${errors.fullName ? 'tickets__input--error' : ''}`}
                  aria-invalid={Boolean(errors.fullName)}
                />
                {errors.fullName && (
                  <p className="tickets__error" role="alert">{errors.fullName}</p>
                )}
              </div>

              <div className="tickets__field-row">
                <div className="tickets__field">
                  <label htmlFor="bb-mobile" className="tickets__field-label">
                    Mobile Number *
                  </label>
                  <input
                    id="bb-mobile"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="10-digit mobile number"
                    value={form.mobile}
                    onChange={(e) => handleFieldChange('mobile', e.target.value)}
                    className={`tickets__input ${errors.mobile ? 'tickets__input--error' : ''}`}
                    aria-invalid={Boolean(errors.mobile)}
                  />
                  {errors.mobile && (
                    <p className="tickets__error" role="alert">{errors.mobile}</p>
                  )}
                </div>

                <div className="tickets__field">
                  <label htmlFor="bb-email" className="tickets__field-label">
                    Email Address *
                  </label>
                  <input
                    id="bb-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    className={`tickets__input ${errors.email ? 'tickets__input--error' : ''}`}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && (
                    <p className="tickets__error" role="alert">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="tickets__field-row">
                <div className="tickets__field">
                  <label htmlFor="bb-category-select" className="tickets__field-label">
                    Ticket Category
                  </label>
                  <select
                    id="bb-category-select"
                    value={selectedId}
                    onChange={(e) => handleSelectTicket(e.target.value)}
                    className="tickets__input"
                  >
                    {enabledCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} — {formatCurrency(cat.price)} (placeholder)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="tickets__field">
                  <label htmlFor="bb-qty-input" className="tickets__field-label">
                    Number of Tickets
                  </label>
                  <input
                    id="bb-qty-input"
                    type="number"
                    min={1}
                    max={eventConfig.tickets.maxPerOrder}
                    value={quantity}
                    onChange={(e) => {
                      const next = parseInt(e.target.value, 10);
                      if (!Number.isNaN(next)) {
                        setQuantity(Math.min(eventConfig.tickets.maxPerOrder, Math.max(1, next)));
                      }
                    }}
                    className="tickets__input"
                  />
                </div>
              </div>
            </div>

            {errors.ticket && (
              <p className="tickets__error" role="alert">{errors.ticket}</p>
            )}

            <div className="tickets__submit-row">
              <button type="submit" className="btn-royal tickets__submit-btn">
                <span>Continue to Booking</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn-outline-maroon"
                onClick={handleDistrictClick}
              >
                <ExternalLink size={15} aria-hidden="true" />
                <span>Select Your Tickets on District</span>
              </button>
            </div>
          </form>

          {/* Live Booking Summary Card */}
          <aside className="tickets__summary" aria-label="Booking summary">
            <div className="tickets__summary-head">
              <p className="tickets__summary-kicker">Booking Summary</p>
              <h3 className="tickets__summary-title">{eventConfig.brand.name}</h3>
              <p className="tickets__summary-meta">
                {eventConfig.schedule.dateDisplay} • {eventConfig.schedule.timeDisplay}
              </p>
              <p className="tickets__summary-meta">{eventConfig.venue.fullDisplay}</p>
            </div>

            <div className="tickets__summary-body">
              <div className="tickets__summary-row">
                <span>Ticket Type</span>
                <strong>{selectedTicket ? selectedTicket.name : '—'}</strong>
              </div>
              <div className="tickets__summary-row">
                <span>Price per Ticket</span>
                <strong>{selectedTicket ? formatCurrency(selectedTicket.price) : '—'}</strong>
              </div>
              <div className="tickets__summary-row">
                <span>Quantity</span>
                <strong>{quantity}</strong>
              </div>

              <div className="tickets__summary-divider" aria-hidden="true" />

              <div className="tickets__summary-total">
                <span>Estimated Total</span>
                <strong>{formatCurrency(totalAmount)}</strong>
              </div>

              <p className="tickets__summary-disclaimer">
                Demo calculation only — placeholder pricing. No taxes, platform fees,
                or live inventory are connected yet.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Honest Frontend Demonstration Modal (NO false booking confirmation!) */}
      {demoModalOpen && (
        <div
          className="exp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={() => setDemoModalOpen(false)}
        >
          <div className="exp-modal tickets__demo-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="exp-modal__close"
              onClick={() => setDemoModalOpen(false)}
              aria-label="Close demonstration notice"
            >
              <X size={20} />
            </button>

            <div className="tickets__demo-icon" aria-hidden="true">
              <AlertTriangle size={28} />
            </div>

            <h3 id="demo-modal-title" className="exp-modal__title">
              Frontend Demonstration Only
            </h3>
            <OrnamentalDivider tone="gold" compact />

            <p className="exp-modal__lead">
              No ticket has been purchased or confirmed.
            </p>

            <div className="tickets__demo-summary">
              <div><span>Guest</span><strong>{form.fullName || '—'}</strong></div>
              <div><span>Mobile</span><strong>{form.mobile || '—'}</strong></div>
              <div><span>Email</span><strong>{form.email || '—'}</strong></div>
              <div><span>Category</span><strong>{selectedTicket?.name || '—'}</strong></div>
              <div><span>Quantity</span><strong>{quantity}</strong></div>
              <div><span>Demo Total</span><strong>{formatCurrency(totalAmount)}</strong></div>
            </div>

            <p className="exp-modal__note">
              This project is strictly frontend-only. Payment gateway, live inventory,
              and official District booking redirect will be connected once backend
              credentials and URLs are configured in <code>src/config/eventConfig.js</code>.
            </p>

            <button
              type="button"
              className="btn-royal"
              onClick={() => setDemoModalOpen(false)}
            >
              <span>Back to Page</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
