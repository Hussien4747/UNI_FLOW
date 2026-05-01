/**
 * enhancements.js — Uniflow Pro Features
 * Include on every page. Self-contained, zero dependencies.
 * Features: Custom cursor, Page transitions, Scroll progress bar,
 *           Magnetic buttons, Toast system, Card spotlight glow,
 *           Header shrink on scroll.
 */

(function () {
  'use strict';

  // ==========================================
  // 1. CONSTANTS & CONFIGURATIONS
  // ==========================================
  const CONFIG = {
    cursor: {
      springEase: 0.12,
      interactiveSelectors: 'a, button, [onclick], .doctor-card, .spotlight-card, .role-btn, .nav-item, label, .mypro-id-card, .noti-item, .list-item-card, input, textarea, select'
    },
    magnetic: {
      radius: 70,
      strength: 0.35,
      selectors: '.auth-submit-btn, .get-started-btn, .role-btn, .mypro-btn-primary, .btn-primary, .send-btn'
    },
    spotlight: {
      selectors: '.doctor-card, .stat-card, .mypro-section-card, .mypro-id-card, .list-item-card, .contact-card, .noti-item'
    },
    toasts: {
      defaultDuration: 3500,
      icons: {
        success: '',
        error:   '',
        info:    '',
        warning: ''
      },
      colors: {
        success: 'rgba(46,204,113,.15)',
        error:   'rgba(255,71,87,.15)',
        info:    'rgba(var(--primary-rgb,155,199,243),.15)',
        warning: 'rgba(241,196,15,.15)'
      },
      borders: {
        success: 'rgba(46,204,113,.4)',
        error:   'rgba(255,71,87,.4)',
        info:    'rgba(var(--primary-rgb,155,199,243),.4)',
        warning: 'rgba(241,196,15,.4)'
      }
    }
  };

  // ==========================================
  // 2. UTILITY FUNCTIONS
  // ==========================================
  const Utils = {
    /** Check if device primarily uses touch */
    isTouchDevice: () => window.matchMedia('(pointer: coarse)').matches && !window.matchMedia('(pointer: fine)').matches,
    
    /** Inject a CSS string into the document head safely */
    injectStyles: (id, cssContent) => {
      if (document.getElementById(id)) return;
      const style = document.createElement('style');
      style.id = id;
      style.textContent = cssContent;
      document.head.appendChild(style);
    },
    
    /** Create a DOM element with an ID and inline CSS text */
    createElement: (tag, id, cssText) => {
      const el = document.createElement(tag);
      if (id) el.id = id;
      if (cssText) el.style.cssText = cssText;
      return el;
    }
  };

  // ==========================================
  // 3. FEATURE IMPLEMENTATIONS
  // ==========================================

  /**
   * 3.1 Custom Cursor
   * Replaces default cursor with an animated dot and trailing ring.
   */
  function initCursor() {
    if (Utils.isTouchDevice()) return;

    Utils.injectStyles('uf-cursor-styles', `
      *, *::before, *::after { cursor: none !important; }
      #uf-cursor-dot {
        position: fixed; top: 0; left: 0; pointer-events: none; z-index: 99999;
        width: 8px; height: 8px; border-radius: 50%;
        background: rgba(var(--primary-rgb, 155,199,243), 1);
        transform: translate(-50%, -50%);
        transition: width .15s, height .15s, background .15s, opacity .2s;
        will-change: transform;
      }
      #uf-cursor-ring {
        position: fixed; top: 0; left: 0; pointer-events: none; z-index: 99998;
        width: 36px; height: 36px; border-radius: 50%;
        border: 1.5px solid rgba(var(--primary-rgb, 155,199,243), 0.55);
        transform: translate(-50%, -50%);
        transition: width .25s, height .25s, border-color .25s, opacity .25s;
        will-change: transform;
      }
      body.cursor-hover #uf-cursor-dot { width: 12px; height: 12px; background: rgba(var(--primary-rgb,155,199,243),1); }
      body.cursor-hover #uf-cursor-ring { width: 52px; height: 52px; border-color: rgba(var(--primary-rgb,155,199,243),.9); }
      body.cursor-clicking #uf-cursor-dot { transform: translate(-50%,-50%) scale(.7); }
    `);

    const dot  = Utils.createElement('div', 'uf-cursor-dot');
    const ring = Utils.createElement('div', 'uf-cursor-ring');
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;

    // Track mouse position
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX; 
      mouseY = e.clientY;
      // Dot follows instantly
      dot.style.transform = `translate(${mouseX - 4}px, ${mouseY - 4}px)`;
    });

    // Handle interaction states
    document.addEventListener('mousedown',  () => document.body.classList.add('cursor-clicking'));
    document.addEventListener('mouseup',    () => document.body.classList.remove('cursor-clicking'));
    document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; ring.style.opacity = '1'; });

    // Handle hover states for interactive elements
    document.addEventListener('mouseover', e => {
      if (e.target.closest(CONFIG.cursor.interactiveSelectors)) {
        document.body.classList.add('cursor-hover');
      }
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(CONFIG.cursor.interactiveSelectors)) {
        document.body.classList.remove('cursor-hover');
      }
    });

    // Spring animation loop for the trailing ring
    function springLoop() {
      ringX += (mouseX - ringX) * CONFIG.cursor.springEase;
      ringY += (mouseY - ringY) * CONFIG.cursor.springEase;
      ring.style.transform = `translate(${ringX - 18}px, ${ringY - 18}px)`;
      requestAnimationFrame(springLoop);
    }
    springLoop();
  }

  /**
   * 3.2 Scroll Progress Bar
   * Displays a visual progress bar fixed to the top based on page scroll depth.
   */
  function initScrollProgress() {
    const cssText = `
      position: fixed; top: 0; left: 0; height: 3px; width: 0%;
      background: linear-gradient(90deg, rgba(var(--secondary-rgb,23,107,135),1), rgba(var(--primary-rgb,155,199,243),1));
      z-index: 100000; pointer-events: none;
      transition: width .08s linear;
      box-shadow: 0 0 8px rgba(var(--primary-rgb,155,199,243),.6);
    `;
    const bar = Utils.createElement('div', 'uf-scroll-bar', cssText);
    document.body.appendChild(bar);

    const onScroll = () => {
      const scrolled = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (maxScroll > 0 ? (scrolled / maxScroll) * 100 : 0) + '%';
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /**
   * 3.3 Page Transitions
   * Handles smooth fade-in routing between platform pages.
   */
  function initPageTransitions() {
    const cssText = `
      position: fixed; inset: 0; background: var(--bg-main, #050510);
      z-index: 999998; pointer-events: none;
      opacity: 0; transition: opacity .35s ease;
    `;
    const overlay = Utils.createElement('div', 'uf-page-transition', cssText);
    document.body.appendChild(overlay);

    // Initial fade in
    requestAnimationFrame(() => {
      overlay.style.opacity = '0';
    });

    // Intercept navigation links for fade out
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      
      const href = link.getAttribute('href');
      const isExternalOrAnchor = !href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || link.target === '_blank';
      if (isExternalOrAnchor) return;
      
      // Perform transition on internal navigations
      if (href.endsWith('.html') || (!href.includes('://') && !href.startsWith('#'))) {
        e.preventDefault();
        overlay.style.pointerEvents = 'all';
        overlay.style.opacity = '1';
        setTimeout(() => { window.location.href = href; }, 360);
      }
    });
  }

  /**
   * 3.4 Magnetic Buttons
   * Pulls interactive buttons slightly toward the cursor on hover.
   */
  function initMagneticButtons() {
    if (Utils.isTouchDevice()) return;

    function bindMagneticElement(el) {
      if (el._magneticBound) return;
      el._magneticBound = true;
      el.style.transition = 'transform 0.3s cubic-bezier(.23,1,.32,1), box-shadow 0.3s';

      el.addEventListener('mousemove', e => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width  / 2;
        const centerY = rect.top  + rect.height / 2;
        const distanceX = e.clientX - centerX;
        const distanceY = e.clientY - centerY;
        const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
        
        if (distance < CONFIG.magnetic.radius) {
          el.style.transform = `translate(${distanceX * CONFIG.magnetic.strength}px, ${distanceY * CONFIG.magnetic.strength}px)`;
        }
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0, 0)';
      });
    }

    function scanAndBind() {
      document.querySelectorAll(CONFIG.magnetic.selectors).forEach(bindMagneticElement);
    }

    scanAndBind();
    // Re-bind elements dynamically added via JS
    new MutationObserver(scanAndBind).observe(document.body, { childList: true, subtree: true });
  }

  /**
   * 3.5 Toast Notification System
   * Exposes window.ufToast for triggering pop-ups.
   */
  function initToasts() {
    window.ufToast = function(message, type = 'info', duration) {
      if (window.showToast) {
        window.showToast(message, type);
      }
    };
  }

  /**
   * 3.6 Spotlight Glow on Glass Cards
   * Attaches a mouse-following subtle glow effect to cards.
   */
  function initCardSpotlights() {
    Utils.injectStyles('uf-spotlight-style', `
      .uf-spotlight { position: relative; overflow: hidden; }
      .uf-spotlight-glow {
        position: absolute; border-radius: 50%;
        width: 300px; height: 300px;
        pointer-events: none;
        background: radial-gradient(circle, rgba(var(--primary-rgb,155,199,243),.13) 0%, transparent 70%);
        transform: translate(-50%, -50%);
        transition: opacity .3s; opacity: 0;
        z-index: 0;
      }
      .uf-spotlight:hover .uf-spotlight-glow { opacity: 1; }
      .uf-spotlight > *:not(.uf-spotlight-glow) { position: relative; z-index: 1; }
    `);

    function bindSpotlightElement(el) {
      if (el._spotlightBound) return;
      el._spotlightBound = true;
      el.classList.add('uf-spotlight');
      
      const glow = document.createElement('div');
      glow.className = 'uf-spotlight-glow';
      el.insertBefore(glow, el.firstChild);
      
      el.addEventListener('mousemove', e => {
        const rect = el.getBoundingClientRect();
        glow.style.left = (e.clientX - rect.left) + 'px';
        glow.style.top  = (e.clientY - rect.top)  + 'px';
      });
    }

    function scanAndBind() {
      document.querySelectorAll(CONFIG.spotlight.selectors).forEach(bindSpotlightElement);
    }
    
    scanAndBind();
    new MutationObserver(scanAndBind).observe(document.body, { childList: true, subtree: true });
  }

  /**
   * 3.7 Header Shrink on Scroll
   * Compacts the top navigation bar when scrolled down.
   */
  function initHeaderShrink() {
    const header = document.querySelector('.top-header');
    if (!header) return;

    window.addEventListener('scroll', () => {
      const isScrolled = window.scrollY > 60;
      const isDarkMode = document.documentElement.getAttribute('data-theme') === 'dark';
      const bgColor = isDarkMode ? 'rgba(5,5,16,0.92)' : 'rgba(255,255,255,0.92)';

      if (isScrolled) {
        header.style.height = '64px';
        header.style.background = bgColor;
        header.style.backdropFilter = 'blur(20px)';
        header.style.boxShadow = '0 2px 20px rgba(0,0,0,.15)';
        header.style.transition = 'all .35s ease';
      } else {
        header.style.height = '';
        header.style.background = '';
        header.style.backdropFilter = '';
        header.style.boxShadow = '';
      }
    }, { passive: true });
  }

  // ==========================================
  // 4. MAIN INITIALIZATION
  // ==========================================
  function initializeEnhancements() {
    initCursor();
    initScrollProgress();
    initPageTransitions();
    initMagneticButtons();
    initToasts();
    initCardSpotlights();
    initHeaderShrink();
  }

  // Boot up the features when the DOM is fully constructed
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeEnhancements);
  } else {
    initializeEnhancements();
  }

})();
