import { api, esc, fmtDate, requireLogin, toast } from './common.js';

const user = requireLogin();
if (user) {
  const out = document.getElementById('content');
  const tabs = document.querySelectorAll('.tabs button');
  let tab = 'listings';
  document.getElementById('hello').textContent = 'Hello, ' + user.name;

  const badge = (s) => `<span class="badge ${esc(s)}">${esc(s)}</span>`;

  async function render() {
    out.innerHTML = '<p class="empty">Loading…</p>';
    try {
      if (tab === 'listings') {
        const items = await api('/items/mine');
        out.innerHTML = items.length ? `<div class="table-wrap"><table><thead><tr><th>Item</th><th>Type</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>` +
          items.map(i => `<tr><td><a href="item.html?id=${i._id}">${esc(i.title)}</a></td><td>${badge(i.type)}</td><td>${fmtDate(i.date)}</td><td>${badge(i.status)}</td>
          <td class="actions"><button class="btn sm green" data-act="resolve" data-id="${i._id}">Mark resolved</button><button class="btn sm red" data-act="delitem" data-id="${i._id}">Delete</button></td></tr>`).join('') +
          '</tbody></table></div>' : '<p class="empty">You have not reported any items yet. <a href="report.html">Report one</a>.</p>';
      } else if (tab === 'claims') {
        const claims = await api('/claims/mine');
        out.innerHTML = claims.length ? `<div class="table-wrap"><table><thead><tr><th>Item</th><th>My message</th><th>Date</th><th>Status</th><th></th></tr></thead><tbody>` +
          claims.map(c => `<tr><td>${c.item ? `<a href="item.html?id=${c.item._id}">${esc(c.item.title)}</a>` : 'Deleted item'}</td><td>${esc(c.message)}</td><td>${fmtDate(c.createdAt)}</td><td>${badge(c.status)}</td>
          <td>${c.status === 'pending' ? `<button class="btn sm gray" data-act="withdraw" data-id="${c._id}">Withdraw</button>` : ''}</td></tr>`).join('') +
          '</tbody></table></div>' : '<p class="empty">You have not submitted any claims.</p>';
      } else {
        const claims = await api('/claims/received');
        out.innerHTML = claims.length ? `<div class="table-wrap"><table><thead><tr><th>Item</th><th>Claimant</th><th>Message</th><th>Status</th><th>Review</th></tr></thead><tbody>` +
          claims.map(c => `<tr><td>${c.item ? esc(c.item.title) : 'Deleted item'}</td><td>${esc(c.claimant?.name)}<br><span class="meta">${esc(c.claimant?.email)}</span></td><td>${esc(c.message)}</td><td>${badge(c.status)}</td>
          <td class="actions">${c.status === 'pending' ? `<button class="btn sm green" data-act="approved" data-id="${c._id}">Approve</button><button class="btn sm red" data-act="rejected" data-id="${c._id}">Reject</button>` : ''}</td></tr>`).join('') +
          '</tbody></table></div>' : '<p class="empty">No claims on your listings yet.</p>';
      }
    } catch (e) { out.innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }

  out.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const { act, id } = b.dataset;
    try {
      if (act === 'resolve') await api('/items/' + id, { method: 'PUT', body: { status: 'resolved' } });
      else if (act === 'delitem') { if (!confirm('Delete this listing and its claims?')) return; await api('/items/' + id, { method: 'DELETE' }); }
      else if (act === 'withdraw') await api('/claims/' + id, { method: 'DELETE' });
      else await api('/claims/' + id, { method: 'PATCH', body: { status: act } });
      toast('Updated'); render();
    } catch (err) { toast(err.message, 'err'); }
  });

  tabs.forEach(b => b.addEventListener('click', () => {
    tabs.forEach(x => x.classList.remove('active')); b.classList.add('active'); tab = b.dataset.tab; render();
  }));
  render();
}
