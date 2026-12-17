/* ==========================================================================
   BUZL — Interactive Scripts
   ========================================================================== */

(function () {
  'use strict';

  // 1. Theme Toggle (Light Royal Cobalt default <-> Cohesive Deep Cobalt Dark)
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('buzl-theme');

  if (savedTheme === 'dark' || savedTheme === 'light') {
    root.setAttribute('data-theme', savedTheme);
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('buzl-theme', next);
      themeBtn.setAttribute('aria-pressed', String(next === 'dark'));
    });
  }

  // 2. Sticky Navbar Elevation + Top Reading Progress + Back-to-Top Ring + Nav Scroll-Spy
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('back-to-top');
  const scrollBar = document.getElementById('scroll-progress');
  const bttRing = document.getElementById('btt-ring-progress');
  const ringCircumference = 119.38;
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const trackedSections = ['features', 'who', 'pricing', 'agency', 'faq']
    .map((id) => document.getElementById(id))
    .filter(Boolean)
    .sort((a, b) => a.offsetTop - b.offsetTop);

  function handleScroll() {
    const y = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

    if (navbar) navbar.classList.toggle('scrolled', y > 14);
    if (backToTop) backToTop.classList.toggle('visible', y > 480);
    if (scrollBar) scrollBar.style.width = `${(progress * 100).toFixed(2)}%`;
    if (bttRing) bttRing.style.strokeDashoffset = String(ringCircumference * (1 - progress));

    // Scroll-spy active link
    let activeId = '';
    const offsetY = y + 130;
    trackedSections.forEach((sec) => {
      if (offsetY >= sec.offsetTop) activeId = sec.id;
    });
    navAnchors.forEach((a) => {
      const target = a.getAttribute('href').slice(1);
      a.classList.toggle('active', target === activeId || (activeId === '' && target === ''));
    });
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 3. Mobile Drawer Menu
  const hamburger = document.getElementById('nav-hamburger');
  const mobileMenu = document.getElementById('nav-mobile');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Interactive AI Review Collect Tool Preview
  const reviewTemplates = {
    'Great service':
      '"Really impressed with the great service and the warm, friendly atmosphere. The team went above and beyond to make sure everything was perfect. Highly recommend to anyone looking for a reliable, quality experience!"',
    'Friendly staff':
      '"The staff was incredibly friendly and welcoming! They greeted me with a smile and made sure all my questions were answered. Exceptional customer service!"',
    'Fast delivery':
      '"Super fast delivery! Order arrived much quicker than expected, well-packaged and in perfect condition. Will definitely be ordering from here again!"',
    'Good value':
      '"Great quality and amazing prices. You really get the best value for your money here. Excellent service without breaking the bank!"',
    'Clean space':
      '"The place is absolutely spotless! Extremely clean, neat, and well-organized. It is clear they take hygiene and presentation very seriously."'
  };

  const expPills = document.querySelectorAll('.exp-pill');
  const reviewQuoteEl = document.getElementById('review-quote-preview');
  const copyReviewBtn = document.getElementById('copy-review-btn');

  expPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      expPills.forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-pressed', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-pressed', 'true');

      const key = pill.getAttribute('data-exp');
      const starsEl = document.querySelector('.review-output-box .stars-row');
      if (reviewQuoteEl && reviewTemplates[key]) {
        reviewQuoteEl.classList.add('swapping');
        if (starsEl) starsEl.classList.add('pop');
        setTimeout(() => {
          reviewQuoteEl.textContent = reviewTemplates[key];
          reviewQuoteEl.classList.remove('swapping');
          if (starsEl) starsEl.classList.remove('pop');
        }, 160);
      }
    });
  });

  if (copyReviewBtn && reviewQuoteEl) {
    copyReviewBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(reviewQuoteEl.textContent.replace(/^"|"$/g, ''));
        const orig = copyReviewBtn.textContent;
        copyReviewBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyReviewBtn.textContent = orig;
        }, 1500);
      } catch (_) {
        copyReviewBtn.textContent = 'Ready';
      }
    });
  }

  // 5. Quarterly / Yearly Billing Toggle
  const billingSwitch = document.getElementById('billing-switch');
  const lblQuarterly = document.getElementById('lbl-quarterly');
  const lblYearly = document.getElementById('lbl-yearly');
  const priceValues = document.querySelectorAll('[data-q-price]');
  const pricePeriods = document.querySelectorAll('[data-q-period]');
  let isYearly = false;

  function updateBilling() {
    if (billingSwitch) billingSwitch.setAttribute('aria-checked', String(isYearly));
    if (lblQuarterly) lblQuarterly.classList.toggle('active', !isYearly);
    if (lblYearly) lblYearly.classList.toggle('active', isYearly);

    [...priceValues, ...pricePeriods].forEach((el) => el.classList.add('price-pop'));
    setTimeout(() => {
      priceValues.forEach((el) => {
        el.textContent = isYearly ? el.dataset.yPrice : el.dataset.qPrice;
      });
      pricePeriods.forEach((el) => {
        el.textContent = isYearly ? el.dataset.yPeriod : el.dataset.qPeriod;
      });
      [...priceValues, ...pricePeriods].forEach((el) => el.classList.remove('price-pop'));
    }, 140);
  }

  if (billingSwitch) {
    billingSwitch.addEventListener('click', () => {
      isYearly = !isYearly;
      updateBilling();
    });
  }
  if (lblQuarterly) {
    lblQuarterly.addEventListener('click', () => {
      isYearly = false;
      updateBilling();
    });
  }
  if (lblYearly) {
    lblYearly.addEventListener('click', () => {
      isYearly = true;
      updateBilling();
    });
  }

  // 6. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');

      faqItems.forEach((other) => {
        other.classList.remove('open');
        const ot = other.querySelector('.faq-trigger');
        const op = other.querySelector('.faq-panel');
        if (ot) ot.setAttribute('aria-expanded', 'false');
        if (op) op.style.maxHeight = null;
      });

      if (!wasOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  // 7. App Store Coming-Soon Modal (Fixes dead no-op button)
  const appStoreTriggers = document.querySelectorAll('.js-appstore-trigger');
  const modal = document.getElementById('appstore-modal');
  const closeModal = document.getElementById('close-appstore-modal');

  appStoreTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (modal) modal.classList.add('open');
    });
  });

  if (closeModal && modal) {
    closeModal.addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') modal.classList.remove('open');
    });
  }

  // 8. Scroll Reveal Animation + Stats Counter
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 0px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  const statsSection = document.querySelector('.stats-strip');
  const countEls = document.querySelectorAll('.stat-value[data-count-to], .stat-value[data-count-decimal]');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateStat(el) {
    const targetDec = el.dataset.countDecimal;
    if (targetDec) {
      const target = parseFloat(targetDec);
      const prefix = el.dataset.countPrefix || '';
      const start = performance.now();
      const dur = 900;
      function stepDec(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${prefix}${(target * eased).toFixed(1)}`;
        if (t < 1) requestAnimationFrame(stepDec);
        else el.textContent = `${prefix}${targetDec}`;
      }
      requestAnimationFrame(stepDec);
      return;
    }

    const targetInt = parseInt(el.dataset.countTo, 10);
    const suffix = el.dataset.countSuffix || '';
    const start = performance.now();
    const dur = 1100;
    function stepInt(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(targetInt * eased);
      el.textContent = `${val.toLocaleString('en-US')}${suffix}`;
      if (t < 1) requestAnimationFrame(stepInt);
      else el.textContent = `${targetInt.toLocaleString('en-US')}${suffix}`;
    }
    requestAnimationFrame(stepInt);
  }

  if (statsSection && countEls.length && !prefersReduced && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            countEls.forEach(animateStat);
            statsObserver.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    statsObserver.observe(statsSection);
  }
})();
