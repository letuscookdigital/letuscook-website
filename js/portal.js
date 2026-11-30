(() => {
  const $ = (id) => document.getElementById(id);
  const { el } = PL;
  let project = null; const history = [];

  function addMsg(cls, text) { const m = el('div', 'pt-msg ' + cls, text); $('chat').appendChild(m); $('chat').scrollTop = 1e6; return m; }
  function renderQuota() {
    const r = PL.remaining(project);
    $('remain').textContent = r;
    $('remainSub').textContent = 'من ' + project.monthly_edits_limit + ' شهريًا' + (project.extra_edits_balance ? ' + ' + project.extra_edits_balance + ' إضافي' : '');
    $('buyBar').classList.toggle('pt-hide', r > 0);
  }
  function loadPreview() {
    const u = PL.safeUrl(project.live_preview_url);
    if (u) { $('preview').src = u + (u.includes('?') ? '&' : '?') + 't=' + Date.now(); $('openBtn').href = u; } else { $('preview').removeAttribute('src'); $('openBtn').classList.add('pt-hide'); }
  }
  const ST = { Success: 'تم', Rejected: 'مرفوض', Reverted: 'اتلغى', Error: 'خطأ' };
  async function loadLogs() {
    const rows = await PL.rest('project_edit_logs?select=user_prompt,status,created_at&order=created_at.desc&limit=8');
    const ul = $('logList'); ul.textContent = '';
    if (!rows.length) { ul.appendChild(el('li', '', 'لسه مفيش تعديلات.')); return; }
    rows.forEach((r) => { const li = el('li', '', r.user_prompt.slice(0, 120)); li.appendChild(el('span', 'pt-tag ' + r.status, ST[r.status] || r.status)); li.appendChild(el('small', '', '  ' + new Date(r.created_at).toLocaleString('ar-EG'))); ul.appendChild(li); });
  }
  async function showApp() {
    const rows = await PL.rest('client_projects?select=*&limit=1');
    if (!rows.length) throw new Error('الحساب ده مش مربوط بمشروع.');
    project = rows[0];
    $('loginBox').classList.add('pt-hide'); $('app').classList.remove('pt-hide'); $('logoutBtn').classList.remove('pt-hide');
    $('clientName').textContent = project.client_name; $('projType').textContent = project.project_type;
    renderQuota(); loadPreview(); await loadLogs();
    if (!$('chat').children.length) addMsg('sys', 'أهلًا ' + project.client_name + '! اكتب أي تعديل عايزه على مشروعك وأنا أنفّذه.');
  }
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault(); $('loginErr').textContent = '';
    try { await PL.login($('u').value, $('p').value); $('p').value = ''; await showApp(); }
    catch (err) { $('loginErr').textContent = err.message; PL.clear(); }
  });
  $('logoutBtn').addEventListener('click', () => { PL.clear(); location.reload(); });
  $('reloadBtn').addEventListener('click', loadPreview);
  $('chatForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('msg').value.trim(); if (!text) return;
    $('chatErr').textContent = ''; $('msg').value = ''; $('sendBtn').disabled = true;
    addMsg('me', text); const wait = addMsg('sys', 'بنفكر وننفّذ...');
    try {
      const d = await PL.api({ action: 'chat', message: text, history: history.slice(-8) });
      wait.remove();
      if (d.error && !d.reply) throw new Error(d.error === 'unauthorized' ? 'انتهت الجلسة، سجل دخول تاني.' : 'حصلت مشكلة، جرّب تاني.');
      addMsg('ai', d.reply || '...');
      history.push({ role: 'user', text }, { role: 'model', text: d.reply || '' });
      if (d.quota) { Object.assign(project, d.quota, { usage_month: PL.monthNow() }); }
      if (d.edited) { if (d.review) { addMsg('sys', 'تم تجهيز التعديل وبانتظار مراجعة فريقنا قبل النشر. هنبلغك أول ما يتنشر.'); } else { addMsg('sys', 'تم رفع التعديل. المعاينة بتتحدث خلال دقيقة تقريبًا.'); setTimeout(loadPreview, 45000); } loadLogs(); }
      if (d.needs_payment) project.extra_edits_balance = 0, project.edits_used_this_month = project.monthly_edits_limit, project.usage_month = PL.monthNow();
      renderQuota();
    } catch (err) { wait.remove(); $('chatErr').textContent = err.message; }
    $('sendBtn').disabled = false; $('msg').focus();
  });
  $('buyBtn').addEventListener('click', async () => {
    $('chatErr').textContent = '';
    const d = await PL.api({ action: 'pay_extra' });
    if (d.pay_url && PL.safeUrl(d.pay_url)) { location.href = d.pay_url; } else { $('chatErr').textContent = d.message || 'الدفع للتعديلات الإضافية لسه مش متاح. كلمنا على الصفحة وهنضيف لك تعديل.'; }
  });
  if (new URLSearchParams(location.search).get('paid')) setTimeout(() => addMsg('sys', 'لو الدفع تم، رصيدك هيتحدث خلال دقيقة.'), 1500);
  if (PL.getS()) showApp().catch(() => PL.clear());
})();
