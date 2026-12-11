/* Guest music: the restaurant pastes a Hindi playlist link (Spotify or YouTube), guests play it inside the menu page. Guest page only. */
(function(){
  function embed(u){
    try{var x=new URL(u),h=x.hostname.replace(/^www\./,'').replace(/^m\./,'');
      if(h==='open.spotify.com'){var m=x.pathname.match(/\/(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]+)/);if(m)return{k:'sp',src:'https://open.spotify.com/embed/'+m[1]+'/'+m[2]+'?utm_source=generator&theme=0',h:m[1]==='track'?152:352}}
      if(h==='youtube.com'||h==='music.youtube.com'||h==='youtu.be'){var list=x.searchParams.get('list'),v=x.searchParams.get('v')||(h==='youtu.be'?x.pathname.slice(1):'');
        if(list&&/^[A-Za-z0-9_-]+$/.test(list))return{k:'yt',src:'https://www.youtube-nocookie.com/embed/'+(v&&/^[A-Za-z0-9_-]{6,15}$/.test(v)?v:'videoseries')+'?list='+list+'&rel=0&playsinline=1',h:230};
        if(v&&/^[A-Za-z0-9_-]{6,15}$/.test(v))return{k:'yt',src:'https://www.youtube-nocookie.com/embed/'+v+'?rel=0&playsinline=1',h:230}}
    }catch(e){}return null}
  window.DineosEmbed=embed;
  if(typeof slug==='undefined'||typeof M==='undefined')return;
  var css=document.createElement('style');css.textContent=
   '#bgm{position:fixed;z-index:60;width:44px;height:44px;border-radius:50%;border:1px solid var(--gold);background:var(--glass,rgba(10,10,10,.85));color:var(--gold-hi);font-size:1.15rem;cursor:pointer;display:grid;place-items:center;backdrop-filter:blur(8px)}'
   +'#bgm.on{box-shadow:0 0 0 0 rgba(217,180,106,.5);animation:mpulse 2.2s infinite}@keyframes mpulse{70%{box-shadow:0 0 0 12px rgba(217,180,106,0)}100%{box-shadow:0 0 0 0 rgba(217,180,106,0)}}'
   +'#mus{position:fixed;left:0;right:0;bottom:0;z-index:70;background:var(--sheet,#0d0d0d);border-top:1px solid var(--gold);border-radius:16px 16px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));transition:transform .3s ease,opacity .3s;transform:translateY(110%);opacity:0;pointer-events:none}'
   +'#mus.open{transform:none;opacity:1;pointer-events:auto}#mus .mh{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}#mus .mh b{font:600 .72rem var(--fb);letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}'
   +'#mus .mh button{background:none;border:0;color:var(--gold);text-decoration:underline;font:500 .85rem var(--fb);padding:8px;cursor:pointer}#mus iframe{width:100%;border:0;border-radius:12px;display:block;background:#000}#mus .mn{font-size:.74rem;color:var(--mut);margin-top:8px;line-height:1.4}'
   +'@media (prefers-reduced-motion:reduce){#bgm.on{animation:none}#mus{transition:none}}';
  document.head.appendChild(css);
  var btn=null,sheet=null,built=false,shown=null;
  function place(){if(!btn)return;btn.style.right='14px';btn.style.bottom='calc(150px + env(safe-area-inset-bottom,0px))'}
  function make(e){
    btn=document.createElement('button');btn.id='bgm';btn.type='button';btn.setAttribute('aria-label','Music');btn.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V8h7V3H9z"/></svg>';place();document.body.appendChild(btn);
    sheet=document.createElement('div');sheet.id='mus';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Music playlist');
    sheet.innerHTML='<div class="mh"><b>Hindi playlist</b><button type="button" id="musx">Close</button></div><div id="musf"></div><p class="mn">Tap play to start. The music keeps playing while you browse the menu.</p>';
    document.body.appendChild(sheet);
    btn.onclick=function(){var o=!sheet.classList.contains('open');sheet.classList.toggle('open',o);if(o&&!built){var f=document.createElement('iframe');f.src=e.src;f.height=e.h;f.allow='autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture';f.loading='lazy';f.title='Playlist';$('#musf').appendChild(f);built=true;btn.classList.add('on')}};
    $('#musx').onclick=function(){sheet.classList.remove('open')}}
  function check(){var u=M&&M.restaurant&&M.restaurant.music_url;if(u===shown)return;shown=u;
    if(!u){if(btn){btn.remove();sheet.remove();btn=sheet=null;built=false}return}
    var e=embed(u);if(!e)return;if(btn){btn.remove();sheet.remove();btn=sheet=null;built=false}make(e)}
  setInterval(function(){try{if(typeof M!=='undefined'&&M)check()}catch(e){}},1200);
})();
