const params = new URLSearchParams(location.search);
if (params.get('demo')) {
  const g = id => { const el = document.getElementById(id); return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : -1; };
  document.title = 'H:' + document.body.scrollHeight + ',F:' + g('bookForm');
}
