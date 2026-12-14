(function () {
  // When hosting frontend on Netlify and backend on Render, set your Render URL here
  // (no trailing slash), e.g.:
  //   window.PROTEQ_API_BASE = 'https://proteq-crime-reporting-api.onrender.com';
  // Leave '' for local development (same-origin) or when using Netlify proxy redirects.
  window.PROTEQ_API_BASE = window.PROTEQ_API_BASE || '';

  window.apiUrl = function (path) {
    var p = String(path || '');
    if (p.charAt(0) !== '/') p = '/' + p;
    var host = (window.location && window.location.hostname) || '';
    if (host === 'localhost' || host === '127.0.0.1') {
      return p;
    }
    var base = String(window.PROTEQ_API_BASE || '').replace(/\/+$/, '');
    return base ? (base + p) : p;
  };
})();
