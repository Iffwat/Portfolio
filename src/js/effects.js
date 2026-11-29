/**
 * Shared page effects: particle background, custom cursor, card tilt,
 * and scroll reveal. Hover/tilt use event delegation, so elements
 * rendered later (e.g. from data) work without re-binding.
 */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initParticles(canvas = document.getElementById('particle-canvas')) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
  resize();
  window.addEventListener('resize', resize);

  const make = () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: Math.random() * 1.5 + 0.4,
    vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
    alpha: Math.random() * 0.4 + 0.05,
    color: Math.random() > 0.5 ? '0,245,196' : '139,92,246',
  });
  const particles = Array.from({ length: 90 }, make);

  const frame = () => {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,245,196,${0.06 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    particles.forEach((p, i) => {
      if (!reduceMotion) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W || p.y < 0 || p.y > H) particles[i] = make();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      ctx.fill();
    });
    if (!reduceMotion) requestAnimationFrame(frame);
  };
  frame();
}

export function initCursor() {
  const dot = document.getElementById('cursor-dot');
  const outline = document.getElementById('cursor-outline');
  if (!dot || !outline) return;
  window.addEventListener('mousemove', (e) => {
    dot.style.left = `${e.clientX}px`;
    dot.style.top = `${e.clientY}px`;
    outline.animate({ left: `${e.clientX}px`, top: `${e.clientY}px` }, { duration: 500, fill: 'forwards' });
  });
  document.addEventListener('mouseover', (e) => {
    document.body.classList.toggle('cursor-hover', !!e.target.closest('.hover-target, a, button'));
  });
}

export function initTilt() {
  if (reduceMotion) return;
  let active = null;
  document.addEventListener('mousemove', (e) => {
    const el = e.target.closest('.tilt-element');
    if (active && active !== el) { active.style.transform = ''; }
    active = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${y * -6}deg) scale3d(1.01,1.01,1.01)`;
  });
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

/** Observe all `.reveal` elements not yet visible (call again after rendering). */
export function observeReveals(root = document) {
  root.querySelectorAll('.reveal:not(.visible)').forEach((el) => revealObserver.observe(el));
}

export function initEffects() {
  initParticles();
  initCursor();
  initTilt();
  observeReveals();
}
