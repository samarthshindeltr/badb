/**
 * Lightweight 2D ambient golden dust particle effect for the loading screen & footer.
 * Automatically respects prefers-reduced-motion and pauses when tab is hidden.
 */
export function createGoldenDust(canvas, options = {}) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return () => {};

  const isMobile = window.innerWidth < 768;
  const count = options.count ?? (isMobile ? 28 : 54);
  const colors = options.colors ?? [
    'rgba(229, 190, 103,',
    'rgba(242, 217, 143,',
    'rgba(200, 155, 60,',
    'rgba(255, 244, 210,',
  ];

  let width = 0;
  let height = 0;
  let rafId = null;
  let paused = false;

  const particles = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    particles.length = 0;
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(0.12 + Math.random() * 0.34),
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.015 + Math.random() * 0.03,
        baseAlpha: 0.25 + Math.random() * 0.55,
        color: colors[i % colors.length],
      });
    }
  }

  function draw() {
    if (paused) return;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.phase += p.twinkleSpeed;

      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      const alpha = p.baseAlpha * (0.55 + 0.45 * Math.sin(p.phase));
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.1);
      glow.addColorStop(0, `${p.color} ${alpha})`);
      glow.addColorStop(0.45, `${p.color} ${alpha * 0.45})`);
      glow.addColorStop(1, `${p.color} 0)`);

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3.1, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(draw);
  }

  function handleVisibility() {
    if (document.hidden) {
      paused = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (paused) {
      paused = false;
      rafId = window.requestAnimationFrame(draw);
    }
  }

  resize();
  initParticles();
  draw();

  const onResize = () => {
    resize();
  };
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);

  return () => {
    paused = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', handleVisibility);
  };
}
