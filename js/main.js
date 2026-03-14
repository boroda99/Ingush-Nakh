/*!
 * GHALGHAI — JavaScript v4 (Premium Interactive)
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
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 20 + 4;
      if (p >= 100) { p = 100; clearInterval(iv); }
      fill.style.width = p + '%';
      if (p >= 100) setTimeout(hideLoader, 350);
    }, 70);
    function hideLoader() {
      loader.classList.add('hidden');
      document.body.classList.add('loaded');
    }
    window.addEventListener('load', () => {
      clearInterval(iv); fill.style.width = '100%';
      setTimeout(hideLoader, 500);
    });
  }

  /* ── 2. SCROLL PROGRESS BAR ──────────────────────────────── */
  const progressBar = document.getElementById('scrollProgress');
  if (progressBar) {
    window.addEventListener('scroll', rafThrottle(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    }), { passive: true });
  }

  /* ── 3. FLOATING CHAPTER TRACKER ─────────────────────────── */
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

  /* ── 4. NAVIGATION ───────────────────────────────────────── */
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
      if (hamburger) hamburger.classList.toggle('active', o);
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

  /* ── 5. HERO VIDEO BLUR + PARALLAX ──────────────────────── */
  const video = document.getElementById('heroVideo');
  if (video) {
    window.addEventListener('scroll', rafThrottle(() => {
      const p = clamp(window.scrollY / (window.innerHeight * 0.65), 0, 1);
      video.style.filter = `blur(${3 + p * 9}px) brightness(${0.55 - p * 0.3}) saturate(0.8)`;
    }), { passive: true });
  }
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

  /* ── 6. SECTION BACKGROUND PARALLAX ─────────────────────── */
  const bgEls = [...document.querySelectorAll('[data-parallax-bg]')];
  if (bgEls.length) {
    const updateBg = rafThrottle(() => {
      bgEls.forEach(bg => {
        const f = parseFloat(bg.dataset.parallaxBg) || 0.2;
        const sect = bg.closest('.content-section');
        if (!sect) return;
        const r = sect.getBoundingClientRect(), vh = window.innerHeight;
        if (r.bottom < -80 || r.top > vh + 80) return;
        bg.style.transform = `translateY(${(r.top + r.height / 2 - vh / 2) * f}px)`;
      });
    });
    window.addEventListener('scroll', updateBg, { passive: true });
    updateBg();
  }

  /* ── 7. SCROLL REVEAL ────────────────────────────────────── */
  document.querySelectorAll('[data-animate]').forEach(el =>
    new IntersectionObserver((entries, obs) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' }).observe(el)
  );

  /* ── 8. STAGGERED CHILDREN ───────────────────────────────── */
  ['.features-grid', '.cols-3', '.modern-grid', '.memorial-facts', '.ezdel-grid', '.faith-pillars', '.moments-track'].forEach(sel => {
    document.querySelectorAll(sel).forEach(container => {
      const kids = [...container.children];
      kids.forEach((c, i) => {
        c.style.cssText += `opacity:0;transform:translateY(24px);transition:opacity .6s ${i * .09}s ease,transform .6s ${i * .09}s ease;`;
      });
      new IntersectionObserver(([e], obs) => {
        if (e.isIntersecting) {
          kids.forEach(c => { c.style.opacity = '1'; c.style.transform = 'none'; });
          obs.disconnect();
        }
      }, { threshold: 0.07 }).observe(container);
    });
  });

  /* ── 9. TIMELINE SLIDE IN ────────────────────────────────── */
  document.querySelectorAll('.timeline, .events-timeline').forEach(tl => {
    const items = [...tl.querySelectorAll('.timeline-item, .event-item')];
    items.forEach((it, i) => {
      it.style.cssText += `opacity:0;transform:translateX(-20px);transition:opacity .55s ${i * .1}s ease,transform .55s ${i * .1}s ease;`;
    });
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) {
        items.forEach(it => { it.style.opacity = '1'; it.style.transform = 'none'; });
        obs.disconnect();
      }
    }, { threshold: 0.07 }).observe(tl);
  });

  /* ── 10. ANIMATED COUNTERS (memorial + stat cards) ──────── */
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const unit = el.querySelector('.stat-unit');
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now(), dur = 2000;
      (function tick(now) {
        const prog = clamp((now - t0) / dur, 0, 1);
        const ease = 1 - Math.pow(1 - prog, 3);
        const val = Math.round(ease * target);
        if (unit) {
          // Preserve inner .stat-unit
          el.firstChild.textContent = prefix + val.toLocaleString('fr-FR');
        } else {
          el.textContent = prefix + val.toLocaleString('fr-FR') + suffix;
        }
        if (prog < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.5 }).observe(el);
  });

  /* ── 11. PARTICLES (Spirit section) ─────────────────────── */
  const pc = document.getElementById('particlesContainer');
  if (pc) {
    const syms = ['✦', '·', '◦', '˙', '∗', '⋆'];
    for (let i = 0; i < 40; i++) {
      const p = document.createElement('span');
      const sz = Math.random() * 12 + 5;
      const x = Math.random() * 100;
      const del = Math.random() * 12;
      const dur = Math.random() * 14 + 8;
      const dr = (Math.random() - 0.5) * 110;
      const op = Math.random() * 0.45 + 0.07;
      p.textContent = syms[Math.floor(Math.random() * syms.length)];
      p.style.cssText = `position:absolute;left:${x}%;bottom:-8%;font-size:${sz}px;`
        + `color:rgba(201,168,76,${op});pointer-events:none;user-select:none;will-change:transform,opacity;`
        + `animation:particle-float ${dur}s ${del}s ease-in-out infinite;--p-drift:${dr}px;--p-opacity:${op};`;
      pc.appendChild(p);
    }
  }

  /* ── 12. 3D CARD TILT ────────────────────────────────────── */
  document.querySelectorAll(
    '.feature-card,.pillar-card,.timeline-card,.deity-card,.modern-card,.stat-card,.fact-card,.event-item'
  ).forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${clamp(y * -7, -5, 5)}deg) rotateY(${clamp(x * 7, -5, 5)}deg) translateZ(5px)`;
      card.style.transition = 'transform .08s linear';
    }, { passive: true });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform .5s ease,border-color .4s ease,background .4s ease';
    });
  });

  /* ── 13. DIVIDER SCROLL-DRIVEN ROTATION ─────────────────── */
  const divSyms = [...document.querySelectorAll('.divider-symbol')];
  if (divSyms.length) {
    let lastY = 0;
    window.addEventListener('scroll', rafThrottle(() => {
      const delta = window.scrollY - lastY; lastY = window.scrollY;
      divSyms.forEach(s => {
        const a = parseFloat(s.dataset.angle || 0) + delta * 0.4;
        s.dataset.angle = a;
        s.style.transform = `rotate(${a}deg)`;
        s.style.animation = 'none';
      });
    }), { passive: true });
  }

  /* ── 14. SECTION TITLE UNDERLINE TRIGGER ────────────────── */
  document.querySelectorAll('.section-header').forEach(h =>
    new IntersectionObserver(([e]) => { if (e.isIntersecting) e.target.classList.add('is-visible'); }, { threshold: 0.25 }).observe(h)
  );

  /* ── 15. MAGNETIC HERO CTA ───────────────────────────────── */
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

  /* ── 16. TOOLTIP SYSTEM ──────────────────────────────────── */
  const tip = document.createElement('div');
  tip.className = 'tooltip-popup';
  tip.setAttribute('role', 'tooltip');
  tip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(tip);
  let tipTimer;

  function posTip(e) {
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    const vw = window.innerWidth;
    let x = e.clientX + 14, y = e.clientY - th - 10;
    if (x + tw > vw - 8) x = e.clientX - tw - 14;
    if (y < 8) y = e.clientY + 22;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }

  document.querySelectorAll('[data-tooltip]').forEach(el => {
    el.addEventListener('mouseenter', e => {
      clearTimeout(tipTimer);
      tip.textContent = el.dataset.tooltip;
      tip.classList.add('is-visible');
      posTip(e);
    });
    el.addEventListener('mousemove', posTip);
    el.addEventListener('mouseleave', () => {
      tipTimer = setTimeout(() => tip.classList.remove('is-visible'), 150);
    });
    el.addEventListener('focus', e => { tip.textContent = el.dataset.tooltip; tip.classList.add('is-visible'); });
    el.addEventListener('blur', () => tip.classList.remove('is-visible'));
  });

  /* ── 18. EXPAND / COLLAPSE CARD DETAILS ─────────────────── */
  document.querySelectorAll('.expand-btn').forEach(btn => {
    const card = btn.closest('.timeline-card, .event-content');
    const extra = card && card.querySelector('.card-extra');
    if (!extra) return;
    extra.style.maxHeight = '0';
    extra.style.overflow = 'hidden';
    extra.style.transition = 'max-height 0.45s cubic-bezier(0.25,0.46,0.45,0.94)';

    btn.addEventListener('click', () => {
      const open = card.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', String(open));
      const arrow = btn.querySelector('.expand-arrow');
      if (arrow) arrow.style.transform = open ? 'rotate(180deg)' : '';
      extra.style.maxHeight = open ? extra.scrollHeight + 'px' : '0';
    });
  });

  /* ── 19. SECTION ENTER HIGHLIGHT ────────────────────────── */
  // Add a brief glow sweep when a section enters viewport
  document.querySelectorAll('.content-section').forEach(s => {
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) {
        s.classList.add('section-entered');
        obs.disconnect();
      }
    }, { threshold: 0.1 }).observe(s);
  });

})();
