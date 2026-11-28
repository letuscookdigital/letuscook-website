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
  if(any || Object.values(PAYMOB_LINKS).some(v => (v || '').trim())) document.body.classList.add('has-cards');
})();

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

/* أحدث أعمالنا: FEATURED_VIDEOS من config.js (بحد أقصى 4، الأحدث أولاً) */
(function buildFeatured(){
  const row = document.getElementById('featuredRow');
  if(!row || typeof FEATURED_VIDEOS === 'undefined') return;
  FEATURED_VIDEOS.slice(0,4).forEach(c => {
    const card = document.createElement('div');
    card.className = 'case glass tilt-card';
    if(c.badge){ const bd = document.createElement('span'); bd.className = 'case-badge'; bd.textContent = c.badge; card.appendChild(bd); }
    const v = document.createElement('video');
    v.controls = true; v.playsInline = true; v.setAttribute('playsinline',''); v.preload = 'metadata';
    if(c.poster) v.poster = c.poster;
    v.src = c.src;
    v.addEventListener('error', () => card.remove(), true);
    card.appendChild(v);
    if(c.category){ const t = document.createElement('div'); t.className = 'case-cat'; t.textContent = c.category; card.appendChild(t); }
    if(c.title){ const h = document.createElement('h3'); h.textContent = c.title; card.appendChild(h); }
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
    `أهلاً LetUsCook 👋\nأنا صاحب مشروع: ${typeSel.value}\nوعجبتني ${packSel.value}\nممكن تفاصيل أكتر ونبدأ إمتى؟` + (window.__promo && window.__promo.code ? `\n🎁 برومو كود مستخدم: ${window.__promo.code} (خصم ${window.__promo.pct}%)` : '');
  const render = () => preview.textContent = build();
  window.__renderMsg = render;
  typeSel.addEventListener('change', render);
  packSel.addEventListener('change', render);
  const qp = new URLSearchParams(location.search).get('pack');
  if(qp) [...packSel.options].forEach(o => { if(o.value.startsWith(qp)) packSel.value = o.value; });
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

/* ===== أزرار الباقات تفتح صفحة التواصل بالباقة المختارة ===== */
document.querySelectorAll('.pack-btn').forEach(btn => {
  btn.addEventListener('click', () => { location.href = 'contact.html?pack=' + encodeURIComponent(btn.dataset.pack); });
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
  btns.forEach(b => b.addEventListener('click', () => { setCur(b.dataset.cur); try{ sessionStorage.setItem('lc_cur', b.dataset.cur); }catch(e){} }));
  let saved = null; try{ saved = sessionStorage.getItem('lc_cur'); }catch(e){}
  if(saved === 'usd'){ const sel = document.getElementById('msgPack'); const cur = sel ? sel.value : ''; setCur('usd'); if(sel){ [...sel.options].forEach(o => { if(o.dataset.egp === cur) sel.value = o.value; }); if(window.__renderMsg) window.__renderMsg(); } }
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
  let cur = {full:'0', half:'0'}; let lastBtn = null;
  const setRatio = r => {
    modal.querySelectorAll('.ip-opt').forEach(b => b.classList.toggle('active', b.dataset.ratio === r));
    const val = r === 'half' ? cur.half : cur.full;
    amountEl.innerHTML = val + ' <small>ج.م</small>';
  };
  const open = btn => {
    lastBtn = btn; cur = {full: window.__promoAdj(btn.dataset.full,false), half: window.__promoAdj(btn.dataset.half,false)};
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
  document.addEventListener('promochange', () => { if(modal.classList.contains('open') && lastBtn){ const r = modal.querySelector('.ip-opt.active').dataset.ratio; open(lastBtn); setRatio(r); } });
})();


/* ===== مودال Binance Pay (USDT) - يظهر في عرض الدولار فقط ===== */
(function(){
  const modal = document.getElementById('bnModal');
  if(!modal) return;
  const $ = id => document.getElementById(id);
  let cur = {full:'0', half:'0'}; let lastBtn = null;
  const setRatio = r => {
    modal.querySelectorAll('.ip-opt').forEach(b => b.classList.toggle('active', b.dataset.ratio === r));
    $('bnAmount').innerHTML = (r === 'half' ? cur.half : cur.full) + ' <small>USDT</small>';
  };
  const open = btn => {
    lastBtn = btn; cur = {full: window.__promoAdj(btn.dataset.full,true), half: window.__promoAdj(btn.dataset.half,true)};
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
  document.addEventListener('promochange', () => { if(modal.classList.contains('open') && lastBtn){ const r = modal.querySelector('.ip-opt.active').dataset.ratio; open(lastBtn); setRatio(r); } });
  $('bnCopy').addEventListener('click', () => {
    const id = $('bnId').textContent.trim();
    const done = () => { $('bnCopy').textContent = 'تم النسخ ✅'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(id).then(done, done);
    else { const t=document.createElement('textarea'); t.value=id; document.body.appendChild(t); t.select(); try{document.execCommand('copy');}catch(e){} t.remove(); done(); }
  });
})();

/* ===== نظام البرومو كود ===== */
(function(){
  const stored = (() => { try{ return sessionStorage.getItem('lc_promo'); }catch(e){ return null; } })();
  const fromUrl = (new URLSearchParams(location.search).get('promo') || '').replace(/\s+/g,'').toUpperCase();
  const startCode = (fromUrl && Object.prototype.hasOwnProperty.call(PROMO_CODES, fromUrl)) ? fromUrl : ((stored && Object.prototype.hasOwnProperty.call(PROMO_CODES, stored)) ? stored : null);
  window.__promo = startCode ? {code:startCode, pct:PROMO_CODES[startCode]} : {code:null, pct:0};
  if(startCode){ try{ sessionStorage.setItem('lc_promo', startCode); }catch(e){} }
  const num = s => parseFloat(String(s).replace(/,/g,''));
  const fmt = n => { n = Math.round(n*100)/100; return Number.isInteger(n) ? n.toLocaleString('en-US') : String(n); };
  window.__promoAdj = str => window.__promo.pct ? fmt(num(str) * (100 - window.__promo.pct) / 100) : str;
  const isUsd = () => document.body.classList.contains('is-usd');

  const renderPrices = () => {
    document.querySelectorAll('.pack').forEach(pack => {
      const priceBox = pack.querySelector('.pack-price'); if(!priceBox) return;
      let neu = pack.querySelector('.pack-price-new');
      if(!window.__promo.pct){ priceBox.classList.remove('struck'); if(neu) neu.remove(); return; }
      const el = priceBox.querySelector('.price-num');
      const usd = isUsd();
      const orig = usd ? el.dataset.usd : el.dataset.egp;
      priceBox.classList.add('struck');
      if(!neu){ neu = document.createElement('div'); neu.className = 'pack-price-new'; priceBox.insertAdjacentElement('afterend', neu); }
      neu.innerHTML = '<span class="ppn-num">' + fmt(num(orig) * (100 - window.__promo.pct) / 100) + '</span> <small>' + (usd ? '$' : 'ج.م') + '</small> <span class="promo-flag">خصم ' + window.__promo.pct + '% 🔥</span>';
    });
  };

  const bars = [];
  const makeBox = (host, big) => {
    host.innerHTML = '';
    const box = document.createElement('div'); box.className = big ? 'promo-bar glass' : 'promo-mini';
    host.appendChild(box);
    const rec = {box, big}; bars.push(rec); return rec;
  };
  const draw = ({box, big}) => {
    const p = window.__promo;
    box.innerHTML = '';
    if(p.pct){
      box.classList.add('ok');
      const t = document.createElement('span'); t.className = 'promo-ok';
      t.textContent = big ? '🎉 مبروك! تم تفعيل برومو كود ' + p.code + ' — خصم ' + p.pct + '% على جميع الباقات' : '🎟️ ' + p.code + ' (خصم ' + p.pct + '%)';
      const x = document.createElement('button'); x.type = 'button'; x.className = 'promo-x'; x.textContent = 'إلغاء الكود';
      x.addEventListener('click', () => setPromo(null));
      box.append(t, x); return;
    }
    box.classList.remove('ok');
    const lab = document.createElement('span'); lab.className = 'promo-label'; lab.textContent = big ? 'معاك برومو كود؟ 🎁' : 'عندك برومو كود؟';
    const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'promo-input'; inp.setAttribute('autocomplete','off'); inp.setAttribute('autocapitalize','characters'); inp.setAttribute('aria-label','برومو كود'); inp.dir = 'ltr';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn promo-btn'; btn.textContent = 'تطبيق الخصم ⚡';
    const err = document.createElement('div'); err.className = 'promo-err'; err.hidden = true; err.textContent = 'الكود غير صحيح أو منتهي الصلاحية';
    const go = () => {
      const c = inp.value.replace(/\s+/g,'').toUpperCase();
      if(c && Object.prototype.hasOwnProperty.call(PROMO_CODES, c)) setPromo(c); else err.hidden = false;
    };
    btn.addEventListener('click', go);
    inp.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); go(); } });
    inp.addEventListener('input', () => { err.hidden = true; });
    box.append(lab, inp, btn, err);
  };
  function setPromo(code){
    window.__promo = code ? {code: code, pct: PROMO_CODES[code]} : {code:null, pct:0};
    try{ if(code) sessionStorage.setItem('lc_promo', code); else sessionStorage.removeItem('lc_promo'); }catch(e){}
    bars.forEach(draw); renderPrices();
    if(typeof window.__renderMsg === 'function') window.__renderMsg();
    document.dispatchEvent(new Event('promochange'));
    if(code) celebrate();
  }

  /* تأثير التفعيل: كونفيتي خفيف + وهج (من غير مكتبات) */
  function celebrate(){
    document.querySelectorAll('.promo-bar, .pack-price-new').forEach(el => { el.classList.remove('promo-burst'); void el.offsetWidth; el.classList.add('promo-burst'); });
    if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.createElement('canvas');
    cv.className = 'promo-confetti';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const colors = ['#FF5500','#FFB800','#FFD34D','#C084FC','#22C55E','#ffffff'];
    const n = W < 600 ? 70 : 120;
    const ox = W / 2, oy = Math.min(H * 0.35, 260);
    const ps = Array.from({length:n}, () => {
      const ang = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 9;
      return {x:ox, y:oy, vx:Math.cos(ang)*sp, vy:Math.sin(ang)*sp - 5, g:.28 + Math.random()*.12, s:5 + Math.random()*6, r:Math.random()*6, vr:(Math.random()-.5)*.3, c:colors[(Math.random()*colors.length)|0], life:1};
    });
    const t0 = performance.now();
    const step = t => {
      const el = t - t0;
      ctx.clearRect(0, 0, W, H);
      ps.forEach(p => {
        p.vy += p.g; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        p.life = Math.max(0, 1 - el / 1800);
        ctx.save(); ctx.globalAlpha = p.life; ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.s/2, -p.s/3, p.s, p.s*.6); ctx.restore();
      });
      if(el < 1800) requestAnimationFrame(step); else cv.remove();
    };
    requestAnimationFrame(step);
  }
  const toggle = document.querySelector('.currency-toggle');
  if(toggle){ const host = document.createElement('div'); host.className = 'promo-host'; toggle.insertAdjacentElement('afterend', host); draw(makeBox(host, true)); }
  document.querySelectorAll('[data-promo-mini]').forEach(h => draw(makeBox(h, false)));
  document.querySelectorAll('.cur-btn').forEach(b => b.addEventListener('click', renderPrices));
  if(window.__promo.pct){ renderPrices(); if(typeof window.__renderMsg === 'function') window.__renderMsg(); }
  if(fromUrl && fromUrl === startCode && !stored && document.querySelector('.pack')) setTimeout(celebrate, 400);
})();

/* ===== قائمة الانتظار ===== */
(function(){
  if(typeof WAITLIST_MODE === 'undefined' || !WAITLIST_MODE) return;
  document.body.classList.add('waitlist-on');
  const MSG = '🔥 نظراً للإقبال الكبير، اكتمل عدد مشاريع الدفعة الحالية — سجّل في قائمة الانتظار لحجز أولوية الدفعة القادمة';

  /* شريط التنبيه: أعلى الموقع + فوق الباقات */
  const mk = cls => { const d = document.createElement('div'); d.className = 'wl-banner ' + cls; d.textContent = MSG; return d; };
  const header = document.getElementById('siteHeader');
  if(header) header.insertAdjacentElement('afterend', mk('wl-top'));
  const toggle = document.querySelector('.currency-toggle');
  if(toggle) toggle.insertAdjacentElement('beforebegin', mk('wl-pack glass'));

  /* أزرار الباقات تتحول لتسجيل الانتظار */
  const modal = document.getElementById('wlModal');
  if(!modal) return;
  const form = document.getElementById('wlForm');
  const packSel = document.getElementById('wlPack');
  const ok = document.getElementById('wlOk');
  const err = document.getElementById('wlErr');
  const open = pack => {
    if(pack) [...packSel.options].forEach(o => { if(o.value === pack) packSel.value = o.value; });
    const pr = window.__promo && window.__promo.code;
    document.getElementById('wlPromo').value = pr || document.getElementById('wlPromo').value;
    modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow = 'hidden';
  };
  const close = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow = ''; };
  document.querySelectorAll('.pack-btn').forEach(old => {
    const b = old.cloneNode(false);
    b.className = 'btn btn-waitlist pack-wl'; b.type = 'button'; b.textContent = 'سجّل في قائمة الانتظار ⏳';
    b.dataset.pack = old.dataset.pack;
    b.addEventListener('click', () => open(old.dataset.pack));
    old.replaceWith(b);
  });
  modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', close));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') close(); });

  form.addEventListener('submit', async e => {
    e.preventDefault(); err.hidden = true;
    const v = n => form.elements[n].value.trim();
    const contact = v('contact');
    if(!v('name') || !contact){ err.textContent = 'من فضلك املا الاسم ويوزرنيم إنستجرام أو رابط فيسبوك'; err.hidden = false; return; }
    if(/^[+\d\s()-]{7,}$/.test(contact)){ err.textContent = 'اكتب يوزرنيم إنستجرام أو رابط حساب فيسبوك (مش رقم تليفون)'; err.hidden = false; return; }
    const promo = v('promo').replace(/\s+/g,'').toUpperCase();
    const prio = (promo === 'NOGA' || (window.__promo && window.__promo.code === 'NOGA')) ? 'نعم - أولوية خصم 50% (NOGA)' : 'لا';
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    const payload = {
      access_key: WAITLIST_FORM_KEY,
      subject: 'قائمة انتظار LetUsCook: ' + v('name'),
      from_name: 'LetUsCook Waiting List',
      'الاسم / البراند': v('name'), 'المجال': v('field'), 'الباقة': v('pack'),
      'تواصل (إنستجرام/فيسبوك)': contact, 'برومو كود': promo || '-', 'أولوية خصم 50%': prio,
      botcheck: form.elements.botcheck.checked ? 'x' : ''
    };
    try{
      if(!WAITLIST_FORM_KEY) throw new Error('no key');
      const r = await fetch('https://api.web3forms.com/submit', {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body: JSON.stringify(payload)});
      const j = await r.json();
      if(!j.success) throw new Error('fail');
      form.hidden = true; ok.hidden = false;
    }catch(x){
      btn.disabled = false;
      err.textContent = 'حصلت مشكلة في الإرسال. ابعتلنا رسالة على إنستجرام أو فيسبوك ونسجلك فوراً.'; err.hidden = false;
    }
  });
})();
