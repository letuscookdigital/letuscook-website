/* ===== ملف الإعدادات المشترك لكل الصفحات (config.js) =====
   كل المتغيرات هنا بتتحمل في كل صفحة قبل main.js */
/* ===== وضع قائمة الانتظار (Waiting List Mode) =====
   false = الحجز والدفع الطبيعي شغال. true = بنقفل الدفع المباشر ونفتح تسجيل قائمة الانتظار.
   القائمة سرية: مفيش أي عداد أو رقم بيتعرض للعميل، ومفيش أي خانة اتصال برقم. */
const WAITLIST_MODE = false;
/* مفتاح Web3Forms (بيوصّل الطلبات لإيميل الشركة من غير ما الإيميل يظهر في الموقع) */
const WAITLIST_FORM_KEY = 'd5baa0ad-e83d-4a53-99e1-a855eb9a674a';

/* ===== أكواد الخصم (Promo Codes) =====
   الصيغة: "الكود": نسبة الخصم. زوّد كود جديد بسطر واحد أو امسح السطر لما العرض يخلص.
   تنبيه: الأكواد ظاهرة لأي حد يفتح ملف الـ JS (مفيش سيرفر). */
const PROMO_CODES = {
  "NOGA": 50
};

/* ===== روابط الدفع بالكارت (Paymob) =====
   املى الروابط هنا لما حساب Paymob يتفعّل. وهي فاضية: مفيش أي زرار أو شعار كروت بيظهر.
   مفاتيح الباقات: starter / pro / full */
const PAYMOB_LINKS = {
  starter: '',
  pro: '',
  full: ''
};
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


/* ===== أحدث أعمالنا (صفحة شغلنا) =====
   أقوى وأحدث الفيديوهات بس، بحد أقصى 4، من الأحدث للأقدم.
   لإضافة فيديو أحدث: حط الملف في assets/videos وزوّد سطر جديد في أول القايمة.
   الشارة (badge) بتظهر فوق الفيديو. سيبها '' لو مش عايزها.
   لو بدلت فيديو قديم: امسح ملفه (mp4 و jpg) من assets/videos. */
const FEATURED_VIDEOS = [
  { title:'موقع شركة كاميرات مراقبة وأنظمة أمنية — تصميم وتنفيذ كامل', category:'كاميرات مراقبة وأنظمة أمنية', src:'assets/videos/case-security-cameras.mp4', poster:'assets/videos/case-security-cameras.jpg', badge:'أحدث أعمالنا 🔥' },
  { title:'موقع وبورتفوليو صانعة محتوى وإنفلوانسر — هوية وتجربة مستخدم عصرية', category:'صانعة محتوى وإنفلوانسر', src:'assets/videos/case-content-creator.mp4', poster:'assets/videos/case-content-creator.jpg', badge:'' },
];
