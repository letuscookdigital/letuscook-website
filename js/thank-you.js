(function(){
  const $ = id => document.getElementById(id);
  const p = new URLSearchParams(location.search);
  const ref = (p.get('ref') || '').replace(/[^A-Za-z0-9-]/g,'').slice(0,24);
  let o = null; try{ o = JSON.parse(sessionStorage.getItem('lc_order') || 'null'); }catch(e){}
  if(!ref && o) { /* لا شيء */ }
  const r = ref || (o && o.ref) || '';
  if(r){ $('tyRef').textContent = r; $('tyRefBox').hidden = false; }
  const live = !!(typeof PAYMOB_CHECKOUT_ENDPOINT !== 'undefined' && PAYMOB_CHECKOUT_ENDPOINT);
  const showPaid = () => {
    $('tyTitle').textContent = 'تم استلام دفعة المقدم، شكراً ليك';
    $('tyText').textContent = 'اتأكدنا من الدفع. هنتواصل معاك على إنستجرام أو فيسبوك لبدء التنفيذ. احتفظ برقم الطلب.';
    $('tyNote').textContent = '';
  };
  const showRequest = () => {
    $('tyIco').textContent = '📩';
    $('tyTitle').textContent = 'استلمنا طلب حجزك';
    $('tyText').textContent = 'ده طلب حجز بس. لسه مفيش أي مبلغ اتدفع أو اتسحب منك. هنتواصل معاك على إنستجرام أو فيسبوك لتأكيد الحجز، وبعدها نبعتلك رابط الدفع.';
    $('tyNote').textContent = o ? ('الباقة: ' + o.pack + ' | الإجمالي بعد الخصم: ' + o.total.toLocaleString('en-US') + ' ج.م | المقدم بعد التأكيد (50%): ' + o.deposit.toLocaleString('en-US') + ' ج.م') : '';
  };
  const showPending = () => {
    $('tyIco').textContent = '⏳';
    $('tyTitle').textContent = 'بنراجع الدفع';
    $('tyText').textContent = 'لسه ما وصلناش تأكيد الدفع من البنك. لو اتخصم منك مبلغ، هيتأكد عندنا خلال دقايق، وهنتواصل معاك. احتفظ برقم الطلب.';
    $('tyNote').textContent = '';
  };
  if(!live){ showRequest(); return; }
  /* الدفع الحقيقي: الحالة بتيجي من السيرفر (بعد التحقق من توقيع Paymob)، مش من لينك الرجوع */
  showPending();
  const base = PAYMOB_CHECKOUT_ENDPOINT.replace(/\/api\/checkout\/?$/, '');
  let tries = 0;
  const poll = async () => {
    try{
      const j = await (await fetch(base + '/api/status?ref=' + encodeURIComponent(r))).json();
      if(j.status === 'paid'){ showPaid(); return; }
      if(j.status === 'failed'){ $('tyIco').textContent = '⚠️'; $('tyTitle').textContent = 'الدفع ماتمش'; $('tyText').textContent = 'العملية ماتمتش ومفيش مبلغ اتسحب. تقدر تحاول تاني من صفحة الحجز.'; return; }
    }catch(e){}
    if(++tries < 8) setTimeout(poll, 4000);
  };
  if(r) poll();
})();
