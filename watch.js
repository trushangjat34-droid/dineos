/* Guest "Watch" section: short YouTube videos chosen by the cafe. Off unless the owner turns it on. Starts muted. Guest page only. */
(function(){
  if(typeof slug==='undefined'||typeof M==='undefined')return;
  var $=function(s){return document.querySelector(s)};
  var TX={h:{en:'Watch',hi:'देखें',gu:'જુઓ'},n:{en:'🔇 Videos start muted. Tap "Sound on" and use headphones so other tables are not disturbed.',hi:'🔇 वीडियो बिना आवाज़ के शुरू होते हैं। "आवाज़ चालू" दबाएँ और हेडफ़ोन लगाएँ ताकि दूसरों को परेशानी न हो।',gu:'🔇 વીડિયો અવાજ વગર શરૂ થાય છે. "અવાજ ચાલુ" દબાવો અને હેડફોન વાપરો જેથી બીજાને તકલીફ ન પડે.'},son:{en:'🔊 Sound on',hi:'🔊 आवाज़ चालू',gu:'🔊 અવાજ ચાલુ'},soff:{en:'🔇 Sound off',hi:'🔇 आवाज़ बंद',gu:'🔇 અવાજ બંધ'},fs:{en:'⛶ Full screen',hi:'⛶ फ़ुल स्क्रीन',gu:'⛶ ફુલ સ્ક્રીન'},fx:{en:'✕ Exit full screen',hi:'✕ फ़ुल स्क्रीन बंद',gu:'✕ ફુલ સ્ક્રીન બંધ'},cl:{en:'Close',hi:'बंद करें',gu:'બંધ કરો'}};
  function L(){var l=(document.documentElement.lang||'en').slice(0,2);return l==='hi'||l==='gu'?l:'en'}
  function t(k){return TX[k][L()]}
  function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var btn=null,sheet=null,p=null,list=[],cur=0,shown=null,muted=true;
  function ytApi(cb){if(window.YT&&window.YT.Player){cb();return}var q=ytApi.q=ytApi.q||[];q.push(cb);if(ytApi.l)return;ytApi.l=1;var prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){try{prev&&prev()}catch(e){}q.splice(0).forEach(function(f){f()})};if(window.YT&&window.YT.loading)return;var sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';document.head.appendChild(sc)}
  function place(){if(!btn)return;btn.style.right='14px';btn.style.bottom='calc('+(document.getElementById('bgm')?206:150)+'px + env(safe-area-inset-bottom,0px))'}
  function stop(){try{p&&p.destroy&&p.destroy()}catch(x){}p=null;var h=$('#watf');if(h)h.innerHTML=''}
  function play(i){cur=i;stop();var h=$('#watf'),e=window.DineosEmbed&&window.DineosEmbed(list[i].url);if(!h||!e||e.k!=='yt')return;
    var d=document.createElement('div');var sh=!!e.short,wr=document.createElement('div');wr.className='wbox'+(sh?' wshort':'');wr.style.cssText=sh?'width:min(100%,calc(62vh*9/16));height:62vh;max-height:560px;margin:0 auto;border-radius:12px;overflow:hidden;background:#000':'width:100%;height:230px;border-radius:12px;overflow:hidden;background:#000';wr.appendChild(d);h.appendChild(wr);
    ytApi(function(){var pv={playsinline:1,rel:0,modestbranding:1,mute:1,cc_load_policy:1};if(e.list){pv.listType='playlist';pv.list=e.list}
      p=new YT.Player(d,{width:'100%',height:'100%',videoId:e.list?undefined:e.vid,playerVars:pv,events:{onReady:function(ev){try{ev.target.mute();muted=true;sbtn()}catch(x){}},onStateChange:function(ev){if(ev.data===1){try{window.DineosMusic&&window.DineosMusic.pause()}catch(x){}}}}});
      setTimeout(function(){try{var f=p.getIframe();f.setAttribute('allowfullscreen','');f.setAttribute('allow','autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock')}catch(x){}},700)})}
  function sbtn(){var b=$('#wat [data-w="s"]');if(b)b.textContent=muted?t('son'):t('soff')}
  function fsOff(){sheet.classList.remove('full');var b=$('#wat [data-w="f"]');if(b)b.textContent=t('fs');try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(x){}}
  function fsOn(){sheet.classList.add('full');var b=$('#wat [data-w="f"]');if(b)b.textContent=t('fx');
    try{var r=sheet.requestFullscreen||sheet.webkitRequestFullscreen;if(r){var pr=r.call(sheet);if(pr&&pr.then)pr.then(function(){try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(function(){})}catch(x){}}).catch(function(){})}}catch(x){}}
  document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&sheet&&sheet.classList.contains('full'))fsOff()});
  document.addEventListener('webkitfullscreenchange',function(){if(!document.webkitFullscreenElement&&sheet&&sheet.classList.contains('full'))fsOff()});
  function make(){
    btn=document.createElement('button');btn.id='wtc';btn.type='button';btn.setAttribute('aria-label','Watch');btn.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';place();document.body.appendChild(btn);
    sheet=document.createElement('div');sheet.id='wat';sheet.className='vsheet';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Watch');
    sheet.innerHTML='<div class="mh"><b>'+t('h')+'</b><button type="button" data-w="x">'+t('cl')+'</button></div>'+(list.length>1?'<div class="v47ch">'+list.map(function(l,k){return '<button type="button" data-v="'+k+'" class="'+(k===0?'on':'')+'">'+esc(l.label||'Video '+(k+1))+'</button>'}).join('')+'</div>':'')+'<div id="watf"></div><div class="mc"><button type="button" data-w="s"></button><button type="button" data-w="f"></button></div><p class="mn">'+t('n')+'</p>';
    document.body.appendChild(sheet);sbtn();$('#wat [data-w="f"]').textContent=t('fs');
    var opened=false;
    btn.onclick=function(){var o=!sheet.classList.contains('open');sheet.classList.toggle('open',o);if(o){try{window.DineosMusic&&window.DineosMusic.pause()}catch(x){}if(!opened){opened=true}play(cur)}else{stop()}};
    sheet.onclick=function(ev){var b=ev.target.closest&&ev.target.closest('button');if(!b)return;var w=b.getAttribute('data-w'),v=b.getAttribute('data-v');
      if(v!=null){[].forEach.call(sheet.querySelectorAll('[data-v]'),function(x){x.classList.toggle('on',x===b)});play(+v);return}
      if(w==='x'){if(sheet.classList.contains('full')){try{if(document.fullscreenElement)document.exitFullscreen()}catch(x){}fsOff()}sheet.classList.remove('open');stop();return}
      if(w==='s'&&p){try{if(p.isMuted()){p.unMute();muted=false}else{p.mute();muted=true}sbtn()}catch(x){}return}
      if(w==='f'){if(sheet.classList.contains('full')){try{if(document.fullscreenElement)document.exitFullscreen();else if(document.webkitFullscreenElement)document.webkitExitFullscreen()}catch(x){}fsOff()}else fsOn()}}}
  window.DineosWatch={pause:function(){try{p&&p.pauseVideo&&p.pauseVideo()}catch(x){}}};
  function check(){var R=M&&M.restaurant;if(!R)return;var key=(R.watch_on?'1':'0')+JSON.stringify(R.watch_list||[]);if(key===shown){place();return}shown=key;
    if(btn){stop();btn.remove();sheet.remove();btn=sheet=null}
    list=(R.watch_list||[]).filter(function(x){var e=window.DineosEmbed&&window.DineosEmbed(x.url);return e&&e.k==='yt'});
    if(!R.watch_on||!list.length)return;cur=0;make()}
  setInterval(function(){try{if(typeof M!=='undefined'&&M)check()}catch(e){}},1200);
})();
