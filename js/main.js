/*!
 * GHALGHAI — JavaScript v5 (Premium Interactive)
 */
(function () {
  'use strict';

  const clamp = (v, mn, mx) => Math.min(Math.max(v, mn), mx);
  function rafThrottle(fn) {
    let t = false;
    return function (...a) {
      if (!t) { requestAnimationFrame(() => { fn.apply(this, a); t = false; }); t = true; }
    };
  }

  /* ── 1. PAGE LOADER ──────────────────────────────────────── */
  const loader = document.getElementById('pageLoader');
  const fill = document.getElementById('loaderFill');
  if (loader && fill) {
    let loaderDone = false;
    function hideLoader() {
      if (loaderDone) return;
      loaderDone = true;
      loader.classList.add('hidden');
      document.body.classList.add('loaded');
    }
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 20 + 4;
      if (p >= 100) { p = 100; clearInterval(iv); }
      fill.style.width = p + '%';
      if (p >= 100) setTimeout(hideLoader, 350);
    }, 70);
    window.addEventListener('load', () => {
      clearInterval(iv);
      fill.style.width = '100%';
      setTimeout(hideLoader, 500);
    });
  }

  /* ── 2. CURSOR GLOW ──────────────────────────────────────── */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    let cx = -500, cy = -500;
    const moveGlow = rafThrottle(e => {
      cx = e.clientX - 150;
      cy = e.clientY - 150;
      glow.style.transform = `translate(${cx}px,${cy}px)`;
    });
    window.addEventListener('mousemove', moveGlow, { passive: true });
    document.addEventListener('mouseenter', e => {
      if (e.target && e.target.matches && e.target.matches(
        '.feature-card,.pillar-card,.modern-card,.fact-card,.faith-pillar,.timeline-card,.stat-card'
      )) glow.classList.add('glow-large');
    }, true);
    document.addEventListener('mouseleave', e => {
      if (e.target && e.target.matches && e.target.matches(
        '.feature-card,.pillar-card,.modern-card,.fact-card,.faith-pillar,.timeline-card,.stat-card'
      )) glow.classList.remove('glow-large');
    }, true);
  }

  /* ── 3. SCROLL PROGRESS BAR ──────────────────────────────── */
  const progressBar = document.getElementById('scrollProgress');
  if (progressBar) {
    window.addEventListener('scroll', rafThrottle(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    }), { passive: true });
  }

  /* ── 4. FLOATING CHAPTER TRACKER ─────────────────────────── */
  const tracker = document.getElementById('chapterTracker');
  const ctLabel = document.getElementById('ctLabel');
  const ctDots = tracker ? [...tracker.querySelectorAll('.ct-dot')] : [];
  const sections = [...document.querySelectorAll('section[data-chapter-idx]')];
  if (tracker && sections.length) {
    const heroH = window.innerHeight;
    window.addEventListener('scroll', rafThrottle(() => {
      tracker.classList.toggle('visible', window.scrollY > heroH * 0.5);
      const mid = window.innerHeight / 2;
      let active = sections[0];
      sections.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= mid) active = s; });
      const idx = parseInt(active.dataset.chapterIdx, 10);
      ctDots.forEach((d, i) => d.classList.toggle('active', i === idx));
      if (ctLabel) ctLabel.textContent = active.dataset.chapterName || '';
    }), { passive: true });
    ctDots.forEach(dot => {
      dot.addEventListener('click', () => {
        const target = document.getElementById(dot.dataset.target);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  /* ── 5. NAVIGATION ───────────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('navHamburger');
  const navLinks = document.getElementById('navLinks');
  if (navbar && navLinks) {
    const overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    document.body.appendChild(overlay);

    window.addEventListener('scroll', rafThrottle(() => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }), { passive: true });

    const toggle = open => {
      const o = open !== undefined ? open : !navLinks.classList.contains('is-open');
      navLinks.classList.toggle('is-open', o);
      if (hamburger) { hamburger.classList.toggle('active', o); hamburger.setAttribute('aria-expanded', String(o)); }
      overlay.classList.toggle('is-active', o);
      document.body.style.overflow = o ? 'hidden' : '';
    };
    if (hamburger) hamburger.addEventListener('click', () => toggle());
    overlay.addEventListener('click', () => toggle(false));
    navLinks.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', () => toggle(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });

    const allSec = [...document.querySelectorAll('section[id]')];
    const links = [...navLinks.querySelectorAll('.nav-link')];
    allSec.forEach(s =>
      new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting)
            links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${e.target.id}`));
        });
      }, { threshold: 0.35 }).observe(s)
    );
  }

  /* ── 6. HERO VIDEO ───────────────────────────────────────── */
  const video = document.getElementById('heroVideo');
  if (video) {
    if (window.matchMedia('(max-width: 768px)').matches) {
      video.pause();
      const src = video.querySelector('source');
      if (src) src.removeAttribute('src');
      video.load();
    }
    window.addEventListener('scroll', rafThrottle(() => {
      const p = clamp(window.scrollY / (window.innerHeight * 0.65), 0, 1);
      video.style.filter = `blur(${3 + p * 9}px) brightness(${0.55 - p * 0.3}) saturate(0.8)`;
    }), { passive: true });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.pause();
    }
  }

  /* Video pause button */
  const pauseBtn = document.getElementById('videoPauseBtn');
  if (pauseBtn && video) {
    let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!playing) video.pause();
    const pauseIcon = `<svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
    const playIcon  = `<svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M8 5v14l11-7z"/></svg>`;
    pauseBtn.innerHTML = playing ? pauseIcon : playIcon;
    pauseBtn.addEventListener('click', () => {
      playing = !playing;
      if (playing) { video.play(); pauseBtn.innerHTML = pauseIcon; pauseBtn.setAttribute('aria-label', 'Mettre en pause'); }
      else { video.pause(); pauseBtn.innerHTML = playIcon; pauseBtn.setAttribute('aria-label', 'Lire la vidéo'); }
    });
  }

  /* Hero content parallax */
  const heroContent = document.querySelector('.hero-content[data-parallax]');
  if (heroContent) {
    const f = parseFloat(heroContent.dataset.parallax) || 0.4;
    window.addEventListener('scroll', rafThrottle(() => {
      const s = window.scrollY, vh = window.innerHeight;
      if (s > vh) return;
      heroContent.style.transform = `translateY(${s * f}px)`;
      heroContent.style.opacity = clamp(1 - s / (vh * 0.55), 0, 1);
    }), { passive: true });
  }

  /* ── 7. BG LAZY LOAD + PARALLAX ─────────────────────────── */
  const bgEls = [...document.querySelectorAll('[data-parallax-bg]')];
  if (bgEls.length) {
    const bgObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && e.target.dataset.bg) {
          e.target.style.backgroundImage = `url('${e.target.dataset.bg}')`;
          bgObserver.unobserve(e.target);
        }
      });
    }, { rootMargin: '300px' });
    bgEls.forEach(bg => bgObserver.observe(bg));

    const updateBg = rafThrottle(() => {
      bgEls.forEach(bg => {
        if (!bg.style.backgroundImage) return;
        const f = parseFloat(bg.dataset.parallaxBg) || 0.2;
        const sect = bg.closest('.content-section');
        if (!sect) return;
        const r = sect.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom < -100 || r.top > vh + 100) return;
        bg.style.transform = `translateY(${(r.top + r.height / 2 - vh / 2) * f}px)`;
      });
    });
    window.addEventListener('scroll', updateBg, { passive: true });
    updateBg();
  }

  /* ── 8. SCROLL REVEAL ────────────────────────────────────── */
  document.querySelectorAll('[data-animate]').forEach(el =>
    new IntersectionObserver((entries, obs) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' }).observe(el)
  );

  /* ── 9. STAGGERED CHILDREN ───────────────────────────────── */
  ['.features-grid','.cols-3','.modern-grid','.memorial-facts','.ezdel-grid','.faith-pillars','.moments-track'].forEach(sel => {
    document.querySelectorAll(sel).forEach(container => {
      const kids = [...container.children];
      kids.forEach((c, i) => {
        c.style.cssText += `opacity:0;transform:translateY(28px);transition:opacity .65s ${i*.1}s ease,transform .65s ${i*.1}s cubic-bezier(.16,1,.3,1);`;
      });
      new IntersectionObserver(([e], obs) => {
        if (e.isIntersecting) { kids.forEach(c => { c.style.opacity = '1'; c.style.transform = 'none'; }); obs.disconnect(); }
      }, { threshold: 0.07 }).observe(container);
    });
  });

  /* ── 10. TIMELINE SLIDE IN ───────────────────────────────── */
  document.querySelectorAll('.timeline, .events-timeline').forEach(tl => {
    const items = [...tl.querySelectorAll('.timeline-item, .event-item')];
    items.forEach((it, i) => {
      it.style.cssText += `opacity:0;transform:translateX(-24px);transition:opacity .6s ${i*.12}s ease,transform .6s ${i*.12}s cubic-bezier(.16,1,.3,1);`;
    });
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) { items.forEach(it => { it.style.opacity='1'; it.style.transform='none'; }); obs.disconnect(); }
    }, { threshold: 0.07 }).observe(tl);
  });

  /* ── 11. ANIMATED COUNTERS ───────────────────────────────── */
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const unit = el.querySelector('.stat-unit');
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now(), dur = 2200;
      (function tick(now) {
        const prog = clamp((now - t0) / dur, 0, 1);
        const ease = 1 - Math.pow(1 - prog, 3);
        const val = Math.round(ease * target);
        if (unit) { el.firstChild.textContent = prefix + val.toLocaleString('fr-FR'); }
        else { el.textContent = prefix + val.toLocaleString('fr-FR') + suffix; }
        if (prog < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.5 }).observe(el);
  });

  /* ── 12. PARTICLES (Spirit section) ─────────────────────── */
  const pc = document.getElementById('particlesContainer');
  if (pc) {
    pc.setAttribute('aria-hidden', 'true');
    const syms = ['✦','·','◦','˙','∗','⋆','✧','⊹','⁂'];
    for (let i = 0; i < 38; i++) {
      const p = document.createElement('span');
      const sz = Math.random() * 13 + 4;
      const x = Math.random() * 100;
      const del = Math.random() * 14;
      const dur = Math.random() * 16 + 10;
      const dr = (Math.random() - 0.5) * 130;
      const op = Math.random() * 0.45 + 0.06;
      p.textContent = syms[Math.floor(Math.random() * syms.length)];
      p.style.cssText = `position:absolute;left:${x}%;bottom:-8%;font-size:${sz}px;`
        + `color:rgba(201,168,76,${op});pointer-events:none;user-select:none;will-change:transform,opacity;`
        + `animation:particle-float ${dur}s ${del}s ease-in-out infinite;--p-drift:${dr}px;--p-opacity:${op};`;
      pc.appendChild(p);
    }
  }

  /* Hero star field */
  const heroStars = document.getElementById('heroStars');
  if (heroStars) {
    heroStars.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 60; i++) {
      const s = document.createElement('span');
      const x = Math.random() * 100;
      const y = Math.random() * 100;
      const sz = Math.random() * 2.5 + 0.5;
      const del = Math.random() * 5;
      const dur = Math.random() * 4 + 3;
      const op = Math.random() * 0.6 + 0.1;
      s.style.cssText = `position:absolute;left:${x}%;top:${y}%;width:${sz}px;height:${sz}px;`
        + `border-radius:50%;background:rgba(240,232,212,${op});pointer-events:none;`
        + `animation:star-twinkle ${dur}s ${del}s ease-in-out infinite;`;
      heroStars.appendChild(s);
    }
  }

  /* ── 13. 3D CARD TILT ────────────────────────────────────── */
  document.querySelectorAll(
    '.feature-card,.pillar-card,.timeline-card,.modern-card,.stat-card,.fact-card,.event-item,.faith-pillar'
  ).forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${clamp(y * -8, -5, 5)}deg) rotateY(${clamp(x * 8, -5, 5)}deg) translateZ(8px)`;
      card.style.transition = 'transform .08s linear';
    }, { passive: true });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1),border-color .4s ease,background .4s ease,box-shadow .4s ease';
    });
  });

  /* ── 14. DIVIDER SCROLL-DRIVEN ROTATION ─────────────────── */
  const divSyms = [...document.querySelectorAll('.divider-symbol')];
  if (divSyms.length) {
    let lastY = 0;
    window.addEventListener('scroll', rafThrottle(() => {
      const delta = window.scrollY - lastY; lastY = window.scrollY;
      divSyms.forEach(s => {
        const a = parseFloat(s.dataset.angle || 0) + delta * 0.45;
        s.dataset.angle = a;
        s.style.transform = `rotate(${a}deg)`;
        s.style.animation = 'none';
      });
    }), { passive: true });
  }

  /* ── 15. SECTION TITLE UNDERLINE ────────────────────────── */
  document.querySelectorAll('.section-header').forEach(h =>
    new IntersectionObserver(([e]) => { if (e.isIntersecting) e.target.classList.add('is-visible'); }, { threshold: 0.25 }).observe(h)
  );

  /* ── 16. MAGNETIC HERO CTA ───────────────────────────────── */
  const cta = document.getElementById('heroCta');
  if (cta) {
    cta.addEventListener('mousemove', e => {
      const r = cta.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.15;
      const y = (e.clientY - r.top - r.height / 2) * 0.15;
      cta.style.transform = `translate(${x}px, ${y}px)`;
    });
    cta.addEventListener('mouseleave', () => {
      cta.style.transform = '';
      cta.style.transition = 'transform .5s cubic-bezier(0.25,0.46,0.45,0.94),background .2s ease,box-shadow .2s ease';
    });
  }

  /* ── 17. TOOLTIP SYSTEM ──────────────────────────────────── */
  const tip = document.createElement('div');
  tip.className = 'tooltip-popup';
  tip.id = 'globalTooltip';
  tip.setAttribute('role', 'tooltip');
  tip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(tip);
  let tipTimer;

  function posTip(x, y) {
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    let px = x + 14, py = y - th - 12;
    if (px + tw > vw - 8) px = x - tw - 14;
    if (py < 8) py = y + 24;
    if (py + th > vh - 8) py = vh - th - 8;
    tip.style.left = px + 'px';
    tip.style.top = py + 'px';
  }

  document.querySelectorAll('[data-tooltip]').forEach(el => {
    el.addEventListener('mouseenter', e => {
      clearTimeout(tipTimer);
      tip.textContent = el.dataset.tooltip;
      tip.classList.add('is-visible');
      tip.setAttribute('aria-hidden', 'false');
      posTip(e.clientX, e.clientY);
    });
    el.addEventListener('mousemove', e => posTip(e.clientX, e.clientY));
    el.addEventListener('mouseleave', () => {
      tipTimer = setTimeout(() => { tip.classList.remove('is-visible'); tip.setAttribute('aria-hidden', 'true'); }, 150);
    });
    el.addEventListener('focus', () => {
      clearTimeout(tipTimer);
      tip.textContent = el.dataset.tooltip;
      tip.classList.add('is-visible');
      tip.setAttribute('aria-hidden', 'false');
      const r = el.getBoundingClientRect();
      posTip(r.left + r.width / 2, r.top);
    });
    el.addEventListener('blur', () => {
      tipTimer = setTimeout(() => { tip.classList.remove('is-visible'); tip.setAttribute('aria-hidden', 'true'); }, 150);
    });
  });

  /* ── 18. EXPAND / COLLAPSE ───────────────────────────────── */
  document.querySelectorAll('.expand-btn').forEach(btn => {
    const card = btn.closest('.timeline-card, .event-content');
    const extra = card && card.querySelector('.card-extra');
    if (!extra) return;
    extra.style.maxHeight = '0';
    extra.style.overflow = 'hidden';
    extra.style.transition = 'max-height 0.45s cubic-bezier(0.25,0.46,0.45,0.94)';
    extra.setAttribute('aria-hidden', 'true');
    btn.addEventListener('click', () => {
      const open = card.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', String(open));
      extra.setAttribute('aria-hidden', String(!open));
      extra.style.maxHeight = open ? extra.scrollHeight + 'px' : '0';
    });
  });

  /* ── 19. SECTION ENTER HIGHLIGHT ────────────────────────── */
  document.querySelectorAll('.content-section').forEach(s => {
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) { s.classList.add('section-entered'); obs.disconnect(); }
    }, { threshold: 0.1 }).observe(s);
  });

  /* ── 20. BACK TO TOP ─────────────────────────────────────── */
  const btt = document.getElementById('backToTop');
  if (btt) {
    window.addEventListener('scroll', rafThrottle(() => {
      btt.classList.toggle('visible', window.scrollY > window.innerHeight * 0.8);
    }), { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── 21. AMBIENT SECTION THEME ───────────────────────────── */
  const root = document.documentElement;
  const themeMap = {
    hero: '#c9a84c', origins: '#c9a84c', towers: '#b8942e',
    society: '#c9a84c', spirit: '#c9a84c', empire: '#b87a3a',
    deportation: '#8b3030', modern: '#c9a84c'
  };
  new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const col = themeMap[e.target.id] || '#c9a84c';
        root.style.setProperty('--c-accent-live', col);
      }
    });
  }, { threshold: 0.4 }).observe(document.querySelector('#deportation') || document.body);

  document.querySelectorAll('section[id]').forEach(s => {
    new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          root.setAttribute('data-active-section', s.id);
        }
      });
    }, { threshold: 0.3 }).observe(s);
  });

})();
