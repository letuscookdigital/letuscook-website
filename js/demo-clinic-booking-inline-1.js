const params2 = new URLSearchParams(location.search);
const form = document.getElementById('bookForm');
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('fName').value.trim();
  const phone = document.getElementById('fPhone').value.trim();
  const service = document.getElementById('fService').value;
  const branch = document.getElementById('fBranch').value;
  const date = document.getElementById('fDate').value;
  if (!name || !phone || !service || !branch || !date) {
    [...form.querySelectorAll('input,select')].forEach(el => {
      if (!el.value) el.style.borderColor = '#FF6B6B';
    });
    return;
  }
  document.getElementById('successText').textContent =
    'شكراً يا ' + name.split(' ')[0] + '! طلبك لـ"' + service + '" في فرع ' + branch.split(' —')[0] + ' يوم ' + date + ' وصلنا، وهنأكد معاك على ' + phone + '.';
  form.style.display = 'none';
  document.getElementById('successBox').style.display = 'block';
});
if (params2.get('demo') === 'filled') {
  document.getElementById('fName').value = 'سارة محمد';
  document.getElementById('fPhone').value = '01001234567';
  document.getElementById('fService').value = 'كشف جلدية';
  document.getElementById('fBranch').value = 'التجمع الخامس — إليجانتري مول';
  document.getElementById('fDate').value = '2026-11-30';
  document.getElementById('submitBtn').style.boxShadow = '0 0 0 5px rgba(231,93,138,.35), 0 12px 28px rgba(194,67,107,.4)';
}
