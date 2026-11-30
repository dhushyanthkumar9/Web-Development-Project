import { api, setSession, toast, getToken } from './common.js';

if (getToken()) location.href = '/dashboard.html';

const form = document.getElementById('authForm');
const mode = form.dataset.mode;
const errBox = document.getElementById('err');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errBox.style.display = 'none';
  const data = Object.fromEntries(new FormData(form));
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  try {
    const res = await api('/auth/' + mode, { method: 'POST', body: data });
    setSession(res.token, res.user);
    toast(mode === 'login' ? 'Welcome back!' : 'Account created');
    location.href = res.user.role === 'admin' ? '/admin.html' : '/dashboard.html';
  } catch (err) {
    errBox.textContent = err.message; errBox.style.display = 'block';
  } finally { btn.disabled = false; }
});
