/* ============================================================
   script.js — Mangalam HDPE Pipes Product Page
   Modules:
     1. Sticky Product Header
     2. Product Image Carousel + Hover Zoom
     3. FAQ Accordion
     4. Industries Horizontal Carousel
     5. Manufacturing Process Tabs
     6. Modal Open / Close
     7. Mobile Hamburger Menu
     8. Products Dropdown (desktop)
     9. Contact Form (basic validation)
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  initStickyHeader();
  initCarousel();
  initZoom();
  initFAQ();
  initIndustriesCarousel();
  initProcess();
  initModals();
  initHamburger();
  initDropdown();
  initForms();
  wireQuoteButtons();
  wireTechSpecsButton();
});


/* ============================================================
   1. STICKY PRODUCT HEADER
   Shows when scrolled past the hero fold AND scrolling down.
   Hides when scrolling up or when back above the fold.
   Adjusts the sticky main-nav top offset to sit below it.
   ============================================================ */
function initStickyHeader() {
  var stickyHeader = document.getElementById('sticky-product-header');
  var hero         = document.getElementById('hero');

  if (!stickyHeader || !hero) return;

  var skipNextScroll = true;
  var lastScrollY    = window.scrollY;

  function showStickyHeader() {
    stickyHeader.classList.add('is-visible');
    stickyHeader.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-sticky-product');
  }

  function hideStickyHeader() {
    stickyHeader.classList.remove('is-visible');
    stickyHeader.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-sticky-product');
    document.body.classList.remove('has-nav-over-sticky');
  }

  window.addEventListener('scroll', function () {
    var currentScrollY = window.scrollY;

    // Skip first event - may be a scroll-restoration fire on page load.
    if (skipNextScroll) {
      skipNextScroll = false;
      lastScrollY = currentScrollY;
      return;
    }

    var heroBottom    = Math.max(
      hero.offsetTop + hero.offsetHeight,
      window.innerHeight * 0.9
    );
    var scrollingDown = currentScrollY > lastScrollY;
    var pastFold      = currentScrollY > heroBottom;
    var navRevealOffset = Math.max(120, Math.min(220, window.innerHeight * 0.22));
    var navRevealLine = heroBottom + navRevealOffset;

    // Phase 1: show only sticky price header after first fold.
    // Phase 2: show main nav above sticky header after deeper scroll.
    if (pastFold && scrollingDown) {
      showStickyHeader();
      if (window.innerWidth > 800 && currentScrollY > navRevealLine) {
        document.body.classList.add('has-nav-over-sticky');
      } else {
        document.body.classList.remove('has-nav-over-sticky');
      }
    } else {
      hideStickyHeader();
    }

    lastScrollY = currentScrollY;
  }, { passive: true });

  window.addEventListener('resize', function () {
    if (window.scrollY <= hero.offsetTop + hero.offsetHeight) {
      hideStickyHeader();
    }
  }, { passive: true });
}

/* ============================================================
   2. PRODUCT IMAGE CAROUSEL
   Clicking a thumbnail swaps the main image source and updates
   the active thumbnail state.
   ============================================================ */
