import { api, esc, itemCard, toast } from './common.js';

const list = document.getElementById('items');
const form = document.getElementById('filters');
let timer;

async function load() {
  const p = new URLSearchParams();
  new FormData(form).forEach((v, k) => { if (String(v).trim()) p.set(k, String(v).trim()); });
  list.innerHTML = '<p class="empty">Loading…</p>';
  try {
    const items = await api('/items?' + p.toString());
    list.innerHTML = items.length ? items.map(itemCard).join('') : '<p class="empty">No items match your search.</p>';
  } catch (e) { list.innerHTML = `<p class="empty">${esc(e.message)}</p>`; toast(e.message, 'err'); }
}

async function init() {
  try {
    const meta = await api('/items/meta');
    form.category.innerHTML = '<option value="">All categories</option>' + meta.categories.map(c => `<option>${esc(c)}</option>`).join('');
    document.getElementById('locList').innerHTML = meta.locations.map(l => `<option value="${esc(l)}">`).join('');
  } catch (e) { toast(e.message, 'err'); }
  load();
}

form.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(load, 300); });
form.addEventListener('submit', (e) => { e.preventDefault(); load(); });
document.getElementById('resetBtn').addEventListener('click', () => { form.reset(); load(); });
init();
