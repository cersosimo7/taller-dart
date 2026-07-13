document.addEventListener('DOMContentLoaded', () => {

  /* Loader */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 500);
  });
  // fallback in case 'load' already fired or is slow
  setTimeout(() => loader.classList.add('hidden'), 2500);

  /* Footer year */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Header state + scroll progress bar */
  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile nav toggle */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  navToggle.addEventListener('click', () => {
    mainNav.classList.toggle('open');
    navToggle.classList.toggle('active');
  });
  mainNav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => mainNav.classList.remove('open'));
  });

  /* Scroll reveal */
  const revealEls = document.querySelectorAll('.reveal-up');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  /* Counter animation */
  const counters = document.querySelectorAll('.stat-number[data-count]');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => counterObserver.observe(el));

  /* Subtle parallax on hero stripes (desktop only) */
  const heroStripes = document.querySelector('.hero-stripes');
  const hero = document.querySelector('.hero');
  if (heroStripes && hero && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      heroStripes.style.transform = `translate(${x * -14}px, ${y * -10}px)`;
    });
    hero.addEventListener('mouseleave', () => {
      heroStripes.style.transform = 'translate(0, 0)';
    });
  }

  /* Scroll parallax: hero content drifts up + fades, stripes drift down, as the user scrolls past */
  const heroContent = document.querySelector('.hero-content');
  const heroBg = document.querySelector('.hero-bg');
  if (heroContent && heroBg && hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const onHeroScroll = () => {
      const heroHeight = hero.offsetHeight;
      const progress = Math.min(Math.max(window.scrollY / heroHeight, 0), 1);
      heroContent.style.transform = `translateY(${progress * 90}px)`;
      heroContent.style.opacity = String(1 - progress * 1.1);
      heroBg.style.transform = `translateY(${progress * 60}px)`;
    };
    onHeroScroll();
    window.addEventListener('scroll', onHeroScroll, { passive: true });
  }

  /* Card tilt on hover (desktop only) */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.service-card, .stat-card').forEach(card => {
      card.style.transformStyle = 'preserve-3d';
      card.style.willChange = 'transform';
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${py * -6}deg) rotateY(${px * 6}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* Ambient particles: small stripe-shaped slivers echoing the logo/hero motif */
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ANGLE = (18 * Math.PI) / 180;
  let particles = [];
  let width, height;

  const resize = () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = document.documentElement.scrollHeight;
  };

  const initParticles = () => {
    const count = Math.min(34, Math.floor((width * height) / 70000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: Math.random() * 10 + 10,
      speed: Math.random() * 0.22 + 0.05,
      drift: (Math.random() - 0.5) * 0.15,
      baseAlpha: Math.random() * 0.22 + 0.12,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.0012 + 0.0005,
      red: Math.random() < 0.7
    }));
  };

  const tick = (time) => {
    ctx.clearRect(0, 0, width, height);
    const viewTop = window.scrollY;
    const viewBottom = viewTop + window.innerHeight;
    const dx = Math.cos(ANGLE);
    const dy = Math.sin(ANGLE);

    particles.forEach(p => {
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -20) { p.y = height + 20; p.x = Math.random() * width; }
      if (p.x < -20) p.x = width + 20;
      if (p.x > width + 20) p.x = -20;

      if (p.y < viewTop - 60 || p.y > viewBottom + 60) return;

      const twinkle = 0.5 + 0.5 * Math.sin(time * p.twinkleSpeed + p.phase);
      const alpha = p.baseAlpha * twinkle;
      const color = p.red ? '226,35,26' : '247,246,244';
      const hx = (dx * p.len) / 2;
      const hy = (dy * p.len) / 2;

      ctx.save();
      ctx.shadowColor = `rgba(${color}, ${Math.min(alpha * 1.2, 0.7)})`;
      ctx.shadowBlur = 3;
      ctx.beginPath();
      ctx.moveTo(p.x - hx, p.y - hy);
      ctx.lineTo(p.x + hx, p.y + hy);
      ctx.strokeStyle = `rgba(${color}, ${alpha})`;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    });

    requestAnimationFrame(tick);
  };

  if (canvas && !reduceMotion) {
    resize();
    initParticles();
    requestAnimationFrame(tick);
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); initParticles(); }, 250);
    });
  }

});
