/* صفحة الحجز: بتعتمد على config.js (CHECKOUT_PACKS, PAYMOB_CHECKOUT_ENDPOINT, WAITLIST_FORM_KEY, WAITLIST_MODE) ونظام البرومو في main.js */
(function(){
  document.body.classList.remove('is-usd'); /* الدفع بالجنيه فقط */
  const $ = id => document.getElementById(id);
  const form = $('coForm'); if(!form) return;
  if(typeof WAITLIST_MODE !== 'undefined' && WAITLIST_MODE){ form.hidden = true; document.querySelector('.co-summary').hidden = true; $('coClosed').hidden = false; return; }
  const fmt = n => { n = Math.round(n*100)/100; return n.toLocaleString('en-US') + ' ج.م'; };
  const live = !!(typeof PAYMOB_CHECKOUT_ENDPOINT !== 'undefined' && PAYMOB_CHECKOUT_ENDPOINT);
  const q = new URLSearchParams(location.search).get('pack');
  if(q && CHECKOUT_PACKS[q]) form.querySelector('input[name=pack][value='+q+']').checked = true;
  if(live){ const sub = document.querySelector('.page-head .section-sub'); if(sub) sub.textContent = 'اختار الباقة، اكتب بياناتك، وهنبدأ. ادفع 50% مقدم دلوقتي و50% عند الاستلام.'; const nl = document.querySelector('.co-now span'); if(nl) nl.textContent = 'المطلوب دفعه الآن (50% مقدم)'; }
  $('coSubmit').textContent = live ? 'ادفع المقدم دلوقتي' : 'إرسال طلب الحجز';
  $('coStatus').textContent = live ? '' : 'الدفع الأونلاين لسه مش متاح. بتبعت طلبك دلوقتي ومفيش أي مبلغ بيتسحب منك، وهنتواصل معاك لتأكيد الحجز.';
  const calc = () => {
    const key = form.elements.pack.value, p = CHECKOUT_PACKS[key];
    const pct = (window.__promo && window.__promo.pct) || 0;
    const total = Math.round(p.egp * (100 - pct) / 100 * 100) / 100;
    const now = Math.round(total / 2 * 100) / 100;
    $('sumPack').textContent = p.name; $('sumPrice').textContent = fmt(p.egp);
    $('sumDiscRow').hidden = !pct;
    if(pct){ $('sumDiscLabel').textContent = 'خصم ' + window.__promo.code + ' (' + pct + '%)'; $('sumDisc').textContent = '- ' + fmt(p.egp - total); }
    $('sumTotal').textContent = fmt(total); $('sumNow').textContent = fmt(now); $('sumLater').textContent = fmt(total - now);
    return {key, name:p.name, price:p.egp, pct, code:pct ? window.__promo.code : '', total, now, later: total - now};
  };
  form.querySelectorAll('input[name=pack]').forEach(r => r.addEventListener('change', calc));
  document.addEventListener('promochange', calc);
  calc(); setTimeout(calc, 0);

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const err = $('coErr'); err.hidden = true;
    const v = n => form.elements[n].value.trim();
    const bad = m => { err.textContent = m; err.hidden = false; };
    if(!v('name') || !v('project') || !v('email') || !v('contact')) return bad('من فضلك املا كل الخانات المطلوبة');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) return bad('اكتب إيميل صحيح');
    if(/^[+\d\s()-]{7,}$/.test(v('contact'))) return bad('اكتب يوزرنيم إنستجرام أو رابط حساب فيسبوك (مش رقم تليفون)');
    if(!form.elements.agree.checked) return bad('لازم توافق على الشروط وسياسة الاسترداد');
    const o = calc();
    const ref = 'LC-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2,5);
    const btn = $('coSubmit'); btn.disabled = true;
    const order = { ref, pack:o.name, price:o.price, promo:o.code || '-', total:o.total, deposit:o.now, remaining:o.later };
    try{ sessionStorage.setItem('lc_order', JSON.stringify(order)); }catch(x){}
    try{
      if(live){
        /* 1) سجّل الطلب في إيميل الشركة (حالة: بانتظار الدفع) 2) اطلب رابط الدفع من الـ endpoint، والسيرفر هو اللي بيحسب السعر والخصم */
        const note = { access_key: WAITLIST_FORM_KEY, subject: 'طلب حجز LetUsCook (بانتظار الدفع) ' + ref + ': ' + v('name'), from_name: 'LetUsCook Checkout',
          'رقم مبدئي': ref, 'الاسم': v('name'), 'المشروع': v('project'), 'الإيميل': v('email'), 'تواصل (إنستجرام/فيسبوك)': v('contact'),
          'الباقة': o.name, 'برومو كود': o.code || '-', 'الإجمالي المتوقع': o.total, 'المقدم المتوقع': o.now, 'حالة الدفع': 'بانتظار الدفع (التأكيد الفعلي من Paymob)', botcheck: '' };
        if(WAITLIST_FORM_KEY) fetch('https://api.web3forms.com/submit', {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body: JSON.stringify(note)}).catch(() => {});
        const r = await fetch(PAYMOB_CHECKOUT_ENDPOINT, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({pack:o.key, promo:o.code, name:v('name'), project:v('project'), email:v('email'), contact:v('contact')})});
        const j = await r.json();
        if(!j.iframe_url) throw new Error('no url');
        try{ sessionStorage.setItem('lc_order', JSON.stringify({...order, ref:j.ref})); }catch(x){}
        location.href = j.iframe_url; return; /* بعد الدفع Paymob بيرجّع العميل لـ thank-you.html?ref=... */
      }
      if(!WAITLIST_FORM_KEY) throw new Error('no key');
      const payload = { access_key: WAITLIST_FORM_KEY, subject: 'طلب حجز LetUsCook ' + ref + ': ' + v('name'), from_name: 'LetUsCook Checkout',
        'رقم الطلب': ref, 'الاسم': v('name'), 'المشروع': v('project'), 'الإيميل': v('email'), 'تواصل (إنستجرام/فيسبوك)': v('contact'),
        'الباقة': o.name, 'السعر الأصلي': o.price, 'برومو كود': o.code || '-', 'الإجمالي بعد الخصم': o.total, 'المقدم 50%': o.now, 'المتبقي عند الاستلام': o.later,
        'حالة الدفع': 'لم يتم دفع شيء (طلب فقط)', botcheck: form.elements.botcheck.checked ? 'x' : '' };
      const r = await fetch('https://api.web3forms.com/submit', {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body: JSON.stringify(payload)});
      const j = await r.json(); if(!j.success) throw new Error('fail');
      location.href = 'thank-you.html?ref=' + encodeURIComponent(ref) + '&mode=request';
    }catch(x){
      btn.disabled = false;
      bad('حصلت مشكلة في الإرسال. جرّب تاني، أو ابعتلنا رسالة على إنستجرام أو فيسبوك.');
    }
  });
})();
