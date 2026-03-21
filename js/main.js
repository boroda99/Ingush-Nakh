/* ═══════════════════════════════════════════════════════════════
   GHALGHAI — main.js v3.0  "Towers of Time"
   ═══════════════════════════════════════════════════════════════ */
'use strict';

const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

/* ─── DEVICE DETECTION ────────────────────────────────────────── */
const isMobile  = () => window.innerWidth <= 768;
const isTouch   = () => ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSaveData = () => {
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  return conn && (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g');
};

/* ─── LOADER ──────────────────────────────────────────────────── */
;(function initLoader() {
  const loader = $('#loader');
  const fill   = $('#loaderFill');
  if (!loader) return;

  let pct = 0;
  const step = () => {
    pct += Math.random() * 18 + 6;
    if (pct >= 100) {
      fill.style.width = '100%';
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.classList.add('loaded');
        const hero = $('.hero');
        if (hero) hero.classList.add('loaded');
        initAll();
      }, 420);
      return;
    }
    fill.style.width = pct + '%';
    setTimeout(step, 80 + Math.random() * 60);
  };

  window.addEventListener('load', () => setTimeout(step, 200));
  // Faster on mobile: don't keep users waiting
  const failsafeMs = isMobile() ? 3000 : 5000;
  setTimeout(() => {
    if (!document.body.classList.contains('loaded')) {
      loader.classList.add('hidden');
      document.body.classList.add('loaded');
      initAll();
    }
  }, failsafeMs);
})();

/* ─── MAIN INIT ───────────────────────────────────────────────── */
function initAll() {
  initScrollBar();
  initNavbar();
  initVideoMobile();
  initHeroStars();
  initVideoBtn();
  initTicker();
  initScrollReveal();
  initChapterTracker();
  initBackToTop();
  initCounters();
  initExpandButtons();
  initParticles();
  initSmoothAnchor();
  initParallax();
  initTouchFeedback();
}

/* ─── SCROLL PROGRESS BAR ─────────────────────────────────────── */
function initScrollBar() {
  const bar = $('#scrollBar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? clamp(scrollY / max * 100, 0, 100) : 0) + '%';
  }, { passive: true });
}

/* ─── NAVBAR ──────────────────────────────────────────────────── */
function initNavbar() {
  const nav    = $('#navbar');
  const burger = $('#navBurger');
  const menu   = $('#navMenu');
  if (!nav) return;

  burger?.addEventListener('click', () => {
    const open = burger.classList.toggle('open');
    menu?.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  });

  $$('.nav-link', menu).forEach(l =>
    l.addEventListener('click', () => {
      burger?.classList.remove('open');
      menu?.classList.remove('open');
      burger?.setAttribute('aria-expanded', 'false');
    })
  );

  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ─── VIDEO: MOBILE OPTIMISATION ─────────────────────────────── */
function initVideoMobile() {
  const vid = $('#heroVideo');
  if (!vid) return;
  // On mobile with slow connection or save-data, don't autoplay — show poster
  if (isSaveData() || (isMobile() && isTouch())) {
    vid.removeAttribute('autoplay');
    vid.pause();
    // Show pause button as "play" state
    const btn = $('#videoBtn');
    if (btn) btn.classList.add('paused');
  }
  // Always load lazily on mobile
  if (isMobile()) vid.preload = 'none';
}

/* ─── HERO STARS ──────────────────────────────────────────────── */
function initHeroStars() {
  const c = $('#heroStars');
  if (!c) return;
  if (prefersReducedMotion()) return; // skip entirely
  // Fewer stars on mobile for performance
  const COUNT = isMobile() ? 30 : 80;
  const f = document.createDocumentFragment();
  for (let i = 0; i < COUNT; i++) {
    const el = document.createElement('span');
    el.className = 'hero-star-dot';
    const sz = Math.random() * 2.5 + 1;
    el.style.cssText = `
      left:${Math.random()*100}%;top:${Math.random()*100}%;
      width:${sz}px;height:${sz}px;
      --dur-s:${Math.random()*3+2.5}s;
      --delay:${Math.random()*5}s;
      --op-lo:${Math.random()*.15+.05};
      --op-hi:${Math.random()*.5+.3};
    `;
    f.appendChild(el);
  }
  c.appendChild(f);
}

/* ─── VIDEO PAUSE/PLAY ────────────────────────────────────────── */
function initVideoBtn() {
  const btn = $('#videoBtn');
  const vid = $('#heroVideo');
  if (!btn || !vid) return;
  btn.addEventListener('click', () => {
    if (vid.paused) {
      vid.play();
      btn.classList.remove('paused');
      btn.setAttribute('aria-label', 'Pause vidéo');
    } else {
      vid.pause();
      btn.classList.add('paused');
      btn.setAttribute('aria-label', 'Lancer vidéo');
    }
  });
}

/* ─── TICKER DUPLICATE (infinite scroll) ─────────────────────── */
function initTicker() {
  const track = $('#tickerTrack');
  if (!track) return;
  $$('span', track).forEach(s => {
    const cl = s.cloneNode(true);
    cl.setAttribute('aria-hidden', 'true');
    track.appendChild(cl);
  });
}

/* ─── SCROLL REVEAL ───────────────────────────────────────────── */
function initScrollReveal() {
  const els = $$('[data-animate]');
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('animated');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -70px 0px', threshold: 0.07 });
  els.forEach(el => io.observe(el));
}

/* ─── CHAPTER TRACKER ─────────────────────────────────────────── */
function initChapterTracker() {
  const ct       = $('#ct');
  const label    = $('#ctLabel');
  const dots     = $$('.ct-dot');
  const sections = $$('.section[data-chapter-idx]');
  if (!ct || !sections.length) return;

  // Show once hero is scrolled past (desktop only)
  const hero = $('.hero');
  if (hero && !isMobile()) {
    new IntersectionObserver(([e]) =>
      ct.classList.toggle('visible', !e.isIntersecting)
    , { threshold: 0 }).observe(hero);
  }

  // Active section highlight — single observer
  const sectionIo = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const idx  = +e.target.dataset.chapterIdx;
      const name = e.target.dataset.chapterName || '';
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      if (label) label.textContent = name;
    });
  }, { rootMargin: '-40% 0px -40% 0px' });
  sections.forEach(s => sectionIo.observe(s));

  // Dot click navigation
  dots.forEach(dot =>
    dot.addEventListener('click', () => {
      const tgt = document.getElementById(dot.dataset.target);
      tgt?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    })
  );
}