function initCarousel() {
  var mainImg         = document.getElementById('carousel-main-img');
  var thumbsContainer = document.getElementById('product-carousel');
  var stickyImg       = document.getElementById('sticky-product-img');
  var prevBtn         = document.getElementById('carousel-prev');
  var nextBtn         = document.getElementById('carousel-next');

  if (!mainImg || !thumbsContainer) return;

  var thumbs = Array.prototype.slice.call(thumbsContainer.querySelectorAll('.carousel__thumb'));
  if (!thumbs.length) return;

  function resetZoomState() {
    var zoomResult = document.getElementById('zoom-result');
    if (zoomResult) {
      zoomResult.classList.remove('is-active');
      zoomResult.style.backgroundImage = '';
      zoomResult.style.display = 'none';
    }

    var zoomLens = document.getElementById('zoom-lens');
    if (zoomLens) zoomLens.style.display = 'none';
  }

  function setActiveImage(index) {
    var len = thumbs.length;
    var safeIndex = ((index % len) + len) % len;
    var activeThumb = thumbs[safeIndex];
    var src = activeThumb.getAttribute('data-src');
    if (!src) return;

    mainImg.src = src;

    thumbs.forEach(function (thumb, i) {
      var isActive = i === safeIndex;
      thumb.classList.toggle('active', isActive);
      thumb.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    if (stickyImg) {
      var thumbImg = activeThumb.querySelector('img');
      stickyImg.src = thumbImg ? thumbImg.src : src;
    }

    resetZoomState();
  }

  thumbs.forEach(function (thumb, i) {
    thumb.addEventListener('click', function () {
      setActiveImage(i);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      var current = thumbs.findIndex(function (thumb) { return thumb.classList.contains('active'); });
      setActiveImage(current - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      var current = thumbs.findIndex(function (thumb) { return thumb.classList.contains('active'); });
      setActiveImage(current + 1);
    });
  }

  var initialActive = thumbs.findIndex(function (thumb) { return thumb.classList.contains('active'); });
  setActiveImage(initialActive >= 0 ? initialActive : 0);
}

/* ============================================================
   3. IMAGE ZOOM (desktop only)
   Hover over the main product image:
     - A lens square follows the cursor
     - A result panel to the right shows the magnified area
   Uses CSS background-image trick for the zoomed view.
   Disabled on touch devices / screens narrower than 1080px.
   ============================================================ */
function initZoom() {
  var stage      = document.getElementById('carousel-stage');
  var mainImg    = document.getElementById('carousel-main-img');
  var lens       = document.getElementById('zoom-lens');
  var result     = document.getElementById('zoom-result');

  if (!stage || !mainImg || !lens || !result) return;

  var ZOOM_RATIO = 2.5;

  /* Check if zoom is appropriate for current viewport */
  function zoomEnabled() {
    return window.innerWidth > 1080;
  }

  stage.addEventListener('mouseenter', function () {
    if (!zoomEnabled()) return;
    lens.style.display   = 'block';
    result.style.display = 'block';
    result.style.backgroundImage = 'url(' + mainImg.src + ')';
    // Trigger fade-in on next frame so the display:block has painted first
    requestAnimationFrame(function () { result.classList.add('is-active'); });
  });

  stage.addEventListener('mouseleave', function () {
    result.classList.remove('is-active');
    lens.style.display   = 'none';
    // Delay hiding until fade-out transition completes (150ms)
    setTimeout(function () { result.style.display = 'none'; }, 150);
  });

  stage.addEventListener('mousemove', function (e) {
    if (!zoomEnabled()) return;

    var rect    = mainImg.getBoundingClientRect();
    var lensW   = lens.offsetWidth;
    var lensH   = lens.offsetHeight;

    /* Cursor position relative to image */
    var x = e.clientX - rect.left;
    var y = e.clientY - rect.top;

    /* Lens top-left position (clamped to image bounds) */
    var lensX = Math.max(0, Math.min(x - lensW / 2, rect.width  - lensW));
    var lensY = Math.max(0, Math.min(y - lensH / 2, rect.height - lensH));

    lens.style.left = lensX + 'px';
    lens.style.top  = lensY + 'px';

    /* Result panel: background-size = image × zoom ratio */
    var bgW = rect.width  * ZOOM_RATIO;
    var bgH = rect.height * ZOOM_RATIO;

    /* Offset so the area under the lens maps to (0,0) of the result */
    var bgX = -(lensX * ZOOM_RATIO);
    var bgY = -(lensY * ZOOM_RATIO);

    result.style.backgroundSize     = bgW + 'px ' + bgH + 'px';
    result.style.backgroundPosition = bgX + 'px ' + bgY + 'px';
    result.style.backgroundRepeat   = 'no-repeat';
    result.style.backgroundImage    = 'url(' + mainImg.src + ')';
  });

  /* Re-evaluate on resize */
  window.addEventListener('resize', function () {
    if (!zoomEnabled()) {
      lens.style.display   = 'none';
      result.style.display = 'none';
    }
  }, { passive: true });
}
/* ============================================================
   4. FAQ ACCORDION
   Clicking a header toggles the body open/closed.
   Uses max-height transition for smooth animation.
   First item starts open.
   ============================================================ */
function initFAQ() {
  var items = document.querySelectorAll('.accordion__item');

  /* Open first item by default */
  if (items.length > 0) {
    openAccordionItem(items[0]);
  }

  items.forEach(function (item) {
    var header = item.querySelector('.accordion__header');
    var body   = item.querySelector('.accordion__body');
    if (!header || !body) return;

    header.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');

      /* Close all */
      items.forEach(function (i) { closeAccordionItem(i); });

      /* Toggle clicked */
      if (!isOpen) openAccordionItem(item);
    });
  });

  function openAccordionItem(item) {
    var header = item.querySelector('.accordion__header');
    var body   = item.querySelector('.accordion__body');
    item.classList.add('is-open');
    if (header) header.setAttribute('aria-expanded', 'true');
    if (body) {
      body.removeAttribute('hidden');
      /* force reflow then set max-height so transition fires */
      body.style.maxHeight = body.scrollHeight + 'px';
    }
  }

  function closeAccordionItem(item) {
    var header = item.querySelector('.accordion__header');
    var body   = item.querySelector('.accordion__body');
    item.classList.remove('is-open');
    if (header) header.setAttribute('aria-expanded', 'false');
    if (body) {
      body.style.maxHeight = '0';
    }
  }
}


/* ============================================================
   5. INDUSTRIES HORIZONTAL CAROUSEL
   Prev/Next buttons scroll the track by the width of one card
   (including gap). Infinite-scroll wrapping is NOT used —
   buttons are disabled at the ends.
   ============================================================ */
function initIndustriesCarousel() {
  var track    = document.getElementById('industries-track');
  var prevBtn  = document.getElementById('industries-prev');
  var nextBtn  = document.getElementById('industries-next');

  if (!track || !prevBtn || !nextBtn) return;

  var currentIndex = 0;

  function getCardWidth() {
    var card = track.querySelector('.industry-card');
    if (!card) return 300;
    /* card width + gap (20px) */
    return card.offsetWidth + 20;
  }

  function getVisibleCount() {
    var viewport = track.parentElement;
    if (!viewport) return 1;
    return Math.floor(viewport.offsetWidth / getCardWidth());
  }

  function getTotalCards() {
    return track.querySelectorAll('.industry-card').length;
  }

  function updateButtons() {
    var total   = getTotalCards();
    var visible = getVisibleCount();
    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex >= total - visible;
  }

  function slideTo(index) {
    var viewport = track.parentElement;
    var cardW    = getCardWidth();
    viewport.scrollTo({ left: index * cardW, behavior: 'smooth' });
    currentIndex = index;
    updateButtons();
  }

  prevBtn.addEventListener('click', function () {
    if (currentIndex > 0) slideTo(currentIndex - 1);
  });

  nextBtn.addEventListener('click', function () {
    var total   = getTotalCards();
    var visible = getVisibleCount();
    if (currentIndex < total - visible) slideTo(currentIndex + 1);
  });

  /* Re-evaluate on resize */
  window.addEventListener('resize', function () {
    slideTo(0);
  }, { passive: true });

  updateButtons();
}


/* ============================================================
   6. MANUFACTURING PROCESS TABS
   Clicking a tab shows its panel and hides others.
   Prev/Next buttons inside each panel also advance the step.
   ============================================================ */
function initProcess() {
  var tabs        = document.querySelectorAll('.process__tab');
  var panels      = document.querySelectorAll('.process__panel');
  var prevButtons = document.querySelectorAll('.process-prev-btn');
  var nextButtons = document.querySelectorAll('.process-next-btn');

  if (!tabs.length || !panels.length) return;

  var totalSteps = tabs.length;

  function activateStep(stepIndex) {
    /* Clamp */
    stepIndex = Math.max(0, Math.min(stepIndex, totalSteps - 1));

    /* Tabs */
    tabs.forEach(function (tab, i) {
      var isActive = i === stepIndex;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    /* Panels */
    panels.forEach(function (panel, i) {
      var isActive = i === stepIndex;
      panel.classList.toggle('active', isActive);
      if (isActive) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });

    /* Scroll active tab into view */
    var activeTab = tabs[stepIndex];
    if (activeTab) {
      activeTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }

  /* Tab click */
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activateStep(parseInt(this.getAttribute('data-step'), 10));
    });
  });

  /* Prev buttons */
  prevButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var step = parseInt(this.getAttribute('data-step'), 10);
      if (step > 0) activateStep(step - 1);
    });
  });

  /* Next buttons */
  nextButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var step = parseInt(this.getAttribute('data-step'), 10);
      if (step < totalSteps - 1) activateStep(step + 1);
    });
  });
}


