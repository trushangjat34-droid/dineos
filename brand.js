/* DINEOS guest page: the restaurant's own look (logo, colour, light/cream, cover), home-screen name and icon, opening screen, and a small "Powered by DINEOS" line. Loaded after v26g.js. */
(function(){
  if(typeof render==='undefined'||typeof M==='undefined'||!window.BrandLib)return;
  var done=null,_r=render;
  function meta(n,v,attr){var e=document.querySelector('meta['+(attr||'name')+'="'+n+'"]');if(!e){e=document.createElement('meta');e.setAttribute(attr||'name',n);document.head.appendChild(e)}e.setAttribute('content',v)}
  function link(rel,href,extra){var e=document.querySelector('link[rel="'+rel+'"]');if(!e){e=document.createElement('link');e.rel=rel;document.head.appendChild(e)}e.href=href;if(extra)Object.keys(extra).forEach(function(k){e.setAttribute(k,extra[k])})}
  function apply(){
    var R=M.restaurant,B=R.brand,id=R.id;if(done===id)return;done=id;
    var st=document.getElementById('brandcss');if(st)st.remove();
    var look=B&&B.look||'dark',color=B&&B.color||null;
    var c=BrandLib.css(color,look);
    if(c){st=document.createElement('style');st.id='brandcss';st.textContent=c;document.head.appendChild(st)}
    /* light and cream looks are the starting look; a guest's own Appearance choice always wins */
    var chosen=null;try{chosen=localStorage.getItem('dineos-theme')}catch(e){}
    if(look==='cream')document.documentElement.classList.add('b-cream');
    if(!chosen&&(look==='light'||look==='cream')){document.documentElement.setAttribute('data-theme','light')}
    /* home screen name and icon (full branding only) */
    try{
      meta('apple-mobile-web-app-title',R.name);meta('application-name',R.name);
      if(color)meta('theme-color',color);
      if(B&&R.logo){
        var icon=R.logo.replace(/logo\.png/,'icon.png');
        link('apple-touch-icon',icon);link('icon',icon,{type:'image/png'});
        var u=location.origin+location.pathname+'?r='+encodeURIComponent(slug)+(typeof table!=='undefined'&&table?'&t='+encodeURIComponent(table):'');
        var mf={name:R.name,short_name:R.name.slice(0,12),start_url:u,scope:location.origin+'/',display:'standalone',background_color:color||'#050505',theme_color:color||'#050505',icons:[{src:icon,sizes:'512x512',type:'image/png',purpose:'any'}]};
        var url=URL.createObjectURL(new Blob([JSON.stringify(mf)],{type:'application/manifest+json'}));
        var m=document.querySelector('link[rel="manifest"]');if(!m){m=document.createElement('link');m.rel='manifest';document.head.appendChild(m)}m.href=url}
    }catch(e){}
    /* opening screen, once per visit */
    try{if(R.logo&&!sessionStorage.getItem('dineos-splash-'+id)){sessionStorage.setItem('dineos-splash-'+id,'1');
      var s=document.createElement('div');s.className='bsplash';s.innerHTML='<img'+(R.logo_badge?' class="badge"':'')+' src="'+esc(R.logo)+'" alt="" onerror="this.remove()"><b>'+esc(R.name)+'</b>';document.body.appendChild(s);setTimeout(function(){s.remove()},1900)}}catch(e){}
  }
  render=function(){apply();_r.apply(this,arguments);
    if(tab==='menu'){var p=document.getElementById('pane');if(p&&!p.querySelector('.pwr')){var d=document.createElement('p');d.className='pwr';d.innerHTML='Powered by <a href="https://dineos-85ay.vercel.app" target="_blank" rel="noopener">DINEOS</a>';p.appendChild(d)}}};
})();
