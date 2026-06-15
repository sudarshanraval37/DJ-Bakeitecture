/* ============================================================
   DJ Bakeitecture – script.js
   Handles: Slideshow · Navbar · Scroll Reveal · Footer year
   ============================================================ */

/* ────────────────────────────────────────────────────────────
   HELPERS
   ──────────────────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

/* ────────────────────────────────────────────────────────────
   1. SLIDESHOW
   ──────────────────────────────────────────────────────────── */
(function initSlideshow() {
  const slides    = $$('.slide');
  const dotsWrap  = $('slideDots');
  const prevBtn   = $('prevSlide');
  const nextBtn   = $('nextSlide');
  let current     = 0;
  let timer       = null;
  const INTERVAL  = 4500; // ms between auto-slides

  if (!slides.length) return;

  /* Build indicator dots */
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className  = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  /* Activate a specific slide */
  function goTo(idx) {
    slides[current].classList.remove('active');
    $$('.dot')[current].classList.remove('active');

    current = (idx + slides.length) % slides.length;

    slides[current].classList.add('active');
    $$('.dot')[current].classList.add('active');
  }

  /* Start auto-play */
  function startAuto() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), INTERVAL);
  }

  /* Manual navigation resets auto-play */
  prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  /* Keyboard arrow navigation */
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { goTo(current - 1); startAuto(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); startAuto(); }
  });

  /* Touch / swipe support */
  let touchStartX = 0;
  const slideshow = $('slideshow');
  slideshow.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  slideshow.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) { goTo(dx < 0 ? current + 1 : current - 1); startAuto(); }
  });

  startAuto();
})();


/* ────────────────────────────────────────────────────────────
   2. NAVBAR – scroll class + hamburger toggle
   ──────────────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar    = $('navbar');
  const hamburger = $('hamburger');
  const navLinks  = $('navLinks');

  /* Add .scrolled class when user scrolls down */
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    highlightActiveLink();
  }, { passive: true });

  /* Hamburger toggle */
  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });

  /* Close menu when clicking outside */
  document.addEventListener('click', e => {
    if (!navbar.contains(e.target)) closeMenu();
  });
})();

/* Exported so onclick="" in HTML can call it */
function closeMenu() {
  const hamburger = $('hamburger');
  const navLinks  = $('navLinks');
  hamburger.classList.remove('open');
  navLinks.classList.remove('open');
  hamburger.setAttribute('aria-expanded', false);
}


/* ────────────────────────────────────────────────────────────
   3. ACTIVE NAV LINK on scroll (Intersection-based)
   ──────────────────────────────────────────────────────────── */
function highlightActiveLink() {
  const sections = ['home', 'products', 'about', 'contact'];
  const scrollY  = window.scrollY + 100;

  sections.forEach(id => {
    const sec  = document.getElementById(id);
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (!sec || !link) return;

    const inView = scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight;
    link.classList.toggle('active', inView);
  });
}


/* ────────────────────────────────────────────────────────────
   4. SCROLL REVEAL ANIMATIONS
      Uses IntersectionObserver; falls back to instant show
   ──────────────────────────────────────────────────────────── */
(function initReveal() {
  const els = $$('.reveal');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    // Fallback: just show everything
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // animate once only
      }
    });
  }, {
    threshold: 0.12,  // trigger when 12% of element is visible
    rootMargin: '0px 0px -40px 0px'
  });

  els.forEach(el => observer.observe(el));
})();


/* ────────────────────────────────────────────────────────────
   5. FOOTER – dynamic copyright year
   ──────────────────────────────────────────────────────────── */
(function setYear() {
  const el = $('footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ────────────────────────────────────────────────────────────
   6. SMOOTH BUTTON RIPPLE EFFECT (optional polish)
   ──────────────────────────────────────────────────────────── */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    // Skip external link buttons — they open a new tab
    if (this.tagName === 'A') return;

    const ripple = document.createElement('span');
    const rect   = this.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height);
    const x      = e.clientX - rect.left  - size / 2;
    const y      = e.clientY - rect.top   - size / 2;

    Object.assign(ripple.style, {
      position:  'absolute',
      borderRadius: '50%',
      width:     size + 'px',
      height:    size + 'px',
      left:      x + 'px',
      top:       y + 'px',
      background:'rgba(255,255,255,0.35)',
      transform: 'scale(0)',
      animation: 'rippleEffect 0.55s linear',
      pointerEvents: 'none'
    });

    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

/* Inject ripple keyframes dynamically */
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  @keyframes rippleEffect {
    to { transform: scale(2.5); opacity: 0; }
  }
`;
document.head.appendChild(rippleStyle);