/* ============================================================
   7. MODALS
   Open: any element with data-modal-open="<id>"
   Close: backdrop click, close button (data-modal-close="<id>"),
          or Escape key.
   ============================================================ */
function initModals() {
  /* Wire all open triggers */
  document.querySelectorAll('[data-modal-open]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      openModal(this.getAttribute('data-modal-open'));
    });
  });

  /* Wire all close buttons */
  document.querySelectorAll('[data-modal-close]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      closeModal(this.getAttribute('data-modal-close'));
    });
  });

  /* Close on backdrop click */
  document.querySelectorAll('.modal__backdrop').forEach(function (backdrop) {
    backdrop.addEventListener('click', function () {
      var modal = this.closest('.modal');
      if (modal) closeModal(modal.id);
    });
  });

  /* Close on Escape */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal.is-open').forEach(function (modal) {
        closeModal(modal.id);
      });
    }
  });
}

function openModal(id) {
  var modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  /* Focus first focusable element */
  var first = modal.querySelector('input, button:not(.modal__close), select, textarea');
  if (first) setTimeout(function () { first.focus(); }, 50);
}

function closeModal(id) {
  var modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  /* Restore scroll only if no other modals are open */
  if (!document.querySelector('.modal.is-open')) {
    document.body.style.overflow = '';
  }
}


