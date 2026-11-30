import { api, esc, fmtDate, requireLogin, toast } from './common.js';

if (requireLogin('admin')) {
  const stats = document.getElementById('stats'), chart = document.getElementById('chart'), out = document.getElementById('content');
  const tabs = document.querySelectorAll('.tabs button');
  let tab = 'items';
  const badge = (s) => `<span class="badge ${esc(s)}">${esc(s)}</span>`;

  async function loadStats() {
    try {
      const s = await api('/admin/stats');
      const cards = [['Users', s.users], ['Items', s.items], ['Lost', s.lost], ['Found', s.found], ['Open', s.open], ['Claimed', s.claimed], ['Resolved', s.resolved], ['Claims', s.claims], ['Pending claims', s.pending]];
      stats.innerHTML = cards.map(([l, v]) => `<div class="stat"><b>${v}</b>${l}</div>`).join('');
      const max = Math.max(1, ...s.byCategory.map(c => c.count));
      chart.innerHTML = '<h3>Items by category</h3>' + s.byCategory.map(c => `<div class="bar-row"><span class="lbl">${esc(c.category)}</span><span class="fill" style="width:${Math.round(c.count / max * 100)}%;max-width:70%"></span><b>${c.count}</b></div>`).join('');
    } catch (e) { toast(e.message, 'err'); }
  }

  async function render() {
    out.innerHTML = '<p class="empty">Loading…</p>';
    try {
      if (tab === 'items') {
        const items = await api('/admin/items');
        out.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Item</th><th>Type</th><th>Reporter</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead><tbody>` + items.map(i =>
          `<tr><td><a href="item.html?id=${i._id}">${esc(i.title)}</a></td><td>${badge(i.type)}</td><td>${esc(i.reporter?.name)}</td><td>${fmtDate(i.date)}</td>
          <td><select data-status="${i._id}" aria-label="Status">${['open', 'claimed', 'resolved'].map(s => `<option ${s === i.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
          <td><button class="btn sm red" data-del="${i._id}">Delete</button></td></tr>`).join('') + '</tbody></table></div>';
      } else if (tab === 'claims') {
        const claims = await api('/admin/claims');
        out.innerHTML = claims.length ? `<div class="table-wrap"><table><thead><tr><th>Item</th><th>Claimant</th><th>Message</th><th>Status</th><th>Review</th></tr></thead><tbody>` + claims.map(c =>
          `<tr><td>${esc(c.item?.title || 'Deleted')}</td><td>${esc(c.claimant?.name)}<br><span class="meta">${esc(c.claimant?.email)}</span></td><td>${esc(c.message)}</td><td>${badge(c.status)}</td>
          <td class="actions">${c.status === 'pending' ? `<button class="btn sm green" data-claim="approved" data-id="${c._id}">Approve</button><button class="btn sm red" data-claim="rejected" data-id="${c._id}">Reject</button>` : ''}</td></tr>`).join('') + '</tbody></table></div>' : '<p class="empty">No claims yet.</p>';
      } else {
        const users = await api('/admin/users');
        out.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>` + users.map(u =>
          `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.role)}</td><td>${fmtDate(u.createdAt)}</td></tr>`).join('') + '</tbody></table></div>';
      }
    } catch (e) { out.innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }

  out.addEventListener('click', async (e) => {
    const del = e.target.closest('button[data-del]'), cl = e.target.closest('button[data-claim]');
    try {
      if (del) { if (!confirm('Delete this listing and its claims?')) return; await api('/items/' + del.dataset.del, { method: 'DELETE' }); }
      else if (cl) await api('/claims/' + cl.dataset.id, { method: 'PATCH', body: { status: cl.dataset.claim } });
      else return;
      toast('Updated'); render(); loadStats();
    } catch (err) { toast(err.message, 'err'); }
  });
  out.addEventListener('change', async (e) => {
    const sel = e.target.closest('select[data-status]'); if (!sel) return;
    try { await api('/items/' + sel.dataset.status, { method: 'PUT', body: { status: sel.value } }); toast('Status updated'); loadStats(); }
    catch (err) { toast(err.message, 'err'); render(); }
  });
  tabs.forEach(b => b.addEventListener('click', () => { tabs.forEach(x => x.classList.remove('active')); b.classList.add('active'); tab = b.dataset.tab; render(); }));
  loadStats(); render();
}
