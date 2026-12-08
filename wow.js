/* DINEOS feel: add-to-cart flight, dish filters styling, kitchen bell, pulsing new orders, reminders. Short effects, off for "reduce motion". */
(function(){
  var RM=function(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
  var css='.fbar{display:flex;gap:8px;margin:0 0 14px}.fbar #sq{flex:1;min-width:0;height:40px}'
   +'.vfb{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 14px;border:1px solid var(--line2);background:var(--char);color:var(--mut);font:inherit;font-size:.78rem;letter-spacing:.06em;cursor:pointer;white-space:nowrap;transition:all .2s}'
   +'.vfb.on{border-color:var(--ok);color:var(--ok);background:rgba(60,160,100,.1)}'
   +'.pop{display:inline-block;margin-left:8px;padding:2px 7px;border:1px solid var(--gold);color:var(--gold-hi);font:600 .6rem var(--fb,inherit);letter-spacing:.1em;text-transform:uppercase;font-style:normal;vertical-align:middle;background:rgba(217,180,106,.1)}'
   +'.flydot{position:fixed;z-index:90;width:14px;height:14px;border-radius:50%;background:var(--gold);box-shadow:0 0 14px var(--gold);pointer-events:none}'
   +'@keyframes cbump{0%{transform:scale(1)}40%{transform:scale(1.07)}100%{transform:scale(1)}}.cbump{animation:cbump .35s ease}'
   +'@keyframes kpulse{0%,100%{box-shadow:0 0 0 0 rgba(217,180,106,.0);border-color:var(--line2)}50%{box-shadow:0 0 0 3px rgba(217,180,106,.35);border-color:var(--gold)}}'
   +'.kpulse{animation:kpulse 1.4s ease-in-out infinite}'
   +'@media (prefers-reduced-motion:reduce){.kpulse,.cbump{animation:none}.kpulse{border-color:var(--gold)}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  /* add to cart: a gold dot flies to the cart bar, which bumps */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-a]');if(!b)return;
    try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}
    if(RM()||!b.animate)return;var r=b.getBoundingClientRect();
    setTimeout(function(){var t=document.querySelector('.cbar .btn');if(!t)return;var tr=t.getBoundingClientRect();
      var d=document.createElement('div');d.className='flydot';d.style.left=(r.left+r.width/2-7)+'px';d.style.top=(r.top+r.height/2-7)+'px';document.body.appendChild(d);
      var dx=tr.left+tr.width/2-(r.left+r.width/2),dy=tr.top+tr.height/2-(r.top+r.height/2);
      var a=d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*0.5+'px,'+(dy*0.5-60)+'px) scale(1.2)',opacity:1,offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale(.4)',opacity:.6}],{duration:520,easing:'cubic-bezier(.4,.1,.3,1)'});
      a.onfinish=function(){d.remove();t.classList.remove('cbump');void t.offsetWidth;t.classList.add('cbump')}},50)},true);

  /* ---- owner console: bell, pulse, reminder ---- */
  if(typeof vKitchen==='undefined'||typeof loadOrders==='undefined')return;
  var ctx=null;function ac(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch(e){}return ctx}
  ['pointerdown','keydown'].forEach(function(ev){document.addEventListener(ev,function(){ac()},{once:true,passive:true})});
  function tone(f,t0,d,v,type){var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05)}
  window.kitchenBell=function(soft){var v=soft?.12:.3;[[880,0],[1318.5,.02],[1760,.04]].forEach(function(p){tone(p[0],p[1],1.1,v/ (p[0]>1000?2:1))});if(!soft){tone(880,.7,1.1,.25);tone(1318.5,.72,1.1,.15)}try{navigator.vibrate&&navigator.vibrate(soft?[120]:[250,100,250])}catch(e){}};
  window.callChime=function(){tone(660,0,.25,.22,'triangle');tone(880,.18,.25,.22,'triangle');tone(660,.4,.3,.22,'triangle')};
  var seen=null,_lo=loadOrders;
  loadOrders=async function(){await _lo.apply(this,arguments);var ids=new Set(orders.map(function(o){return o.id}));
    if(seen===null){seen=ids;return}var fresh=orders.filter(function(o){return !seen.has(o.id)&&o.status==='new'});seen=ids;if(fresh.length)kitchenBell()};
  var lastCalls=null;if(typeof loadCalls!=='undefined'){var _lc=loadCalls;loadCalls=async function(){await _lc.apply(this,arguments);var n=CALLS.length;if(lastCalls!==null&&n>lastCalls)callChime();lastCalls=n}}
  var _vk=vKitchen;vKitchen=function(){_vk.apply(this,arguments);var c=document.querySelector('.kc');if(c)c.querySelectorAll('.ko').forEach(function(k){k.classList.add('kpulse')})};
  setInterval(function(){try{var w=orders.filter(function(o){return o.status==='new'&&Math.floor((Date.now()-new Date(o.created_at))/60000)>=2});if(w.length){kitchenBell(true);toast(w.length+' order'+(w.length>1?'s are':' is')+' still waiting','bad')}}catch(e){}},120000);
})();
