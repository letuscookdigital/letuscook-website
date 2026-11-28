/* ===== روابط الدفع بالكارت (Paymob) =====
   املى الروابط هنا لما حساب Paymob يتفعّل. وهي فاضية: مفيش أي زرار أو شعار كروت بيظهر.
   مفاتيح الباقات: starter / pro / full */
const PAYMOB_LINKS = {
  starter: '',
  pro: '',
  full: ''
};
(function(){
  const map = {'باقة بداية':'starter','باقة احتراف':'pro','باقة براند كامل':'full'};
  let any = false;
  document.querySelectorAll('.pack-actions').forEach(box => {
    const ip = box.querySelector('.pack-ip'); if(!ip) return;
    const link = (PAYMOB_LINKS[map[ip.dataset.pack]] || '').trim();
    if(!link) return;
    any = true;
    const a = document.createElement('a');
    a.className = 'btn btn-card'; a.href = link; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = 'الدفع بالبطاقة (Visa / Mastercard / Apple Pay) 💳';
    box.insertBefore(a, ip);
  });
  if(any) document.body.classList.add('has-cards');
})();

/* ===== قائمة الفيديوهات (بتتملي من مجلد assets/videos) ===== */
const REELS = [
  { src: 'assets/videos/01.mp4', title: '' },
  { src: 'assets/videos/02.mp4', title: '' },
  { src: 'assets/videos/03.mp4', title: '' },
  { src: 'assets/videos/04.mp4', title: '' },
  { src: 'assets/videos/05.mp4', title: '' },
  { src: 'assets/videos/10.mp4', title: '' },
  { src: 'assets/videos/11.mp4', title: '' },
  { src: 'assets/videos/12.mp4', title: '' },
  { src: 'assets/videos/13.mp4', title: '' },
  { src: 'assets/videos/14.mp4', title: '' },
];

/* بناء الريلز مع إخفاء اللي لسه مش متاح */
(function buildReels(){
  const row = document.getElementById('reelsRow');
  if(!row) return;
  REELS.forEach(r => {
    const card = document.createElement('div');
    card.className = 'reel tilt-card';
    card.innerHTML =
      '<video playsinline loop preload="metadata" muted src="' + r.src + '" poster="' + r.src.replace('.mp4','.jpg') + '"></video>' +
      '<button class="reel-play" aria-label="تشغيل">▶</button>' +
      (r.title ? '<div class="reel-title">' + r.title + '</div>' : '');
    const video = card.querySelector('video');
    const playBtn = card.querySelector('.reel-play');
    video.addEventListener('error', () => card.remove(), true);
    playBtn.addEventListener('click', () => {
      document.querySelectorAll('.reel.playing video').forEach(v => { if(v !== video){ v.pause(); v.closest('.reel').classList.remove('playing'); }});
      video.play();
      card.classList.add('playing');
    });
    video.addEventListener('click', () => { video.paused ? video.play() : video.pause(); });
    video.addEventListener('pause', () => card.classList.remove('playing'));
    video.addEventListener('play',  () => card.classList.add('playing'));
    row.appendChild(card);
  });
})();

/* ===== هيدر عند السكرول + قائمة الموبايل ===== */
const header = document.getElementById('siteHeader');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 30), {passive:true});
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');
navToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
mainNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mainNav.classList.remove('open')));

/* ===== تأثير 3D Tilt على الكروت ===== */
const fine = matchMedia('(pointer:fine)').matches;
if (fine) {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${ -y * 10}deg) translateZ(6px)`;
      card.style.boxShadow = `${-x*30}px ${20 - y*20}px 60px rgba(255,85,0,.18)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.boxShadow = '';
    });
  });
}

/* ===== سلايدر قبل/بعد ===== */
(function(){
  const wrap = document.getElementById('baWrap');
  const before = document.getElementById('baBefore');
  const handle = document.getElementById('baHandle');
  if(!wrap) return;
  let dragging = false;
  const setPos = clientX => {
    const r = wrap.getBoundingClientRect();
    let p = ((clientX - r.left) / r.width) * 100;
    p = Math.max(4, Math.min(96, p));
    /* RTL: الفاصل بيتحسب من اليمين */
    const fromRight = 100 - p;
    before.style.setProperty('--clip', fromRight + '%');
    handle.style.setProperty('--clip', fromRight + '%');
    handle.style.right = fromRight + '%';
  };
  const start = e => { dragging = true; setPos(e.touches ? e.touches[0].clientX : e.clientX); };
  const move  = e => { if(dragging) setPos(e.touches ? e.touches[0].clientX : e.clientX); };
  const end   = () => dragging = false;
  handle.addEventListener('mousedown', start);
  handle.addEventListener('touchstart', start, {passive:true});
  wrap.addEventListener('mousedown', start);
  addEventListener('mousemove', move);
  addEventListener('touchmove', move, {passive:true});
  addEventListener('mouseup', end);
  addEventListener('touchend', end);
})();

/* ===== تبويبات النماذج الحية ===== */
document.querySelectorAll('.b-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.b-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.b-pane').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('pane-' + tab.dataset.tab).classList.add('active');
  });
});

