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
  st.textContent+='.v33 .thg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}.v33 .thc{border:2px solid var(--line2);border-radius:14px;background:none;padding:6px;color:var(--tx);text-align:left;cursor:pointer}.v33 .thc.on{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold)}.v33 .thc .sw2{height:54px;border-radius:9px;position:relative;overflow:hidden;border:1px solid rgba(128,128,128,.3)}.v33 .thc .sw2 i{position:absolute;left:8px;right:8px;bottom:7px;height:20px;border-radius:6px}.v33 .thc .sw2 b{position:absolute;top:7px;left:9px;width:26px;height:8px;border-radius:4px}.v33 .thc .sw2 u{position:absolute;top:6px;right:8px;width:11px;height:11px;border-radius:50%}.v33 .thc strong{display:block;font-size:.8rem;margin-top:6px}.v33 .thc small{display:block;font-size:.7rem;color:var(--mut)}'
   +'.v33 .cz{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;margin-top:12px}.v33 .cz label{font-size:.8rem;display:flex;flex-direction:column;gap:4px}.v33 .cz input[type=color]{width:100%;height:38px;padding:2px;border:1px solid var(--line2);border-radius:10px;background:none}.v33 .cz .full{grid-column:1/-1}';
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

  function curTheme(){if(!S.theme)return null;var t=S.theme==='custom'?S.custom:BrandLib.themeById(S.theme);return t?BrandLib.theme(t):null}
  function preview(){
    var el=q('#v33pv');if(!el)return;var T=curTheme(),look=S.look,col=S.color,d=col?BrandLib.derive(col,look):null,light=look!=='dark';
    var bg,tx,card,acc,fill,on,ff='Inter,system-ui,sans-serif',rc=12,rb=9,rp=99;
    if(T){bg=T.bg;tx=T.tx;card=T.card;acc=T.gold;fill=T.fill;on=T.on;ff=T.font.fb;rc=T.rad.c>20?18:T.rad.c;rb=T.rad.b>50?14:T.rad.b;rp=T.rad.p>50?99:T.rad.p}
    else{bg=look==='cream'?'#f6edd9':light?'#faf6ec':'#050505';tx=light?'#1d1a14':'#efe7d6';card=look==='cream'?'#fffaf0':light?'#fff':'#12100d';
      acc=d?(light?d.light.gold:d.dark.gold):(light?'#8f6a1c':'#d9b46a');fill=d?d.fill:'#d9b46a';on=d?d.on:'#1a1206'}
    var logo=S.logoUrl,cover=S.coverUrl&&S.full?S.coverUrl:null;
    el.style.background=bg;el.style.color=tx;el.style.fontFamily=ff;
    el.innerHTML='<div class="pt" style="'+(cover?'background-image:linear-gradient(rgba(8,6,3,.6),rgba(8,6,3,.82)),url('+cover+');color:#fff':'')+'"><div class="pn">'+(logo?'<img'+(S.badge?' class="badge"':'')+' src="'+esc2(logo)+'" alt="">':'')+'<div><small style="color:'+(cover?'#fff':acc)+'">Table 4</small><h5 style="font-family:'+(T?T.font.fs:'Cormorant Garamond,serif')+'">'+esc2(R.name)+'</h5></div></div><div class="ch"><i style="background:'+fill+';color:'+on+';border-color:'+fill+';border-radius:'+rp+'px">All</i><i style="border-color:'+acc+';color:'+(cover?'#fff':tx)+';border-radius:'+rp+'px">Desserts</i></div></div>'
      +'<div class="ds" style="background:'+card+';border-color:'+acc+'55;border-radius:'+rc+'px"><span>Gulab Jamun<br><span style="color:'+acc+'">₹60</span></span><b style="background:'+fill+';color:'+on+';border-radius:'+rb+'px">Add</b></div><div class="cb" style="background:'+fill+';color:'+on+';border-radius:'+rb+'px">View cart · 1 item</div>'}

  function draw(box){
    var full=S.full;
    box.innerHTML='<h4>Your brand</h4><p class="sub">Guests see your logo and your own theme on the menu instead of ours. A small "Powered by DINEOS" line stays at the bottom.</p>'
     +(full?'':'<div class="lock"><b>Logo is free on every plan.</b> Full themes (colours, fonts, corners), cover photo and the home-screen icon come with a paid plan.</div>')
     +'<div class="v33g"><div>'
     +'<div class="row"><span class="lab">Logo</span><div class="lg"><div class="lgb'+(S.badge?' badge':'')+'" id="v33lb">'+(S.logoUrl?'<img src="'+esc2(S.logoUrl)+'" alt="Logo">':'No logo yet')+'</div><div><button class="btn sm" id="v33lu" type="button">'+(S.logoUrl?'Change logo':'Upload logo')+'</button> '+(S.logoUrl?'<button class="btn ghost sm" id="v33lr" type="button">Remove</button>':'')+'<input type="file" id="v33lf" accept="image/png,image/jpeg,image/webp" hidden></div></div>'
     +'<label class="chk" style="margin-top:10px"><input type="checkbox" id="v33bd" '+(S.badge?'checked':'')+'>Show my logo on a white badge (helps dark logos)</label><p class="tip">Best: a square or wide PNG with a clear background, at least 300 pixels.</p></div>'
     +(full?'<div class="row"><span class="lab">Theme</span><div class="thg" id="v33th">'+BrandLib.themes.map(function(t){return '<button type="button" class="thc'+(S.theme===t.id?' on':'')+'" data-th="'+t.id+'"><div class="sw2" style="background:'+t.bg+'"><b style="background:'+t.text+';opacity:.7"></b><u style="background:'+t.accent+'"></u><i style="background:'+t.card+'"></i></div><strong>'+t.name+'</strong><small>'+t.tag+'</small></button>'}).join('')+'</div><p class="tip">'+(S.theme?'':(S.color?'You are using a simple colour now. Pick a theme to replace it. ':''))+'A theme changes colours, fonts and corners across your whole guest menu. Text colours are kept readable automatically.</p></div>'
        +'<div class="row"><button type="button" class="btn ghost sm" id="v33cz">'+(S.open?'Hide customise':'Customise it yourself')+'</button>'
        +(S.open?'<div class="cz"><label>Page background<input type="color" data-k="bg" value="'+S.custom.bg+'"></label><label>Cards<input type="color" data-k="card" value="'+S.custom.card+'"></label><label>Text<input type="color" data-k="text" value="'+S.custom.text+'"></label><label>Buttons and highlights<input type="color" data-k="accent" value="'+S.custom.accent+'"></label>'
          +'<div class="full"><span class="lab">Font</span><div class="lk" id="v33fo">'+Object.keys(BrandLib.fonts).map(function(k){return '<button type="button" data-f="'+k+'" class="'+(S.custom.font===k?'on':'')+'">'+BrandLib.fonts[k].name+'</button>'}).join('')+'</div></div>'
          +'<div class="full"><span class="lab">Corners</span><div class="lk" id="v33ra">'+[['sharp','Sharp'],['rounded','Rounded'],['round','Very round']].map(function(l){return '<button type="button" data-r="'+l[0]+'" class="'+(S.custom.radius===l[0]?'on':'')+'">'+l[1]+'</button>'}).join('')+'</div></div></div>':'')+'</div>'
        +''
        +'<div class="row"><span class="lab">Cover photo (optional)</span><div class="lg"><div class="lgb" id="v33cb" style="width:140px;height:64px">'+(S.coverUrl?'<img src="'+esc2(S.coverUrl)+'" alt="Cover" style="object-fit:cover;width:100%;height:100%">':'No cover')+'</div><div><button class="btn sm" id="v33cu" type="button">'+(S.coverUrl?'Change cover':'Upload cover')+'</button> '+(S.coverUrl?'<button class="btn ghost sm" id="v33cx" type="button">Remove</button>':'')+'<input type="file" id="v33cf" accept="image/png,image/jpeg,image/webp" hidden></div></div></div>':'')
     +'<div class="row"><span class="lab">Follow-us buttons for guests</span><p class="tip" style="margin:0 0 8px">Shown at the bottom of your menu and after a guest finishes their order. Leave any blank to hide it. Your Google review link is in the settings below.</p><label class="lab2" for="v33ig" style="display:block;font-size:.84rem;margin:6px 0 4px">Instagram link</label><input id="v33ig" inputmode="url" placeholder="https://instagram.com/yourcafe" value="'+esc2(S.ig||'')+'"><label class="lab2" for="v33wa" style="display:block;font-size:.84rem;margin:10px 0 4px">WhatsApp number (10 digits)</label><input id="v33wa" inputmode="numeric" maxlength="13" placeholder="9876543210" value="'+esc2(S.wa||'')+'"><label class="lab2" for="v33mp" style="display:block;font-size:.84rem;margin:10px 0 4px">Google Maps link</label><input id="v33mp" inputmode="url" placeholder="https://maps.app.goo.gl/..." value="'+esc2(S.maps||'')+'"></div>'
     +(full?'<div class="row"><span class="lab">Offer strip on your menu</span><p class="tip" style="margin:0 0 8px">One line at the top of the menu, like "Diwali special: 10% off desserts". Guests can close it.</p><input id="v33bn" maxlength="120" placeholder="Happy hour 4 to 6 pm: free dessert with every main" value="'+esc2(S.banner||'')+'"><label class="lab2" for="v33bu" style="display:block;font-size:.84rem;margin:10px 0 4px">Show until (optional)</label><input id="v33bu" type="date" value="'+esc2(S.until||'')+'"><p class="tip">Leave the line empty to switch it off.</p></div>':'')
     
     +'<div class="row"><span class="lab">On your bills and printed cards</span><label class="lab2" for="v33ft" style="display:block;font-size:.84rem;margin:6px 0 4px">Line at the bottom of the bill</label><input id="v33ft" maxlength="140" placeholder="Thank you! See you again." value="'+esc2(S.footer||'')+'"><label class="lab2" for="v33fl" style="display:block;font-size:.84rem;margin:10px 0 4px">Instagram, website or Google page link (optional)</label><input id="v33fl" inputmode="url" placeholder="https://instagram.com/yourcafe" value="'+esc2(S.follow||'')+'"><p class="tip">Your logo and colour are printed on bills and table QR cards automatically.</p></div>'
     +'<button class="btn" id="v33sv" type="button" style="width:100%;max-width:320px">Save brand</button>'
     +'</div><div><div class="v33pv" id="v33pv"></div><p class="tip" style="text-align:center;margin-top:8px">Preview of your guest menu</p></div></div>';
    preview();
    var f=q('#v33lf',box);q('#v33lu',box).onclick=function(){f.click()};
    f.onchange=async function(){var file=f.files[0];if(!file)return;try{var img=await fileImg(file),b=await makeLogo(img);S.logoBlob=b;S.logoUrl=URL.createObjectURL(b);S.logoImg=img;S.dirtyLogo=true;draw(box)}catch(e){toast(e.message,'bad')}};
    var rm=q('#v33lr',box);if(rm)rm.onclick=function(){S.logoUrl=null;S.logoBlob=null;S.logoImg=null;S.removeLogo=true;S.dirtyLogo=true;draw(box)};
    q('#v33bd',box).onchange=function(e){S.badge=e.target.checked;draw(box)};
    if(full){
      q('#v33th',box).onclick=function(e){var b=e.target.closest('[data-th]');if(!b)return;var t=BrandLib.themeById(b.dataset.th);S.theme=t.id;S.custom={bg:t.bg,card:t.card,text:t.text,accent:t.accent,font:t.font,radius:t.radius};draw(box)};
      q('#v33cz',box).onclick=function(){S.open=!S.open;draw(box)};
      [].forEach.call(box.querySelectorAll('.cz input[type=color]'),function(i){i.oninput=function(){S.custom[i.dataset.k]=i.value;S.theme='custom';preview();[].forEach.call(box.querySelectorAll('.thc'),function(b){b.classList.remove('on')})}});
      var fo=q('#v33fo',box);if(fo)fo.onclick=function(e){var b=e.target.closest('[data-f]');if(!b)return;S.custom.font=b.dataset.f;S.theme='custom';draw(box)};
      var ra=q('#v33ra',box);if(ra)ra.onclick=function(e){var b=e.target.closest('[data-r]');if(!b)return;S.custom.radius=b.dataset.r;S.theme='custom';draw(box)};
      var cf=q('#v33cf',box);q('#v33cu',box).onclick=function(){cf.click()};
      cf.onchange=async function(){var file=cf.files[0];if(!file)return;try{var img=await fileImg(file),b=await makeCover(img);S.coverBlob=b;S.coverUrl=URL.createObjectURL(b);S.removeCover=false;draw(box)}catch(e){toast(e.message,'bad')}};
      var cx=q('#v33cx',box);if(cx)cx.onclick=function(){S.coverUrl=null;S.coverBlob=null;S.removeCover=true;draw(box)}}
    q('#v33sv',box).onclick=function(){run(q('#v33sv',box),save)};
  }
  async function up(path,blob,type){var r=await DB.sb.storage.from('brand').upload(path,blob,{contentType:type,upsert:true,cacheControl:'3600'});if(r.error)throw new Error(r.error.message);return DB.sb.storage.from('brand').getPublicUrl(path).data.publicUrl+'?v='+Date.now()}
  async function save(){
    var upd={logo_badge:!!S.badge},id=R.id;
    var ft=(q('#v33ft')||{}).value,fl=(q('#v33fl')||{}).value;if(ft!=null){upd.bill_footer=ft.trim()||null}
    if(fl!=null){fl=fl.trim();if(fl&&!/^https?:\/\//i.test(fl))fl='https://'+fl;if(fl&&!/^https:\/\/[^\s\/<>"]+\.[^\s\/<>"]+(\/[^\s<>"]*)?$/.test(fl))throw new Error('Link must start with https://');upd.follow_url=fl||null}
    var ig=(q('#v33ig')||{}).value,wa=(q('#v33wa')||{}).value,mp=(q('#v33mp')||{}).value;
    var okU=function(u,n){u=(u||'').trim();if(!u)return null;if(!/^https?:\/\//i.test(u))u='https://'+u;if(!/^https:\/\/[^\s\/<>"]+\.[^\s\/<>"]+(\/[^\s<>"]*)?$/.test(u))throw new Error(n+' link must start with https://');return u};
    if(ig!=null)upd.ig_url=okU(ig,'Instagram');if(mp!=null)upd.maps_url=okU(mp,'Maps');
    if(wa!=null){wa=wa.replace(/[^0-9]/g,'');if(wa&&!/^[0-9]{10,13}$/.test(wa))throw new Error('WhatsApp number must be 10 digits');upd.wa_number=wa||null}
    if(S.full){var bn=(q('#v33bn')||{}).value,bu=(q('#v33bu')||{}).value;if(bn!=null){upd.banner_text=bn.trim()||null;upd.banner_until=bn.trim()&&bu?bu:null}}
    if(S.removeLogo&&!S.logoBlob){upd.logo_url=null;try{await DB.sb.storage.from('brand').remove([id+'/logo.png',id+'/icon.png'])}catch(e){}}
    else if(S.logoBlob){upd.logo_url=await up(id+'/logo.png',S.logoBlob,'image/png')}
    if(S.full){
      var T=curTheme();upd.brand_theme=S.theme||null;upd.brand_custom=S.theme==='custom'?S.custom:null;
      if(T){upd.brand_color=T.fill;upd.brand_look=T.light?'light':'dark'}else{upd.brand_color=S.color||null;upd.brand_look=S.look||'dark'}
      if(S.coverBlob)upd.cover_url=await up(id+'/cover.jpg',S.coverBlob,'image/jpeg');else if(S.removeCover){upd.cover_url=null;try{await DB.sb.storage.from('brand').remove([id+'/cover.jpg'])}catch(e){}}
      /* home-screen icon: the logo centred on the brand colour */
      var img=S.logoImg;if(!img&&S.logoUrl&&!S.removeLogo){try{img=await loadImg(S.logoUrl,true)}catch(e){img=null}}
      if(img&&(S.logoUrl||S.logoBlob)){var ib=await makeIcon(img,(curTheme()||{}).fill||S.color);if(ib)await up(id+'/icon.png',ib,'image/png')}}
    var r=await DB.sb.from('restaurants').update(upd).eq('id',id);if(r.error)throw new Error(r.error.message);
    Object.assign(R,upd);S.logoBlob=null;S.coverBlob=null;S.removeLogo=false;S.removeCover=false;S.logoImg=null;S.logoUrl=R.logo_url;S.coverUrl=R.cover_url;
    toast('Brand saved. Guests see it the next time they open your menu.','ok');draw(q('#v33box'))}

  var _r=vRest;
  vRest=function(){_r.apply(this,arguments);if(role!=='owner'||tab!=='rest')return;var v=q('#view');if(!v||v.querySelector('#v33box'))return;
    var box=document.createElement('div');box.id='v33box';box.className='panel v33';box.innerHTML='<p class="hint">Loading…</p>';
    var pg=v.querySelector(':scope>.pgh');v.insertBefore(box,pg?pg.nextSibling:v.firstChild);
    S={theme:R.brand_theme||null,custom:Object.assign({bg:'#0e0d0b',card:'#1a1815',text:'#efe7d6',accent:'#d9b46a',font:'classic',radius:'rounded'},R.brand_custom||{}),open:R.brand_theme==='custom',logoUrl:R.logo_url||null,coverUrl:R.cover_url||null,badge:!!R.logo_badge,color:R.brand_color||null,look:R.brand_look||'dark',footer:R.bill_footer||'',ig:R.ig_url||'',wa:R.wa_number||'',maps:R.maps_url||'',banner:R.banner_text||'',until:R.banner_until||'',follow:R.follow_url||'',full:true};
    Promise.resolve(DB.sb.rpc('brand_full',{rid:R.id})).then(function(r){S.full=r.error?true:r.data!==false}).catch(function(){}).then(function(){if(q('#v33box')===box)draw(box)})};
})();
