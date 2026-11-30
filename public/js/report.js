import { api, requireLogin, toast, esc, fmtDate } from './common.js';

if (requireLogin()) {
  const form = document.getElementById('reportForm');
  const errBox = document.getElementById('err');
  const dupBox = document.getElementById('dups');
  let image = '';
  form.date.max = new Date().toISOString().slice(0, 10);
  form.date.value = form.date.max;

  api('/items/meta').then(m => {
    form.category.innerHTML = '<option value="">Select category</option>' + m.categories.map(c => `<option>${esc(c)}</option>`).join('');
    document.getElementById('locList').innerHTML = m.locations.map(l => `<option value="${esc(l)}">`).join('');
  }).catch(e => toast(e.message, 'err'));

  // Custom feature: duplicate-item alert
  let timer;
  async function checkDuplicates() {
    const title = form.elements.title.value.trim();
    if (title.length < 3) { dupBox.style.display = 'none'; return; }
    try {
      const p = new URLSearchParams({ title, category: form.category.value });
      const found = await api('/items/duplicates?' + p);
      if (!found.length) { dupBox.style.display = 'none'; return; }
      dupBox.innerHTML = '<b>⚠ Similar open listings already exist:</b><ul>' + found.map(f =>
        `<li><a href="item.html?id=${encodeURIComponent(f._id)}" target="_blank" rel="noopener">${esc(f.title)}</a> (${esc(f.type)}, ${esc(f.location)}, ${fmtDate(f.date)})</li>`).join('') +
        '</ul>Check these before submitting a new report.';
      dupBox.style.display = 'block';
    } catch { dupBox.style.display = 'none'; }
  }
  const debounce = () => { clearTimeout(timer); timer = setTimeout(checkDuplicates, 400); };
  form.elements.title.addEventListener('input', debounce);
  form.category.addEventListener('change', debounce);

  form.image.addEventListener('change', () => {
    const f = form.image.files[0];
    image = '';
    if (!f) return;
    if (!/^image\/(png|jpe?g|gif|webp)$/.test(f.type)) { toast('Please choose a PNG, JPG, GIF or WEBP image', 'err'); form.image.value = ''; return; }
    if (f.size > 1000000) { toast('Image must be smaller than 1MB', 'err'); form.image.value = ''; return; }
    const r = new FileReader();
    r.onload = () => { image = r.result; };
    r.readAsDataURL(f);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.style.display = 'none';
    const body = { type: form.type.value, title: form.elements.title.value, category: form.category.value, description: form.description.value,
      location: form.location.value, date: form.date.value, image };
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      const item = await api('/items', { method: 'POST', body });
      toast('Report submitted');
      location.href = 'item.html?id=' + item._id;
    } catch (err) { errBox.textContent = err.message; errBox.style.display = 'block'; }
    finally { btn.disabled = false; }
  });
}