/* ============================================================
   8. MOBILE HAMBURGER MENU
   ============================================================ */
function initHamburger() {
  var hamburger  = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobile-menu');

  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', function () {
    var isOpen = mobileMenu.classList.toggle('is-open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    mobileMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  });

  /* Close when a mobile menu link is clicked */
  mobileMenu.querySelectorAll('a, button').forEach(function (el) {
    el.addEventListener('click', function () {
      mobileMenu.classList.remove('is-open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
    });
  });
}


/* ============================================================
   9. PRODUCTS DROPDOWN (desktop)
   Toggle open/close on click, close when clicking outside.
   ============================================================ */
function initDropdown() {
  var dropdown   = document.getElementById('nav-dropdown');
  var trigger    = dropdown ? dropdown.querySelector('.nav-dropdown__trigger') : null;

  if (!dropdown || !trigger) return;

  trigger.addEventListener('click', function (e) {
    e.stopPropagation();
    var isOpen = dropdown.classList.toggle('open');
    trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  document.addEventListener('click', function () {
    dropdown.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  });

  /* Prevent inner clicks from closing immediately */
  dropdown.addEventListener('click', function (e) { e.stopPropagation(); });
}


/* ============================================================
   10. WIRE QUOTE BUTTONS → open callback modal
   ============================================================ */
function wireQuoteButtons() {
  /* All buttons that should open the callback modal */
  var selectors = [
    '#nav-contact-btn',
    '#mobile-quote-btn',
    '.hero-quote-btn',
    '.sticky-product__cta',
    '.talk-to-expert-btn'
  ];
  selectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (btn) {
      btn.addEventListener('click', function () { openModal('modal-callback'); });
    });
  });
}


/* ============================================================
   11. WIRE TECH SPECS BUTTON & VIEW SPECS LINK
   ============================================================ */
function wireTechSpecsButton() {
  /* Download Datasheet → open brochure modal */
  var dlBtn = document.getElementById('download-datasheet-btn');
  if (dlBtn) dlBtn.addEventListener('click', function () { openModal('modal-brochure'); });

  /* "View Technical Specs" → smooth scroll to tech-specs section */
  var viewBtn = document.getElementById('view-specs-btn');
  if (viewBtn) {
    viewBtn.addEventListener('click', function () {
      var section = document.getElementById('tech-specs');
      if (section) section.scrollIntoView({ behavior: 'smooth' });
    });
  }
}


/* ============================================================
   12. BASIC FORM VALIDATION & SUBMIT
   ============================================================ */
function initForms() {
  /* Contact form */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name  = contactForm.querySelector('#cf-name');
      var email = contactForm.querySelector('#cf-email');
      var valid = true;

      [name, email].forEach(function (field) {
        if (!field) return;
        if (!field.value.trim()) {
          field.style.borderColor = '#EF4444';
          valid = false;
        } else {
          field.style.borderColor = '';
        }
      });

      if (valid) {
        var btn = contactForm.querySelector('button[type="submit"]');
        if (btn) {
          btn.textContent = 'Submitted!';
          btn.disabled = true;
          setTimeout(function () {
            btn.textContent = 'Request Custom Quote';
            btn.disabled = false;
            contactForm.reset();
          }, 3000);
        }
      }
    });
  }

  /* Modal forms */
  document.querySelectorAll('.modal__form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = form.querySelector('button[type="submit"]');
      if (!submitBtn) return;
      var original = submitBtn.textContent;
      submitBtn.textContent = 'Submitted!';
      submitBtn.disabled = true;
      setTimeout(function () {
        submitBtn.textContent = original;
        submitBtn.disabled = false;
        form.reset();
        var modal = form.closest('.modal');
        if (modal) closeModal(modal.id);
      }, 2500);
    });
  });
}


