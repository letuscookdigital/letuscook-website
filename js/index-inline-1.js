(function(){
  var v=document.getElementById('adVideo'),b=document.getElementById('adSound');if(!v)return;
  var loaded=false;
  function load(){if(!loaded){v.src=v.dataset.src;loaded=true;}}
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){en.forEach(function(e){
      if(e.isIntersecting){load();var p=v.play();if(p&&p.catch)p.catch(function(){});}else if(loaded){v.pause();}
    });},{threshold:.35}).observe(v);
  }else{load();}
  b.addEventListener('click',function(){
    load();v.muted=!v.muted;
    if(!v.muted){v.currentTime=0;}
    b.textContent=v.muted?'🔇 اضغط للصوت':'🔊 الصوت شغال';
    var p=v.play();if(p&&p.catch)p.catch(function(){});
  });
  v.addEventListener('click',function(){v.paused?v.play():v.pause();});
})();
