/* DINEOS guest page: the restaurant's own look (logo, colour, light/cream, cover), home-screen name and icon, opening screen, and a small "Powered by DINEOS" line. Loaded after v26g.js. */
(function(){
  if(typeof render==='undefined'||typeof M==='undefined'||!window.BrandLib)return;
  var done=null,_r=render;
  function meta(n,v,attr){var e=document.querySelector('meta['+(attr||'name')+'="'+n+'"]');if(!e){e=document.createElement('meta');e.setAttribute(attr||'name',n);document.head.appendChild(e)}e.setAttribute('content',v)}
  function link(rel,href,extra){var e=document.querySelector('link[rel="'+rel+'"]');if(!e){e=document.createElement('link');e.rel=rel;document.head.appendChild(e)}e.href=href;if(extra)Object.keys(extra).forEach(function(k){e.setAttribute(k,extra[k])})}
  function apply(){
    var R=M.restaurant,B=R.brand,id=R.id;window.__bb={logo:R.logo||null,badge:!!R.logo_badge,color:B&&B.color||null,footer:R.bill_footer||null,follow:R.follow_url||null};if(done===id)return;done=id;
    var st=document.getElementById('brandcss');if(st)st.remove();
    var look=B&&B.look||'dark',color=B&&B.color||null,TH=null,tdef=null;
    if(B&&B.theme){tdef=B.theme==='custom'?B.custom:BrandLib.themeById(B.theme);TH=tdef&&BrandLib.theme(tdef)}
    var c=TH?BrandLib.themeCss(tdef):BrandLib.css(color,look);
    if(TH){color=TH.fill;look=TH.light?'light':'dark'}
    if(c){st=document.createElement('style');st.id='brandcss';st.textContent=c+(TH?'.thm,body .thm{display:none!important}':'');document.head.appendChild(st)}
    if(TH){
      if(TH.font.link&&!document.querySelector('link[data-bfont]')){var fl=document.createElement('link');fl.rel='stylesheet';fl.href=TH.font.link;fl.setAttribute('data-bfont','1');document.head.appendChild(fl)}
      var force=function(){var v=TH.light?'light':'dark';if(document.documentElement.getAttribute('data-theme')!==v)document.documentElement.setAttribute('data-theme',v)};
      force();try{new MutationObserver(force).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}catch(e){}}
    /* light and cream looks are the starting look; a guest's own Appearance choice always wins */
    var chosen=null;try{chosen=localStorage.getItem('dineos-theme')}catch(e){}
    if(look==='cream'&&!TH)document.documentElement.classList.add('b-cream');
    if(!TH&&!chosen&&(look==='light'||look==='cream')){document.documentElement.setAttribute('data-theme','light')}
    /* home screen name and icon (full branding only) */
    try{
      meta('apple-mobile-web-app-title',R.name);meta('application-name',R.name);
      if(color)meta('theme-color',color);
      if(B&&R.logo){
        var icon=R.logo.replace(/logo\.png/,'icon.png');
        link('apple-touch-icon',icon);link('icon',icon,{type:'image/png'});
        var u=location.origin+location.pathname+'?r='+encodeURIComponent(slug)+(typeof table!=='undefined'&&table?'&t='+encodeURIComponent(table):'');
        var mf={name:R.name,short_name:R.name.slice(0,12),start_url:u,scope:location.origin+'/',display:'standalone',background_color:TH?TH.bg:(color||'#050505'),theme_color:color||'#050505',icons:[{src:icon,sizes:'512x512',type:'image/png',purpose:'any'}]};
        var url=URL.createObjectURL(new Blob([JSON.stringify(mf)],{type:'application/manifest+json'}));
        var m=document.querySelector('link[rel="manifest"]');if(!m){m=document.createElement('link');m.rel='manifest';document.head.appendChild(m)}m.href=url}
    }catch(e){}
    /* opening screen, once per visit */
    if(window.__v51in){try{window.__v51in(R,id)}catch(e){}}else try{if(R.logo&&!sessionStorage.getItem('dineos-splash-'+id)){sessionStorage.setItem('dineos-splash-'+id,'1');
      var s=document.createElement('div');s.className='bsplash';s.innerHTML='<img'+(R.logo_badge?' class="badge"':'')+' src="'+esc(R.logo)+'" alt="" onerror="this.remove()"><b>'+esc(R.name)+'</b>';document.body.appendChild(s);setTimeout(function(){s.remove()},1900)}}catch(e){}
  }
  function sset(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}function sget(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
  function hash(t){var h=0;for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return String(h)}
  function shurl(){return location.origin+location.pathname.replace(/[^/]*$/,'')+'order.html?r='+encodeURIComponent(M.restaurant.slug||new URLSearchParams(location.search).get('r'))+'&t=pickup'}
var IC={
wa:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#25D366"/><path fill="#fff" d="M12 5.2a6.7 6.7 0 0 0-5.7 10.2L5.3 18.8l3.5-.9A6.7 6.7 0 1 0 12 5.2zm3.7 9.4c-.2.5-1 .9-1.4 1-.4 0-.8.2-2.7-.6-2.3-.9-3.7-3.2-3.8-3.4-.1-.1-.9-1.2-.9-2.2s.6-1.5.8-1.7c.2-.2.4-.2.5-.2h.4c.1 0 .3 0 .4.3l.6 1.5c0 .1.1.3 0 .4l-.3.4-.3.3c-.1.1-.2.2-.1.4.1.2.6 1 1.3 1.6.9.8 1.6 1 1.8 1.1.2.1.3.1.4-.1l.6-.7c.1-.2.3-.2.5-.1l1.4.7c.2.1.3.2.3.3 0 .1 0 .6-.2 1z"/></svg>',
ig:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><defs><linearGradient id="v42ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".35" stop-color="#FA7E1E"/><stop offset=".6" stop-color="#D62976"/><stop offset=".85" stop-color="#962FBF"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="url(#v42ig)"/><rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="16.2" cy="7.8" r="1" fill="#fff"/></svg>',
g:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.4-.2-2H12v3.9h6c-.3 1.4-1.1 2.5-2.2 3.3v2.7h3.6c2.1-1.9 3.2-4.8 3.2-7.9z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8C3.9 20.5 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.4V7H2.1a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2C17.5 2.1 15 1 12 1 7.7 1 3.9 3.5 2.1 7l3.7 2.8C6.7 7.300 9.100 5.400 12 5.400z"/></svg>',
pin:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M12 1.5a7.5 7.5 0 0 0-7.5 7.5c0 5.600 7.500 13.500 7.500 13.500S19.500 14.600 19.500 9A7.500 7.500 0 0 0 12 1.500z"/><circle cx="12" cy="9" r="3" fill="#fff"/></svg>',
cp:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>'};
function dirUrl(R){var s=R.social||{};if(s.maps&&/google\.|goo\.gl|maps\.app/i.test(s.maps)&&!/\/maps\/?$/.test(s.maps)&&0)return s.maps;return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent([R.name,R.address,R.city].filter(Boolean).join(', '))}
  function shr(){var R=M.restaurant;if(!R||!R.takeaway)return '';return '<div class="shr v42shr"><p class="eyebrow">Share this menu with friends</p><div class="v42row"><button type="button" class="v42ic" data-shr="wa">'+IC.wa+'<span>WhatsApp</span></button><button type="button" class="v42ic" data-shr="ig">'+IC.ig+'<span>Instagram</span></button><button type="button" class="v42ic" data-shr="cp">'+IC.cp+'<span>Copy link</span></button></div></div>'}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-shr]');if(!b||!M||!M.restaurant)return;var k=b.getAttribute('data-shr'),u=shurl(),t='Have a look at the '+M.restaurant.name+' menu: '+u;
    function cp(){try{navigator.clipboard.writeText(u).then(function(){b.classList.add('done');var sp=b.querySelector('span');if(sp){var o=sp.textContent;sp.textContent='Copied';setTimeout(function(){sp.textContent=o;b.classList.remove('done')},1600)}},function(){})}catch(x){}}
    if(k==='wa')window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');
    else if(k==='ig'){if(navigator.share)navigator.share({text:t,url:u}).catch(function(){});else cp()}
    else cp()});
  function fol(){var R=M.restaurant,s=R.social||{},L=[];
    L.push(['Get directions',dirUrl(R),IC.pin]);
    if(s.ig)L.push(['Instagram',s.ig,IC.ig]);
    if(s.wa)L.push(['WhatsApp us','https://wa.me/'+(s.wa.length===10?'91'+s.wa:s.wa),IC.wa]);
    if(s.maps)L.push(['View on Maps',s.maps,IC.pin]);
    if(R.review_url)L.push(['Review on Google (optional)',R.review_url,IC.g]);
    var q=encodeURIComponent([R.name,R.address,R.city].filter(Boolean).join(', ')),mp='<div class="v42map"><iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q='+q+'&z=16&output=embed"></iframe><a class="btn v42dir" target="_blank" rel="noopener" href="'+esc(dirUrl(R))+'">'+IC.pin+'<span>Get directions</span></a></div>';
    L=L.filter(function(a){return a[0]!=='Get directions'});
    return '<div class="fol"><p class="eyebrow">Find '+esc(R.name)+'</p>'+mp+''+(L.length?'<p class="eyebrow" style="margin-top:16px">Follow us</p>':'')+'<div>'+L.map(function(a){return '<a class="btn ghost sm" target="_blank" rel="noopener" href="'+esc(a[1])+'">'+(a[2]||'')+'<span>'+a[0]+'</span></a>'}).join('')+'</div></div>'}
  function offer(p){var b=M.restaurant.banner;if(!b||p.querySelector('.offer'))return;var k='dineos-offer-'+M.restaurant.id+'-'+hash(b);if(sget(k))return;
    var d=document.createElement('div');d.className='offer';d.setAttribute('role','status');d.innerHTML='<span>'+esc(b)+'</span><button type="button" aria-label="Close offer">×</button>';
    d.querySelector('button').onclick=function(){sset(k,'1');d.remove()};p.insertBefore(d,p.firstChild)}
  var trkObs=null;
  function trk(){try{var R=M&&M.restaurant;if(!R)return;var top=root.querySelector('.top');
      if(top&&R.logo&&!top.querySelector('.tlogo')){var im=document.createElement('img');im.className='tlogo'+(R.logo_badge?' badge':'');im.src=R.logo;im.alt='';im.onerror=function(){im.remove()};top.insertBefore(im,top.firstChild)}
      var fb=root.querySelector('#fbk'),f2=root.querySelector('#fol2');
      if(fb&&fb.innerHTML.trim()){if(!f2){f2=document.createElement('div');f2.id='fol2';f2.innerHTML='<p class="thx">Thank you for dining at <b>'+esc(R.name)+'</b>.</p>'+fol();fb.parentNode.insertBefore(f2,fb.nextSibling)}}
      else if(f2)f2.remove()}catch(e){}}
  var _t=tracking;tracking=function(){_t.apply(this,arguments);try{if(!trkObs){trkObs=new MutationObserver(trk);trkObs.observe(root,{childList:true,subtree:true})}trk()}catch(e){}};
  render=function(){apply();_r.apply(this,arguments);
    if(tab==='menu'){var p=document.getElementById('pane');if(p)offer(p);if(p&&!p.querySelector('.pwr')){var fh=fol();if(fh&&!p.querySelector('.fol')){var fd=document.createElement('div');fd.innerHTML=fh;p.appendChild(fd.firstChild)}var sh=shr();if(sh&&!p.querySelector('.shr')){var sd=document.createElement('div');sd.innerHTML=sh;p.appendChild(sd.firstChild)}var d=document.createElement('p');d.className='pwr';d.innerHTML='Powered by <a href="https://dineos-85ay.vercel.app" target="_blank" rel="noopener">DINEOS</a>';p.appendChild(d)}}};
})();
