/* DINEOS guest ambience: soft background music made live in the phone (no audio files, no licences). Guest page only. Off until the guest taps. */
(function(){
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  var KEY='dineos-bgm',MOODS=[['lounge','Cafe lounge'],['raga','Indian classical'],['buzz','Cafe buzz']];
  var S={mood:'lounge',vol:.5};try{var j=JSON.parse(localStorage.getItem(KEY)||'{}');if(j.mood&&MOODS.some(function(m){return m[0]===j.mood}))S.mood=j.mood;if(typeof j.vol==='number')S.vol=Math.min(1,Math.max(0,j.vol))}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
  var ctx=null,master=null,bus=null,timer=null,on=false,nodes=[],step=0,nextT=0;
  function init(){if(ctx)return;ctx=new AC();var comp=ctx.createDynamicsCompressor();master=ctx.createGain();master.gain.value=0;bus=ctx.createGain();bus.connect(comp);comp.connect(master);master.connect(ctx.destination)}
  function vol(){return .02+S.vol*.2}
  var HZ=function(n){return 261.63*Math.pow(2,n/12)}; /* n semitones above middle C */
  function pluck(f,t,dur,v,bright){var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();o.type='triangle';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f*1.004;
    lp.type='lowpass';lp.frequency.setValueAtTime(bright||2600,t);lp.frequency.exponentialRampToValueAtTime(500,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    var g2=ctx.createGain();g2.gain.value=.25;o2.connect(g2);g2.connect(lp);o.connect(lp);lp.connect(g);g.connect(bus);o.start(t);o2.start(t);o.stop(t+dur+.1);o2.stop(t+dur+.1)}
  function pad(f,t,dur,v){[1,2.005,3.01].forEach(function(m,i){var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f*m;var a=v/(i+1.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(a,t+dur*.35);g.gain.linearRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.1)})}
  function drone(){var base=HZ(-24);[[1,.5],[1.5,.35],[2,.4],[2.002,.2]].forEach(function(p){var o=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter(),l=ctx.createOscillator(),lg=ctx.createGain();
      o.type='sawtooth';o.frequency.value=base*p[0];lp.type='lowpass';lp.frequency.value=700;g.gain.value=.05*p[1];l.frequency.value=.13+Math.random()*.1;lg.gain.value=.02*p[1];l.connect(lg);lg.connect(g.gain);
      o.connect(lp);lp.connect(g);g.connect(bus);o.start();l.start();nodes.push(o,l)})}
  function noise(){var len=ctx.sampleRate*3,b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0),l=0;for(var i=0;i<len;i++){var w=Math.random()*2-1;l=(l+.04*w)/1.04;d[i]=l*9}
    var s=ctx.createBufferSource();s.buffer=b;s.loop=true;var bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=650;bp.Q.value=.6;var g=ctx.createGain();g.gain.value=.55;
    var l2=ctx.createOscillator(),lg=ctx.createGain();l2.frequency.value=.11;lg.gain.value=.22;l2.connect(lg);lg.connect(g.gain);s.connect(bp);bp.connect(g);g.connect(bus);s.start();l2.start();nodes.push(s,l2)}
  function clink(t){var f=2400+Math.random()*1800;[1,1.51].forEach(function(m){var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f*m;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.4)})}
  var YAMAN=[0,2,4,6,7,9,11,12,14,16],PENT=[0,2,4,7,9,12,14,16,19],CH=[[0,4,7,11],[-3,0,4,7],[-7,-3,0,4],[-5,-1,2,7]];
  var idx=3;
  function sched(){var t=ctx.currentTime;while(nextT<t+1.2){var T=Math.max(nextT,t+.05);
      if(S.mood==='lounge'){ /* slow chord pad, soft bell notes */
        if(step%8===0){var ch=CH[(step/8)%CH.length];ch.forEach(function(n,i){pad(HZ(n-12),T+i*.04,6.8,.05)})}
        if(step%2===0&&Math.random()<.75){idx=Math.max(0,Math.min(PENT.length-1,idx+Math.round((Math.random()-.5)*4)));pluck(HZ(PENT[idx]),T,1.8,.06,3200)}
        nextT+=.85}
      else if(S.mood==='raga'){ /* tanpura drone + sparse sitar-like phrases in raag Yaman */
        if(step%7===0&&Math.random()<.9){var n=2+Math.floor(Math.random()*3);for(var k=0;k<n;k++){idx=Math.max(0,Math.min(YAMAN.length-1,idx+Math.round((Math.random()-.45)*3)));pluck(HZ(YAMAN[idx]),T+k*.42,1.6,.09,3800)}}
        if(step%4===0){pluck(HZ(-12),T,3.2,.05,900);pluck(HZ(-5),T+.55,3,.035,900)}
        nextT+=.8}
      else{ /* buzz: murmur is continuous, add occasional clinks */
        if(Math.random()<.22)clink(T+Math.random());nextT+=1.1}
      step++}}
    function start(){init();ctx.resume&&ctx.resume();stopNodes();on=true;step=0;idx=3;nextT=ctx.currentTime+.1;
    if(S.mood==='raga'){drone()}else if(S.mood==='buzz'){noise()}
        master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(master.gain.value,ctx.currentTime);master.gain.linearRampToValueAtTime(vol(),ctx.currentTime+2.2);
    clearInterval(timer);timer=setInterval(sched,400);sched();paint()}
  function stopNodes(){nodes.forEach(function(n){try{n.stop()}catch(e){}});nodes=[]}
  function stop(){on=false;if(ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(master.gain.value,ctx.currentTime);master.gain.linearRampToValueAtTime(0,ctx.currentTime+1)}clearInterval(timer);setTimeout(function(){if(!on)stopNodes()},1200);paint()}
  document.addEventListener('visibilitychange',function(){if(!ctx)return;if(document.hidden){if(on)ctx.suspend()}else if(on)ctx.resume()});
  /* ---- the button and panel ---- */
  var css='#bgm{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(72px + env(safe-area-inset-bottom,0px));z-index:60;width:40px;height:40px;display:grid;place-items:center;background:var(--char);border:1px solid var(--line2);color:var(--mut);cursor:pointer;transition:bottom .25s,color .2s}'
   +'#bgm[aria-pressed="true"]{color:var(--gold-hi);border-color:var(--gold)}#bgm[aria-pressed="true"] svg{animation:bgmb 1.6s ease-in-out infinite}@keyframes bgmb{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}'
   +'body:has(.cbar) #bgm,body:has(.cbar) #bgp{bottom:calc(132px + env(safe-area-inset-bottom,0px))}body:has(.sheet) #bgm,body:has(.sheet) #bgp{display:none}'
   +'#bgp{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:61;width:min(260px,calc(100vw - 28px));background:var(--sheet);border:1px solid var(--line2);padding:14px;box-shadow:0 14px 40px -16px rgba(0,0,0,.5);animation:fadeUp .25s}'
   +'body:has(.cbar) #bgp{bottom:calc(180px + env(safe-area-inset-bottom,0px))}#bgp h6{font:400 .7rem var(--fd);letter-spacing:.14em;text-transform:uppercase;color:var(--gold-hi);margin:0 0 10px}'
   +'#bgp .mo{display:grid;gap:6px;margin-bottom:12px}#bgp .mo button{text-align:left;padding:9px 12px;border:1px solid var(--line);background:none;color:var(--tx);font:inherit;font-size:.85rem;cursor:pointer}#bgp .mo button.on{border-color:var(--gold);color:var(--gold-hi);background:rgba(217,180,106,.1)}'
   +'#bgp input[type=range]{width:100%;padding:0;accent-color:var(--gold)}#bgp .off{margin-top:10px;width:100%}#bgp small{display:block;color:var(--mut);margin-top:8px;font-size:.72rem;line-height:1.4}'
   +'@media (prefers-reduced-motion:reduce){#bgm[aria-pressed="true"] svg{animation:none}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var btn=document.createElement('button');btn.id='bgm';btn.setAttribute('aria-label','Ambience music');btn.setAttribute('aria-pressed','false');
  btn.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';
  var panel=null;
  function paint(){btn.setAttribute('aria-pressed',on?'true':'false');if(panel)drawPanel()}
  function drawPanel(){if(!panel)return;panel.innerHTML='<h6>Ambience</h6><div class="mo">'+MOODS.map(function(m){return '<button data-m="'+m[0]+'" class="'+(on&&S.mood===m[0]?'on':'')+'">'+m[1]+'</button>'}).join('')+'</div><label style="font-size:.74rem;color:var(--mut)">Volume</label><input type="range" id="bgv" min="0" max="100" value="'+Math.round(S.vol*100)+'" aria-label="Volume">'+(on?'<button class="btn ghost sm off" id="bgo">Turn off</button>':'')+'<small>Soft background music made by DINEOS. Best with low volume or headphones.</small>';
    panel.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){S.mood=b.dataset.m;save();start()}});
    var v=panel.querySelector('#bgv');v.oninput=function(){S.vol=v.value/100;save();if(on&&ctx){master.gain.setTargetAtTime(vol(),ctx.currentTime,.1)}};
    var o=panel.querySelector('#bgo');if(o)o.onclick=function(){stop();closeP()}}
  function closeP(){if(panel){panel.remove();panel=null}}
  btn.onclick=function(e){e.stopPropagation();if(panel){closeP();return}panel=document.createElement('div');panel.id='bgp';document.body.appendChild(panel);drawPanel()};
  document.addEventListener('click',function(e){if(!panel)return;var p=e.composedPath?e.composedPath():[];if(p.indexOf(panel)<0&&p.indexOf(btn)<0)closeP()});
  document.body.appendChild(btn);
  window.DineosBGM={start:start,stop:stop,isOn:function(){return on}};
})();
