import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { eventConfig } from '../../config/eventConfig';
import OrnamentalDivider from '../OrnamentalDivider/OrnamentalDivider';
import './FAQ.css';

export default function FAQ() {
  const [openId, setOpenId] = useState(eventConfig.faqs[0]?.id || '');

  function toggle(id) {
    setOpenId((prev) => (prev === id ? '' : id));
  }

  return (
    <section id="faqs" className="section faq">
      <div className="container">
        <header className="section-header gs-reveal">
          <span className="section-kicker">Good to Know</span>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <OrnamentalDivider tone="maroon" />
          <p className="section-subtitle">
            Verified event details and configurable info for {eventConfig.brand.name}.
          </p>
        </header>

        <div className="faq__list">
          {eventConfig.faqs.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const triggerId = `faq-trigger-${item.id}`;
            return (
              <div
                key={item.id}
                className={`ornate-card faq__item ${isOpen ? 'faq__item--open' : ''}`}
              >
                <button
                  id={triggerId}
                  type="button"
                  className="faq__trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(item.id)}
                >
                  <span className="faq__question">{item.question}</span>
                  <span className="faq__chevron" aria-hidden="true">
                    <ChevronDown size={20} />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  className="faq__panel"
                  hidden={!isOpen}
                >
                  <p className="faq__answer">{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
