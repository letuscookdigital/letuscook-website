(() => {
  const $ = (id) => document.getElementById(id);
  const { el } = PL;
  let projects = {}; let lastUnseen = 0;
  const btn = (t, f, cls) => { const b = el('button', 'btn btn-small ' + (cls || 'btn-ghost') + ' pt-btn-sm', t); b.type = 'button'; b.addEventListener('click', f); return b; };

  async function loadClients() {
    const rows = await PL.rest('client_projects?select=*&order=created_at.desc');
    projects = {}; const tb = $('clients'); tb.textContent = '';
    rows.forEach((p) => {
      projects[p.id] = p; const tr = el('tr');
      tr.appendChild(el('td', '', p.client_name + ' (' + p.username + ')'));
      tr.appendChild(el('td', '', p.project_type));
      const td = el('td'); const a = el('a', '', p.github_repo_url.replace('https://github.com/', '')); a.href = PL.safeUrl(p.github_repo_url); a.target = '_blank'; a.rel = 'noopener'; td.appendChild(a); tr.appendChild(td);
      tr.appendChild(el('td', '', PL.remaining(p) + ' / ' + p.monthly_edits_limit));
      tr.appendChild(el('td', '', p.subscription_status));
      const act = el('td');
      act.appendChild(btn(p.subscription_status === 'active' ? 'إيقاف' : 'تفعيل', async () => { await PL.rest('client_projects?id=eq.' + p.id, { method: 'PATCH', body: JSON.stringify({ subscription_status: p.subscription_status === 'active' ? 'paused' : 'active' }) }); loadClients(); }));
      act.appendChild(btn(p.review_mode ? 'مراجعة: شغال' : 'مراجعة: مقفول', async () => { if (p.review_mode && !confirm('إيقاف وضع المراجعة = التعديلات هتنزل مباشرة على الموقع. متأكد؟')) return; await PL.rest('client_projects?id=eq.' + p.id, { method: 'PATCH', body: JSON.stringify({ review_mode: !p.review_mode }) }); loadClients(); }));
      act.appendChild(btn('+1 تعديل', async () => { await PL.rest('client_projects?id=eq.' + p.id, { method: 'PATCH', body: JSON.stringify({ extra_edits_balance: p.extra_edits_balance + 1 }) }); loadClients(); }));
      act.appendChild(btn('باسورد جديد', async () => { const pw = prompt('الباسورد الجديد (8 حروف على الأقل)'); if (!pw) return; if (pw.length < 8) { alert('الباسورد لازم يكون 8 حروف على الأقل'); return; } const d = await PL.api({ action: 'admin_set_password', project_id: p.id, password: pw }); alert(d.ok ? 'تم' : (d.error || 'فشل')); }));
      act.appendChild(btn('حذف', async () => { if (!confirm('حذف ' + p.client_name + ' نهائيًا؟')) return; const d = await PL.api({ action: 'admin_delete_client', project_id: p.id }); if (!d.ok) alert(d.error || 'فشل'); loadClients(); loadLogs(); }, 'btn-ghost'));
      tr.appendChild(act); tb.appendChild(tr);
    });
  }
  async function loadLogs() {
    const rows = await PL.rest('project_edit_logs?select=*&order=created_at.desc&limit=40');
    const tb = $('logs'); tb.textContent = '';
    const unseen = rows.filter((r) => !r.admin_seen).length;
    $('newBadge').textContent = unseen; $('newBadge').classList.toggle('pt-hide', !unseen);
    if (unseen > lastUnseen && lastUnseen !== -1 && 'Notification' in window && Notification.permission === 'granted') new Notification('LetUsCook: تعديل جديد من عميل');
    lastUnseen = unseen;
    rows.forEach((r) => {
      const tr = el('tr'); const p = projects[r.project_id];
      tr.appendChild(el('td', '', new Date(r.created_at).toLocaleString('ar-EG')));
      tr.appendChild(el('td', '', p ? p.client_name : '-'));
      tr.appendChild(el('td', '', r.user_prompt.slice(0, 160)));
      const s = el('td'); s.appendChild(el('span', 'pt-tag ' + r.status, r.status)); tr.appendChild(s);
      tr.appendChild(el('td', '', (r.git_commit_sha ? r.git_commit_sha.slice(0, 7) : '-') + (r.status === 'Success' ? (r.merged ? ' (منشور)' : ' (مراجعة)') : '')));
      const act = el('td');
      if (r.status === 'Success') act.appendChild(btn('↩ Revert', async () => { if (!confirm('تراجع عن التعديل ده؟')) return; const d = await PL.api({ action: 'admin_revert', log_id: r.id }); alert(d.ok ? 'تم الرجوع للحالة السابقة' : (d.error || 'فشل')); loadLogs(); }));
      if (r.status === 'Success' && r.branch === 'portal-review' && !r.merged && p) {
        const cmp = el('a', 'btn btn-small btn-ghost pt-btn-sm', 'شوف التغيير'); cmp.href = PL.safeUrl(p.github_repo_url + '/compare/' + p.github_branch + '...portal-review'); cmp.target = '_blank'; cmp.rel = 'noopener'; act.appendChild(cmp);
        act.appendChild(btn('✔ انشر', async () => { if (!confirm('نشر كل التعديلات المعلقة على الموقع؟')) return; const d = await PL.api({ action: 'admin_approve', log_id: r.id }); alert(d.ok ? 'تم النشر' : (d.error || 'فشل')); loadLogs(); }, 'btn-fire'));
      }
      if (!r.admin_seen) act.appendChild(btn('✓ شفته', async () => { await PL.rest('project_edit_logs?id=eq.' + r.id, { method: 'PATCH', body: JSON.stringify({ admin_seen: true }) }); loadLogs(); }));
      tr.appendChild(act); tb.appendChild(tr);
    });
  }
  async function show() {
    const me = await PL.rest('admins?select=user_id');
    if (!me.length) { PL.clear(); throw new Error('الحساب ده مش أدمن'); }
    $('loginBox').classList.add('pt-hide'); $('app').classList.remove('pt-hide'); $('logoutBtn').classList.remove('pt-hide');
    await loadClients(); await loadLogs(); setInterval(() => { loadClients().then(loadLogs).catch(() => {}); }, 30000);
  }
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault(); $('loginErr').textContent = '';
    try { await PL.login($('u').value, $('p').value); $('p').value = ''; await show(); } catch (err) { $('loginErr').textContent = err.message; PL.clear(); }
  });
  $('logoutBtn').addEventListener('click', () => { PL.clear(); location.reload(); });
  $('notifBtn').addEventListener('click', () => { if ('Notification' in window) Notification.requestPermission(); });
  $('newForm').addEventListener('submit', async (e) => {
    e.preventDefault(); $('newErr').textContent = '';
    const f = Object.fromEntries(new FormData(e.target).entries());
    f.action = 'admin_create_client'; f.monthly_edits_limit = Number(f.monthly_edits_limit) || 2;
    const d = await PL.api(f);
    if (d.ok) { e.target.reset(); $('newErr').textContent = 'تم إنشاء الحساب ✔'; loadClients(); } else $('newErr').textContent = d.error || 'فشل';
  });
  if (PL.getS()) show().catch(() => PL.clear());
})();
