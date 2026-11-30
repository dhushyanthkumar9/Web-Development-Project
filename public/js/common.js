const TOKEN = 'lf_token', USER = 'lf_user';

export const getToken = () => localStorage.getItem(TOKEN);
export const getUser = () => { try { return JSON.parse(localStorage.getItem(USER)); } catch { return null; } };
export function setSession(token, user) { localStorage.setItem(TOKEN, token); localStorage.setItem(USER, JSON.stringify(user)); }
export function logout() { localStorage.removeItem(TOKEN); localStorage.removeItem(USER); location.href = '/index.html'; }

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch('/api' + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith('/auth/login')) { localStorage.removeItem(TOKEN); localStorage.removeItem(USER); }
    const err = new Error(data.message || 'Request failed (' + res.status + ')');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function toast(msg, type = 'ok') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.className = type; t.style.display = 'block';
  clearTimeout(t._h); t._h = setTimeout(() => { t.style.display = 'none'; }, 3500);
}

export function renderNav() {
  const user = getUser();
  const page = location.pathname.split('/').pop() || 'index.html';
  const link = (href, text) => `<a href="${href}" class="${page === href ? 'active' : ''}">${text}</a>`;
  let html = link('index.html', 'Home');
  if (user) {
    html += link('report.html', 'Report Item') + link('dashboard.html', 'My Dashboard');
    if (user.role === 'admin') html += link('admin.html', 'Admin');
    html += `<button id="logoutBtn" type="button">Logout (${esc(user.name.split(' ')[0])})</button>`;
  } else {
    html += link('login.html', 'Login') + link('register.html', 'Register');
  }
  const el = document.getElementById('site-header');
  if (el) {
    el.innerHTML = `<div class="bar"><a class="brand" href="index.html">🎒 Campus Lost &amp; Found</a><nav>${html}</nav></div>`;
    const b = document.getElementById('logoutBtn');
    if (b) b.addEventListener('click', logout);
  }
}

export function requireLogin(role) {
  const user = getUser();
  if (!getToken() || !user) { location.href = '/login.html'; return null; }
  if (role && user.role !== role) { location.href = '/index.html'; return null; }
  return user;
}

const ICONS = { Electronics: '📱', Books: '📚', 'ID Cards': '🪪', Clothing: '👕', Accessories: '⌚', Keys: '🔑', Bags: '🎒', Others: '📦' };

export function itemCard(i) {
  const img = i.image ? `<img src="${i.image}" alt="${esc(i.title)}" loading="lazy">` : `<div class="ph">${ICONS[i.category] || '📦'}</div>`;
  return `<article class="card">${img}<div class="pad">
    <span class="badge ${esc(i.type)}">${esc(i.type)}</span> <span class="badge ${esc(i.status)}">${esc(i.status)}</span>
    <h3>${esc(i.title)}</h3>
    <div class="meta">${esc(i.category)} · 📍 ${esc(i.location)}<br>📅 ${fmtDate(i.date)}</div>
    </div><div class="pad"><a class="btn sm" href="item.html?id=${encodeURIComponent(i._id)}">View details</a></div></article>`;
}

renderNav();
