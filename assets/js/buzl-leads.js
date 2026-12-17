/* ============================================================
   BUZL LEADS & META PIXEL CAPI ENGINE (assets/js/buzl-leads.js)
   Dedicated Lead Conversion API Utility matching localseopro architecture.
   ============================================================ */

(function (window, document) {
  'use strict';

  // 1. Parse and store UTM & Click ID parameters in sessionStorage
  (function captureUrlParams() {
    try {
      var utmParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid'];
      var urlParams = new URLSearchParams(window.location.search);
      utmParams.forEach(function (param) {
        var val = urlParams.get(param);
        if (val) {
          sessionStorage.setItem(param, val);
        }
      });
    } catch (e) {}
  })();

  // 2. Cookie & Meta ID Helpers
  function getCookie(name) {
    try {
      var m = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/([.$?*|{}()\[\]\\\/+^])/g, '\\$1') + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }

  function getFbclid() {
    try {
      return new URLSearchParams(window.location.search).get('fbclid') || sessionStorage.getItem('fbclid') || '';
    } catch (e) { return ''; }
  }

  function getFbc() {
    var fbc = getCookie('_fbc');
    if (fbc) return fbc;
    var fbclid = getFbclid();
    return fbclid ? 'fb.1.' + Date.now() + '.' + fbclid : '';
  }

  // 3. Dynamic Domain Label Generator
  function getDomainLabel() {
    try {
      var host = (window.location.hostname || '').trim().toLowerCase();
      host = host.replace(/^www\./, '');
      host = host.replace(/[^a-z0-9_-]/g, '-').slice(0, 63);
      return host || 'gobuzl-com';
    } catch (e) {
      return 'gobuzl-com';
    }
  }

  // 4. Domain-namespaced leadId Generator for Meta Deduplication
  function generateLeadId() {
    var uuid;
    try {
      if (window.crypto && crypto.randomUUID) uuid = crypto.randomUUID();
      else if (window.crypto && crypto.getRandomValues) {
        var b = crypto.getRandomValues(new Uint8Array(16));
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        var h = [];
        for (var i = 0; i < 16; i++) h.push((b[i] + 0x100).toString(16).slice(1));
        uuid = h[0] + h[1] + h[2] + h[3] + '-' + h[4] + h[5] + '-' + h[6] + h[7] + '-' + h[8] + h[9] + '-' + h[10] + h[11] + h[12] + h[13] + h[14] + h[15];
      }
    } catch (e) {}
    if (!uuid) {
      uuid = Date.now().toString(36) + '-' + Math.random().toString(16).slice(2);
    }
    return getDomainLabel() + '-' + uuid;
  }

  // 5. E.164 Phone Normalization
  function sanitizePhone(phone) {
    if (!phone) return '';
    var digits = phone.replace(/\D/g, '');
    if (digits.startsWith('0')) digits = digits.slice(1);
    if (digits.length === 10) digits = '91' + digits; // Standardize 10-digit Indian numbers
    return digits;
  }

  // 6. Meta Pixel Custom Event Trigger
  function trackBrowserPixel(leadId, source) {
    if (typeof window.fbq !== 'function') return;
    try {
      window.fbq('trackCustom', 'formSubmitted', {
        value: 1,
        currency: 'INR',
        buzl_lead_id: leadId,
        source: source,
        content_name: source,
        utm_source: sessionStorage.getItem('utm_source') || '',
        utm_medium: sessionStorage.getItem('utm_medium') || '',
        utm_campaign: sessionStorage.getItem('utm_campaign') || '',
        utm_term: sessionStorage.getItem('utm_term') || '',
        utm_content: sessionStorage.getItem('utm_content') || ''
      }, { eventID: leadId });
    } catch (e) {}
  }

  // 7. Core Server CAPI Lead Submission Function
  function submitLeadToBuzlCapi(leadData) {
    return new Promise(function (resolve) {
      var leadId = (leadData && leadData.leadId) || generateLeadId();
      var source = (leadData && leadData.source) || 'Website Lead';
      var rawPhone = (leadData && leadData.phone) || '';
      var cleanPhone = sanitizePhone(rawPhone) || rawPhone;

      // Fire Browser Pixel event first
      trackBrowserPixel(leadId, source);

      var payload = {
        leadId: leadId,
        domain: getDomainLabel(),
        eventName: 'formSubmitted',
        eventTime: Math.floor(Date.now() / 1000),
        actionSource: 'website',
        eventSourceUrl: window.location.href,
        contact: {
          name: (leadData && leadData.name) || '',
          location: (leadData && leadData.location) || 'Bengaluru',
          phone: cleanPhone
        },
        source: source,
        fbc: getFbc(),
        fbp: getCookie('_fbp'),
        fbclid: getFbclid(),
        userAgent: navigator.userAgent,
        utm: {
          source: sessionStorage.getItem('utm_source') || '',
          medium: sessionStorage.getItem('utm_medium') || '',
          campaign: sessionStorage.getItem('utm_campaign') || '',
          term: sessionStorage.getItem('utm_term') || '',
          content: sessionStorage.getItem('utm_content') || ''
        }
      };

      fetch('https://dev.api.gobuzl.com/api/leads', {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + btoa('2BuzlmqpHJeVBow0dzR9gP3$uQLxIA:dgAY%nH1MNPgOvGaYRg6ynomM3mbJgGjr%Z3FcPCJNzvm#KjV!I%Y9tf$bDacBgPIABuzl')
        },
        body: JSON.stringify(payload),
        keepalive: true
      })
        .then(function () { resolve(leadId); })
        .catch(function () { resolve(leadId); });
    });
  }

  // Expose utilities globally
  window.sanitizePhone = sanitizePhone;
  window.submitLeadToBuzlCapi = submitLeadToBuzlCapi;
  window.getDomainLabel = getDomainLabel;
  window.generateLeadId = generateLeadId;
})(window, document);
