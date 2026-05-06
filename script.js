/* ==========================================================
   SCROLL PROGRESS + NAVBAR
   ========================================================== */
const scrollProgress = document.getElementById('scrollProgress');
const navbar         = document.getElementById('navbar');
const backToTop      = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  const top    = window.scrollY;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = `${(top / height) * 100}%`;
  navbar.classList.toggle('scrolled', top > 50);
  backToTop.classList.toggle('visible', top > 400);
});
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ==========================================================
   HAMBURGER
   ========================================================== */
const hamburger  = document.getElementById('hamburger');
const navLinks   = document.getElementById('navLinks');
const navOverlay = document.getElementById('navOverlay');

function closeNav() {
  navLinks.classList.remove('open');
  hamburger.classList.remove('active');
  navOverlay.classList.remove('active');
  document.body.style.overflow = '';
}
hamburger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  hamburger.classList.toggle('active', open);
  navOverlay.classList.toggle('active', open);
  document.body.style.overflow = open ? 'hidden' : '';
});
navOverlay.addEventListener('click', closeNav);
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', closeNav));

/* ==========================================================
   FADE-IN OBSERVER
   ========================================================== */
const fadeObs = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (!e.isIntersecting) return;
    setTimeout(() => e.target.classList.add('visible'), parseInt(e.target.dataset.delay || 0));
    fadeObs.unobserve(e.target);
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.fade-in').forEach((el, i) => {
  el.dataset.delay = (i % 5) * 80;
  fadeObs.observe(el);
});

/* ==========================================================
   ACTIVE NAV
   ========================================================== */
const sections = document.querySelectorAll('section[id]');
const navItems  = document.querySelectorAll('.nav-link');
const secObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const id = e.target.id;
    navItems.forEach(i => i.classList.toggle('active', i.getAttribute('href') === `#${id}`));
  });
}, { threshold: 0.3 });
sections.forEach(s => secObs.observe(s));

/* ==========================================================
   LANGUAGE BARS
   ========================================================== */
const langFills = document.querySelectorAll('.lang-fill');
langFills.forEach(f => { f.style.width = '0'; });
const langObs = new IntersectionObserver(entries => {
  if (!entries[0].isIntersecting) return;
  langFills.forEach((f, i) => setTimeout(() => { f.style.width = f.dataset.width; }, 200 + i * 120));
  langObs.disconnect();
}, { threshold: 0.4 });
const langGrid = document.querySelector('.lang-rows');
if (langGrid) langObs.observe(langGrid);

/* ==========================================================
   GEIGER COUNTER SIMULATION
   ========================================================== */
const geigerVal  = document.getElementById('geigerVal');
const geigerFill = document.getElementById('geigerFill');

function tickGeiger() {
  const spike  = Math.random() > 0.92 ? Math.random() * 18 : 0;
  const base   = 0.08 + Math.random() * 0.4;
  const value  = (base + spike).toFixed(2);
  const pct    = Math.min(100, (parseFloat(value) / 20) * 100);

  if (geigerVal)  geigerVal.textContent = value;
  if (geigerFill) {
    geigerFill.style.width = pct + '%';
    geigerFill.style.background =
      pct > 60 ? '#ff3300' :
      pct > 30 ? '#d4a017' : '#39ff14';
    geigerFill.style.boxShadow =
      pct > 60 ? '0 0 10px #ff3300' :
      pct > 30 ? '0 0 8px #d4a017'  : '0 0 8px #39ff14';
  }

  const delay = spike > 0 ? 80 : 200 + Math.random() * 400;
  setTimeout(tickGeiger, delay);
}
tickGeiger();

/* ==========================================================
   RADIOACTIVE PARTICLE CANVAS
   ========================================================== */
(function () {
  const canvas = document.getElementById('radCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let rafId;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', () => { cancelAnimationFrame(rafId); resize(); animate(); });

  class Particle {
    constructor() { this.spawn(); }
    spawn() {
      this.x    = Math.random() * canvas.width;
      this.y    = canvas.height + 10;
      this.vy   = -(Math.random() * 0.6 + 0.15);
      this.vx   = (Math.random() - 0.5) * 0.25;
      this.r    = Math.random() * 2.2 + 0.5;
      this.life = 1;
      this.decay= 0.0015 + Math.random() * 0.002;
      this.type = Math.random();  // 0–0.7 = dot, 0.7–1 = symbol
    }
    update() {
      this.x    += this.vx;
      this.y    += this.vy;
      this.life -= this.decay;
      // slight Brownian drift
      this.vx   += (Math.random() - 0.5) * 0.02;
    }
    draw() {
      const alpha = Math.max(0, this.life) * 0.75;
      if (this.type > 0.82) {
        // draw ☢ symbol
        ctx.save();
        ctx.globalAlpha = alpha * 0.55;
        ctx.font = `${this.r * 5 + 8}px monospace`;
        ctx.fillStyle = '#39ff14';
        ctx.shadowColor = '#39ff14';
        ctx.shadowBlur  = 8;
        ctx.fillText('☢', this.x, this.y);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle   = `rgba(57,255,20,${alpha})`;
        ctx.shadowColor = '#39ff14';
        ctx.shadowBlur  = this.r * 5;
        ctx.fill();
        ctx.shadowBlur  = 0;
      }
    }
    dead() { return this.life <= 0 || this.y < -20; }
  }

  // spawn initial particles spread throughout the screen
  for (let i = 0; i < 60; i++) {
    const p = new Particle();
    p.y = Math.random() * canvas.height; // start mid-screen for first load
    p.life = Math.random();
    particles.push(p);
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // spawn new particles from bottom
    if (particles.length < 80 && Math.random() < 0.35) {
      particles.push(new Particle());
    }

    // draw faint connection lines between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx*dx + dy*dy);
        if (d < 90) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(57,255,20,${(1-d/90)*0.06})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => { p.update(); p.draw(); });
    particles = particles.filter(p => !p.dead());

    rafId = requestAnimationFrame(animate);
  }
  animate();
})();

/* ==========================================================
   TERMINAL BOOT SEQUENCE — TYPE-IN EFFECT
   ========================================================== */
document.querySelectorAll('.t-line').forEach((el, i) => {
  const text = el.innerHTML;
  el.innerHTML = '';
  el.style.opacity = '0';
  setTimeout(() => {
    el.style.opacity = '1';
    el.innerHTML = text;
  }, 400 + i * 500);
});
