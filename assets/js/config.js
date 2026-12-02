// Central configuration. Edit values here, not in feature code.
// This is a static site with no build step or server, so there are no secrets
// and no environment variables. Anything in this file is public.

export const config = {
  site: {
    name: 'Vinayak Infra Solar',
  },

  office: {
    // Text copied by the "Copy address" button on the contact page.
    fullAddress: 'Vinayak Infra Solar, Banar Rd, near Shree Ram Hospital, Prem Nagar, Jodhpur, Rajasthan 342015',
    // Used to compute "Open now / Closed now" in the office's own time zone.
    hours: {
      timeZone: 'Asia/Kolkata',
      openDays: [1, 2, 3, 4, 5, 6], // 0 = Sunday ... 6 = Saturday (Mon-Sat)
      opensAtMinutes: 9 * 60 + 30, // 9:30 am
      closesAtMinutes: 18 * 60 + 30, // 6:30 pm
      opensAtLabel: '9:30 am',
      closesAtLabel: '6:30 pm',
    },
  },

  integrations: {
    whatsapp: {
      baseUrl: 'https://wa.me/',
      number: '919179954621', // international format, digits only
      greeting: 'Hello Vinayak Infra Solar,',
    },
  },

  // Conversion tracking. Leave both empty to disable (nothing is loaded or sent).
  // Use ONE of: a Google Tag Manager container ("GTM-XXXXXXX") or a GA4 measurement ID ("G-XXXXXXXXXX").
  analytics: {
    gtmId: '',
    ga4Id: '',
  },

  // Animation timings, in milliseconds.
  timing: {
    slideInterval: 6000,
    preloaderHold: 1200,
    preloaderExit: 900,
    pageLeave: 120,
    toastVisible: 2200,
    counterDuration: 1600,
    revealClearDelay: 1500,
  },

  // sessionStorage keys.
  storage: {
    preloaderSeen: 'pre',
  },
};
