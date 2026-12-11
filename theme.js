/* DINEOS theme: dark, light or follow the phone. Saved on this device. Animated switch with a soft sound. */
(function(){
  var KEY='dineos-theme',MQ=window.matchMedia?matchMedia('(prefers-color-scheme: light)'):null;
  var CSS='html[data-theme="light"]{--glass:rgba(250,246,236,.94);--bar:#fffdf8;--sheet:#fffdf8;--field:#fff;--ink:#faf6ec;--graph:#f3ecdb;--char:#ffffff;--char2:#f1e8d3;--line:rgba(110,80,20,.2);--line2:rgba(110,80,20,.42);--gold:#8f6a1c;--gold-hi:#6b4c0e;--gold-lo:#b08a3e;--tx:#1d1a14;--mut:#645a45;--ok:#237a4a;--warn:#a96a0b;--bad:#b73528;--info:#2a5f9c;color-scheme:light}'
  +'html[data-theme="light"] body{background:var(--ink);color:var(--tx)}'
  +'html[data-theme="light"] img[src="emblem.webp"]:not(.in-em){content:url(emblem-light.webp);-webkit-mask-image:none!important;mask-image:none!important;filter:drop-shadow(0 2px 3px rgba(110,70,10,.28))!important}html[data-theme="light"] img[src="wordmark.webp"]:not(.in-wm){content:url(wordmark-light.webp);-webkit-mask-image:none!important;mask-image:none!important}'
  +'html[data-theme="light"] .gold{background:linear-gradient(100deg,#7a560f,#a37a22 45%,#6b4c0e 80%);-webkit-background-clip:text;background-clip:text;color:transparent}'
    +'html[data-theme="light"] input,html[data-theme="light"] select,html[data-theme="light"] textarea{background:#fff}'
  +'html[data-theme="light"] .mk,html[data-theme="light"] .node,html[data-theme="light"] .toast,html[data-theme="light"] .tip,html[data-theme="light"] .ph-bar,html[data-theme="light"] .qrb{background:#fff;color:var(--tx);box-shadow:0 10px 30px -12px rgba(60,40,0,.3)}'
  +'html[data-theme="light"] .welc{background:radial-gradient(circle at 50% 40%,#fff8e6,#f1e8d3 70%)}'
  +'html[data-theme="light"] .top h1{background:linear-gradient(100deg,#6b4c0e,#8f6a1c 50%,#5a3f08)!important;-webkit-background-clip:text!important;background-clip:text!important}'
  +'body:has(.sheet) #snd{display:none}#snd{transition:bottom .25s}body:has(.cbar) #snd{bottom:calc(132px + env(safe-area-inset-bottom,0px))!important}body:has(.nav) #snd{bottom:calc(72px + env(safe-area-inset-bottom,0px))!important}body:has(.cbar) .nav~#snd,body:has(.cbar) #snd{bottom:calc(132px + env(safe-area-inset-bottom,0px))!important}'
  +'html[data-theme="light"] .btn{color:#fff}'
  +'html[data-theme="light"] .btn.ghost{color:var(--gold-hi)}'
  +'html[data-theme="light"] [style*="#12100d"],html[data-theme="light"] [style*="#0b0a08"],html[data-theme="light"] [style*="#0e0d0b"],html[data-theme="light"] [style*="#14120f"],html[data-theme="light"] [style*="#0d0d0c"]{background:var(--char)!important}'
  +'html[data-theme="light"] .panel,html[data-theme="light"] .card{box-shadow:0 8px 24px -16px rgba(60,40,0,.35)}'
  +'html[data-theme="light"] .sq,html[data-theme="light"] #gm,html[data-theme="light"] .games{color:var(--tx)}'
  /* the switch */
  +'.thm{position:relative;display:inline-flex;align-items:center;gap:0;padding:3px;border:1px solid var(--line2);border-radius:999px;background:var(--char);height:34px;flex:none}'
  +'.thm.fx{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:max(10px,env(safe-area-inset-right,0px));z-index:60}'
  +'.thm i{position:absolute;top:3px;left:3px;width:28px;height:26px;border-radius:999px;background:var(--gold);transition:transform .38s cubic-bezier(.3,1.4,.5,1)}'
  +'.thm button{position:relative;z-index:1;width:28px;height:26px;display:grid;place-items:center;background:none;border:0;border-radius:999px;color:var(--mut);cursor:pointer;padding:0;transition:color .25s,transform .3s}'
  +'.thm button[aria-pressed="true"]{color:#1a1206;transform:scale(1.08)}'
  +'html[data-theme="light"] .thm button[aria-pressed="true"]{color:#fff}'
  +'.thm svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
  +'.thm button[aria-pressed="true"] svg{animation:thmspin .55s cubic-bezier(.3,1.4,.5,1)}'
  +'@keyframes thmspin{from{transform:rotate(-90deg) scale(.5)}to{transform:none}}'
  +'::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}'
  +'::view-transition-new(root){animation:thmreveal .6s ease-out both}'
  +'@keyframes thmreveal{from{clip-path:circle(0 at var(--tx0,95%) var(--ty0,5%))}to{clip-path:circle(150% at var(--tx0,95%) var(--ty0,5%))}}'
  +'@media (max-width:520px){.hd .brand span{display:none}.hd-r{gap:6px!important}#lgsel{padding:0 4px!important;max-width:78px;font-size:.72rem!important}.hd-r .btn.sm{padding-left:.7em;padding-right:.7em}}'
  +'@media print{.thm{display:none!important}}'
  +'@media (prefers-reduced-motion:reduce){.thm i,.thm button,.thm svg{transition:none;animation:none}::view-transition-new(root){animation:none}}';
  var st=document.createElement('style');st.id='theme-css';st.textContent=CSS;(document.head||document.documentElement).appendChild(st);
  function get(){try{var v=localStorage.getItem(KEY);return v==='light'||v==='system'?v:'dark'}catch(e){return 'dark'}}
  function eff(c){return c==='system'?(MQ&&MQ.matches?'light':'dark'):c}
  function apply(c){var e=eff(c);document.documentElement.setAttribute('data-theme',e);document.documentElement.setAttribute('data-theme-choice',c);
    var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',e==='light'?'#faf6ec':'#050505')}
  apply(get());
  if(MQ){var ch=function(){if(get()==='system')apply('system')};MQ.addEventListener?MQ.addEventListener('change',ch):MQ.addListener(ch)}
  /* sound: short synthesised notes, off when the DINEOS sound switch is off */
  var ctx=null;
  function ac(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch(e){}return ctx}
  function note(f,t0,d,v){var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+t0;o.type='sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.05,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.03)}
  function snd(c){if(window.SFX&&SFX.isOn&&!SFX.isOn())return;if(c==='light'){note(659.25,0,.22);note(783.99,.09,.22);note(1046.5,.18,.4)}else if(c==='dark'){note(523.25,0,.25,.045);note(392,.1,.3,.04);note(261.63,.22,.5,.035)}else{note(587.33,0,.18);note(587.33,.13,.3,.04)}}
  var ICON={light:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark:'<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    system:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>'};
  var LAB={light:'Light theme',dark:'Dark theme',system:'Match my phone'},ORDER=['light','dark','system'];
  function build(){
    if(document.querySelector('.thm'))return;
    var w=document.createElement('div');w.className='thm';w.setAttribute('role','group');w.setAttribute('aria-label','Theme');
    w.innerHTML='<i></i>'+ORDER.map(function(k){return '<button type="button" data-t="'+k+'" aria-label="'+LAB[k]+'" title="'+LAB[k]+'">'+ICON[k]+'</button>'}).join('');
    var host=document.querySelector('.hd-r');if(host)host.insertBefore(w,host.firstChild);else{w.classList.add('fx');document.body.appendChild(w)}
    function paint(){var c=get(),i=ORDER.indexOf(c);w.querySelector('i').style.transform='translateX('+(i*28)+'px)';
      w.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.t===c)})}
    w.addEventListener('click',function(e){var b=e.target.closest('button[data-t]');if(!b)return;var c=b.dataset.t;if(c===get())return;
      var r=b.getBoundingClientRect();document.documentElement.style.setProperty('--tx0',Math.round(r.left+r.width/2)+'px');document.documentElement.style.setProperty('--ty0',Math.round(r.top+r.height/2)+'px');
      try{localStorage.setItem(KEY,c)}catch(x){}
      var go=function(){apply(c);paint()};
      if(document.startViewTransition&&!(matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))document.startViewTransition(go);else go();
      snd(eff(c)==='light'&&c!=='system'?'light':c==='system'?'system':'dark')});
    paint();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
  /* the console builds its header later: try again shortly */
  setTimeout(build,1200);
  window.DineosTheme={get:get,set:function(c){try{localStorage.setItem(KEY,c)}catch(e){}apply(c)}};
})();