/* ===== جهّز رسالتك في 5 ثواني ===== */
(function(){
  const typeSel = document.getElementById('msgType');
  const packSel = document.getElementById('msgPack');
  const preview = document.getElementById('msgPreview');
  if(!typeSel) return;
  const build = () =>
    `أهلاً LetUsCook 👋\nأنا صاحب مشروع: ${typeSel.value}\nوعجبتني ${packSel.value}\nممكن تفاصيل أكتر ونبدأ إمتى؟`;
  const render = () => preview.textContent = build();
  window.__renderMsg = render;
  typeSel.addEventListener('change', render);
  packSel.addEventListener('change', render);
  render();
  const openWith = (btn, url) => {
    const msg = build();
    try { navigator.clipboard.writeText(msg); } catch(e) {}
    const old = btn.textContent;
    btn.textContent = 'اتنسخت ✅ افتح الرسائل والصقها';
    setTimeout(() => btn.textContent = old, 3500);
    window.open(url, '_blank', 'noopener');
  };
  document.getElementById('sendIg').addEventListener('click', e => openWith(e.currentTarget, 'https://www.instagram.com/letuscook.digital/'));
  document.getElementById('sendFb').addEventListener('click', e => openWith(e.currentTarget, 'https://www.facebook.com/profile.php?id=61596886386514'));
})();

/* ===== أزرار الباقات تنقل لأداة الرسالة ===== */
document.querySelectorAll('.pack-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const packSel = document.getElementById('msgPack');
    [...packSel.options].forEach(o => { if(o.value.startsWith(btn.dataset.pack)) packSel.value = o.value; });
    packSel.dispatchEvent(new Event('change'));
    document.getElementById('contact').scrollIntoView({behavior:'smooth'});
  });
});

/* ===== لوجو احتياطي لو ملف اللوجو لسه مش موجود ===== */
document.querySelectorAll('#brandLogo,#footerLogo').forEach(img => {
  img.addEventListener('error', () => {
    const svg = encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF5500"/><stop offset="1" stop-color="#FFB800"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><text x="32" y="42" font-size="26" font-family="Arial" font-weight="bold" text-anchor="middle" fill="#fff">LC</text></svg>');
    img.src = 'data:image/svg+xml,' + svg;
  }, {once:true});
});

/* ===== تبديل العملة (جنيه / دولار) ===== */
(function(){
  const btns = document.querySelectorAll('.cur-btn');
  if(!btns.length) return;
  const setCur = cur => {
    btns.forEach(b => b.classList.toggle('active', b.dataset.cur === cur));
    document.body.classList.toggle('is-usd', cur === 'usd');
    document.querySelectorAll('.price-num').forEach(el => {
      el.textContent = el.dataset[cur] || el.textContent;
    });
    document.querySelectorAll('.price-cur').forEach(el => {
      el.textContent = cur === 'usd' ? '$' : 'ج.م';
    });
    /* خلي أداة الرسالة تستخدم نفس عملة العرض */
    document.querySelectorAll('#msgPack option').forEach(o => {
      const label = o.dataset[cur];
      if (label) { o.value = label; o.textContent = label.replace(' (', ' — ').replace(')', ''); }
    });
    if (typeof window.__renderMsg === 'function') window.__renderMsg();
  };
  btns.forEach(b => b.addEventListener('click', () => setCur(b.dataset.cur)));
})();


/* ===== مودال الدفع عبر InstaPay ===== */
(function(){
  const modal = document.getElementById('ipModal');
  if(!modal) return;
  const INSTAPAY_URL = 'https://ipn.eg/S/mo3geza002/instapay/4DHHw2';
  const nameEl = document.getElementById('ipPackName');
  const amountEl = document.getElementById('ipAmount');
  const halfEl = document.getElementById('ipHalf');
  const fullEl = document.getElementById('ipFull');
  const goEl = document.getElementById('ipGo');
  let cur = {full:'0', half:'0'};
  const setRatio = r => {
    modal.querySelectorAll('.ip-opt').forEach(b => b.classList.toggle('active', b.dataset.ratio === r));
    const val = r === 'half' ? cur.half : cur.full;
    amountEl.innerHTML = val + ' <small>ج.م</small>';
  };
  const open = btn => {
    cur = {full: btn.dataset.full, half: btn.dataset.half};
    nameEl.textContent = btn.dataset.pack;
    halfEl.textContent = cur.half + ' ج.م';
    fullEl.textContent = cur.full + ' ج.م';
    goEl.href = INSTAPAY_URL;
    setRatio('half');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  };
  document.querySelectorAll('.pack-ip').forEach(b => b.addEventListener('click', () => open(b)));
  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', close));
  modal.querySelectorAll('.ip-opt').forEach(b => b.addEventListener('click', () => setRatio(b.dataset.ratio)));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') close(); });
})();


/* ===== مودال Binance Pay (USDT) - يظهر في عرض الدولار فقط ===== */
(function(){
  const modal = document.getElementById('bnModal');
  if(!modal) return;
  const $ = id => document.getElementById(id);
  let cur = {full:'0', half:'0'};
  const setRatio = r => {
    modal.querySelectorAll('.ip-opt').forEach(b => b.classList.toggle('active', b.dataset.ratio === r));
    $('bnAmount').innerHTML = (r === 'half' ? cur.half : cur.full) + ' <small>USDT</small>';
  };
  const open = btn => {
    cur = {full: btn.dataset.full, half: btn.dataset.half};
    $('bnPackName').textContent = btn.dataset.pack;
    $('bnHalf').textContent = cur.half + ' USDT';
    $('bnFull').textContent = cur.full + ' USDT';
    $('bnCopy').textContent = 'نسخ الـ ID 📋';
    setRatio('half');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  };
  document.querySelectorAll('.pack-bn').forEach(b => b.addEventListener('click', () => open(b)));
  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', close));
  modal.querySelectorAll('.ip-opt').forEach(b => b.addEventListener('click', () => setRatio(b.dataset.ratio)));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') close(); });
  $('bnCopy').addEventListener('click', () => {
    const id = $('bnId').textContent.trim();
    const done = () => { $('bnCopy').textContent = 'تم النسخ ✅'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(id).then(done, done);
    else { const t=document.createElement('textarea'); t.value=id; document.body.appendChild(t); t.select(); try{document.execCommand('copy');}catch(e){} t.remove(); done(); }
  });
})();
