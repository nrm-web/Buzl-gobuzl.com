/* Premium WhatsApp & App Download Lead Capture Modal JS */

(function() {
  let targetWhatsappUrl = '';
  let targetAppUrl = 'https://play.google.com/store/apps/details?id=com.gobuzl.localseo';

  // 1. Inject WhatsApp Modal HTML into the body dynamically
  function injectModalHTML() {
    if (document.getElementById('wa-lead-modal-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'wa-lead-modal-overlay';
    overlay.className = 'wa-modal-overlay';
    overlay.innerHTML = `
      <div class="wa-modal-card">
        <button class="wa-modal-close" id="wa-modal-close-btn" aria-label="Close modal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
        <div class="wa-modal-header">
          <h3 class="wa-modal-title">Connect on WhatsApp</h3>
          <p class="wa-modal-description">Enter your details to connect directly with our AI support agent.</p>
        </div>
        <form id="wa-lead-form" novalidate>
          <div class="wa-form-group">
            <label class="wa-form-label" for="wa-input-name">Business / Your Name</label>
            <input type="text" id="wa-input-name" class="wa-form-input" placeholder="e.g., John's Cafe" required />
            <div class="wa-error-msg" id="wa-error-name">Please enter your name.</div>
          </div>
          <div class="wa-form-group">
            <label class="wa-form-label" for="wa-input-location">City / Location</label>
            <input type="text" id="wa-input-location" class="wa-form-input" placeholder="e.g., Bangalore" required />
            <div class="wa-error-msg" id="wa-error-location">Please enter your city.</div>
          </div>
          <div class="wa-form-group">
            <label class="wa-form-label" for="wa-input-phone">WhatsApp Number</label>
            <input type="tel" id="wa-input-phone" class="wa-form-input" placeholder="10-digit mobile number" pattern="[0-9]{10}" required />
            <div class="wa-error-msg" id="wa-error-phone">Please enter a valid 10-digit number.</div>
          </div>
          <button type="submit" class="wa-submit-btn">
            <span>Continue to WhatsApp</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
          <div class="wa-footer-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <span>Spam-filtered secure redirect</span>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    // Attach Event Listeners
    document.getElementById('wa-modal-close-btn').addEventListener('click', closeLeadModal);
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) {
        closeLeadModal();
      }
    });

    document.getElementById('wa-lead-form').addEventListener('submit', handleFormSubmit);

    // Input focus error clearing
    const inputs = ['wa-input-name', 'wa-input-location', 'wa-input-phone'];
    inputs.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', function() {
          el.classList.remove('invalid');
          const errEl = document.getElementById(`wa-error-${id.replace('wa-input-', '')}`);
          if (errEl) errEl.style.display = 'none';
        });
      }
    });
  }

  // 2. Open WhatsApp Lead Modal
  window.openLeadModal = function(url) {
    targetWhatsappUrl = url;
    injectModalHTML();
    
    // Reset form states
    const form = document.getElementById('wa-lead-form');
    if (form) form.reset();
    
    const errors = document.querySelectorAll('#wa-lead-modal-overlay .wa-error-msg');
    errors.forEach(err => err.style.display = 'none');
    
    const inputs = document.querySelectorAll('#wa-lead-modal-overlay .wa-form-input');
    inputs.forEach(input => input.classList.remove('invalid'));

    const overlay = document.getElementById('wa-lead-modal-overlay');
    if (overlay) {
      overlay.classList.add('open');
      // Focus on first input
      setTimeout(() => {
        const nameInput = document.getElementById('wa-input-name');
        if (nameInput) nameInput.focus();
      }, 100);
    }
  };

  // 3. Close WhatsApp Lead Modal
  function closeLeadModal() {
    const overlay = document.getElementById('wa-lead-modal-overlay');
    if (overlay) {
      overlay.classList.remove('open');
    }
  }
  window.closeLeadModal = closeLeadModal;

  // 4. Handle WhatsApp Form Validation & Redirection Callback
  function handleFormSubmit(e) {
    e.preventDefault();

    const nameEl = document.getElementById('wa-input-name');
    const locationEl = document.getElementById('wa-input-location');
    const phoneEl = document.getElementById('wa-input-phone');

    const name = nameEl.value.trim();
    const location = locationEl.value.trim();
    const phone = phoneEl.value.trim();

    let isValid = true;

    // Validate Name
    if (!name) {
      nameEl.classList.add('invalid');
      document.getElementById('wa-error-name').style.display = 'block';
      isValid = false;
    }

    // Validate Location
    if (!location) {
      locationEl.classList.add('invalid');
      document.getElementById('wa-error-location').style.display = 'block';
      isValid = false;
    }

    // Validate Phone (10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      phoneEl.classList.add('invalid');
      document.getElementById('wa-error-phone').style.display = 'block';
      isValid = false;
    }

    if (!isValid) return;

    // Push Custom Event to GTM dataLayer
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      'event': 'whatsapp_lead_submit',
      'value': 1,
      'currency': 'INR',
      'lead_name': name,
      'lead_location': location,
      'lead_phone': phone
    });

    console.log('WhatsApp Lead Submitted successfully. Pushed to dataLayer.');

    // Trigger Buzl Server-Side Facebook CAPI & Lead Ingestion
    var capiPromise = null;
    if (typeof window.submitLeadToBuzlCapi === 'function') {
      capiPromise = window.submitLeadToBuzlCapi({ name: name, location: location, phone: phone, source: 'whatsapp-modal' });
    } else if (typeof window.submitLeadToBuzl === 'function') {
      capiPromise = window.submitLeadToBuzl(name, location, phone, 'whatsapp-modal');
    }

    // Trigger Zoho CRM Web-to-Lead Ingestion if available
    if (typeof window.sendLeadToZoho === 'function') {
      window.sendLeadToZoho(name, location, phone);
    }

    // Construct customized WhatsApp URL with lead details
    var pageContext = (document.body && document.body.dataset && document.body.dataset.pageContext) || (
      window.location.pathname.includes('fully-managed-local-seo-plan')
        ? "Fully Managed Local SEO Plan (₹8,400 / 3 months + GST)"
        : window.location.pathname.includes('google-ads')
        ? "Google Ads Management Plan (₹6,000 + GST / month)"
        : window.location.pathname.includes('locations/chennai')
        ? "Buzl Local Services in Chennai"
        : "Buzl AI Local SEO Platform"
    );

    var customWaText = "Hi Buzl! I'm interested in the " + pageContext + ".\n\n" +
                       "• Business Name / Name: " + name + "\n" +
                       "• Location / City: " + location + "\n" +
                       "• WhatsApp Phone: " + phone;

    var finalWhatsappUrl = "https://api.whatsapp.com/send/?phone=918310755474&text=" + encodeURIComponent(customWaText);

    // Check if GTM Preview/Debug mode is active
    const isDebug = window.location.href.indexOf('gtm_debug=') !== -1 ||
                    window.location.href.indexOf('gtm_auth=') !== -1 ||
                    window.location.href.indexOf('gtm_preview=') !== -1;

    closeLeadModal();

    var safetyTimeout = new Promise(function(resolve) { setTimeout(resolve, 600); });
    Promise.race([capiPromise || Promise.resolve(), safetyTimeout]).then(function() {
      if (isDebug) {
        window.open(finalWhatsappUrl, '_blank');
      } else {
        window.location.href = finalWhatsappUrl;
      }
    });
  }

  // ----------------------------------------------------
  // App Download Lead Capture Modal (Play Store CTAs)
  // ----------------------------------------------------

  function injectAppModalHTML() {
    if (document.getElementById('app-lead-modal-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'app-lead-modal-overlay';
    overlay.className = 'wa-modal-overlay app-lead-modal-overlay';
    overlay.innerHTML = `
      <div class="wa-modal-card">
        <button class="wa-modal-close" id="app-modal-close-btn" aria-label="Close modal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
        <div class="wa-modal-header">
          <h3 class="wa-modal-title">Download Buzl App</h3>
          <p class="wa-modal-description">Enter your details to download the Buzl app and start your 7-day free trial.</p>
        </div>
        <form id="app-lead-form" novalidate>
          <div class="wa-form-group">
            <label class="wa-form-label" for="app-input-name">Your Business Name</label>
            <input type="text" id="app-input-name" class="wa-form-input" placeholder="e.g., John's Cafe" required />
            <div class="wa-error-msg" id="app-error-name">Please enter your name.</div>
          </div>
          <div class="wa-form-group">
            <label class="wa-form-label" for="app-input-location">City / Location</label>
            <input type="text" id="app-input-location" class="wa-form-input" placeholder="e.g., Bangalore" required />
            <div class="wa-error-msg" id="app-error-location">Please enter your city.</div>
          </div>
          <div class="wa-form-group">
            <label class="wa-form-label" for="app-input-phone">Mobile Number</label>
            <input type="tel" id="app-input-phone" class="wa-form-input" placeholder="10-digit mobile number" pattern="[0-9]{10}" required />
            <div class="wa-error-msg" id="app-error-phone">Please enter a valid 10-digit number.</div>
          </div>
          <button type="submit" class="wa-submit-btn">
            <span>Download the App now</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
          <div class="app-ios-notice">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 18L14 3"/>
              <path d="M19 18L10 3"/>
              <path d="M3 13h18"/>
            </svg>
            <span>Available on the App Store</span>
          </div>
          <div class="wa-footer-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <span>Spam-filtered secure redirect</span>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    // Attach Event Listeners
    document.getElementById('app-modal-close-btn').addEventListener('click', closeAppLeadModal);
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) {
        closeAppLeadModal();
      }
    });

    document.getElementById('app-lead-form').addEventListener('submit', handleAppFormSubmit);

    // Input focus error clearing
    const inputs = ['app-input-name', 'app-input-location', 'app-input-phone'];
    inputs.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', function() {
          el.classList.remove('invalid');
          const errEl = document.getElementById(`app-error-${id.replace('app-input-', '')}`);
          if (errEl) errEl.style.display = 'none';
        });
      }
    });
  }

  // Open App Download Lead Modal
  window.openAppDownloadModal = function(url) {
    targetAppUrl = url || 'https://play.google.com/store/apps/details?id=com.gobuzl.localseo';
    injectAppModalHTML();

    // Reset form states
    const form = document.getElementById('app-lead-form');
    if (form) form.reset();

    const errors = document.querySelectorAll('#app-lead-modal-overlay .wa-error-msg');
    errors.forEach(err => err.style.display = 'none');

    const inputs = document.querySelectorAll('#app-lead-modal-overlay .wa-form-input');
    inputs.forEach(input => input.classList.remove('invalid'));

    const overlay = document.getElementById('app-lead-modal-overlay');
    if (overlay) {
      overlay.classList.add('open');
      setTimeout(() => {
        const nameInput = document.getElementById('app-input-name');
        if (nameInput) nameInput.focus();
      }, 100);
    }
  };

  // Close App Download Lead Modal
  function closeAppLeadModal() {
    const overlay = document.getElementById('app-lead-modal-overlay');
    if (overlay) {
      overlay.classList.remove('open');
    }
  }
  window.closeAppLeadModal = closeAppLeadModal;

  // Handle App Form Validation & Redirection Callback
  function handleAppFormSubmit(e) {
    e.preventDefault();

    const nameEl = document.getElementById('app-input-name');
    const locationEl = document.getElementById('app-input-location');
    const phoneEl = document.getElementById('app-input-phone');

    const name = nameEl.value.trim();
    const location = locationEl ? locationEl.value.trim() : '';
    const phone = phoneEl.value.trim();

    let isValid = true;

    if (!name) {
      nameEl.classList.add('invalid');
      document.getElementById('app-error-name').style.display = 'block';
      isValid = false;
    }

    if (!location && locationEl) {
      locationEl.classList.add('invalid');
      document.getElementById('app-error-location').style.display = 'block';
      isValid = false;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      phoneEl.classList.add('invalid');
      document.getElementById('app-error-phone').style.display = 'block';
      isValid = false;
    }

    if (!isValid) return;

    // Push Custom Event to GTM dataLayer
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      'event': 'app_download_lead_submit',
      'value': 1,
      'currency': 'INR',
      'lead_name': name,
      'lead_location': location,
      'lead_phone': phone
    });

    console.log('App Download Lead Submitted successfully. Pushed to dataLayer.');

    // Trigger Buzl Server-Side Facebook CAPI & Lead Ingestion (source: app-download-modal)
    var capiPromise = null;
    if (typeof window.submitLeadToBuzlCapi === 'function') {
      capiPromise = window.submitLeadToBuzlCapi({ name: name, location: location, phone: phone, source: 'app-download-modal' });
    } else if (typeof window.submitLeadToBuzl === 'function') {
      capiPromise = window.submitLeadToBuzl(name, location, phone, 'app-download-modal');
    }

    // Trigger Zoho CRM Web-to-Lead Ingestion if available
    if (typeof window.sendLeadToZoho === 'function') {
      window.sendLeadToZoho(name, location, phone);
    }

    const isDebug = window.location.href.indexOf('gtm_debug=') !== -1 ||
                    window.location.href.indexOf('gtm_auth=') !== -1 ||
                    window.location.href.indexOf('gtm_preview=') !== -1;

    closeAppLeadModal();

    var safetyTimeout = new Promise(function(resolve) { setTimeout(resolve, 600); });
    Promise.race([capiPromise || Promise.resolve(), safetyTimeout]).then(function() {
      if (isDebug) {
        window.open(targetAppUrl, '_blank');
      } else {
        window.location.href = targetAppUrl;
      }
    });
  }

  // 5. Setup click interceptor for all WhatsApp & Play Store links on page
  function setupLinkInterceptors() {
    document.addEventListener('click', function(e) {
      const anchor = e.target.closest('a');
      if (!anchor) return;
      
      const href = anchor.getAttribute('href');
      if (!href) return;
      
      if (href.includes('api.whatsapp.com') || href.includes('wa.me')) {
        e.preventDefault();
        window.openLeadModal(href);
      } else if (href.includes('play.google.com')) {
        e.preventDefault();
        window.openAppDownloadModal(href);
      }
    });
  }

  // Run DOM check and interceptor setup
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupLinkInterceptors);
  } else {
    setupLinkInterceptors();
  }
})();

