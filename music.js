/* Guest music: the restaurant pastes a Hindi playlist link (Spotify or YouTube), guests play it inside the menu page. Guest page only. */
(function(){
  function embed(u){
    try{var x=new URL(u),h=x.hostname.replace(/^www\./,'').replace(/^m\./,'');
      if(h==='open.spotify.com'){var m=x.pathname.match(/\/(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]+)/);if(m)return{k:'sp',src:'https://open.spotify.com/embed/'+m[1]+'/'+m[2]+'?utm_source=generator&theme=0',h:m[1]==='track'?152:352}}
      if(h==='youtube.com'||h==='music.youtube.com'||h==='youtu.be'){var list=x.searchParams.get('list'),v=x.searchParams.get('v')||(h==='youtu.be'?x.pathname.slice(1):'');
        if(list&&/^[A-Za-z0-9_-]+$/.test(list))return{k:'yt',list:list,vid:(v&&/^[A-Za-z0-9_-]{6,15}$/.test(v)?v:''),src:'https://www.youtube-nocookie.com/embed/'+(v&&/^[A-Za-z0-9_-]{6,15}$/.test(v)?v:'videoseries')+'?list='+list+'&rel=0&playsinline=1',h:230};
        var sm=h!=='youtu.be'&&/^\/(shorts|live)\/([A-Za-z0-9_-]{6,15})/.exec(x.pathname);if(sm)return{k:'yt',list:'',vid:sm[2],short:sm[1]==='shorts',src:'https://www.youtube-nocookie.com/embed/'+sm[2]+'?rel=0&playsinline=1',h:230};
        if(v&&/^[A-Za-z0-9_-]{6,15}$/.test(v))return{k:'yt',list:'',vid:v,src:'https://www.youtube-nocookie.com/embed/'+v+'?rel=0&playsinline=1',h:230}}
    }catch(e){}return null}
  window.DineosEmbed=embed;
  if(typeof slug==='undefined'||typeof M==='undefined')return;
  var css=document.createElement('style');css.textContent=
   '#bgm{position:fixed;z-index:60;width:44px;height:44px;border-radius:50%;border:1px solid var(--gold);background:var(--glass,rgba(10,10,10,.85));color:var(--gold-hi);font-size:1.15rem;cursor:pointer;display:grid;place-items:center;backdrop-filter:blur(8px)}'
   +'#bgm.on{box-shadow:0 0 0 0 rgba(217,180,106,.5);animation:mpulse 2.2s infinite}@keyframes mpulse{70%{box-shadow:0 0 0 12px rgba(217,180,106,0)}100%{box-shadow:0 0 0 0 rgba(217,180,106,0)}}'
   +'#mus{position:fixed;left:0;right:0;bottom:0;z-index:70;background:var(--sheet,#0d0d0d);border-top:1px solid var(--gold);border-radius:16px 16px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));transition:transform .3s ease,opacity .3s;transform:translateY(110%);opacity:0;pointer-events:none}'
   +'#mus.open{transform:none;opacity:1;pointer-events:auto}#mus .mh{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}#mus .mh b{font:600 .72rem var(--fb);letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}'
   +'#mus .mh button{background:none;border:0;color:var(--gold);text-decoration:underline;font:500 .85rem var(--fb);padding:8px;cursor:pointer}#mus iframe{width:100%;border:0;border-radius:12px;display:block;background:#000}#mus .v47ch{display:flex;gap:6px;overflow-x:auto;padding:0 0 10px}#mus .v47ch button{flex:none;padding:7px 13px;border-radius:18px;border:1px solid var(--line2,#555);background:none;color:var(--tx,#fff);font:500 .78rem var(--fb);cursor:pointer;min-height:36px}#mus .v47ch button.on{background:var(--gold);color:#1a1205;border-color:var(--gold)}#mus .mn{font-size:.74rem;color:var(--mut);margin-top:8px;line-height:1.4}'
   +'#mus .mc{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}#mus .mc button{padding:9px 14px;border-radius:20px;border:1px solid var(--gold);background:none;color:var(--gold-hi);font:600 .76rem var(--fb);cursor:pointer;min-height:40px}#mus .mc .mm{margin-left:auto;background:var(--gold);color:#1a1205}'
   +'#mus.full{top:0;height:100vh;height:100dvh;border-radius:0;border-top:0;display:flex;flex-direction:column;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}#mus.full #musf{flex:1;min-height:0;display:flex;flex-direction:column}#mus.full #musf>div:first-child,#mus.full iframe{flex:1;height:auto!important;min-height:0;border-radius:8px}#mus.full .mn{display:none}#mus.full .mc{margin-top:6px}@media (orientation:landscape){#mus.full .mh{display:none}#mus.full .mc button{min-height:32px;padding:4px 10px}}'
   +'@media (prefers-reduced-motion:reduce){#bgm.on{animation:none}#mus{transition:none}}';
  document.head.appendChild(css);
  function ytApi(cb){if(window.YT&&window.YT.Player){cb();return}var q=ytApi.q=ytApi.q||[];q.push(cb);if(ytApi.l)return;ytApi.l=1;var prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){try{prev&&prev()}catch(e){}q.splice(0).forEach(function(f){f()})};var sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';document.head.appendChild(sc)}
  /* Plays the main part of each song: jumps to about a third of the way in (where the chorus usually is), plays N seconds, then moves to the next song. */
  function buildYt(e,host,secs){
    var hl=secs>0,p=null,cur='',played=0,seeked=false,holder=document.createElement('div'),ctl=document.createElement('div'),fb=null;
    holder.style.cssText='width:100%;height:'+e.h+'px;border-radius:12px;overflow:hidden;background:#000';host.appendChild(holder);
    ctl.className='mc';ctl.innerHTML='<button type="button" data-a="p" aria-label="Previous song">⏮ Prev</button><button type="button" data-a="n" aria-label="Next song">Next ⏭</button>'+'<button type="button" data-a="f" aria-label="Full screen">⛶ Full screen</button>'+(secs>0&&e.list?'<button type="button" class="mm" data-a="m"></button>':'');host.appendChild(ctl);
    var mb=ctl.querySelector('[data-a="m"]');function lab(){if(mb)mb.textContent=hl?'Highlights · '+secs+'s each':'Full songs'}lab();
    function next(){if(!p)return;try{var i=p.getPlaylistIndex(),n=(p.getPlaylist()||[]).length;if(n&&i>=n-1)p.playVideoAt(0);else p.nextVideo()}catch(x){}}
    function prev(){if(!p)return;try{p.previousVideo()}catch(x){}}
    function fsOff(){sheet.classList.remove('full');var b=ctl.querySelector('[data-a="f"]');if(b)b.textContent='⛶ Full screen';try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(x){}}
    function fsOn(){sheet.classList.add('full');var b=ctl.querySelector('[data-a="f"]');if(b)b.textContent='✕ Exit full screen';
      try{var r=sheet.requestFullscreen||sheet.webkitRequestFullscreen;if(r){var pr=r.call(sheet);if(pr&&pr.then)pr.then(function(){try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(function(){})}catch(x){}}).catch(function(){})}}catch(x){}}
    function fsToggle(){if(sheet.classList.contains('full')){try{if(document.fullscreenElement)document.exitFullscreen();else if(document.webkitFullscreenElement)document.webkitExitFullscreen()}catch(x){}fsOff()}else fsOn()}
    document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&sheet&&sheet.classList.contains('full'))fsOff()});
    document.addEventListener('webkitfullscreenchange',function(){if(!document.webkitFullscreenElement&&sheet&&sheet.classList.contains('full'))fsOff()});
    ctl.onclick=function(ev){var a=ev.target.getAttribute&&ev.target.getAttribute('data-a');if(a==='f'){fsToggle();return}if(a==='n'){played=0;next()}else if(a==='p'){played=0;prev()}else if(a==='m'){hl=!hl;played=0;lab()}};
    function onState(ev){var s=ev.data;
      if(s===1){try{window.DineosWatch&&window.DineosWatch.pause()}catch(x){}var vid=(p.getVideoData()||{}).video_id;if(vid!==cur){cur=vid;played=0;seeked=false}
        if(hl&&e.list&&!seeked){seeked=true;var d=p.getDuration();if(d>secs+30){var start=Math.floor(d*.32);if(start+secs>d-8)start=Math.max(0,d-secs-8);if(p.getCurrentTime()<start-3)p.seekTo(start,true)}}}
      else if(s===0&&e.list)next()}
    var t=setTimeout(function(){if(!p){holder.innerHTML='';var f=document.createElement('iframe');f.src=e.src;f.style.cssText='width:100%;height:100%;border:0';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.title='Playlist';holder.appendChild(f);ctl.remove()}},9000);
    ytApi(function(){clearTimeout(t);var pv={playsinline:1,rel:0,modestbranding:1};if(e.list){pv.listType='playlist';pv.list=e.list}
      p=new YT.Player(holder,{width:'100%',height:e.h,videoId:e.list?undefined:e.vid,playerVars:pv,events:{onStateChange:onState}});setTimeout(function(){try{var ifr=p.getIframe();ifr.setAttribute('allowfullscreen','');ifr.setAttribute('allow','autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock')}catch(x){}},700)});
    var iv=setInterval(function(){try{if(p&&p.getPlayerState&&p.getPlayerState()===1){played+=.5;if(hl&&e.list&&played>=secs){played=0;next()}}}catch(x){}},500);
    return function(){clearInterval(iv);clearTimeout(t);try{p&&p.destroy&&p.destroy()}catch(x){}}}
  var btn=null,sheet=null,built=false,shown=null;
  function place(){if(!btn)return;btn.style.right='14px';btn.style.bottom='calc(150px + env(safe-area-inset-bottom,0px))'}
  var cur=0,list=[],stopFn=null;
  function items(){var R=M.restaurant,out=[];if(R.music_url&&embed(R.music_url))out.push({label:'Cafe mix',url:R.music_url});
    (R.music_moods||[]).forEach(function(m){if(m&&embed(m.url))out.push({label:String(m.label||'Mix').slice(0,24),url:m.url})});return out}
  function loadEmbed(e){var host=$('#musf');if(!host)return;if(stopFn){try{stopFn()}catch(x){}stopFn=null}host.innerHTML='';
    if(e.k==='yt'){var rs=M.restaurant.music_secs;stopFn=buildYt(e,host,rs===undefined||rs===null?45:+rs)}
    else{var f=document.createElement('iframe');f.src=e.src;f.height=e.h;f.allow='autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture';f.loading='lazy';f.title='Playlist';host.appendChild(f);
      var n=document.createElement('p');n.className='mn';n.textContent='Spotify plays short previews unless you are logged in to Spotify in this browser.';host.appendChild(n);stopFn=function(){f.remove()}}}
  function make(){
    btn=document.createElement('button');btn.id='bgm';btn.type='button';btn.setAttribute('aria-label','Music');btn.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V8h7V3H9z"/></svg>';place();document.body.appendChild(btn);
    sheet=document.createElement('div');sheet.id='mus';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Music playlist');
    sheet.innerHTML='<div class="mh"><b>Music</b><button type="button" id="musx">Close</button></div>'+(list.length>1?'<div class="v47ch" id="musm2">'+list.map(function(l,k){return '<button type="button" data-mood="'+k+'" class="'+(k===0?'on':'')+'">'+String(l.label).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})+'</button>'}).join('')+'</div>':'')+'<div id="musf"></div><p class="mn">🎧 This plays on your phone only. Please use headphones so other tables are not disturbed. Tap play to start.</p>';
    document.body.appendChild(sheet);
    btn.onclick=function(){var o=!sheet.classList.contains('open');sheet.classList.toggle('open',o);if(o&&!built){built=true;btn.classList.add('on');loadEmbed(embed(list[cur].url))}};
    var mm=$('#musm2');if(mm)mm.onclick=function(ev){var b=ev.target.closest&&ev.target.closest('[data-mood]');if(!b)return;cur=+b.getAttribute('data-mood');[].forEach.call(mm.children,function(x){x.classList.toggle('on',x===b)});loadEmbed(embed(list[cur].url))};
    $('#musx').onclick=function(){sheet.classList.remove('open')}}
  /* shared with the Watch section: only one sound source at a time */
  window.DineosMusic={pause:function(){try{if(stopFn){stopFn();stopFn=null}if(sheet){var h=$('#musf');if(h)h.innerHTML='';built=false;if(btn)btn.classList.remove('on')}}catch(x){}},open:function(){if(btn&&!sheet.classList.contains('open'))btn.click()},has:function(){return !!btn},isOpen:function(){return !!(sheet&&sheet.classList.contains('open'))}};
  function check(){var R=M&&M.restaurant;if(!R)return;var key=(R.music_url||'')+'|'+JSON.stringify(R.music_moods||[]);if(key===shown)return;shown=key;
    if(btn){btn.remove();sheet.remove();btn=sheet=null;built=false;stopFn=null}
    list=items();cur=0;if(!list.length)return;make()}
  setInterval(function(){try{if(typeof M!=='undefined'&&M)check()}catch(e){}},1200);
})();
