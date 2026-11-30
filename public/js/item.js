import { api, esc, fmtDate, getUser, toast } from './common.js';

const box = document.getElementById('detail');
const id = new URLSearchParams(location.search).get('id');

async function load() {
  if (!id) { box.innerHTML = '<p class="empty">No item specified.</p>'; return; }
  try {
    const i = await api('/items/' + encodeURIComponent(id));
    const user = getUser();
    const mine = user && i.reporter && user.id === i.reporter._id;
    const img = i.image ? `<img src="${i.image}" alt="${esc(i.title)}">` : '<div class="ph" style="height:260px;border-radius:10px">📦</div>';
    let action = '';
    if (i.status !== 'open') action = `<div class="alert warn">This item is <b>${esc(i.status)}</b> and no longer accepts claims.</div>`;
    else if (!user) action = '<div class="alert warn">Please <a href="login.html">login</a> to submit a claim.</div>';
    else if (mine) action = '<div class="alert warn">This is your listing. Review claims from your <a href="dashboard.html">dashboard</a>.</div>';
    else action = `<form id="claimForm"><label for="msg">Why is this yours? Describe proof of ownership</label>
      <textarea id="msg" rows="4" required minlength="10" maxlength="500" placeholder="Unique marks, contents, purchase details…"></textarea>
      <div id="cerr" class="alert err" style="display:none"></div>
      <p><button class="btn" type="submit">Submit claim</button></p></form>`;
    box.innerHTML = `<div class="detail"><div>${img}</div><div>
      <span class="badge ${esc(i.type)}">${esc(i.type)}</span> <span class="badge ${esc(i.status)}">${esc(i.status)}</span>
      <h1>${esc(i.title)}</h1>
      <p>${esc(i.description)}</p>
      <p class="meta">Category: ${esc(i.category)}<br>📍 ${esc(i.location)}<br>📅 ${fmtDate(i.date)}<br>Reported by ${esc(i.reporter?.name || 'Unknown')}</p>
      ${action}</div></div>`;
    document.title = i.title + ' · Campus Lost & Found';
    const f = document.getElementById('claimForm');
    if (f) f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = document.getElementById('cerr'); err.style.display = 'none';
      try {
        await api('/claims', { method: 'POST', body: { itemId: i._id, message: document.getElementById('msg').value } });
        toast('Claim submitted');
        f.outerHTML = '<div class="alert warn">Your claim is pending review. Track it in your dashboard.</div>';
      } catch (ex) { err.textContent = ex.message; err.style.display = 'block'; }
    });
  } catch (e) { box.innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
}
load();
