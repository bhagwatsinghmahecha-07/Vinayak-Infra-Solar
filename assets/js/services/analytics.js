// Conversion tracking. Sends nothing unless an ID is set in config.analytics.
// Events: call_click, whatsapp_click, email_click, form_submit, generate_lead.
// With GTM, events are pushed to dataLayer as { event, ...params } (build triggers in GTM).
// With GA4 only, they are sent with gtag('event', name, params).

const state = { mode: 'off' };

function loadScript(src) {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

export function initAnalytics({ gtmId, ga4Id }) {
  window.dataLayer = window.dataLayer || [];
  if (gtmId) {
    state.mode = 'gtm';
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`);
  } else if (ga4Id) {
    state.mode = 'ga4';
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ga4Id);
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`);
  }
}

export function track(name, params = {}) {
  const payload = { page_path: location.pathname, ...params };
  if (state.mode === 'gtm') window.dataLayer.push({ event: name, ...payload });
  else if (state.mode === 'ga4') window.gtag('event', name, payload);
}

/** Map a link's href to an event name, or null if it is not a conversion link. */
export function eventForLink(href) {
  if (!href) return null;
  if (href.startsWith('tel:')) return 'call_click';
  if (href.startsWith('mailto:')) return 'email_click';
  if (/^https?:\/\/wa\.me\//.test(href)) return 'whatsapp_click';
  return null;
}
