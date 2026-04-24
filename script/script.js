'use strict';

/* ============================================================
   DEREVO WORKSHOP — script.js
   Vanilla JS + GSAP + ScrollTrigger
   ============================================================ */

/* ============================================================
   1. GSAP REGISTRATION
   ============================================================ */
gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   2. HEADER — scroll shadow + burger menu
   ============================================================ */
(function initHeader() {
  const header  = document.getElementById('header');
  const burger  = document.getElementById('headerBurger');
  const nav     = document.getElementById('headerNav');

  if (!header || !burger || !nav) return;

  /* Scroll shadow */
  const onScroll = () => {
    header.classList.toggle('header--scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Burger toggle */
  const openMenu = () => {
    nav.classList.add('header__nav--open');
    burger.classList.add('header__burger--open');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    nav.classList.remove('header__nav--open');
    burger.classList.remove('header__burger--open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.contains('header__nav--open');
    isOpen ? closeMenu() : openMenu();
  });

  /* Close on nav link click (mobile) */
  nav.querySelectorAll('.header__nav-link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  /* Close on Escape */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
})();

/* ============================================================
   3. SMOOTH ANCHOR SCROLL
   ============================================================ */
(function initSmoothScroll() {
  const HEADER_H = 72;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - HEADER_H;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ============================================================
   5. FAQ — Vanilla JS accordion
   ============================================================ */
(function initFaq() {
  const items = document.querySelectorAll('.faq__item');
  if (!items.length) return;

  items.forEach((item) => {
    const btn    = item.querySelector('.faq__question');
    const answer = item.querySelector('.faq__answer');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('faq__item--open');

      /* Close all others */
      items.forEach((other) => {
        if (other !== item) {
          other.classList.remove('faq__item--open');
          const otherBtn = other.querySelector('.faq__question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      /* Toggle current */
      item.classList.toggle('faq__item--open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });
})();

/* ============================================================
   6. GALLERY — subtle entrance animation (Intersection Observer)
   ============================================================ */
(function initGallery() {
  const cards = document.querySelectorAll('.gallery__card');
  if (!cards.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('gallery__card--visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  cards.forEach((card, i) => {
    /* Stagger via CSS custom property */
    card.style.setProperty('--card-delay', `${i * 60}ms`);
    observer.observe(card);
  });
})();

/* ============================================================
   7. LIGHTBOX — gallery viewer with keyboard & touch support
   ============================================================ */
(function initLightbox() {
  const lightbox   = document.getElementById('lightbox');
  const closeBtn   = document.getElementById('lightboxClose');
  const prevBtn    = document.getElementById('lightboxPrev');
  const nextBtn    = document.getElementById('lightboxNext');
  const media      = document.getElementById('lightboxMedia');
  const tagEl      = document.getElementById('lightboxTag');
  const titleEl    = document.getElementById('lightboxTitle');
  const metaEl     = document.getElementById('lightboxMeta');
  const currentEl  = document.getElementById('lightboxCurrent');
  const totalEl    = document.getElementById('lightboxTotal');

  if (!lightbox) return;

  const cards = [...document.querySelectorAll('.gallery__card')];
  let currentIndex = 0;
  let isAnimating  = false;

  /* Build data index from card content */
  const items = cards.map((card, i) => {
    const thumbEl = card.querySelector('.gallery__thumb');
    const thumbNum = [...(thumbEl ? thumbEl.classList : [])].reduce((acc, cls) => {
      const m = cls.match(/gallery__thumb--(\d+)/);
      return m ? m[1] : acc;
    }, '1');
    return {
      thumb: thumbNum,
      tag:   card.querySelector('.gallery__overlay-tag')?.textContent.trim()   || '',
      title: card.querySelector('.gallery__overlay-title')?.textContent.trim() || '',
      meta:  card.querySelector('.gallery__overlay-meta')?.textContent.trim()  || '',
    };
  });

  if (totalEl) totalEl.textContent = items.length;

  function show(index, animate) {
    if (isAnimating) return;
    const item = items[index];
    currentIndex = index;
    if (currentEl) currentEl.textContent = index + 1;

    if (animate) {
      isAnimating = true;
      media.classList.add('lightbox--fade');
      setTimeout(() => {
        applyItem(item);
        media.classList.remove('lightbox--fade');
        isAnimating = false;
      }, 220);
    } else {
      applyItem(item);
    }
  }

  function applyItem(item) {
    media.dataset.thumb = item.thumb;
    if (tagEl)   tagEl.textContent   = item.tag;
    if (titleEl) titleEl.textContent = item.title;
    if (metaEl)  metaEl.textContent  = item.meta;
  }

  function open(index) {
    show(index, false);
    lightbox.classList.add('lightbox--open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn && closeBtn.focus();
  }

  function close() {
    lightbox.classList.remove('lightbox--open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function prev() { show((currentIndex - 1 + items.length) % items.length, true); }
  function next() { show((currentIndex + 1) % items.length, true); }

  /* Attach click to each card */
  cards.forEach((card, i) => {
    card.addEventListener('click', () => open(i));
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (prevBtn)  prevBtn.addEventListener('click', prev);
  if (nextBtn)  nextBtn.addEventListener('click', next);

  /* Close on backdrop click (not on inner content) */
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });

  /* Keyboard */
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('lightbox--open')) return;
    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowLeft')  prev();
    if (e.key === 'ArrowRight') next();
  });

  /* Touch swipe */
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
  }, { passive: true });
})();

/* ============================================================
   8. REVIEWS — entrance animation + 3D Tilt effect
   ============================================================ */
(function initReviews() {
  const cards = document.querySelectorAll('.reviews__card');
  if (!cards.length) return;

  /* --- Entrance animation via IntersectionObserver --- */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reviews__card--visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    cards.forEach((card, i) => {
      card.style.setProperty('--card-stagger', `${i * 90}ms`);
      observer.observe(card);
    });
  } else {
    /* Fallback: show immediately if IO not supported */
    cards.forEach((card) => card.classList.add('reviews__card--visible'));
  }

  /* --- 3D Tilt effect (desktop only) --- */
  if (window.matchMedia('(hover: none)').matches) return;

  const MAX_TILT = 13; /* max degrees */

  cards.forEach((card) => {
    const baseDeg = parseFloat(card.dataset.rotate) || 0;

    card.addEventListener('mouseenter', () => {
      /* Switch to snappy transition while tracking cursor */
      card.style.transition = 'transform 0.08s linear, box-shadow 0.3s ease';
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      /* Normalise offset to -1…+1 */
      const dx   = (e.clientX - cx) / (rect.width  / 2);
      const dy   = (e.clientY - cy) / (rect.height / 2);
      const rotX = (-dy * MAX_TILT).toFixed(2);
      const rotY = ( dx * MAX_TILT).toFixed(2);

      card.style.transform =
        `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotate(${baseDeg}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      /* Remove inline transition — CSS takes over with smooth 0.65s return */
      card.style.transition = '';
      /* Remove inline transform — CSS reverts to rotate(var(--rotate-base)) */
      card.style.transform  = '';
    });
  });
})();

/* ============================================================
   9. HERO — parallax on image wrap (GSAP, subtle)
   ============================================================ */
(function initHeroParallax() {
  const imageWrap = document.querySelector('.hero__image-wrap');
  if (!imageWrap) return;

  gsap.to(imageWrap, {
    y: 40,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });
})();

/* ============================================================
   10. WORKFLOW — laser dot cuts through + nodes & cards reveal
   ============================================================ */
(function initWorkflow() {
  const section = document.querySelector('.workflow');
  if (!section) return;

  const line  = section.querySelector('.workflow__line');
  const dot   = section.querySelector('.workflow__laser-dot');
  const steps = [...section.querySelectorAll('.workflow__step')];

  if (!line || !steps.length) return;

  /* Hide everything before any scroll event fires */
  gsap.set(line, { height: '0%' });
  if (dot) gsap.set(dot, { top: '0%' });

  steps.forEach((step) => {
    const node = step.querySelector('.workflow__node');
    const card = step.querySelector('.workflow__card');
    if (node) gsap.set(node, { scale: 0, opacity: 0 });
    if (card) gsap.set(card, { opacity: 0, y: 30 });
  });

  /* Laser dot moves down while burn trace grows behind it — both scrubbed */
  const laserTl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top 33%',
      end: 'bottom 78%',
      scrub: 0.8,
    },
  });

  laserTl
    .to(line, { height: '100%', ease: 'none' }, 0)
    .to(dot,  { top: '100%',    ease: 'none' }, 0);

  /*
   * As the dot reaches a node the node "burns" into existence (scale pop),
   * then a beat later the card fades in.
   * start 'top 68%' fires first (step lower in viewport),
   * start 'top 60%' fires second (step has scrolled a bit higher).
   */
  steps.forEach((step) => {
    const node = step.querySelector('.workflow__node');
    const card = step.querySelector('.workflow__card');

    if (node) {
      gsap.to(node, {
        scale: 1,
        opacity: 1,
        duration: 0.3,
        ease: 'back.out(2)',
        scrollTrigger: {
          trigger: step,
          start: 'top 68%',
          toggleActions: 'play none none none',
        },
      });
    }

    if (card) {
      gsap.to(card, {
        opacity: 1,
        y: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: step,
          start: 'top 60%',
          toggleActions: 'play none none none',
        },
      });
    }
  });
})();
