/* Lead form: validate every field, then hand off to WhatsApp with a
   pre-filled message. Nothing is sent until all checks pass. */
(function () {
  var WA_BASE = "https://api.whatsapp.com/send/?phone=918310755474&text=";
  var form = document.getElementById("lead-form");
  if (!form) return;

  var fields = {
    name: form.querySelector("#lf-name"),
    location: form.querySelector("#lf-location"),
    phone: form.querySelector("#lf-phone")
  };

  function setError(input, msg) {
    if (!input) return;
    var box = document.getElementById(input.id + "-error");
    if (box) box.textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    input.classList.toggle("field-invalid", !!msg);
  }

  function validateName() {
    if (!fields.name) return true;
    var v = fields.name.value.trim();
    setError(fields.name, v.length < 2 ? "Please enter your business or name." : "");
    return v.length >= 2;
  }
  function validateLocation() {
    if (!fields.location) return true;
    var v = fields.location.value.trim();
    setError(fields.location, v.length < 2 ? "Please enter your city or location." : "");
    return v.length >= 2;
  }
  function validatePhone() {
    if (!fields.phone) return true;
    var raw = fields.phone.value.trim();
    var digits = raw.replace(/[\s\-()]/g, "");
    if (!raw) { setError(fields.phone, "Please enter your phone number."); return false; }
    if (!/^\+?\d+$/.test(digits)) { setError(fields.phone, "Digits only — no letters."); return false; }
    var bare = digits.replace(/^\+/, "");
    if (bare.length < 10) { setError(fields.phone, "Enter a valid 10-digit mobile number."); return false; }
    setError(fields.phone, "");
    return true;
  }

  // Block letters in the phone field as they are typed.
  if (fields.phone) {
    fields.phone.addEventListener("input", function () {
      this.value = this.value.replace(/[^\d+\s\-()]/g, "");
    });
  }

  // Live-clear an error once the field becomes valid.
  if (fields.name) fields.name.addEventListener("input", function () { if (fields.name.getAttribute("aria-invalid") === "true") validateName(); });
  if (fields.location) fields.location.addEventListener("input", function () { if (fields.location.getAttribute("aria-invalid") === "true") validateLocation(); });
  if (fields.phone) fields.phone.addEventListener("input", function () { if (fields.phone.getAttribute("aria-invalid") === "true") validatePhone(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = [validateName(), validateLocation(), validatePhone()].every(Boolean);
    if (!ok) {
      var firstBad = form.querySelector(".field-invalid");
      if (firstBad) firstBad.focus();
      return;
    }

    var nameVal = fields.name ? fields.name.value.trim() : "";
    var locationVal = fields.location ? fields.location.value.trim() : "Bengaluru";
    var phoneVal = fields.phone ? fields.phone.value.trim() : "";

    // 1. Trigger Buzl Server-Side Facebook CAPI & Lead Ingestion
    var capiPromise = null;
    if (typeof window.submitLeadToBuzlCapi === "function") {
      capiPromise = window.submitLeadToBuzlCapi({ name: nameVal, location: locationVal, phone: phoneVal, source: "fully-managed-local-seo-plan" });
    } else if (typeof window.submitLeadToBuzl === "function") {
      capiPromise = window.submitLeadToBuzl(nameVal, locationVal, phoneVal, "fully-managed-local-seo-plan");
    }

    // 2. Trigger Zoho CRM Web-to-Lead Background Submission
    if (typeof window.sendLeadToZoho === "function") {
      window.sendLeadToZoho(nameVal, locationVal, phoneVal);
    }

    var msg =
      "Hi Buzl! I'm interested in the Fully Managed Local SEO Plan (₹8,400 / 3 months + GST).\n\n" +
      "• Business Name / Name: " + nameVal + "\n" +
      "• City / Location: " + locationVal + "\n" +
      "• WhatsApp Phone: " + phoneVal;

    var safetyTimeout = new Promise(function(resolve) { setTimeout(resolve, 600); });
    Promise.race([capiPromise || Promise.resolve(), safetyTimeout]).then(function() {
      window.open(WA_BASE + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
      var note = document.getElementById("lead-form-note");
      if (note) note.textContent = "Opening WhatsApp… if nothing happened, tap the WhatsApp button above.";
    });
  });
})();
