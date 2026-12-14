/* DINEOS v33 owner console: Brand section in Settings (logo, colour, look, cover) with a live preview. Loaded after v25.js. */
(function(){
  if(typeof vRest==='undefined'||!window.BrandLib)return;
  var q=function(s,r){return (r||document).querySelector(s)};
  var st=document.createElement('style');
  st.textContent='.v33{margin-top:20px;padding:20px}.v33 h4{font:600 1.15rem "Cormorant Garamond",serif;margin:0 0 4px}.v33 .sub{color:var(--mut);font-size:.86rem;margin-bottom:14px}'
   +'.v33g{display:grid;grid-template-columns:1fr 250px;gap:22px}@media(max-width:820px){.v33g{grid-template-columns:1fr}}'
   +'.v33 .row{margin-bottom:18px}.v33 .lab{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px}.v33 .tip{color:var(--mut);font-size:.8rem;margin-top:4px}'
   +'.v33 .lg{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.v33 .lgb{width:84px;height:84px;border:1px dashed var(--line2);border-radius:16px;display:flex;align-items:center;justify-content:center;overflow:hidden;color:var(--mut);font-size:.72rem;text-align:center}.v33 .lgb img{max-width:100%;max-height:100%;object-fit:contain}.v33 .lgb.badge{background:#fff}'
   +'.v33 .sw{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.v33 .sw button{width:34px;height:34px;border-radius:50%;border:2px solid transparent;box-shadow:0 0 0 1px var(--line2)}.v33 .sw button.on{border-color:var(--tx);box-shadow:0 0 0 2px var(--bg,#000)}'
   +'.v33 .sw input[type=color]{width:44px;height:34px;padding:0;border:0;background:none;flex:none}.v33 .sw .btn{flex:none;width:auto;white-space:nowrap;min-height:34px;padding:0 12px}.v33 .sw input[type=text]{width:100px}'
   +'.v33 .lk{display:flex;gap:8px;flex-wrap:wrap}.v33 .lk button{flex:1;min-width:92px;border:1px solid var(--line2);border-radius:12px;background:none;color:var(--tx);padding:10px 8px;font-size:.85rem}.v33 .lk button.on{border-color:var(--gold);background:rgba(217,180,106,.12);font-weight:600}'
   +'.v33 .lock{border:1px solid var(--line2);border-radius:12px;padding:12px 14px;background:rgba(217,180,106,.07);font-size:.85rem;margin-bottom:14px}'
   +'.v33pv{width:230px;margin:0 auto;border-radius:22px;border:6px solid #2b2b2b;overflow:hidden;font-family:Inter,system-ui,sans-serif;position:sticky;top:12px}.v33pv .pt{padding:12px;background-size:cover;background-position:center}.v33pv .pn{display:flex;gap:8px;align-items:center}.v33pv .pn img{width:34px;height:34px;object-fit:contain;border-radius:9px}.v33pv .pn img.badge{background:#fff;padding:3px;box-sizing:border-box}.v33pv h5{font:600 1.1rem "Cormorant Garamond",serif;margin:0}.v33pv small{font-size:.6rem;letter-spacing:.12em;text-transform:uppercase}'
   +'.v33pv .ch{display:flex;gap:5px;margin:8px 0 2px}.v33pv .ch i{font-style:normal;font-size:.62rem;padding:4px 9px;border-radius:99px;border:1px solid}.v33pv .ds{margin:8px 10px;padding:9px;border-radius:12px;border:1px solid;display:flex;justify-content:space-between;align-items:center;font-size:.72rem}.v33pv .ds b{padding:5px 11px;border-radius:9px;font-size:.66rem}.v33pv .cb{margin:8px 10px 12px;padding:10px;border-radius:10px;text-align:center;font-size:.7rem;font-weight:600}';
  document.head.appendChild(st);

  var S=null; /* working state */
  function esc2(t){return (window.esc||function(x){return String(x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})})(t)}
  function loadImg(src,cors){return new Promise(function(ok,no){var m=new Image();if(cors)m.crossOrigin='anonymous';m.onload=function(){ok(m)};m.onerror=function(){no(new Error('That file is not a picture.'))};m.src=src})}
  function toBlob(c,type,qv){return new Promise(function(r){c.toBlob(r,type,qv)})}
  async function fileImg(f){var u=URL.createObjectURL(f);try{return await loadImg(u)}finally{setTimeout(function(){URL.revokeObjectURL(u)},5000)}}
  async function makeLogo(img){var k=Math.min(1,512/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);var b=await toBlob(c,'image/png');if(!b||b.size>550000)throw new Error('Logo is too large. Try a simpler or smaller picture.');return b}
  async function makeIcon(img,color){var c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d');x.fillStyle=color||'#0e0d0b';x.fillRect(0,0,512,512);var k=Math.min(360/img.width,360/img.height),w=img.width*k,h=img.height*k;
    if(color){var d=BrandLib.derive(color,'dark');if(d&&d.on==='#1a1206'){/* light colour: keep logo as is */}}
    x.drawImage(img,(512-w)/2,(512-h)/2,w,h);return toBlob(c,'image/png')}
  async function makeCover(img){var W=1200,H=520,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d'),k=Math.max(W/img.width,H/img.height),w=img.width*k,h=img.height*k;x.drawImage(img,(W-w)/2,(H-h)/2,w,h);
    for(var qv of [.8,.65,.5]){var b=await toBlob(c,'image/jpeg',qv);if(b&&b.size<550000)return b}throw new Error('Cover photo is too large. Try another.')}

  function preview(){
    var el=q('#v33pv');if(!el)return;var look=S.look,col=S.color,d=col?BrandLib.derive(col,look):null,light=look!=='dark';
    var bg=look==='cream'?'#f6edd9':light?'#faf6ec':'#050505',tx=light?'#1d1a14':'#efe7d6',card=look==='cream'?'#fffaf0':light?'#fff':'#12100d';
    var acc=d?(light?d.light.gold:d.dark.gold):(light?'#8f6a1c':'#d9b46a'),fill=d?d.fill:'#d9b46a',on=d?d.on:'#1a1206';
    var logo=S.logoUrl,cover=S.coverUrl&&S.full?S.coverUrl:null;
    el.style.background=bg;el.style.color=tx;
    el.innerHTML='<div class="pt" style="'+(cover?'background-image:linear-gradient(rgba(8,6,3,.6),rgba(8,6,3,.82)),url('+cover+');color:#fff':'')+'"><div class="pn">'+(logo?'<img'+(S.badge?' class="badge"':'')+' src="'+esc2(logo)+'" alt="">':'')+'<div><small style="color:'+(cover?'#fff':acc)+'">Table 4</small><h5>'+esc2(R.name)+'</h5></div></div><div class="ch"><i style="background:'+fill+';color:'+on+';border-color:'+fill+'">All</i><i style="border-color:'+acc+';color:'+(cover?'#fff':tx)+'">Desserts</i></div></div>'
      +'<div class="ds" style="background:'+card+';border-color:'+acc+'55"><span>Gulab Jamun<br><span style="color:'+acc+'">₹60</span></span><b style="background:'+fill+';color:'+on+'">Add</b></div><div class="cb" style="background:'+fill+';color:'+on+'">View cart · 1 item</div>'}

  function draw(box){
    var full=S.full;
    box.innerHTML='<h4>Your brand</h4><p class="sub">Guests see your logo and colours on the menu instead of ours. A small "Powered by DINEOS" line stays at the bottom.</p>'
     +(full?'':'<div class="lock"><b>Logo is free on every plan.</b> Brand colour, light or cream look, cover photo and the home-screen icon come with a paid plan.</div>')
     +'<div class="v33g"><div>'
     +'<div class="row"><span class="lab">Logo</span><div class="lg"><div class="lgb'+(S.badge?' badge':'')+'" id="v33lb">'+(S.logoUrl?'<img src="'+esc2(S.logoUrl)+'" alt="Logo">':'No logo yet')+'</div><div><button class="btn sm" id="v33lu" type="button">'+(S.logoUrl?'Change logo':'Upload logo')+'</button> '+(S.logoUrl?'<button class="btn ghost sm" id="v33lr" type="button">Remove</button>':'')+'<input type="file" id="v33lf" accept="image/png,image/jpeg,image/webp" hidden></div></div>'
     +'<label class="chk" style="margin-top:10px"><input type="checkbox" id="v33bd" '+(S.badge?'checked':'')+'>Show my logo on a white badge (helps dark logos)</label><p class="tip">Best: a square or wide PNG with a clear background, at least 300 pixels.</p></div>'
     +(full?'<div class="row"><span class="lab">Brand colour</span><div class="sw" id="v33sw">'+BrandLib.presets.map(function(c){return '<button type="button" data-c="'+c+'" style="background:'+c+'" aria-label="Colour '+c+'" class="'+(S.color===c?'on':'')+'"></button>'}).join('')+'<input type="color" id="v33cp" value="'+(S.color||'#d9b46a')+'" aria-label="Pick a colour"><button type="button" class="btn ghost sm" id="v33cr">DINEOS gold</button></div><p class="tip">Buttons, chips and highlights use this colour. Text colour is chosen automatically so it stays readable.</p></div>'
        +'<div class="row"><span class="lab">Look</span><div class="lk" id="v33lk">'+[['dark','Dark'],['light','Light'],['cream','Warm cream']].map(function(l){return '<button type="button" data-l="'+l[0]+'" class="'+(S.look===l[0]?'on':'')+'">'+l[1]+'</button>'}).join('')+'</div><p class="tip">Guests can still switch to dark or light in My account.</p></div>'
        +'<div class="row"><span class="lab">Cover photo (optional)</span><div class="lg"><div class="lgb" id="v33cb" style="width:140px;height:64px">'+(S.coverUrl?'<img src="'+esc2(S.coverUrl)+'" alt="Cover" style="object-fit:cover;width:100%;height:100%">':'No cover')+'</div><div><button class="btn sm" id="v33cu" type="button">'+(S.coverUrl?'Change cover':'Upload cover')+'</button> '+(S.coverUrl?'<button class="btn ghost sm" id="v33cx" type="button">Remove</button>':'')+'<input type="file" id="v33cf" accept="image/png,image/jpeg,image/webp" hidden></div></div></div>':'')
     +'<button class="btn" id="v33sv" type="button" style="width:100%;max-width:320px">Save brand</button>'
     +'</div><div><div class="v33pv" id="v33pv"></div><p class="tip" style="text-align:center;margin-top:8px">Preview of your guest menu</p></div></div>';
    preview();
    var f=q('#v33lf',box);q('#v33lu',box).onclick=function(){f.click()};
    f.onchange=async function(){var file=f.files[0];if(!file)return;try{var img=await fileImg(file),b=await makeLogo(img);S.logoBlob=b;S.logoUrl=URL.createObjectURL(b);S.logoImg=img;S.dirtyLogo=true;draw(box)}catch(e){toast(e.message,'bad')}};
    var rm=q('#v33lr',box);if(rm)rm.onclick=function(){S.logoUrl=null;S.logoBlob=null;S.logoImg=null;S.removeLogo=true;S.dirtyLogo=true;draw(box)};
    q('#v33bd',box).onchange=function(e){S.badge=e.target.checked;draw(box)};
    if(full){
      q('#v33sw',box).onclick=function(e){var b=e.target.closest('[data-c]');if(!b)return;S.color=b.dataset.c;draw(box)};
      q('#v33cp',box).oninput=function(e){S.color=e.target.value;preview();[].forEach.call(box.querySelectorAll('#v33sw [data-c]'),function(b){b.classList.toggle('on',b.dataset.c===S.color)})};
      q('#v33cr',box).onclick=function(){S.color=null;draw(box)};
      q('#v33lk',box).onclick=function(e){var b=e.target.closest('[data-l]');if(!b)return;S.look=b.dataset.l;draw(box)};
      var cf=q('#v33cf',box);q('#v33cu',box).onclick=function(){cf.click()};
      cf.onchange=async function(){var file=cf.files[0];if(!file)return;try{var img=await fileImg(file),b=await makeCover(img);S.coverBlob=b;S.coverUrl=URL.createObjectURL(b);S.removeCover=false;draw(box)}catch(e){toast(e.message,'bad')}};
      var cx=q('#v33cx',box);if(cx)cx.onclick=function(){S.coverUrl=null;S.coverBlob=null;S.removeCover=true;draw(box)}}
    q('#v33sv',box).onclick=function(){run(q('#v33sv',box),save)};
  }
  async function up(path,blob,type){var r=await DB.sb.storage.from('brand').upload(path,blob,{contentType:type,upsert:true,cacheControl:'3600'});if(r.error)throw new Error(r.error.message);return DB.sb.storage.from('brand').getPublicUrl(path).data.publicUrl+'?v='+Date.now()}
  async function save(){
    var upd={logo_badge:!!S.badge},id=R.id;
    if(S.removeLogo&&!S.logoBlob){upd.logo_url=null;try{await DB.sb.storage.from('brand').remove([id+'/logo.png',id+'/icon.png'])}catch(e){}}
    else if(S.logoBlob){upd.logo_url=await up(id+'/logo.png',S.logoBlob,'image/png')}
    if(S.full){
      upd.brand_color=S.color||null;upd.brand_look=S.look||'dark';
      if(S.coverBlob)upd.cover_url=await up(id+'/cover.jpg',S.coverBlob,'image/jpeg');else if(S.removeCover){upd.cover_url=null;try{await DB.sb.storage.from('brand').remove([id+'/cover.jpg'])}catch(e){}}
      /* home-screen icon: the logo centred on the brand colour */
      var img=S.logoImg;if(!img&&S.logoUrl&&!S.removeLogo){try{img=await loadImg(S.logoUrl,true)}catch(e){img=null}}
      if(img&&(S.logoUrl||S.logoBlob)){var ib=await makeIcon(img,S.color);if(ib)await up(id+'/icon.png',ib,'image/png')}}
    var r=await DB.sb.from('restaurants').update(upd).eq('id',id);if(r.error)throw new Error(r.error.message);
    Object.assign(R,upd);S.logoBlob=null;S.coverBlob=null;S.removeLogo=false;S.removeCover=false;S.logoImg=null;S.logoUrl=R.logo_url;S.coverUrl=R.cover_url;
    toast('Brand saved. Guests see it the next time they open your menu.','ok');draw(q('#v33box'))}

  var _r=vRest;
  vRest=function(){_r.apply(this,arguments);if(role!=='owner'||tab!=='rest')return;var v=q('#view');if(!v||v.querySelector('#v33box'))return;
    var box=document.createElement('div');box.id='v33box';box.className='panel v33';box.innerHTML='<p class="hint">Loading…</p>';
    var pg=v.querySelector(':scope>.pgh');v.insertBefore(box,pg?pg.nextSibling:v.firstChild);
    S={logoUrl:R.logo_url||null,coverUrl:R.cover_url||null,badge:!!R.logo_badge,color:R.brand_color||null,look:R.brand_look||'dark',full:true};
    Promise.resolve(DB.sb.rpc('brand_full',{rid:R.id})).then(function(r){S.full=r.error?true:r.data!==false}).catch(function(){}).then(function(){if(q('#v33box')===box)draw(box)})};
})();
