/* DINEOS sound effects: all synthesised in the browser, no audio files. */
(function(){
  var ctx=null,on=true,KEY='dineos-sound';
  try{if(localStorage.getItem(KEY)==='off')on=false}catch(e){}
  function ac(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch(e){}return ctx}
  var PENTA=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5];
  function tone(f,t0,d,type,vol,f2){var c=ac();if(!c)return;var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.06,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.03)}
  function noise(t0,d,f0,f1,vol){var c=ac();if(!c)return;var n=c.sampleRate*d,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0),i;for(i=0;i<n;i++)a[i]=Math.random()*2-1;var s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+t0;s.buffer=b;fl.type='bandpass';fl.Q.value=1.2;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.08,t+d*.3);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(fl);fl.connect(g);g.connect(c.destination);s.start(t)}
  var S={
    enter:function(){noise(0,1.1,300,3200,.07);[261.63,329.63,392,523.25,659.25].forEach(function(f,i){tone(f,.35+i*.11,1.1,'sine',.05)});tone(1046.5,1,1.2,'triangle',.035)},
    tick:function(n){tone(1900+(n||0)*60,0,.03,'square',.022)},
    nav:function(n){tone(PENTA[(n||0)%8],0,.14,'sine',.06)},
    tap:function(){tone(660,0,.09,'triangle',.06);tone(990,.07,.14,'triangle',.05)},
    soft:function(){tone(440,0,.1,'sine',.05,380)},
    on:function(){tone(520,0,.09,'sine',.06);tone(780,.08,.14,'sine',.06)},
    off:function(){tone(780,0,.09,'sine',.05);tone(480,.08,.14,'sine',.05)},
    add:function(){tone(320,0,.1,'sine',.07,720)},
    remove:function(){tone(560,0,.1,'sine',.06,240)},
    open:function(){tone(300,0,.18,'sine',.05,600)},
    close:function(){tone(600,0,.16,'sine',.045,300)},
    status:function(){noise(0,.22,500,2400,.06);tone(740,.14,.16,'triangle',.05)},
    success:function(){[523.25,659.25,783.99,1046.5].forEach(function(f,i){tone(f,i*.08,.2,'triangle',.055)})},
    error:function(){tone(170,0,.22,'sawtooth',.05,120)},
    order:function(){[392,523.25,659.25,783.99,1046.5].forEach(function(f,i){tone(f,i*.1,.5,'sine',.05)});tone(1318.5,.5,.7,'triangle',.04)}
  };
  var SFX=window.SFX={
    play:function(name,n){if(!on||!S[name])return;try{S[name](n)}catch(e){}},
    isOn:function(){return on},
    set:function(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}paint();if(on){ac();S.on()}},
    unlock:function(){ac()}
  };
  function paint(){var b=document.getElementById('snd');if(!b)return;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label','Sound '+(on?'on':'off'));b.innerHTML=on?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>':'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/></svg>'}
  function idx(el){var p=el.parentElement;if(!p)return 0;return Array.prototype.indexOf.call(p.children,el)}
  document.addEventListener('click',function(e){
    var el=e.target.closest('button,a,[data-act],summary,[role=tab]');if(!el)return;
    if(el.id==='snd'){SFX.set(!on);return}
    if(!on)return;ac();
    var d=el.dataset||{};
    if(d.sfx){SFX.play(d.sfx,idx(el));return}
    if(el.matches('[data-enter]')){return}
    if(el.matches('[data-a]'))return SFX.play('add');
    if(el.matches('[data-d]'))return SFX.play('remove');
    if(el.matches('[data-place]'))return SFX.play('order');
    if(el.matches('[data-k]'))return SFX.play('status');
    if(el.matches('.x,#mx,[data-close],[data-act=close]'))return SFX.play('close');
    if(el.matches('[role=tab],.tabs button'))return SFX.play('nav',idx(el));
    if(el.closest('#nav,nav'))return SFX.play('nav',idx(el));
    if(el.matches('.btn:not(.ghost)'))return SFX.play('tap');
    if(el.matches('.btn.ghost,.linkb'))return SFX.play('soft');
    SFX.play('tick',idx(el));
  },true);
  document.addEventListener('DOMContentLoaded',function(){paint();
    if(!document.getElementById('snd')){var b=document.createElement('button');b.id='snd';b.className='ib';b.style.cssText='position:fixed;left:max(14px,env(safe-area-inset-left,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:60;background:var(--char)';document.body.appendChild(b);paint()}});
})();
