/* ============================================================
   1. PARTICLE CANVAS
============================================================ */
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let W, H, particles = [];

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.r = Math.random() * 1.5 + 0.4;
    this.vx = (Math.random() - 0.5) * 0.25;
    this.vy = (Math.random() - 0.5) * 0.25;
    this.alpha = Math.random() * 0.4 + 0.05;
    this.color = Math.random() > 0.5 ? '0,245,196' : '139,92,246';
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
    ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
    ctx.fill();
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
  }
}

for (let i = 0; i < 90; i++) particles.push(new Particle());

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i+1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 110) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(0,245,196,${0.06 * (1 - dist/110)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function loop() {
  ctx.clearRect(0, 0, W, H);
  drawConnections();
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(loop);
}
loop();

/* ============================================================
   2. CUSTOM CURSOR
============================================================ */
const cursorDot     = document.getElementById('cursor-dot');
const cursorOutline = document.getElementById('cursor-outline');

window.addEventListener('mousemove', e => {
  cursorDot.style.left = `${e.clientX}px`;
  cursorDot.style.top  = `${e.clientY}px`;
  cursorOutline.animate({ left:`${e.clientX}px`, top:`${e.clientY}px` },
    { duration:500, fill:'forwards' });
});

document.querySelectorAll('.hover-target').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

/* ============================================================
   3. NAV SCROLL HIGHLIGHT + SCROLLED CLASS
============================================================ */
const nav   = document.getElementById('main-nav');
const links = document.querySelectorAll('.nav-link');
const secs  = ['about','skills','experience','projects','certificates','contact'].map(id => document.getElementById(id));

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);

  let current = '';
  secs.forEach(s => {
    if (s && window.scrollY >= s.offsetTop - 200) current = s.id;
  });
  links.forEach(l => l.classList.toggle('active', l.dataset.section === current));
});

/* ============================================================
   5. SCROLL REVEAL (with stagger delay)
============================================================ */
const revealEls = document.querySelectorAll('.reveal');
const revObs = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Simple stagger based on index within the same observer batch
      setTimeout(() => entry.target.classList.add('visible'), i * 100);
      revObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.05, rootMargin: '0px 0px 0px 0px' });
revealEls.forEach(el => revObs.observe(el));

// Also reveal anything already visible on page load
setTimeout(() => {
  revealEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('visible');
    }
  });
}, 100);

/* ============================================================
   6. SKILL BAR ANIMATION (on scroll into view)
============================================================ */
document.querySelectorAll('.skill-bar').forEach(bar => {
  bar.style.width = bar.style.getPropertyValue('--bar-width') || '0%';
});
const barObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-bar').forEach((bar, i) => {
        setTimeout(() => bar.classList.add('animate'), i * 120);
      });
      barObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
document.querySelectorAll('.skill-group').forEach(g => barObs.observe(g));

/* ============================================================
   7. CHART BARS ANIMATION
============================================================ */
const chartBars  = document.querySelectorAll('.chart-bar');
const chartBarsEl = document.getElementById('chart-bars');
if (chartBarsEl) {
  const chartObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        chartBars.forEach((b, i) => setTimeout(() => b.classList.add('animate'), i * 80));
        chartObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  chartObs.observe(chartBarsEl);
}

/* ============================================================
   8. ANIMATED STAT COUNTERS
============================================================ */
function animateCounter(el) {
  const target  = parseFloat(el.dataset.target);
  const decimal = parseInt(el.dataset.decimal || '0');
  const duration = 1800;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const val = target * eased;
    el.textContent = decimal ? val.toFixed(decimal) : Math.floor(val);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = decimal ? target.toFixed(decimal) : target;
  }
  requestAnimationFrame(step);
}
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.counter').forEach(el => counterObs.observe(el));

/* ============================================================
   9. 3D TILT
============================================================ */
document.querySelectorAll('.tilt-element').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    const xPct = (e.clientX - r.left) / r.width  - 0.5;
    const yPct = (e.clientY - r.top)  / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${xPct*10}deg) rotateX(${yPct*-10}deg) scale3d(1.02,1.02,1.02)`;
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = 'perspective(900px) rotateY(0) rotateX(0) scale3d(1,1,1)';
  });
});

/* ============================================================
   10. RIPPLE ON BUTTONS
============================================================ */
document.querySelectorAll('.ripple-wrapper').forEach(btn => {
  btn.addEventListener('click', e => {
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-r.left-size/2}px;top:${e.clientY-r.top-size/2}px`;
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
});

/* ============================================================
   11. STAGGERED CONTACT LINKS
============================================================ */
const staggerObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const items = entry.target.querySelectorAll('.stagger-item');
      items.forEach((item, i) => {
        item.style.transitionDelay = `${i * 80}ms`;
        item.classList.add('visible');
      });
      staggerObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.contact-links').forEach(el => staggerObs.observe(el));

/* ============================================================
   12. SLIDER LOGIC
============================================================ */
function moveSlide(btn, step, event) {
  if (event) { event.preventDefault(); event.stopPropagation(); }
  const wrapper = btn.closest('.project-visual');
  const slider  = wrapper.querySelector('.slider-wrapper');
  const slides  = slider.querySelectorAll('.slide');
  const dots    = wrapper.querySelectorAll('.slider-dots .dot');
  if (slides.length <= 1) return;
  let idx = parseInt(slider.getAttribute('data-index') || '0');
  idx = (idx + step + slides.length) % slides.length;
  slider.setAttribute('data-index', idx);
  slider.style.transform = `translateX(-${idx * 100}%)`;
  dots.forEach((d,i) => d.classList.toggle('active', i === idx));
}
function currentSlide(dotEl, index, event) {
  if (event) { event.preventDefault(); event.stopPropagation(); }
  const wrapper = dotEl.closest('.project-visual');
  const slider  = wrapper.querySelector('.slider-wrapper');
  const dots    = wrapper.querySelectorAll('.slider-dots .dot');
  slider.setAttribute('data-index', index);
  slider.style.transform = `translateX(-${index * 100}%)`;
  dots.forEach((d,i) => d.classList.toggle('active', i === index));
}

// Exposed globally for the inline onclick handlers in index.html
window.moveSlide = moveSlide;
window.currentSlide = currentSlide;

/* ============================================================
   13. CONTACT FORM (send without leaving the page)
============================================================ */
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  const button = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('.form-status');
  const label  = button.textContent;
  const show = (text, type = '') => {
    status.textContent = text;
    status.className = `form-status ${type}`;
  };

  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    button.disabled = true;
    button.textContent = 'Sending...';
    show('');
    try {
      const res = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`Formspree responded ${res.status}`);
      contactForm.reset();
      show('\u2713 Message delivered. Thank you, I\u2019ll get back to you soon.', 'success');
    } catch {
      show('Sorry, your message could not be sent. Please try again or email me directly.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}
