const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '');

export function apiUrl(path) {
  const p = String(path || '');
  const normalized = p.startsWith('/') ? p : `/${p}`;
  return API_BASE ? `${API_BASE}${normalized}` : normalized;
}

export function getAdminToken() {
  try {
    return sessionStorage.getItem('vendaAdminApiToken') || '';
  } catch {
    return '';
  }
}

export function setOfficerSession({ badge, precinct, token }) {
  try {
    sessionStorage.setItem(
      'vendaOfficerAuth',
      JSON.stringify({ badge, precinct, at: Date.now() })
    );
    sessionStorage.setItem('vendaAdminApiToken', token);
  } catch {
    // ignore storage errors
  }
}

export function clearOfficerSession() {
  try {
    sessionStorage.removeItem('vendaOfficerAuth');
    sessionStorage.removeItem('vendaAdminApiToken');
  } catch {
    // ignore
  }
}
