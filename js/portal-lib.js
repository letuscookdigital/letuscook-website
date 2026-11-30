/* مكتبة صغيرة مشتركة بين portal/ و admin/ (من غير مكتبات خارجية) */
const PL = (() => {
  const KEY = 'lc_portal_session';
  const getS = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const setS = (s) => localStorage.setItem(KEY, JSON.stringify(s));
  const clear = () => localStorage.removeItem(KEY);
  const toEmail = (u) => { u = String(u || '').trim().toLowerCase(); return u.includes('@') ? u : u + '@' + PORTAL_EMAIL_DOMAIN; };
  async function login(username, password) {
    const r = await fetch(PORTAL_SB_URL + '/auth/v1/token?grant_type=password', {
      method: 'POST', headers: { apikey: PORTAL_SB_ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: toEmail(username), password })
    });
    const d = await r.json();
    if (!r.ok || !d.access_token) throw new Error('اسم المستخدم أو كلمة المرور غلط');
    setS({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in - 60) * 1000, user_id: d.user.id });
    return d;
  }
  async function refresh() {
    const s = getS(); if (!s) throw new Error('no session');
    const r = await fetch(PORTAL_SB_URL + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: PORTAL_SB_ANON, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token })
    });
    const d = await r.json();
    if (!r.ok || !d.access_token) { clear(); throw new Error('انتهت الجلسة'); }
    setS({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in - 60) * 1000, user_id: d.user.id });
  }
  async function token() { let s = getS(); if (!s) throw new Error('no session'); if (Date.now() > s.expires_at) { await refresh(); s = getS(); } return s.access_token; }
  async function rest(path, opts = {}) {
    const t = await token();
    const r = await fetch(PORTAL_SB_URL + '/rest/v1/' + path, { ...opts, headers: { apikey: PORTAL_SB_ANON, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
    if (!r.ok) throw new Error('request failed ' + r.status);
    return r.status === 204 ? null : r.json();
  }
  async function api(body) {
    const t = await token();
    const r = await fetch(PORTAL_SB_URL + '/functions/v1/portal', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    d._status = r.status; return d;
  }
  const monthNow = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit' }).format(new Date()).slice(0, 7);
  const remaining = (p) => { const used = p.usage_month === monthNow() ? p.edits_used_this_month : 0; return Math.max(0, p.monthly_edits_limit - used) + p.extra_edits_balance; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const safeUrl = (u) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } };
  return { getS, clear, login, rest, api, remaining, el, safeUrl, monthNow };
})();
