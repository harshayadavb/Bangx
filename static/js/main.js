/* ============================================
   BENGX CREATIVE AGENCY — MAIN.JS
   ============================================ */

'use strict';

/* ============ NAVBAR SCROLL ============ */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const handler = () => navbar.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', handler, { passive: true });
  handler();
})();

/* ============ HAMBURGER MENU ============ */
(function initHamburger() {
  const toggle = document.getElementById('hamburger');
  const menu   = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!toggle.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.remove('open');
      toggle.classList.remove('open');
    }
  });
})();

/* ============ SMOOTH SCROLL ============ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - navH, behavior: 'smooth' });
      }
    });
  });
})();

/* ============ FADE-IN ANIMATIONS ============ */
(function initAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => entry.target.classList.add('visible'), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );
  document.querySelectorAll('.fade-in').forEach((el, i) => {
    if (!el.dataset.delay) el.dataset.delay = Math.min(i * 60, 400);
    observer.observe(el);
  });
})();

/* ============ PORTFOLIO IMAGE SLIDER (Case 1) ============ */
const sliderState = { 0: 0, 1: 0, 2: 0 };
const SLIDES_PER_PROJECT = 5;

function goToSlide(projectId, index) {
  sliderState[projectId] = index;
  const track = document.getElementById(`slider-track-${projectId}`);
  const dots  = document.querySelectorAll(`#slider-dots-${projectId} .dot`);
  if (track) track.style.transform = `translateX(-${index * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === index));
}

function slideProject(projectId, direction) {
  const current = sliderState[projectId];
  const next = (current + direction + SLIDES_PER_PROJECT) % SLIDES_PER_PROJECT;
  goToSlide(projectId, next);
}

// Auto-advance sliders every 4 seconds
(function initAutoSlide() {
  [0, 1, 2].forEach(id => {
    setInterval(() => slideProject(id, 1), 4000 + id * 500);
  });
})();

/* ============ THANK YOU POPUP (Case 4) ============ */
function showThankYouPopup() {
  const popup = document.getElementById('thankYouPopup');
  if (!popup) return;
  popup.setAttribute('aria-hidden', 'false');
  popup.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeThankYouPopup() {
  const popup = document.getElementById('thankYouPopup');
  if (!popup) return;
  popup.classList.remove('active');
  popup.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

(function initPopup() {
  const closeBtn = document.getElementById('popupClose');
  if (closeBtn) closeBtn.addEventListener('click', closeThankYouPopup);

  // Close on backdrop click
  const popup = document.getElementById('thankYouPopup');
  if (popup) {
    popup.addEventListener('click', (e) => {
      if (e.target === popup) closeThankYouPopup();
    });
  }

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeThankYouPopup();
  });
})();

/* ============ CONTACT FORM (Cases 2, 3, 4) ============ */
(function initContactForm() {
  const form      = document.getElementById('contactForm');
  if (!form) return;
  const submitBtn = form.querySelector('#submitBtn');
  const statusEl  = document.getElementById('formStatus');

  const setLoading = (loading) => {
    submitBtn.disabled    = loading;
    submitBtn.textContent = loading ? 'Sending…' : 'Send Message →';
  };

  const showStatus = (msg, type) => {
    statusEl.textContent = msg;
    statusEl.className   = `form-status ${type}`;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      name:    form.name.value.trim(),
      email:   form.email.value.trim(),
      phone:   form.phone ? form.phone.value.trim() : '',
      service: form.service.value,
      message: form.message.value.trim(),
    };

    if (!data.name || !data.email || !data.message) {
      showStatus('Please fill in all required fields.', 'error');
      return;
    }

    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(data.email)) {
      showStatus('Please enter a valid email address.', 'error');
      return;
    }

    setLoading(true);
    statusEl.className = 'form-status';

    try {
      const res  = await fetch('/contact', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(data),
      });
      const json = await res.json();

      if (json.success) {
        form.reset();
        showStatus('✓ ' + json.message, 'success');
        // Case 4 — show popup
        showThankYouPopup();
      } else {
        showStatus(json.message || 'Something went wrong. Please try again.', 'error');
      }
    } catch (err) {
      showStatus('Network error. Please try again or email us directly.', 'error');
    } finally {
      setLoading(false);
    }
  });
})();

/* ============ ACTIVE NAV LINK ============ */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(a => a.classList.remove('active'));
          const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
          if (active) active.classList.add('active');
        }
      });
    },
    { threshold: 0.4 }
  );
  sections.forEach(s => observer.observe(s));
})();

// NOTE: Marquee JS clone has been REMOVED (Case 5).
// The HTML now contains the duplicate items inline for a seamless single-pass loop.