/* ─── BACK TO TOP ─────────────────────────────────────────────── */
function initBackToTop() {
  const btn = $('#btt');
  if (!btn) return;
  window.addEventListener('scroll', () =>
    btn.classList.toggle('visible', scrollY > 500)
  , { passive: true });
  btn.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' })
  );
}

/* ─── NUMBER COUNTERS ─────────────────────────────────────────── */
function initCounters() {
  const els = $$('[data-count]');
  if (!els.length) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      animateNum(e.target);
    });
  }, { threshold: 0.5 });
  els.forEach(el => io.observe(el));
}

function animateNum(el) {
  const target = +el.dataset.count;
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const dur    = 1800;
  const start  = performance.now();

  const tick = now => {
    const t = Math.min((now - start) / dur, 1);
    const e = 1 - Math.pow(1 - t, 4);          // ease-out quart
    const v = Math.round(e * target);
    el.textContent = prefix + (v >= 1000 ? v.toLocaleString('fr-FR') : v) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ─── EXPAND / COLLAPSE ───────────────────────────────────────── */
function initExpandButtons() {
  $$('.btn-expand').forEach(btn => {
    btn.addEventListener('click', () => {
      const card  = btn.closest('.tl-card, .ev-card, .p-card');
      const extra = card?.querySelector('.tl-extra');
      if (!extra) return;
      const open = extra.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });
}

/* ─── PARTICLES (spirit section) ─────────────────────────────── */
function initParticles() {
  const c = $('#particlesContainer');
  if (!c) return;
  if (prefersReducedMotion()) return;
  // Fewer particles on mobile
  const COUNT = isMobile() ? 10 : 28;
  for (let i = 0; i < COUNT; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    const sz = Math.random() * 3 + 1.5;
    p.style.cssText = `
      left:${Math.random()*100}%;
      bottom:${Math.random()*20}%;
      width:${sz}px;height:${sz}px;
      --dx:${(Math.random()-.5)*120}px;
      animation-duration:${Math.random()*12+8}s;
      animation-delay:${Math.random()*10}s;
      opacity:0;
    `;
    c.appendChild(p);
  }
}

/* ─── SMOOTH ANCHORS ──────────────────────────────────────────── */
function initSmoothAnchor() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id  = link.getAttribute('href').slice(1);
      const tgt = document.getElementById(id);
      if (!tgt) return;
      e.preventDefault();
      const top = tgt.getBoundingClientRect().top + scrollY - 64;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ─── PARALLAX ────────────────────────────────────────────────── */
function initParallax() {
  // Disable on mobile (causes jank + iOS bugs) and reduced motion
  if (prefersReducedMotion() || isMobile() || isTouch()) return;
  const bgs = $$('.s-bg');
  if (!bgs.length) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      bgs.forEach(bg => {
        const rect  = bg.parentElement.getBoundingClientRect();
        const ratio = (rect.top + rect.height / 2) / innerHeight - 0.5;
        bg.style.transform = `translateY(${ratio * 40}px)`;
      });
      ticking = false;
    });
  }, { passive: true });
}

/* ─── TOUCH FEEDBACK ──────────────────────────────────────────── */
function initTouchFeedback() {
  if (!isTouch()) return;
  // Add active state visual feedback for touch devices
  const touchEls = $$('.ch-card, .feat-card, .p-card, .faith-card, .mod-card, .tl-card, .ev-card, .m-card, .btn-primary, .btn-outline');
  touchEls.forEach(el => {
    el.addEventListener('touchstart', () => {
      el.style.opacity = '.85';
      el.style.transition = 'opacity .1s';
    }, { passive: true });
    el.addEventListener('touchend', () => {
      setTimeout(() => { el.style.opacity = ''; }, 150);
    }, { passive: true });
    el.addEventListener('touchcancel', () => {
      el.style.opacity = '';
    }, { passive: true });
  });

  // Close mobile nav when tapping backdrop
  const menu = $('#navMenu');
  document.addEventListener('touchstart', e => {
    const nav = $('#navbar');
    if (menu?.classList.contains('open') && !nav?.contains(e.target)) {
      $('#navBurger')?.classList.remove('open');
      menu.classList.remove('open');
      $('#navBurger')?.setAttribute('aria-expanded', 'false');
    }
  }, { passive: true });
}

/* ─── KEYBOARD NAV ────────────────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const b = $('#navBurger');
  const m = $('#navMenu');
  if (b?.classList.contains('open')) {
    b.classList.remove('open');
    m?.classList.remove('open');
    b.setAttribute('aria-expanded', 'false');
  }
});

/* ─── RESIZE HANDLER ──────────────────────────────────────────── */
// Re-check mobile state on resize (e.g. orientation change)
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // Re-hide/show chapter tracker based on new width
    const ct = $('#ct');
    if (ct && isMobile()) ct.classList.remove('visible');
  }, 200);
}, { passive: true });
