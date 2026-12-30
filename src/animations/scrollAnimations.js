import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Sets up subtle GSAP scroll reveals and active navbar tracking ONLY.
 *
 * STRICT FIREWORK RULE: There are NO ScrollTrigger firework launches anywhere
 * during middle scrolling. Firework 1 fires once on page open, and Firework 2
 * fires once when the visitor reaches the absolute bottom of the page.
 */
export function initScrollAnimations({ onActiveSection }) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ctx = gsap.context(() => {
    if (!prefersReduced) {
      gsap.utils.toArray('.gs-reveal').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.78,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      ['.event-details__grid', '.experiences__grid', '.tickets__categories'].forEach(
        (gridSelector) => {
          const grid = document.querySelector(gridSelector);
          if (!grid) return;
          const cards = grid.querySelectorAll('.gs-reveal-card, .ticket-card');
          if (!cards.length) return;
          gsap.from(cards, {
            y: 30,
            opacity: 0,
            duration: 0.72,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: grid,
              start: 'top 86%',
              once: true,
            },
          });
        },
      );
    }

    const sectionIds = [
      'home',
      'event-details',
      'experiences',
      'tickets',
      'venue',
      'faqs',
    ];
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: 'top 46%',
        end: 'bottom 46%',
        onEnter: () => onActiveSection && onActiveSection(id),
        onEnterBack: () => onActiveSection && onActiveSection(id),
      });
    });
  });

  return () => {
    ctx.revert();
  };
}
