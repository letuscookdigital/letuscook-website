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
  if(live){ const sub = document.querySelector('.page-head .section-sub'); if(sub) sub.textContent = 'اختار الباقة واكتب بياناتك وهنبدأ.'; const nl = document.querySelector('.co-now span');  }
  $('coSubmit').textContent = live ? 'ادفع المقدم دلوقتي' : 'إرسال طلب الحجز';
  $('coStatus').textContent = live ? '' : 'الدفع الأونلاين لسه مش متاح. بتبعت طلبك دلوقتي ومفيش أي مبلغ بيتسحب منك، وهنتواصل معاك لتأكيد الحجز.';
  const totalRow = document.querySelector('.co-total');
  const nowLbl = document.querySelector('.co-now span');
  const laterLbl = $('sumLater') && $('sumLater').previousElementSibling;
  const calc = () => {
    const key = form.elements.pack.value, p = CHECKOUT_PACKS[key];
    const pct = (window.__promo && window.__promo.pct) || 0;
    if(p.web){
      /* الموقع: رسوم الإنشاء الآن، ثم اشتراك شهري تلقائي */
      $('sumPack').textContent = p.name; $('sumPrice').textContent = fmt(p.egp) + ' إنشاء';
      $('sumDiscRow').hidden = true; if(totalRow) totalRow.hidden = true;
      if(nowLbl) nowLbl.textContent = 'رسوم الإنشاء (مرة واحدة)';
      $('sumNow').textContent = fmt(p.egp);
      if(laterLbl) laterLbl.textContent = 'الاشتراك الشهري بعد ذلك';
      $('sumLater').textContent = fmt(p.monthlyAfter) + ' / شهرياً، يبدأ بعد 30 يوماً من الدفع (تجديد تلقائي)';
      return {key, name:p.name, price:p.egp, pct:0, code:'', total:p.egp, now:p.egp, later:p.monthlyAfter, web:true};
    }
    if(p.monthly){
      /* اشتراك شهري: الدفعة الأولى عند الطلب والتالية بعد 30 يوماً */
      $('sumPack').textContent = p.name; $('sumPrice').textContent = fmt(p.egp) + ' / شهرياً';
      $('sumDiscRow').hidden = true; if(totalRow) totalRow.hidden = true;
      if(nowLbl) nowLbl.textContent = 'الدفعة الأولى (عند الطلب)';
      $('sumNow').textContent = fmt(p.egp);
      if(laterLbl) laterLbl.textContent = 'الدفعة التالية';
      $('sumLater').textContent = fmt(p.egp) + ' بعد 30 يوماً (تجديد تلقائي)';
      return {key, name:p.name, price:p.egp, pct:0, code:'', total:p.egp, now:p.egp, later:p.egp, monthly:true};
    }
    if(p.onetime){
      /* نقل ملكية: دفعة واحدة كاملة، بدون تقسيط */
      $('sumPack').textContent = p.name; $('sumPrice').textContent = fmt(p.egp);
      $('sumDiscRow').hidden = true; if(totalRow) totalRow.hidden = true;
      if(nowLbl) nowLbl.textContent = 'المبلغ كامل (مرة واحدة)';
      $('sumNow').textContent = fmt(p.egp);
      if(laterLbl) laterLbl.textContent = 'موعد الدفع';
      $('sumLater').textContent = 'بعد الاتفاق على نقل الملكية وتسليم الكود المصدري';
      return {key, name:p.name, price:p.egp, pct:0, code:'', total:p.egp, now:p.egp, later:0, onetime:true};
    }
    if(totalRow) totalRow.hidden = false;
    if(nowLbl) nowLbl.textContent = live ? 'المطلوب دفعه الآن (50% مقدم)' : 'المقدم بعد تأكيد الحجز (50%)';
    if(laterLbl) laterLbl.textContent = 'المتبقي عند الاستلام (50%)';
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
    if(!form.elements.contract.checked) return bad('لازم تقرأ العقد وتوافق عليه');
    if(!form.elements.agree.checked) return bad('لازم توافق على الشروط وسياسة الاسترداد');
    const acceptedAt = new Date().toISOString();
    const o = calc();
    const ref = 'LC-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2,5);
    const btn = $('coSubmit'); btn.disabled = true;
    const order = { ref, pack:o.name, price:o.price, promo:o.code || '-', total:o.total, deposit:o.now, remaining:o.later, monthly:!!o.monthly, web:!!o.web };
    try{ sessionStorage.setItem('lc_order', JSON.stringify(order)); }catch(x){}
    try{
      if(live){
        /* 1) سجّل الطلب في إيميل الشركة (حالة: بانتظار الدفع) 2) اطلب رابط الدفع من الـ endpoint، والسيرفر هو اللي بيحسب السعر والخصم */
        const note = { access_key: WAITLIST_FORM_KEY, subject: 'طلب حجز LetUsCook (بانتظار الدفع) ' + ref + ': ' + v('name'), from_name: 'LetUsCook Checkout',
          'رقم مبدئي': ref, 'الاسم': v('name'), 'المشروع': v('project'), 'الإيميل': v('email'), 'تواصل (إنستجرام/فيسبوك)': v('contact'),
          'الباقة': o.name, 'برومو كود': o.code || '-', 'الإجمالي المتوقع': o.total, 'المقدم المتوقع': o.now, 'وافق على العقد': 'نعم، بتاريخ ' + acceptedAt, 'حالة الدفع': 'بانتظار الدفع (التأكيد الفعلي من Paymob)', botcheck: '' };
        if(WAITLIST_FORM_KEY) fetch('https://api.web3forms.com/submit', {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body: JSON.stringify(note)}).catch(() => {});
        const base = PAYMOB_CHECKOUT_ENDPOINT.replace(/\/api\/checkout\/?$/, '');
        const tsEl = document.querySelector('[name="cf-turnstile-response"]'); const tsToken = tsEl ? tsEl.value : '';
        if(!tsToken) throw new Error('captcha');
        const r = await fetch((o.monthly || o.web) ? base + '/api/subscribe' : PAYMOB_CHECKOUT_ENDPOINT, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({pack:o.key, promo:o.code, name:v('name'), project:v('project'), email:v('email'), contact:v('contact'), botcheck: form.elements.botcheck.checked ? 'x' : '', turnstile_token: tsToken, contract_accepted:true, contract_version:'2026-11-30', accepted_at_client:acceptedAt})});
        const j = await r.json();
        if(!j.iframe_url) throw new Error('no url');
        try{ sessionStorage.setItem('lc_order', JSON.stringify({...order, ref:j.ref})); }catch(x){}
        location.href = j.iframe_url; return; /* بعد الدفع Paymob بيرجّع العميل لـ thank-you.html?ref=... */
      }
      if(!WAITLIST_FORM_KEY) throw new Error('no key');
      const payload = { access_key: WAITLIST_FORM_KEY, subject: 'طلب حجز LetUsCook ' + ref + ': ' + v('name'), from_name: 'LetUsCook Checkout',
        'رقم الطلب': ref, 'الاسم': v('name'), 'المشروع': v('project'), 'الإيميل': v('email'), 'تواصل (إنستجرام/فيسبوك)': v('contact'),
        'الباقة': o.name, 'نوع الطلب': o.web ? 'رسوم إنشاء مرة واحدة + اشتراك شهري ' + o.later + ' ج.م' : o.monthly ? 'اشتراك شهري (أول شهر عند الطلب، والتالي بعد 30 يوماً)' : (o.onetime ? 'دفعة واحدة (نقل ملكية التطبيق: كود مصدري + نقل لحساب العميل)' : 'دفعتين (50% مقدم + 50% عند الاستلام)'),
        'السعر الأصلي': o.price, 'برومو كود': o.code || '-', 'الإجمالي بعد الخصم': o.total, 'المقدم': o.monthly ? o.now + ' ج.م (أول شهر عند الطلب)' : (o.onetime ? o.now + ' ج.م (دفعة واحدة)' : o.now), 'المتبقي عند الاستلام': (o.monthly || o.onetime || o.web) ? '-' : o.later,
        'وافق على العقد (contract.html)': 'نعم، بتاريخ ' + acceptedAt, 'حالة الدفع': 'لم يتم دفع شيء (طلب فقط)', botcheck: form.elements.botcheck.checked ? 'x' : '' };
      const r = await fetch('https://api.web3forms.com/submit', {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body: JSON.stringify(payload)});
      const j = await r.json(); if(!j.success) throw new Error('fail');
      location.href = 'thank-you.html?ref=' + encodeURIComponent(ref) + '&mode=request';
    }catch(x){
      btn.disabled = false;
      bad('حصلت مشكلة في الإرسال. جرّب تاني، أو ابعتلنا رسالة على إنستجرام أو فيسبوك.');
    }
  });
})();
