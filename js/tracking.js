(function () {
  if (window.__delphiTrackingBound) return;
  window.__delphiTrackingBound = true;

  function cleanLabel(el) {
    var text = (el.getAttribute('aria-label') || el.textContent || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text) text = el.getAttribute('href') || 'unknown';
    return text.slice(0, 120);
  }

  function sendVa(name, label) {
    try {
      window.va = window.va || function () {
        (window.vaq = window.vaq || []).push(arguments);
      };
      window.va('event', {
        name: name,
        data: { page: location.pathname, label: label }
      });
    } catch (err) {}
  }

  function sendFbq(eventName, label) {
    try {
      if (typeof window.fbq === 'function') {
        window.fbq('track', eventName, {
          content_name: label,
          content_category: eventName
        });
      }
    } catch (err) {}
  }

  window.delphiTrack = function (name, label, metaEvent) {
    sendVa(name, label || '');
    if (metaEvent) sendFbq(metaEvent, label || name);
  };

  function classify(el) {
    var href = (el.getAttribute('href') || '').toLowerCase();
    var text = cleanLabel(el).toLowerCase();
    var explicit = (el.getAttribute('data-track') || '').toLowerCase();
    if (explicit) return explicit;

    if (
      href.indexOf('wa.me') !== -1 ||
      href.indexOf('whatsapp.com') !== -1 ||
      href.indexOf('api.whatsapp.com') !== -1
    ) {
      return 'whatsapp';
    }
    if (href.indexOf('tel:') === 0) return 'phone';
    if (href.indexOf('mailto:') === 0) return 'email';

    var isZoomDemo = href.indexOf('zoom.us') !== -1;
    var isDemo =
      href.indexOf('#demo') !== -1 ||
      href.indexOf('tab=demo') !== -1 ||
      /free live demo|request a free demo|book your free live demo|request my free demo/.test(text);
    if (isDemo && !isZoomDemo) return 'free_demo';

    if (
      href.indexOf('enroll.html') !== -1 ||
      /enroll now|reserve your spot|reserve my spot|secure your spot|complete full registration|enroll in |enroll to|start your journey/.test(text)
    ) {
      return 'enroll';
    }

    if (
      href.indexOf('core-program.html') !== -1 ||
      href.indexOf('acecomp.html') !== -1 ||
      href.indexOf('cohorts.html') !== -1
    ) {
      return 'program';
    }

    return null;
  }

  document.addEventListener(
    'click',
    function (event) {
      var el = event.target && event.target.closest
        ? event.target.closest('a, button, [data-track]')
        : null;
      if (!el) return;

      var kind = classify(el);
      if (!kind) return;

      var label = cleanLabel(el);
      if (kind === 'whatsapp') {
        window.delphiTrack('contact_whatsapp', label, 'Contact');
      } else if (kind === 'phone') {
        window.delphiTrack('contact_phone', label, 'Contact');
      } else if (kind === 'email') {
        window.delphiTrack('contact_email', label, 'Contact');
      } else if (kind === 'free_demo' || kind === 'demo') {
        window.delphiTrack('cta_free_demo', label, 'Lead');
      } else if (kind === 'enroll' || kind === 'register') {
        window.delphiTrack('cta_enroll', label);
      } else if (kind === 'program') {
        window.delphiTrack('cta_program', label);
      }
    },
    true
  );
})();
