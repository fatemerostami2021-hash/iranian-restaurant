// frontend/src/lib/consent.js
// Cookie consent storage + Google Analytics 4 loader.
// GA4 is NEVER loaded until the visitor accepts analytics.

export const GA_ID = 'G-RNN8F06GDX';
export const OPEN_EVENT = 'kd-open-cookie-settings';
const KEY = 'kd_cookie_consent';

const DENIED = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
};

export function getConsent() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (c && c.v === 1) return c;
  } catch (e) {
    /* storage unavailable or corrupted: treat as "no choice yet" */
  }
  return null;
}

export function saveConsent({ analytics, marketing }) {
  const c = { v: 1, analytics: !!analytics, marketing: !!marketing, ts: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch (e) {
    /* ignore */
  }
  applyConsent(c);
  return c;
}

function ensureGtag() {
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
  }
  if (!window.__kdConsentDefault) {
    window.gtag('consent', 'default', DENIED);
    window.__kdConsentDefault = true;
  }
}

function clearGaCookies() {
  try {
    const host = window.location.hostname;
    const parts = host.split('.');
    const parent = parts.length > 2 ? parts.slice(-2).join('.') : host;
    document.cookie.split(';').forEach((raw) => {
      const name = raw.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid') {
        const expire = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        document.cookie = expire;
        document.cookie = expire + '; domain=' + host;
        document.cookie = expire + '; domain=.' + parent;
      }
    });
  } catch (e) {
    /* ignore */
  }
}

export function applyConsent(c) {
  if (typeof window === 'undefined' || !c) return;

  if (c.analytics) {
    window['ga-disable-' + GA_ID] = false;
    ensureGtag();
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: c.marketing ? 'granted' : 'denied',
      ad_user_data: c.marketing ? 'granted' : 'denied',
      ad_personalization: c.marketing ? 'granted' : 'denied',
    });
    if (!window.__kdGaLoaded) {
      window.__kdGaLoaded = true;
      window.gtag('js', new Date());
      window.gtag('config', GA_ID);
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(s);
    }
  } else {
    window['ga-disable-' + GA_ID] = true;
    if (window.gtag) window.gtag('consent', 'update', DENIED);
    clearGaCookies();
  }
}

// Reopen the banner in "manage" view (used by the Privacy page).
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}
