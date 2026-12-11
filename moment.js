/* DINEOS photo moments: guest takes a photo, picks a filter and frame, shares it to Instagram.
   The picture is built on the phone. Nothing is uploaded. */
(function(){
  if(typeof slug==='undefined')return;
  var FILTERS=[
    {id:'orig',n:'Original',b:1,c:1,s:1,t:[0,0,0],v:0,l:0},
    {id:'warm',n:'Warm',b:1.04,c:1.06,s:1.15,t:[12,5,-10],v:.12,l:0},
    {id:'gold',n:'Golden',b:1.05,c:1.12,s:1.25,t:[20,9,-16],v:.28,l:0},
    {id:'vivid',n:'Vivid',b:1.03,c:1.14,s:1.5,t:[0,0,0],v:.1,l:0},
    {id:'fresh',n:'Fresh',b:1.07,c:1.05,s:1.2,t:[-5,4,7],v:.08,l:0},
    {id:'fade',n:'Fade',b:1.08,c:.88,s:.85,t:[4,2,0],v:.1,l:16},
    {id:'noir',n:'Noir',b:1,c:1.28,s:0,t:[0,0,0],v:.34,l:0}];
  var FRAMES=[{id:'gold',n:'Gold'},{id:'polaroid',n:'Polaroid'},{id:'story',n:'Story bar'},{id:'min',n:'Minimal'}];
  var FORMATS=[{id:'post',n:'Post',r:5/4},{id:'story',n:'Story',r:16/9},{id:'sq',n:'Square',r:1}];
  var st={src:null,f:'warm',fr:'gold',fm:'post',dish:'',msg:'',handle:true},logo=null,aud=null,busy=false;

  /* ---------- sound ---------- */
  function soundOn(){try{return localStorage.getItem('dineos-sound')!=='off'}catch(e){return true}}
  function ac(){try{aud=aud||new (window.AudioContext||window.webkitAudioContext)();if(aud.state==='suspended')aud.resume()}catch(e){}return aud}
  function click(t,f,d,g){var a=ac();if(!a)return;var n=Math.floor(a.sampleRate*d),buf=a.createBuffer(1,n,a.sampleRate),x=buf.getChannelData(0);
    for(var i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
    var s=a.createBufferSource();s.buffer=buf;var bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=.9;var gn=a.createGain();gn.gain.value=g;
    s.connect(bp);bp.connect(gn);gn.connect(a.destination);s.start(a.currentTime+t)}
  function shutter(){if(!soundOn())return;click(0,3200,.045,.9);click(.075,1800,.06,.7)}
  function tick(){if(!soundOn())return;click(0,4200,.018,.35)}

  /* ---------- helpers ---------- */
  function R(){return (M&&M.restaurant)||{}}
  function enabled(){var r=R();return !!M&&r.moments_on!==false}
  function handle(){var h=(R().insta||'').replace(/^@/,'');return h}
  function tags(){return (R().tags||'').trim()}
  function fonts(){var cs=getComputedStyle(document.documentElement);return{d:(cs.getPropertyValue('--fd')||'Georgia,serif').trim()||'Georgia,serif',b:(cs.getPropertyValue('--fb')||'system-ui,sans-serif').trim()||'system-ui,sans-serif'}}
  function dims(fm,W){var f=FORMATS.find(function(x){return x.id===fm}),H=Math.round(W*f.r);return{W:W,H:H}}
  function fit(ctx,txt,maxW,size,font,wt){var s=size;do{ctx.font=(wt||'')+' '+s+'px '+font;if(ctx.measureText(txt).width<=maxW||s<=10)break;s-=2}while(true);return s}
  function cover(img,ctx,x,y,w,h){var r=Math.max(w/img.width,h/img.height),sw=w/r,sh=h/r;ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h)}
  function applyFilter(ctx,x,y,W,H,f){if(f.id==='orig')return;var im=ctx.getImageData(x,y,W,H),d=im.data,cx=W/2,cy=H/2,md=cx*cx+cy*cy,t=f.t;
    for(var j=0,p=0;j<H;j++){for(var i=0;i<W;i++,p+=4){var r=d[p]*f.b,g=d[p+1]*f.b,b=d[p+2]*f.b;
      r=(r-128)*f.c+128;g=(g-128)*f.c+128;b=(b-128)*f.c+128;var l=.299*r+.587*g+.114*b;r=l+(r-l)*f.s+t[0];g=l+(g-l)*f.s+t[1];b=l+(b-l)*f.s+t[2];
      if(f.l){var k=1-f.l/255;r=r*k+f.l;g=g*k+f.l;b=b*k+f.l}
      if(f.v){var dx=i-cx,dy=j-cy,q=(dx*dx+dy*dy)/md,m=1-f.v*q*1.15;r*=m;g*=m;b*=m}
      d[p]=r<0?0:r>255?255:r;d[p+1]=g<0?0:g>255?255:g;d[p+2]=b<0?0:b>255?255:b}}
    ctx.putImageData(im,x,y)}
  function pill(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
  function mark(ctx,W,H,dark){if(!logo||!logo.complete||!logo.naturalWidth)return;var h=W*.05,w=h*logo.naturalWidth/logo.naturalHeight;ctx.save();ctx.globalAlpha=.85;ctx.drawImage(logo,W-w-W*.04,H-h-W*.04,w,h);ctx.restore()}

  /* ---------- the picture ---------- */
  function draw(cv,W,filter,frame,fm,o){
    var D=dims(fm,W),H=D.H,ctx=cv.getContext('2d'),F=fonts();cv.width=W;cv.height=H;
    var name=R().name||'',dish=(o.dish||'').trim(),msg=(o.msg||'').trim(),hd=o.handle&&handle()?'@'+handle():'';
    var gold=ctx.createLinearGradient(0,0,W,H);gold.addColorStop(0,'#f6dc9c');gold.addColorStop(.5,'#c99a45');gold.addColorStop(1,'#f0cf86');
    var px=0,py=0,pw=W,ph=H;
    if(frame==='polaroid'){ctx.fillStyle='#faf6ec';ctx.fillRect(0,0,W,H);var m=W*.055;px=m;py=m;pw=W-2*m;ph=H-m-W*(fm==='story'?.26:.24)}
    var src=st.src;ctx.save();ctx.beginPath();ctx.rect(px,py,pw,ph);ctx.clip();cover(src,ctx,px,py,pw,ph);ctx.restore();
    applyFilter(ctx,Math.round(px),Math.round(py),Math.round(pw),Math.round(ph),filter);
    if(frame==='gold'){
      var bw=W*.026;ctx.strokeStyle=gold;ctx.lineWidth=bw;ctx.strokeRect(bw/2,bw/2,W-bw,H-bw);ctx.strokeStyle='rgba(246,220,156,.55)';ctx.lineWidth=Math.max(1.5,W*.002);ctx.strokeRect(bw*1.9,bw*1.9,W-bw*3.8,H-bw*3.8);
      var lab=(dish||name).toUpperCase(),fs=fit(ctx,lab,W*.62,W*.05,F.d,'600');ctx.font='600 '+fs+'px '+F.d;var tw=ctx.measureText(lab).width,ph2=fs*1.9,pwid=tw+fs*2.4,py2=H-bw*2.6-ph2-(hd?fs*.9:0);
      ctx.fillStyle='rgba(6,6,6,.78)';pill(ctx,(W-pwid)/2,py2,pwid,ph2,ph2/2);ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle='#f6dc9c';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lab,W/2,py2+ph2/2+1);
      ctx.font='500 '+(W*.032)+'px '+F.b;ctx.fillStyle='rgba(255,255,255,.95)';ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=8;
      var sub=(dish?name:'')+(hd?(dish?'  ·  ':'')+hd:'');if(sub)ctx.fillText(sub,W/2,py2+ph2+W*.04);ctx.shadowBlur=0;
      if(msg){ctx.font='italic 500 '+(W*.045)+'px '+F.d;ctx.fillStyle='#fff';ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=12;ctx.fillText(msg,W/2,bw*3.2+W*.03);ctx.shadowBlur=0}
    }
    else if(frame==='polaroid'){
      var cy=py+ph+W*(fm==='story'?.05:.045);ctx.textAlign='center';ctx.textBaseline='alphabetic';
      var t1=dish||name,fs1=fit(ctx,t1,W*.8,W*.062,'Georgia,"Times New Roman",serif','italic');ctx.font='italic '+fs1+'px Georgia,"Times New Roman",serif';ctx.fillStyle='#2a2216';ctx.fillText(t1,W/2,cy+fs1);
      var t2=(dish?name:'')+(hd?(dish?'  ·  ':'')+hd:'');ctx.font='500 '+(W*.03)+'px '+F.b;ctx.fillStyle='#8a6a2a';if(t2)ctx.fillText(t2,W/2,cy+fs1+W*.05);
      if(msg){ctx.font='italic '+(W*.038)+'px Georgia,serif';ctx.fillStyle='#5b4a2a';ctx.fillText(msg,W/2,cy+fs1+W*(t2?.105:.06))}
      mark(ctx,W,H,true);
    }
    else if(frame==='story'){
      var bh=H*(fm==='story'?.26:.34),g=ctx.createLinearGradient(0,H-bh,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.45,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,.9)');ctx.fillStyle=g;ctx.fillRect(0,H-bh,W,bh);
      ctx.textAlign='left';ctx.textBaseline='alphabetic';var x0=W*.07,y=H-W*.12;
      if(hd){ctx.font='500 '+(W*.034)+'px '+F.b;ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillText(hd,x0,y);y-=W*.075}
      if(dish){var fd=fit(ctx,dish,W*.7,W*.058,'Georgia,serif','italic');ctx.font='italic '+fd+'px Georgia,serif';ctx.fillStyle='#f0cf86';ctx.fillText(dish,x0,y);y-=fd*1.25}
      var fn=fit(ctx,name.toUpperCase(),W*.8,W*.085,F.d,'600');ctx.font='600 '+fn+'px '+F.d;ctx.fillStyle='#fff';ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=10;ctx.fillText(name.toUpperCase(),x0,y);ctx.shadowBlur=0;y-=fn*1.35;
      ctx.font='600 '+(W*.032)+'px '+F.b;ctx.fillStyle=gold;ctx.fillText('DINING AT',x0,y);
      if(msg){ctx.textAlign='center';ctx.font='italic 500 '+(W*.05)+'px '+F.d;ctx.fillStyle='#fff';ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=14;ctx.fillText(msg,W/2,W*.12);ctx.shadowBlur=0}
      mark(ctx,W,H);
    }
    else{
      ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=12;var x1=W*.05,y1=H-W*.07;
      if(hd){ctx.font='500 '+(W*.03)+'px '+F.b;ctx.fillStyle='rgba(255,255,255,.92)';ctx.fillText(hd,x1,y1);y1-=W*.052}
      var t3=dish?dish+'  ·  '+name:name,f3=fit(ctx,t3,W*.62,W*.045,F.d,'600');ctx.font='600 '+f3+'px '+F.d;ctx.fillStyle='#fff';ctx.fillText(t3,x1,y1);ctx.shadowBlur=0;
      if(msg){ctx.textAlign='center';ctx.font='italic 500 '+(W*.05)+'px '+F.d;ctx.fillStyle='#fff';ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=14;ctx.fillText(msg,W/2,W*.11);ctx.shadowBlur=0}
      mark(ctx,W,H);
    }
    if(frame==='gold')mark(ctx,W,H);
  }
  function filterById(id){return FILTERS.find(function(f){return f.id===id})}

  /* ---------- load a photo ---------- */
  async function loadFile(file){
    var bmp=null;try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){}
    if(!bmp){bmp=await new Promise(function(ok,no){var u=URL.createObjectURL(file),m=new Image();m.onload=function(){ok(m)};m.onerror=function(){no(new Error('That file is not a picture.'))};m.src=u})}
    var k=Math.min(1,1700/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return c}

  /* ---------- styles ---------- */
  var css=document.createElement('style');css.textContent=
  '#mm .mmc{margin:16px 0;padding:18px;border:1px solid var(--gold);border-radius:14px;background:linear-gradient(135deg,rgba(217,180,106,.14),rgba(217,180,106,.03));display:flex;gap:14px;align-items:center}'
  +'#mm .mmi{flex:none;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--gold);font-size:1.5rem;box-shadow:0 0 24px rgba(217,180,106,.25)}'
  +'#mm b{display:block;color:var(--gold-hi);font-weight:600;margin-bottom:2px}#mm p{margin:0 0 10px;font-size:.82rem;color:var(--mut);line-height:1.45}'
  +'#mm .mmb{display:inline-block;padding:10px 16px;background:linear-gradient(135deg,#f6dc9c,#b98a3a);color:#1a1205;border:0;border-radius:2px;font:700 .72rem var(--fb);letter-spacing:.14em;text-transform:uppercase;cursor:pointer;min-height:44px}'
  +'#mm .mml{background:none;border:0;color:var(--gold);text-decoration:underline;font:500 .78rem var(--fb);margin-left:12px;cursor:pointer;padding:8px 0}'
  +'.mmo{position:fixed;inset:0;z-index:120;background:#070707;color:#f4efe2;display:flex;flex-direction:column;font-family:system-ui,sans-serif;animation:mmin .3s ease}@keyframes mmin{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}'
  +'.mmo *{box-sizing:border-box}.mmh{display:flex;justify-content:space-between;align-items:center;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 8px}.mmh b{letter-spacing:.2em;font-size:.72rem;color:#d9b46a;text-transform:uppercase}.mmh button{background:none;border:0;color:#d9b46a;font-size:.85rem;text-decoration:underline;padding:8px;cursor:pointer}'
  +'.mmv{flex:1;min-height:0;display:grid;place-items:center;padding:4px 14px;position:relative;overflow:hidden}.mmv canvas{border-radius:4px;box-shadow:0 10px 40px rgba(0,0,0,.7);animation:mmpop .35s cubic-bezier(.2,.8,.2,1)}@keyframes mmpop{from{transform:scale(.94);opacity:.4}to{transform:none;opacity:1}}'
  +'.mmfl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.mmfl.go{animation:mmfl .35s ease-out}@keyframes mmfl{from{opacity:.9}to{opacity:0}}'
  +'.mmp{background:#0d0d0d;border-top:1px solid #2a2418;padding:10px 12px calc(12px + env(safe-area-inset-bottom,0px));max-height:46vh;overflow:auto}'
  +'.mmr{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:none}.mmr::-webkit-scrollbar{display:none}'
  +'.mmt{flex:none;width:62px;text-align:center;background:none;border:0;color:#a89a78;font:500 .62rem system-ui,sans-serif;cursor:pointer;padding:0}.mmt canvas{display:block;width:62px;height:62px;object-fit:cover;border-radius:8px;border:2px solid transparent;margin-bottom:4px}.mmt.on{color:#f6dc9c}.mmt.on canvas{border-color:#d9b46a}'
  +'.mmq{flex:none;padding:9px 14px;border-radius:20px;border:1px solid #3a3220;background:none;color:#cbbd98;font:600 .74rem system-ui,sans-serif;cursor:pointer;min-height:38px}.mmq.on{background:#d9b46a;color:#150f03;border-color:#d9b46a}'
  +'.mmi2{display:flex;gap:8px;margin:4px 0 8px}.mmi2 input{flex:1;min-width:0;padding:11px 12px;background:#161410;border:1px solid #3a3220;color:#f4efe2;border-radius:8px;font:500 .85rem system-ui,sans-serif}.mmi2 input::placeholder{color:#7d7258}'
  +'.mma{display:flex;gap:10px;margin-top:6px}.mma button{flex:1;padding:14px;border-radius:3px;border:1px solid #d9b46a;background:none;color:#f6dc9c;font:700 .75rem system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;min-height:48px}.mma .pr{background:linear-gradient(135deg,#f6dc9c,#b98a3a);color:#1a1205;border-color:transparent;flex:1.6}'
  +'.mmk{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:#d9b46a;color:#150f03;padding:10px 16px;border-radius:24px;font:600 .8rem system-ui,sans-serif;max-width:88%;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.5)}'
  +'.mml2{font:700 .62rem system-ui,sans-serif;letter-spacing:.14em;color:#8a7c5a;text-transform:uppercase;margin:6px 2px 2px}'
  +'@media (prefers-reduced-motion:reduce){.mmo,.mmv canvas{animation:none}.mmfl.go{animation:none}}';
  document.head.appendChild(css);

  /* ---------- card on the tracking screen ---------- */
  function inject(){
    if(!enabled())return;var fb=document.getElementById('fbk'),host=null,before=null;
    if(fb){host=fb.parentNode;before=fb}else{var pg=typeof tab!=='undefined'&&tab==='me'&&typeof acct!=='undefined'&&acct.bill==null?document.querySelector('#pane .pg'):null;if(pg){host=pg;before=pg.firstChild}}
    var cur=document.getElementById('mm');if(cur&&host&&cur.parentNode===host)return;if(cur&&!host)cur.remove();if(!host)return;if(cur)cur.remove();
    var d=document.createElement('div');d.id='mm';
    d.innerHTML='<div class="mmc"><div class="mmi" aria-hidden="true">📸</div><div style="min-width:0"><b>Capture your moment</b><p>Snap your table, pick a filter and a frame, then share it on Instagram.</p><button class="mmb" id="mmcam" type="button">Open camera</button><button class="mml" id="mmgal" type="button">Choose from gallery</button></div></div>'
      +'<input id="mmf1" type="file" accept="image/*" capture="environment" hidden><input id="mmf2" type="file" accept="image/*" hidden>';
    host.insertBefore(d,before);
    document.getElementById('mmcam').onclick=function(){ac();tick();document.getElementById('mmf1').click()};
    document.getElementById('mmgal').onclick=function(){ac();tick();document.getElementById('mmf2').click()};
    ['mmf1','mmf2'].forEach(function(id){document.getElementById(id).onchange=function(e){var f=e.target.files&&e.target.files[0];e.target.value='';if(f)start(f)}})}
  var mo=new MutationObserver(function(){inject()});
  function boot(){mo.observe(document.body,{childList:true,subtree:true});inject()}
  if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);

  /* ---------- editor ---------- */
  async function start(file){
    if(busy)return;busy=true;var src;
    try{src=await loadFile(file)}catch(e){busy=false;alert(e.message||'Could not open that picture.');return}
    busy=false;st.src=src;st.dish=st.dish||'';
    if(!logo){logo=new Image();logo.src='emblem.webp'}
    var o=document.createElement('div');o.className='mmo';o.setAttribute('role','dialog');o.setAttribute('aria-label','Photo editor');
    var dishes=((M&&M.items)||[]).slice(0,60).map(function(i){return '<option value="'+esc(i.name)+'"></option>'}).join('');
    o.innerHTML='<div class="mmh"><button id="mmx" type="button">Close</button><b>Your moment</b><span style="width:56px"></span></div>'
     +'<div class="mmv"><canvas id="mmcv"></canvas><div class="mmfl" id="mmfl"></div></div>'
     +'<div class="mmp"><div class="mml2">Filter</div><div class="mmr" id="mmfs"></div>'
     +'<div class="mml2">Frame</div><div class="mmr" id="mmfr">'+FRAMES.map(function(f){return '<button class="mmq" data-fr="'+f.id+'" type="button">'+f.n+'</button>'}).join('')+'</div>'
     +'<div class="mml2">Size</div><div class="mmr" id="mmfm">'+FORMATS.map(function(f){return '<button class="mmq" data-fm="'+f.id+'" type="button">'+f.n+'</button>'}).join('')+(handle()?'<button class="mmq" id="mmhd" type="button">@'+esc(handle())+'</button>':'')+'</div>'
     +'<div class="mmi2"><input id="mmd" list="mmdl" maxlength="40" placeholder="Dish name (optional)" value="'+esc(st.dish)+'"><datalist id="mmdl">'+dishes+'</datalist><input id="mmm" maxlength="32" placeholder="Say something (optional)" value="'+esc(st.msg)+'"></div>'
     +'<div class="mma"><button id="mmsv" type="button">Save</button><button class="pr" id="mmsh" type="button">Share</button></div></div>';
    document.body.appendChild(o);var prevOv=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
    var cv=o.querySelector('#mmcv'),pend=false;
    function paint(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;draw(cv,Math.round(Math.min(560,Math.max(300,innerWidth*1.2))),filterById(st.f),st.fr,st.fm,st);fitCv()})}
    function fitCv(){var box=cv.parentNode,aw=box.clientWidth-28,ah=box.clientHeight-8,r=cv.width/cv.height,w=Math.min(aw,ah*r);cv.style.width=Math.max(120,w)+'px';cv.style.height=Math.max(120,w/r)+'px'}
    addEventListener('resize',fitCv);
    function marks(){o.querySelectorAll('[data-fr]').forEach(function(b){b.classList.toggle('on',b.dataset.fr===st.fr)});o.querySelectorAll('[data-fm]').forEach(function(b){b.classList.toggle('on',b.dataset.fm===st.fm)});
      o.querySelectorAll('.mmt').forEach(function(b){b.classList.toggle('on',b.dataset.f===st.f)});var h=o.querySelector('#mmhd');if(h)h.classList.toggle('on',st.handle)}
    /* filter tiles */
    var fs=o.querySelector('#mmfs');FILTERS.forEach(function(f){var b=document.createElement('button');b.type='button';b.className='mmt';b.dataset.f=f.id;var c=document.createElement('canvas'),s=124,k=Math.max(s/src.width,s/src.height);c.width=s;c.height=s;var x=c.getContext('2d');cover(src,x,0,0,s,s);applyFilter(x,0,0,s,s,f);b.appendChild(c);b.appendChild(document.createTextNode(f.n));
      b.onclick=function(){st.f=f.id;tick();marks();paint()};fs.appendChild(b)});
    o.querySelectorAll('[data-fr]').forEach(function(b){b.onclick=function(){st.fr=b.dataset.fr;tick();marks();paint()}});
    o.querySelectorAll('[data-fm]').forEach(function(b){b.onclick=function(){st.fm=b.dataset.fm;tick();marks();paint()}});
    var hd=o.querySelector('#mmhd');if(hd)hd.onclick=function(){st.handle=!st.handle;tick();marks();paint()};
    o.querySelector('#mmd').oninput=function(e){st.dish=e.target.value;paint()};o.querySelector('#mmm').oninput=function(e){st.msg=e.target.value;paint()};
    function close(){o.remove();document.documentElement.style.overflow=prevOv;removeEventListener('resize',fitCv)}
    o.querySelector('#mmx').onclick=close;
    function note(t){var k=document.createElement('div');k.className='mmk';k.textContent=t;o.querySelector('.mmv').appendChild(k);setTimeout(function(){k.remove()},3400)}
    function caption(){var r=R(),d=(st.dish||'').trim(),L=[(d?d+' at ':'Dining at ')+(r.name||'')+' 🍽'];if(st.handle&&handle())L.push('@'+handle());if(tags())L.push(tags());return L.join('\n')}
    function copy(t){try{navigator.clipboard&&navigator.clipboard.writeText(t).catch(function(){})}catch(e){}}
    function blob(){return new Promise(function(ok){var c=document.createElement('canvas');draw(c,1080,filterById(st.f),st.fr,st.fm,st);c.toBlob(ok,'image/jpeg',.92)})}
    function log(k){try{DB.sb.rpc('log_moment',{p_slug:slug,p_kind:k}).then(function(){},function(){})}catch(e){}}
    function download(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(slug||'moment')+'-moment.jpg';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},1500)}
    o.querySelector('#mmsv').onclick=async function(){var b=await blob();if(!b)return;shutter();copy(caption());download(b);log('save');note('Saved. Caption copied, paste it on Instagram.')};
    o.querySelector('#mmsh').onclick=async function(){var b=await blob();if(!b)return;shutter();var f=new File([b],(slug||'moment')+'-moment.jpg',{type:'image/jpeg'}),cap=caption();copy(cap);
      try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:cap,title:R().name||'My moment'});log('share');note('Shared! Your caption is copied. Paste it if Instagram asks.');return}}
      catch(e){if(e&&e.name==='AbortError')return}
      download(b);log('save');note('Saved to your phone. Open Instagram, pick it from your gallery and paste the caption.')};
    marks();paint();var fl=o.querySelector('#mmfl');fl.classList.add('go');shutter();
    var pr=o.querySelector('.mmp');pr.scrollTop=0}
})();
