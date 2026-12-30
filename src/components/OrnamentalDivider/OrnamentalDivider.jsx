import './OrnamentalDivider.css';

export default function OrnamentalDivider({ tone = 'maroon', compact = false }) {
  return (
    <div
      className={`ornamental-divider ornamental-divider--${tone} ${compact ? 'ornamental-divider--compact' : ''}`}
      aria-hidden="true"
    >
      <span className="ornamental-divider__line" />
      <svg
        className="ornamental-divider__motif"
        viewBox="0 0 88 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 12H26M62 12H84"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M44 2L51 12L44 22L37 12L44 2Z"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <path
          d="M32 12C32 9.2 29.8 7 27 7C29.8 7 32 4.8 32 2M56 12C56 9.2 58.2 7 61 7C58.2 7 56 4.8 56 2"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="44" cy="12" r="2.2" fill="currentColor" />
        <circle cx="26" cy="12" r="2" fill="currentColor" />
        <circle cx="62" cy="12" r="2" fill="currentColor" />
      </svg>
      <span className="ornamental-divider__line" />
    </div>
  );
}
