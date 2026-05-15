/**
 * script.js — Gushwork Assignment
 * Handles:
 *  1. Sticky header (show/hide on scroll direction)
 *  2. Image carousel (drag, button, dot navigation)
 *  3. Scroll-reveal animations
 *  4. Mobile menu toggle
 *  5. Contact form submission feedback
 */

/* ══════════════════════════════════════════════════════════
   1. STICKY HEADER
   — Appears when user scrolls past the hero section.
   — Hides when user scrolls back up.
   ══════════════════════════════════════════════════════════ */
(function initStickyHeader() {
  const stickyHeader = document.getElementById('stickyHeader');
  const hero         = document.getElementById('hero');

  let lastScrollY    = window.scrollY;
  let heroBottom     = 0;

  /** Recalculate hero bottom on resize */
  function updateHeroBottom() {
    heroBottom = hero ? hero.offsetTop + hero.offsetHeight : window.innerHeight;
  }
  updateHeroBottom();
  window.addEventListener('resize', updateHeroBottom);

  function onScroll() {
    const currentY = window.scrollY;
    const pastHero = currentY > heroBottom;

    if (pastHero && currentY < lastScrollY) {
      // Scrolling UP and past hero → show sticky header
      stickyHeader.classList.add('is-visible');
      stickyHeader.classList.remove('is-hidden');
      stickyHeader.removeAttribute('aria-hidden');
    } else if (!pastHero || currentY > lastScrollY) {
      // Scrolling DOWN, or not past hero → hide sticky header
      stickyHeader.classList.remove('is-visible');
      stickyHeader.classList.add('is-hidden');
      stickyHeader.setAttribute('aria-hidden', 'true');
    }

    lastScrollY = currentY;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();


/* ══════════════════════════════════════════════════════════
   2. IMAGE CAROUSEL
   — Supports: arrow buttons, dot indicators, drag/swipe
   ══════════════════════════════════════════════════════════ */
(function initCarousel() {
  const carousel   = document.getElementById('carousel');
  const prevBtn    = document.getElementById('prevBtn');
  const nextBtn    = document.getElementById('nextBtn');
  const dotsContainer = document.getElementById('carouselDots');

  if (!carousel) return;

  const items      = Array.from(carousel.querySelectorAll('.carousel-item'));
  const total      = items.length;
  let currentIndex = 0;

  /* ── Build dot buttons ─────────────────────────────── */
  items.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className   = 'carousel-dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    dot.addEventListener('click', () => scrollToIndex(i));
    dotsContainer.appendChild(dot);
  });

  const dots = Array.from(dotsContainer.querySelectorAll('.carousel-dot'));

  /* ── Update active state ───────────────────────────── */
  function updateActive(index) {
    currentIndex = index;

    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === index);
      d.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });

    // Disable prev/next at edges
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index >= total - visibleCount();
  }

  /** How many items are fully visible at current viewport width */
  function visibleCount() {
    const itemW   = items[0].offsetWidth + 24; // 24 = gap
    const trackW  = carousel.offsetWidth;
    return Math.max(1, Math.floor(trackW / itemW));
  }

  /* ── Scroll carousel to a given item index ─────────── */
  function scrollToIndex(index) {
    const clampedIndex = Math.max(0, Math.min(index, total - 1));
    const itemW        = items[0].offsetWidth + 24; // width + gap
    carousel.scrollTo({
      left:     itemW * clampedIndex,
      behavior: 'smooth'
    });
    updateActive(clampedIndex);
  }

  /* ── Arrow buttons ─────────────────────────────────── */
  prevBtn.addEventListener('click', () => scrollToIndex(currentIndex - 1));
  nextBtn.addEventListener('click', () => scrollToIndex(currentIndex + 1));

  // Initial state
  prevBtn.disabled = true;

  /* ── Sync dots on native scroll (drag/swipe) ───────── */
  let scrollTimer;
  carousel.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const itemW = items[0].offsetWidth + 24;
      const idx   = Math.round(carousel.scrollLeft / itemW);
      updateActive(idx);
    }, 80);
  }, { passive: true });

  /* ── Mouse drag support ────────────────────────────── */
  let isDragging = false;
  let dragStartX = 0;
  let dragScrollLeft = 0;

  carousel.addEventListener('mousedown', (e) => {
    isDragging   = true;
    dragStartX   = e.clientX;
    dragScrollLeft = carousel.scrollLeft;
    carousel.style.userSelect = 'none';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    carousel.scrollLeft = dragScrollLeft - dx;
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
    carousel.style.userSelect = '';
  });

  /* ── Keyboard navigation ───────────────────────────── */
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  scrollToIndex(currentIndex - 1);
    if (e.key === 'ArrowRight') scrollToIndex(currentIndex + 1);
  });

  /* Re-check on resize */
  window.addEventListener('resize', () => updateActive(currentIndex));
})();


/* ══════════════════════════════════════════════════════════
   3. SCROLL REVEAL
   — Adds .is-visible to .reveal elements when they enter
     the viewport (IntersectionObserver).
   ══════════════════════════════════════════════════════════ */
(function initScrollReveal() {
  // Add .reveal class to sections and cards
  const targets = document.querySelectorAll(
    '.stat-card, .service-card, .carousel-item, .testimonial-card, ' +
    '.about__text, .about__stats, .contact__text, .contact__form, ' +
    '.section-header, .marquee-strip'
  );

  targets.forEach((el) => el.classList.add('reveal'));

  if (!('IntersectionObserver' in window)) {
    // Fallback: just show everything
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // only animate once
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  targets.forEach((el) => observer.observe(el));
})();


/* ══════════════════════════════════════════════════════════
   4. MOBILE MENU
   ══════════════════════════════════════════════════════════ */
(function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    hamburger.classList.toggle('is-open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      hamburger.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
      mobileMenu.classList.remove('is-open');
      hamburger.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
})();


/* ══════════════════════════════════════════════════════════
   5. CONTACT FORM — basic client-side feedback
   ══════════════════════════════════════════════════════════ */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Simple validation
    const name    = form.name.value.trim();
    const email   = form.email.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      // Shake invalid empty fields
      [form.name, form.email, form.message].forEach((field) => {
        if (!field.value.trim()) {
          field.style.borderColor = '#c84b2f';
          field.addEventListener('input', () => {
            field.style.borderColor = '';
          }, { once: true });
        }
      });
      return;
    }

    // Simulate send (replace with real API call if needed)
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled    = true;

    setTimeout(() => {
      form.reset();
      btn.textContent = 'Send Message →';
      btn.disabled    = false;
      success.classList.add('is-visible');
      setTimeout(() => success.classList.remove('is-visible'), 5000);
    }, 1200);
  });
})();