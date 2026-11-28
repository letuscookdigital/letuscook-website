/* ===== عالم السوشيال ميديا ثلاثي الأبعاد (Hero) ===== */
(function(){
  const canvas = document.getElementById('universe');
  if(!canvas || typeof THREE === 'undefined') return;

  const isMobile = matchMedia('(max-width:820px)').matches;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07070b, 0.055);

  const camera = new THREE.PerspectiveCamera(55, innerWidth/innerHeight, .1, 100);
  camera.position.set(0, 0.4, 11);

  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:!isMobile});
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);

  /* إضاءة */
  scene.add(new THREE.AmbientLight(0xffffff, .35));
  const fireLight = new THREE.PointLight(0xff5500, 60, 40); fireLight.position.set(5, 4, 6); scene.add(fireLight);
  const goldLight = new THREE.PointLight(0xffb800, 45, 40); goldLight.position.set(-6, -3, 4); scene.add(goldLight);
  const coolLight = new THREE.PointLight(0x833ab4, 30, 40); coolLight.position.set(0, 6, -6); scene.add(coolLight);

  function roundRect(x, a, b, w, h, r){
    x.beginPath();
    x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r);
    x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath();
  }

  /* أيقونات مرسومة Vector (مش إيموجي عشان تشتغل على كل الأجهزة) */
  const ICONS = {
    instagram(x, s){
      x.lineWidth = s*.07; x.strokeStyle = '#fff';
      roundRect(x, s*.24, s*.24, s*.52, s*.52, s*.16); x.stroke();
      x.beginPath(); x.arc(s*.5, s*.5, s*.13, 0, 7); x.stroke();
      x.beginPath(); x.arc(s*.655, s*.345, s*.035, 0, 7); x.fillStyle = '#fff'; x.fill();
    },
    tiktok(x, s){
      x.strokeStyle = '#25F4EE'; x.lineWidth = s*.075; x.lineCap = 'round';
      x.beginPath(); x.moveTo(s*.58, s*.24); x.lineTo(s*.58, s*.6); x.stroke();
      x.beginPath(); x.arc(s*.46, s*.62, s*.12, 0, 7); x.stroke();
      x.strokeStyle = '#FE2C55';
      x.beginPath(); x.moveTo(s*.58, s*.26); x.quadraticCurveTo(s*.66, s*.42, s*.8, s*.44); x.stroke();
    },
    facebook(x, s){
      x.fillStyle = '#fff'; x.font = '900 ' + s*.62 + 'px Arial';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('f', s*.5, s*.53);
    },
    linkedin(x, s){
      x.fillStyle = '#fff'; x.font = '900 ' + s*.4 + 'px Arial';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('in', s*.5, s*.53);
    },
    globe(x, s){
      x.strokeStyle = '#fff'; x.lineWidth = s*.05;
      x.beginPath(); x.arc(s*.5, s*.5, s*.26, 0, 7); x.stroke();
      x.beginPath(); x.ellipse(s*.5, s*.5, s*.12, s*.26, 0, 0, 7); x.stroke();
      x.beginPath(); x.moveTo(s*.24, s*.5); x.lineTo(s*.76, s*.5); x.stroke();
      x.beginPath(); x.moveTo(s*.28, s*.37); x.lineTo(s*.72, s*.37); x.stroke();
      x.beginPath(); x.moveTo(s*.28, s*.63); x.lineTo(s*.72, s*.63); x.stroke();
    },
    email(x, s){
      x.strokeStyle = '#fff'; x.lineWidth = s*.055;
      roundRect(x, s*.24, s*.33, s*.52, s*.36, s*.06); x.stroke();
      x.beginPath(); x.moveTo(s*.26, s*.37); x.lineTo(s*.5, s*.55); x.lineTo(s*.74, s*.37); x.stroke();
    },
    bell(x, s){
      x.strokeStyle = '#fff'; x.lineWidth = s*.055; x.lineCap = 'round';
      x.beginPath(); x.moveTo(s*.34, s*.6); x.lineTo(s*.34, s*.46);
      x.quadraticCurveTo(s*.34, s*.28, s*.5, s*.28);
      x.quadraticCurveTo(s*.66, s*.28, s*.66, s*.46);
      x.lineTo(s*.66, s*.6); x.closePath(); x.stroke();
      x.beginPath(); x.moveTo(s*.29, s*.6); x.lineTo(s*.71, s*.6); x.stroke();
      x.beginPath(); x.arc(s*.5, s*.68, s*.05, 0, 7); x.stroke();
    },
    heart(x, s){
      x.fillStyle = '#fff';
      x.beginPath();
      x.moveTo(s*.5, s*.72);
      x.bezierCurveTo(s*.2, s*.5, s*.26, s*.26, s*.5, s*.4);
      x.bezierCurveTo(s*.74, s*.26, s*.8, s*.5, s*.5, s*.72);
      x.fill();
    },
  };

  /* خامة كارت زجاجي + أيقونة */
  function cardTexture(iconName, bg){
    const S = 512;
    const c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]);
    x.fillStyle = g;
    roundRect(x, 10, 10, S-20, S-20, 70); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 5; x.stroke();
    /* لمعة زجاج */
    const shine = x.createLinearGradient(0, 0, S, S*.7);
    shine.addColorStop(0, 'rgba(255,255,255,.22)');
    shine.addColorStop(.5, 'rgba(255,255,255,0)');
    x.fillStyle = shine;
    roundRect(x, 10, 10, S-20, S-20, 70); x.fill();
    x.shadowColor = 'rgba(255,255,255,.7)'; x.shadowBlur = 18;
    ICONS[iconName](x, S);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }

  function textTexture(lines, opts){
    const {w=512, h=512, color='#fff', glow='#FF5500', size=110} = opts || {};
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,85,0,.3)'); g.addColorStop(1, 'rgba(255,184,0,.15)');
    x.fillStyle = g;
    roundRect(x, 8, 8, w-16, h-16, 60); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 4; x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = glow; x.shadowBlur = 30;
    x.fillStyle = color;
    x.font = '900 ' + size + 'px Cairo, Arial';
    lines.forEach((ln, i) => x.fillText(ln, w/2, h/2 + (i - (lines.length-1)/2) * size * 1.15));
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }

  function glowTexture(color){
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0, color); g.addColorStop(.35, color + 'aa'); g.addColorStop(1, 'transparent');
    x.fillStyle = g; x.fillRect(0,0,256,256);
    return new THREE.CanvasTexture(c);
  }

  /* المجسم المركزي */
  const coreGroup = new THREE.Group();
  const logoTex = textTexture(['LetUs','Cook']);
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.6, 2.6),
    new THREE.MeshPhysicalMaterial({
      map: logoTex, transparent:true, opacity:.92,
      roughness:.12, metalness:.25,
      clearcoat:1, clearcoatRoughness:.15,
      emissive:0xff5500, emissiveIntensity:.18,
    })
  );
  coreGroup.add(core);
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture('#FF6A00'), transparent:true, opacity:.5, depthWrite:false, blending:THREE.AdditiveBlending
  }));
  coreGlow.scale.set(7.5,7.5,1);
  coreGroup.add(coreGlow);
  scene.add(coreGroup);

  /* الكروت الطايرة */
  const cards = [];
  const cardDefs = [
    {icon:'instagram', bg:['rgba(131,58,180,.55)','rgba(225,48,108,.45)'],  r:4.6, sp:.32,  ph:0,   glow:'#E1306C'},
    {icon:'tiktok',    bg:['rgba(20,20,30,.7)','rgba(37,244,238,.25)'],     r:5.2, sp:-.26, ph:1.3, glow:'#25F4EE'},
    {icon:'facebook',  bg:['rgba(24,119,242,.55)','rgba(10,60,140,.45)'],   r:5.8, sp:.22,  ph:2.5, glow:'#1877F2'},
    {icon:'linkedin',  bg:['rgba(10,102,194,.55)','rgba(4,40,80,.5)'],      r:4.9, sp:-.3,  ph:3.6, glow:'#0A66C2'},
    {icon:'globe',     bg:['rgba(255,184,0,.45)','rgba(120,60,0,.45)'],     r:6.3, sp:.19,  ph:4.6, glow:'#FFB800'},
    {icon:'email',     bg:['rgba(255,85,0,.45)','rgba(120,25,0,.45)'],      r:5.5, sp:-.21, ph:5.4, glow:'#FF5500'},
    {icon:'bell',      bg:['rgba(255,184,0,.4)','rgba(90,45,0,.5)'],        r:6.8, sp:.16,  ph:2.0, glow:'#FFB800'},
    {icon:'heart',     bg:['rgba(225,48,108,.45)','rgba(90,10,40,.5)'],     r:6.0, sp:-.17, ph:.7,  glow:'#E1306C'},
  ];
  const COUNT = isMobile ? 5 : cardDefs.length;
  for(let i=0; i<COUNT; i++){
    const d = cardDefs[i];
    const g = new THREE.Group();
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.5),
      new THREE.MeshBasicMaterial({map: cardTexture(d.icon, d.bg), transparent:true, side:THREE.DoubleSide})
    );
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(d.glow), transparent:true, opacity:.38, depthWrite:false, blending:THREE.AdditiveBlending
    }));
    halo.scale.set(3.1,3.1,1);
    g.add(halo); g.add(card);
    g.userData = {r:d.r, sp:d.sp, ph:d.ph, card};
    scene.add(g);
    cards.push(g);
  }

  /* جزيئات */
  const pCount = isMobile ? 250 : 600;
  const pos = new Float32Array(pCount * 3);
  for(let i=0;i<pCount;i++){
    pos[i*3]   = (Math.random()-.5)*40;
    pos[i*3+1] = (Math.random()-.5)*26;
    pos[i*3+2] = (Math.random()-.5)*30 - 5;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color:0xffc38a, size:.06, transparent:true, opacity:.75,
    blending:THREE.AdditiveBlending, depthWrite:false
  }));
  scene.add(points);

  /* تفاعل */
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => {
    tx = (e.clientX / innerWidth - .5) * 2;
    ty = (e.clientY / innerHeight - .5) * 2;
  }, {passive:true});

  /* تعتيم الخلفية بعد قسم الواجهة لتحسين القراءة */
  addEventListener('scroll', () => {
    const fade = Math.min(1, scrollY / (innerHeight * .8));
    canvas.style.opacity = .42 - fade * .22;
  }, {passive:true});

  canvas.style.opacity = .42;
  const clock = new THREE.Clock();
  let visible = true;
  const heroEl = document.getElementById('hero'); if(heroEl) new IntersectionObserver(en => visible = en[0].isIntersecting, {threshold:0}).observe(heroEl);

  function animate(){
    requestAnimationFrame(animate);
    if(!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    mx += (tx - mx) * .045;
    my += (ty - my) * .045;

    coreGroup.rotation.y = t * .35 + mx * .5;
    coreGroup.rotation.x = Math.sin(t * .5) * .12 + my * .3;
    coreGroup.position.y = Math.sin(t * .8) * .25;

    cards.forEach((g, i) => {
      const u = g.userData;
      const a = t * u.sp + u.ph;
      g.position.set(
        Math.cos(a) * u.r,
        Math.sin(t * .6 + u.ph) * 1.4,
        Math.sin(a) * u.r * .72
      );
      u.card.rotation.y = Math.sin(t * .7 + i) * .4 + mx * .8;
      u.card.rotation.x = Math.cos(t * .5 + i) * .25 + my * .5;
      g.scale.setScalar(1 + Math.sin(t * 2 + u.ph * 3) * .08);
    });

    points.rotation.y = t * .02;
    camera.position.x = mx * 1.6;
    camera.position.y = .4 - my * 1.1;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  animate();

  addEventListener('resize', () => {
    camera.aspect = innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
})();
