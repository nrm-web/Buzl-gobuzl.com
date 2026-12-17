/* ============================================================
   Buzl Zoho CRM Web-to-Lead Form Ingestion Integration
   ============================================================ */

(function () {
  'use strict';

  var ZOHO_CONFIG = {
    actionUrl: 'https://crm.zoho.in/crm/WebToLeadForm',
    xnQsjsdp: '6bb4e23f0594277c8c9dfd35c44f6f23b10719db9ffa312aa1fc85c922539792',
    xmIwtLD: 'f76a2455306aec76cc9ecbe47fa20141c244c247ab0d838df49a1f3f00543f5b562c5feee3bc2f16bcec4dc53259bc1c',
    actionType: 'TGVhZHM='
  };

  /**
   * Submits lead details directly to Zoho CRM in a hidden iframe.
   * @param {string} businessName - Business Name (mapped to Zoho 'Last Name')
   * @param {string} location - Location / City (mapped to Zoho 'Fax')
   * @param {string} phone - Mobile / Phone Number (mapped to Zoho 'Phone')
   */
  function sendLeadToZoho(businessName, location, phone) {
    return new Promise(function (resolve) {
      try {
        // Create hidden iframe target to prevent page navigation
        var iframeName = 'zoho_submit_iframe_' + Date.now();
        var iframe = document.createElement('iframe');
        iframe.name = iframeName;
        iframe.id = iframeName;
        iframe.style.display = 'none';
        document.body.appendChild(iframe);

        // Create hidden Zoho form
        var form = document.createElement('form');
        form.method = 'POST';
        form.action = ZOHO_CONFIG.actionUrl;
        form.target = iframeName;
        form.acceptCharset = 'UTF-8';

        var fields = [
          { name: 'xnQsjsdp', value: ZOHO_CONFIG.xnQsjsdp },
          { name: 'xmIwtLD', value: ZOHO_CONFIG.xmIwtLD },
          { name: 'actionType', value: ZOHO_CONFIG.actionType },
          { name: 'returnURL', value: 'null' },
          { name: 'Last Name', value: businessName || 'Buzl Lead' },
          { name: 'Fax', value: location || '' },
          { name: 'Phone', value: phone || '' }
        ];

        fields.forEach(function (f) {
          var input = document.createElement('input');
          input.type = 'hidden';
          input.name = f.name;
          input.value = f.value;
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();

        // Cleanup DOM after submission
        setTimeout(function () {
          try {
            document.body.removeChild(form);
            document.body.removeChild(iframe);
          } catch (e) {}
          resolve({ status: 'submitted', provider: 'Zoho CRM' });
        }, 500);

      } catch (e) {
        console.warn('Zoho CRM submission error:', e);
        resolve({ status: 'error', error: e.message });
      }
    });
  }

  window.sendLeadToZoho = sendLeadToZoho;
})();
