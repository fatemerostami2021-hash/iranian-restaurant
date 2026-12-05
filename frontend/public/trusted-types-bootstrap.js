// This classic script runs before Cloudflare-injected scripts and before the SPA.
// It makes the existing sanitizing default policy available to early DOM sinks.
(function initializeTrustedTypes() {
  const trustedTypesApi = window.trustedTypes;
  const purifier = window.DOMPurify;
  if (!trustedTypesApi || trustedTypesApi.defaultPolicy || !purifier) return;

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
      createHTML: (input) => purifier.sanitize(input, { RETURN_TRUSTED_TYPE: false }),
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
})();
