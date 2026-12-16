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
    try{if(R.logo&&!sessionStorage.getItem('dineos-splash-'+id)){sessionStorage.setItem('dineos-splash-'+id,'1');
      var s=document.createElement('div');s.className='bsplash';s.innerHTML='<img'+(R.logo_badge?' class="badge"':'')+' src="'+esc(R.logo)+'" alt="" onerror="this.remove()"><b>'+esc(R.name)+'</b>';document.body.appendChild(s);setTimeout(function(){s.remove()},1900)}}catch(e){}
  }
  function sset(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}function sget(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
  function hash(t){var h=0;for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return String(h)}
  function shurl(){return location.origin+location.pathname.replace(/[^/]*$/,'')+'order.html?r='+encodeURIComponent(M.restaurant.slug||new URLSearchParams(location.search).get('r'))+'&t=pickup'}
  function shr(){var R=M.restaurant;if(!R||!R.takeaway)return '';return '<div class="shr"><button type="button" class="btn ghost sm" data-shr="1">Share this menu with friends</button></div>'}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-shr]');if(!b||!M||!M.restaurant)return;var t='Have a look at the '+M.restaurant.name+' menu: '+shurl();if(navigator.share)navigator.share({text:t}).catch(function(){});else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')});
  function fol(){var R=M.restaurant,s=R.social||{},L=[];
    if(s.ig)L.push(['Instagram',s.ig]);
    if(s.wa)L.push(['WhatsApp us','https://wa.me/'+(s.wa.length===10?'91'+s.wa:s.wa)]);
    if(s.maps)L.push(['Find us on Maps',s.maps]);
    if(R.review_url)L.push(['Rate us on Google',R.review_url]);
    return L.length?'<div class="fol"><p class="eyebrow">Follow '+esc(R.name)+'</p><div>'+L.map(function(a){return '<a class="btn ghost sm" target="_blank" rel="noopener" href="'+esc(a[1])+'">'+a[0]+'</a>'}).join('')+'</div></div>':''}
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
