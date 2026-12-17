/* ==========================================================================
   BUZL — Shared Subpage Interactions
   (Auto-generated TOC with Scroll Highlight, Legacy FAQ Accordions & Reveal)
   ========================================================================== */

(function () {
  'use strict';

  function initSubpages() {
    // 1. Ensure .reveal elements show cleanly (mirrors root & service reveals)
    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach((el) => {
      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(
          (entries, observer) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('revealed', 'is-in');
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08 }
        );
        obs.observe(el);
      } else {
        el.classList.add('revealed', 'is-in');
      }
    });

    // Safety fallback for above-the-fold reveals
    setTimeout(() => {
      document.querySelectorAll('.hero .reveal, .subpage-banner .reveal').forEach((el) => {
        el.classList.add('revealed', 'is-in');
      });
    }, 120);

    // 2. Support legacy .faq-q buttons (used in Chennai & subpages)
    const legacyFaqBtns = document.querySelectorAll('.faq-q');
    legacyFaqBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        if (!item) return;
        const wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item').forEach((i) => {
          i.classList.remove('open');
          const q = i.querySelector('.faq-q');
          if (q) q.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    // 3. Auto-build Table of Contents for Blog & Resource Guides (.buzl-toc-list)
    const postBody = document.querySelector('.post-body');
    const tocList = document.querySelector('.buzl-toc-list');
    if (postBody && tocList) {
      const headings = Array.from(postBody.querySelectorAll('h1, h2, h3'));
      if (headings.length === 0) {
        tocList.innerHTML = '<li class="buzl-toc-empty">No sections found.</li>';
      } else {
        tocList.innerHTML = '';
        const usedIds = new Set();
        headings.forEach((h, idx) => {
          let id =
            h.id ||
            h.textContent
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') ||
            'section-' + idx;
          let unique = id;
          let n = 2;
          while (usedIds.has(unique) || (document.getElementById(unique) && document.getElementById(unique) !== h)) {
            unique = id + '-' + n++;
          }
          usedIds.add(unique);
          h.id = unique;

          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = '#' + unique;
          a.textContent = h.textContent.trim();
          a.className = h.tagName === 'H3' ? 'toc-sub' : 'toc-main';
          li.appendChild(a);
          tocList.appendChild(li);
        });

        const tocLinks = Array.from(tocList.querySelectorAll('a'));
        const updateTocActive = () => {
          const y = (window.scrollY || window.pageYOffset) + 140;
          let activeIdx = 0;
          headings.forEach((h, i) => {
            if (h.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) <= y) {
              activeIdx = i;
            }
          });
          tocLinks.forEach((a, i) => a.classList.toggle('active', i === activeIdx));
        };
        window.addEventListener('scroll', updateTocActive, { passive: true });
        updateTocActive();
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSubpages);
  } else {
    initSubpages();
  }
})();
