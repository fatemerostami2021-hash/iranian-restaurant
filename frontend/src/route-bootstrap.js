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
