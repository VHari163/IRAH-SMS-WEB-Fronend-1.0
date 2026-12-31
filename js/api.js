// Shared API client & UI helpers for Web & Mobile (Capacitor APK)
(() => {
  const DEFAULT_BASE = 'https://irah-sms-backend-10-production.up.railway.app';
  const getBase = () => {
    const saved = localStorage.getItem('sm_api_base');
    if (saved && /^https?:\/\//i.test(saved)) return saved.replace(/\/+$/, '');
    if (window.API_BASE_URL) return window.API_BASE_URL.replace(/\/+$/, '');
    return DEFAULT_BASE;
  };

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const initials = (name) => String(name || 'U')
    .trim().split(/\s+/).slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || 'U';

  const pct = (p, t) => (t ? Number(((p / t) * 100).toFixed(1)) : 0);

  const semLabel = (n) => ({
    3: 'Semester 3 (II-I)', 4: 'Semester 4 (II-II)',
    5: 'Semester 5 (III-I)', 6: 'Semester 6 (III-II)',
    7: 'Semester 7 (IV-I)', 8: 'Semester 8 (IV-II)'
  }[Number(n)] || ('Semester ' + n));

  const getToken = () => sessionStorage.getItem('sm_token') || localStorage.getItem('sm_token') || '';
  const getUser = () => {
    try {
      return JSON.parse(sessionStorage.getItem('sm_user') || localStorage.getItem('sm_user') || 'null');
    } catch { return null; }
  };

  const setSession = (token, user, remember = false) => {
    const store = remember ? localStorage : sessionStorage;
    const other = remember ? sessionStorage : localStorage;
    other.removeItem('sm_token');
    other.removeItem('sm_user');
    store.setItem('sm_token', token);
    store.setItem('sm_user', JSON.stringify(user));
  };

  const clearSession = () => {
    sessionStorage.removeItem('sm_token');
    sessionStorage.removeItem('sm_user');
    localStorage.removeItem('sm_token');
    localStorage.removeItem('sm_user');
  };

  const loginPage = () => (location.pathname.includes('_mobile_') || location.pathname.includes('students-management_Mobile') ? '../unified_mobile_login/code' : '../unified_web_login/code');

  const logout = () => {
    clearSession();
    location.href = loginPage();
  };

  const request = async (path, options = {}) => {
    const headers = new Headers(options.headers || {});
    const token = getToken();
    if (token) headers.set('Authorization', 'Bearer ' + token);
    if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const res = await fetch(getBase() + path, { ...options, headers });
    if (res.status === 401 && !path.startsWith('/api/auth/login')) {
      logout();
      throw new Error('Session expired. Please sign in again.');
    }
    if (options.raw) {
      if (!res.ok) throw new Error('Request failed (' + res.status + ')');
      return res;
    }
    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.text();
    if (!res.ok) {
      const msg = (data && typeof data === 'object') ? (data.error || data.message || 'Request failed') : 'Request failed';
      throw new Error(msg);
    }
    return data;
  };

  const loadProtectedPhoto = async (photoUrl, containerEl, fallbackInitials) => {
    if (!photoUrl || !containerEl) return;
    try {
      const res = await request(photoUrl, { raw: true });
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      containerEl.classList.add('overflow-hidden');
      containerEl.innerHTML = '';
      const img = document.createElement('img');
      img.src = objUrl;
      img.alt = 'Profile photo';
      img.className = 'w-full h-full object-cover';
      containerEl.appendChild(img);
    } catch {
      if (fallbackInitials) containerEl.textContent = fallbackInitials;
    }
  };

  const toast = (msg, isError = false) => {
    let el = document.getElementById('sm-toast-root');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sm-toast-root';
      el.className = 'fixed bottom-5 right-5 z-50 max-w-sm';
      document.body.appendChild(el);
    }
    const tone = isError
      ? 'bg-danger-surface border-danger text-on-danger-surface'
      : 'bg-success-surface border-success text-on-success-surface';
    el.innerHTML = `<div class="px-4 py-3 rounded-lg border shadow-lg font-label text-label-md flex items-center gap-2 ${tone}">${esc(msg)}</div>`;
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => { el.innerHTML = ''; }, 3400);
  };

  const requireAuth = (allowedRoles = []) => {
    const token = getToken();
    const user = getUser();
    if (!token || !user) {
      location.href = loginPage();
      return null;
    }
    if (allowedRoles.length && !allowedRoles.includes(user.role)) {
      logout();
      return null;
    }
    return user;
  };

  const withButtonLoading = async (btn, fn, loadingText = 'Please wait...') => {
    if (!btn) return await fn();
    if (btn.disabled) return;
    const prevHtml = btn.innerHTML;
    const prevDisabled = btn.disabled;
    btn.disabled = true;
    btn.classList.add('opacity-75', 'cursor-not-allowed');
    btn.innerHTML = `<span class="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" aria-hidden="true"></span><span>${esc(loadingText)}</span>`;
    try {
      return await fn();
    } finally {
      btn.disabled = prevDisabled;
      btn.classList.remove('opacity-75', 'cursor-not-allowed');
      btn.innerHTML = prevHtml;
    }
  };

  window.SM = {
    getBase, esc, initials, pct, semLabel, getToken, getUser,
    setSession, clearSession, logout, request, loadProtectedPhoto,
    toast, requireAuth, withButtonLoading
  };
})();
