import DOMPurify from 'dompurify';

// Install the sanitizing default policy from this deferred module before app modules run.
// This keeps Trusted Types enforced without synchronous scripts in <head>.
const trustedTypesApi = window.trustedTypes;
if (trustedTypesApi && !trustedTypesApi.defaultPolicy) {
  const allowedScriptOrigins = new Set([
    window.location.origin,
    'https://accounts.google.com',
    'https://apis.google.com',
    'https://www.gstatic.com',
    'https://www.googletagmanager.com',
    'https://static.cloudflareinsights.com',
  ]);

  try {
    trustedTypesApi.createPolicy('default', {
      createHTML: (input) => DOMPurify.sanitize(input, { RETURN_TRUSTED_TYPE: false }),
      createScriptURL: (input) => {
        const url = new URL(input, window.location.href);
        if (!allowedScriptOrigins.has(url.origin)) {
          throw new TypeError(`Blocked script URL origin: ${url.origin}`);
        }
        return url.href;
      },
      createScript: () => {
        throw new TypeError('Dynamic script text is not allowed');
      },
    });
  } catch (error) {
    console.warn('Trusted Types default policy was not initialized:', error);
  }
}
// Keep route-specific startup behavior in an external module so production CSP
// does not need to allow executable inline scripts.
const path = window.location.pathname.replace(/\/+$/, '');

// Activate the non-blocking Google Fonts stylesheet after it has downloaded;
// keeping this handler in an external module allows script-src-attr 'none'.
const fontStylesheet = document.querySelector('[data-font-stylesheet]');
if (fontStylesheet) {
  const activateFontStylesheet = () => { fontStylesheet.media = 'all'; };
  if (fontStylesheet.sheet) activateFontStylesheet();
  else fontStylesheet.addEventListener('load', activateFontStylesheet, { once: true });
}

if (path === '/menu') {
  const preload = document.createElement('link');
  preload.rel = 'preload';
  preload.as = 'image';
  preload.href = '/images/hero/picture/Kebab-Dagh-menu-hero.webp';
  preload.setAttribute('fetchpriority', 'high');
  document.head.appendChild(preload);
}

if (path !== '') {
  document.getElementById('app-shell')?.remove();
}
