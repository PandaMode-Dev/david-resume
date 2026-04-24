/* =====================================================
   David Guzman — Interactive Resume
   ===================================================== */

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const isSmallScreen = window.matchMedia('(max-width: 900px)').matches;

  document.addEventListener('DOMContentLoaded', () => {
    setYear();
    initNav();
    initScrollProgress();
    initCursorGlow();
    initReveal();
    initTyped();
    initCounters();
    initSkillBars();
    initTilt();
    initTimelineSpotlight();
    initParticles();
  });

  // Shared rAF throttle helper
  const rafThrottle = (fn) => {
    let ticking = false;
    let lastArgs;
    return (...args) => {
      lastArgs = args;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        fn(...lastArgs);
      });
    };
  };

  // ---- Footer year ----
  function setYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  // ---- Nav: scroll state + mobile toggle + active link ----
  function initNav() {
    const nav = $('#nav');
    const toggle = $('#navToggle');
    const links = $('.nav-links');
    const linkEls = $$('.nav-link');

    const bar = $('#scrollProgress');
    let lastScrolled = false;
    const onScroll = rafThrottle(() => {
      const y = window.scrollY;
      const scrolled = y > 40;
      if (scrolled !== lastScrolled) {
        nav.classList.toggle('scrolled', scrolled);
        lastScrolled = scrolled;
      }
      if (bar) {
        const h = document.documentElement;
        const total = h.scrollHeight - h.clientHeight;
        const pct = total > 0 ? (y / total) * 100 : 0;
        bar.style.transform = `scaleX(${pct / 100})`;
      }
    });
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    toggle?.addEventListener('click', () => {
      toggle.classList.toggle('open');
      links.classList.toggle('open');
    });

    linkEls.forEach(a => a.addEventListener('click', () => {
      toggle?.classList.remove('open');
      links?.classList.remove('open');
    }));

    // Highlight active section
    const sections = $$('section[id]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          linkEls.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(s => observer.observe(s));
  }

  // ---- Scroll progress bar (initial paint; updates driven by nav scroll handler) ----
  function initScrollProgress() {
    const bar = $('#scrollProgress');
    if (!bar) return;
    bar.style.transformOrigin = 'left center';
    bar.style.width = '100%';
    bar.style.transform = 'scaleX(0)';
  }

  // ---- Cursor glow (no rAF when idle; disabled on touch) ----
  function initCursorGlow() {
    const glow = $('#cursorGlow');
    if (!glow || prefersReduced || isCoarsePointer) {
      glow?.remove();
      return;
    }
    let tx = 0, ty = 0;
    let cx = 0, cy = 0;
    let running = false;
    const tick = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      glow.style.transform = `translate3d(${cx - 210}px, ${cy - 210}px, 0)`;
      if (Math.abs(tx - cx) < 0.5 && Math.abs(ty - cy) < 0.5) {
        running = false;
        return;
      }
      requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!running) { running = true; requestAnimationFrame(tick); }
    }, { passive: true });
  }

  // ---- Reveal on scroll ----
  function initReveal() {
    const items = $$('.reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay ?? (i % 6) * 60;
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  }

  // ---- Typed hero line ----
  function initTyped() {
    const el = $('#typed');
    if (!el) return;
    const phrases = [
      'complex migrations',
      'multi-site rollouts',
      'regulatory programs',
      '$30M initiatives',
      'telecom infrastructure',
      'data center projects',
    ];
    let pi = 0, ci = 0, deleting = false;
    const type = () => {
      if (document.hidden) { setTimeout(type, 400); return; }
      const phrase = phrases[pi];
      if (!deleting) {
        ci++;
        el.textContent = phrase.slice(0, ci);
        if (ci >= phrase.length) { deleting = true; setTimeout(type, 1600); return; }
      } else {
        ci--;
        el.textContent = phrase.slice(0, ci);
        if (ci <= 0) { deleting = false; pi = (pi + 1) % phrases.length; }
      }
      setTimeout(type, deleting ? 35 : 75);
    };
    setTimeout(type, 900);
  }

  // ---- Animated counters ----
  function initCounters() {
    const nums = $$('.stat-num');
    if (!nums.length) return;
    const animate = (el) => {
      const target = parseFloat(el.dataset.count || '0');
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const dur = 1800;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(target * eased);
        el.textContent = `${prefix}${val}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    nums.forEach(n => io.observe(n));
  }

  // ---- Skill bars ----
  function initSkillBars() {
    const bars = $$('.bar i');
    if (!bars.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const level = e.target.dataset.level || '0';
          e.target.style.width = `${level}%`;
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    bars.forEach(b => io.observe(b));
  }

  // ---- 3D Tilt on project cards (rAF-throttled) ----
  function initTilt() {
    if (prefersReduced || isCoarsePointer) return;
    const cards = $$('[data-tilt]');
    cards.forEach(card => {
      const max = 8;
      let rect = null;
      const refreshRect = () => { rect = card.getBoundingClientRect(); };
      const onEnter = () => { refreshRect(); };
      const onMove = rafThrottle((clientX, clientY) => {
        if (!rect) refreshRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -max * 2;
        const ry = ((x / rect.width) - 0.5) * max * 2;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        const glow = card.querySelector('.pc-glow');
        if (glow) {
          glow.style.setProperty('--gx', `${x - rect.width / 2}px`);
          glow.style.setProperty('--gy', `${y - rect.height / 2}px`);
        }
      });
      const onLeave = () => {
        card.style.transform = '';
        rect = null;
      };
      card.addEventListener('mouseenter', onEnter);
      card.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
      card.addEventListener('mouseleave', onLeave);
      window.addEventListener('scroll', () => { rect = null; }, { passive: true });
    });
  }

  // ---- Timeline card spotlight (rAF-throttled) ----
  function initTimelineSpotlight() {
    if (prefersReduced || isCoarsePointer) return;
    const cards = $$('.tl-card');
    cards.forEach(card => {
      const update = rafThrottle((clientX, clientY) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${clientX - rect.left}px`);
        card.style.setProperty('--my', `${clientY - rect.top}px`);
      });
      card.addEventListener('mousemove', (e) => update(e.clientX, e.clientY));
    });
  }

  // ---- Particles (optimized: grid-based neighbor search, DPR=1, pause when offscreen/hidden) ----
  function initParticles() {
    const canvas = $('#particles');
    if (!canvas || prefersReduced) return;
    // Skip particles on small screens / touch devices where the cost is not worth it
    if (isSmallScreen || isCoarsePointer) {
      canvas.remove();
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    let w = 0, h = 0, particles = [];
    const mouse = { x: -9999, y: -9999 };
    let running = true;
    let rafId = 0;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      // Significantly fewer particles; cap at 55
      const count = Math.min(55, Math.floor((w * h) / 28000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.4 + 0.5,
      }));
    };

    const onMouseMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onMouseLeave = () => { mouse.x = -9999; mouse.y = -9999; };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave, { passive: true });
    window.addEventListener('resize', rafThrottle(resize), { passive: true });
    resize();

    const connectDist = 120;
    const connectDist2 = connectDist * connectDist;
    const mouseDist = 150;
    const mouseDist2 = mouseDist * mouseDist;

    // Spatial hash so we only compare near-neighbors (major speed win)
    const cellSize = connectDist;

    // Pause when the canvas scrolls out of view (hero is at the top)
    let inView = true;
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && running && !rafId) rafId = requestAnimationFrame(tick);
    }, { threshold: 0 });
    // Observe the hero instead of the canvas (canvas is fixed)
    const hero = document.querySelector('.hero');
    if (hero) io.observe(hero);

    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running && inView && !rafId) rafId = requestAnimationFrame(tick);
    });

    function tick() {
      rafId = 0;
      if (!running || !inView) return;

      ctx.clearRect(0, 0, w, h);

      // Build spatial grid
      const cols = Math.ceil(w / cellSize) + 1;
      const grid = new Array(cols * (Math.ceil(h / cellSize) + 1));

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Mouse interaction
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < mouseDist2) {
          const d = Math.sqrt(d2) || 1;
          p.vx -= (dx / d) * 0.02;
          p.vy -= (dy / d) * 0.02;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy *= 0.985;

        if (p.x < 0) p.x = w; else if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; else if (p.y > h) p.y = 0;

        // Insert into grid
        const cx = (p.x / cellSize) | 0;
        const cy = (p.y / cellSize) | 0;
        const key = cy * cols + cx;
        (grid[key] || (grid[key] = [])).push(i);
      }

      // Draw particles (batched fill)
      ctx.fillStyle = 'rgba(200, 210, 255, 0.7)';
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw lines via spatial grid (only neighboring cells)
      ctx.lineWidth = 0.6;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const cx = (p.x / cellSize) | 0;
        const cy = (p.y / cellSize) | 0;
        for (let oy = 0; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            if (oy === 0 && ox < 0) continue; // avoid duplicates
            const key = (cy + oy) * cols + (cx + ox);
            const bucket = grid[key];
            if (!bucket) continue;
            for (let k = 0; k < bucket.length; k++) {
              const j = bucket[k];
              if (j <= i) continue;
              const q = particles[j];
              const ddx = p.x - q.x;
              const ddy = p.y - q.y;
              const dd2 = ddx * ddx + ddy * ddy;
              if (dd2 < connectDist2) {
                const a = 1 - Math.sqrt(dd2) / connectDist;
                ctx.strokeStyle = `rgba(124, 92, 255, ${a * 0.3})`;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(q.x, q.y);
                ctx.stroke();
              }
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }
})();
