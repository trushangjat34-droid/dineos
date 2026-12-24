/* DINEOS v41 guest page layer. Runs after the page renders; never changes ordering logic. */
(function(){
  var root=document.getElementById('root');if(!root)return;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar=document.createElement('div');bar.className='v41bar';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
  var hadCart=false,io=null,pendingScroll=false,placedAt=0,lastHead='',celebrated='';
  function $(s,r){return (r||document).querySelector(s)}
  function vib(n){try{if(!RM&&navigator.vibrate)navigator.vibrate(n)}catch(e){}}
  function enhance(){
    var top=$('.top',root),nav=$('.nav',root),chips=$('.top .chips',root);
    document.body.classList.toggle('v41page',!!nav);
    if(top&&nav){
      if(chips){var w=document.createElement('div');w.className='v41cats';w.appendChild(chips);top.after(w);
        var on=$('button.on',chips);if(on)chips.scrollLeft=Math.max(0,on.offsetLeft-24);
        if(pendingScroll){pendingScroll=false;if(scrollY>top.offsetHeight)scrollTo(0,Math.max(0,top.offsetHeight-1))}}
      var lg=$('.blogo',top)||$('.tlogo',top),nm=$('h1',top),eb=$('.eyebrow',top);
      var sig=(lg?lg.src:'')+'|'+(nm?nm.textContent:'')+'|'+(eb?eb.textContent:'');
      if(bar.dataset.sig!==sig){bar.dataset.sig=sig;bar.innerHTML=(lg?'<img alt="" src="'+lg.src.replace(/"/g,'&quot;')+'">':'')+'<div style="min-width:0"><b></b><small></small></div>';$('b',bar).textContent=nm?nm.textContent:'';$('small',bar).textContent=eb?eb.textContent:''}
    }
    var hb=$('#v26help');if(hb&&!hb.getAttribute('aria-label'))hb.setAttribute('aria-label',(hb.textContent||'Help').trim()||'Help');
    onScroll();
    // mini cart: slide in only the first time
    var cb=$('.cbar',root);if(cb){if(!hadCart){cb.classList.add('v41new');hadCart=true}}else hadCart=false;
    // reveal cards below the fold
    if('IntersectionObserver' in window){
      if(!io)io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('v41s');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
      var cards=root.querySelectorAll('#list .dish:not([data-v41])');
      cards.forEach(function(c,i){c.dataset.v41='1';if(i>8&&!RM){c.classList.add('v41h');io.observe(c)}});
    }
    // order pill progress
    var ab=$('.actb',root);if(ab&&!$('.v41pt',ab)){
      var t=(ab.textContent||'').toLowerCase(),i=/received/.test(t)?0:/prepared|preparing/.test(t)?1:/ready/.test(t)?2:/served|pay at counter/.test(t)?3:-1;
      if(i>=0){var s=document.createElement('div');s.className='v41pt';for(var k=0;k<4;k++){var u=document.createElement('u');u.className=k<i?'d':k===i?'c':'';s.appendChild(u)}$('span',ab).appendChild(s)}}
    // tracking view: success moment and ready confetti
    var h=$('#live h4',root);
    if(h){var hd=h.textContent;
      if(hd!==lastHead){var first=!lastHead;lastHead=hd;
        if(first&&Date.now()-placedAt<15000){celebrate()}
        else if(!first&&/ready|enjoy|तैयार|तैयार|तैयार|તૈયાર|ready/i.test(hd)){confetti(26)}}
    }else lastHead='';
  }
  var ticking=false;
  function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;var top=$('.top',root),nav=$('.nav',root);var on=!!(top&&nav&&top.getBoundingClientRect().bottom<6);document.body.classList.toggle('v41on',on)})}
  addEventListener('scroll',onScroll,{passive:true});
  // observe the page (microtask timing: no flash of the old layout)
  var mo=new MutationObserver(function(){mo.disconnect();try{enhance()}catch(e){}mo.observe(root,{childList:true,subtree:true})});
  mo.observe(root,{childList:true,subtree:true});
  // glass press + category scroll + add-to-cart fly + order placed
  document.addEventListener('pointerdown',function(e){
    var d=e.target.closest&&e.target.closest('#list .dish');if(!d||RM)return;
    var r=d.getBoundingClientRect();d.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*6).toFixed(2)+'deg');d.style.setProperty('--rx',(-((e.clientY-r.top)/r.height-.5)*5).toFixed(2)+'deg');
    d.classList.add('v41p');
    var off=function(){d.classList.remove('v41p');d.style.removeProperty('--rx');d.style.removeProperty('--ry');removeEventListener('pointerup',off);removeEventListener('pointercancel',off)};
    addEventListener('pointerup',off);addEventListener('pointercancel',off)},{passive:true});
  document.addEventListener('click',function(e){
    var t=e.target;if(!t.closest)return;
    if(t.closest('.v41cats [data-c]'))pendingScroll=true;
    if(t.closest('[data-place]'))placedAt=Date.now();
    var add=t.closest('#list [data-a]');
    if(add&&!RM){var r=add.getBoundingClientRect(),card=add.closest('.dish'),im=card&&card.querySelector('img');
      var sx=r.left+r.width/2-19,sy=r.top+r.height/2-19,src=im&&im.currentSrc||'';
      vib(12);
      requestAnimationFrame(function(){requestAnimationFrame(function(){
        var tg=$('.cbar .btn',root);if(!tg)return;var tr=tg.getBoundingClientRect();
        var dx=tr.left+tr.width/2-19-sx,dy=tr.top+tr.height/2-19-sy;
        var f=document.createElement('div');f.className='v41fly';var i=document.createElement('i');if(src)i.style.backgroundImage='url("'+src.replace(/"/g,'%22')+'")';f.appendChild(i);document.body.appendChild(f);
        f.style.transform='translate('+sx+'px,'+sy+'px)';
        var ax=f.animate([{transform:'translate('+sx+'px,'+sy+'px)'},{transform:'translate('+(sx+dx)+'px,'+sy+'px)'}],{duration:650,easing:'cubic-bezier(.4,0,.8,.6)',fill:'forwards'});
        i.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY('+dy+'px) scale(.45)'}],{duration:650,easing:'cubic-bezier(.3,-.6,.7,1)',fill:'forwards'});
        ax.onfinish=function(){f.remove();var b=$('.cbar .btn',root);if(b){b.classList.remove('v41bump');void b.offsetWidth;b.classList.add('v41bump')}};
      })})}
  },true);
  function confetti(n){
    if(RM)return;var cols=['#f6e3a1','#d9b25f','#ffffff','#ff8a50','#7ad0ff'],gold=getComputedStyle(document.documentElement).getPropertyValue('--gold').trim();if(gold)cols.push(gold,gold);
    for(var k=0;k<n;k++){var c=document.createElement('i');c.className='v41cf';c.style.background=cols[k%cols.length];document.body.appendChild(c);
      var x=Math.random()*innerWidth,y0=-20-Math.random()*80,dx=(Math.random()-.5)*160,rot=Math.random()*720;
      c.animate([{transform:'translate('+x+'px,'+y0+'px) rotate(0deg)',opacity:1},{transform:'translate('+(x+dx)+'px,'+(innerHeight+40)+'px) rotate('+rot+'deg)',opacity:.9}],{duration:1500+Math.random()*1200,delay:Math.random()*350,easing:'cubic-bezier(.3,.5,.6,1)',fill:'forwards'}).onfinish=(function(el){return function(){el.remove()}})(c)}
  }
  var TX={en:'Order sent to the kitchen',hi:'ऑर्डर रसोई में भेज दिया गया',gu:'ઓર્ડર રસોડામાં મોકલાઈ ગયો'};
  function celebrate(){
    vib([20,60,30]);confetti(46);
    if(RM)return;var o=document.createElement('div');o.className='v41ok';o.setAttribute('role','status');
    var l=(document.documentElement.lang||'en').slice(0,2);
    o.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="48"/><path d="M38 62l16 16 30-34"/></svg><b></b>';$('b',o).textContent=TX[l]||TX.en;
    document.body.appendChild(o);setTimeout(function(){o.style.transition='opacity .35s';o.style.opacity='0';setTimeout(function(){o.remove()},380)},2100);
    o.onclick=function(){o.remove()};
  }
  try{enhance()}catch(e){}
})();
