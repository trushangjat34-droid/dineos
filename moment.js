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
    {id:'noir',n:'Noir',b:1,c:1.28,s:0,t:[0,0,0],v:.34,l:0},
    {id:'bright',n:'Bright',b:1.13,c:.96,s:1.12,t:[3,3,3],v:0,l:6},
    {id:'cinema',n:'Cinema',b:1.02,c:1.16,s:1.1,t:[0,0,0],v:.26,l:0,sh:[-16,6,20],hl:[24,8,-16]},
    {id:'sunset',n:'Sunset',b:1.04,c:1.08,s:1.28,t:[24,4,-18],v:.2,l:0,hl:[20,2,-12]},
    {id:'retro',n:'Retro',b:1.02,c:.94,s:.9,t:[0,0,0],v:.34,l:10,sp:.75},
    {id:'cool',n:'Cool',b:1.03,c:1.06,s:1.08,t:[-12,2,18],v:.12,l:0},
    {id:'rose',n:'Rose',b:1.07,c:1.02,s:1.12,t:[18,-5,6],v:.14,l:6},
    {id:'pop',n:'Pop',b:1.04,c:1.22,s:1.75,t:[0,0,0],v:.08,l:0},
    {id:'matte',n:'Matte',b:1.03,c:.8,s:.92,t:[2,0,-2],v:.1,l:26}];
  var CSSF={orig:'none',warm:'sepia(.25) saturate(1.2) brightness(1.04)',gold:'sepia(.4) saturate(1.45) contrast(1.1)',vivid:'saturate(1.6) contrast(1.1)',noir:'grayscale(1) contrast(1.25)',fresh:'saturate(1.2) hue-rotate(-8deg) brightness(1.06)',cinema:'contrast(1.15) saturate(1.1) hue-rotate(-8deg)',sunset:'sepia(.3) saturate(1.5) hue-rotate(-12deg)'};
  var EFFECTS=[{id:'none',n:'None'},{id:'sparkle',n:'✨ Sparkle'},{id:'hearts',n:'❤ Hearts'},{id:'confetti',n:'🎉 Confetti'},{id:'bokeh',n:'● Bokeh'}];
  var STK={Faces:['😊','😄','😍','😋','🤤','😎','🥳','😂','🤩','😘','🥰','😜','🥹','🤗'],
    Food:['🍕','🍔','🍟','🌮','🍜','🍛','🍣','🍰','🍩','☕','🍹','🥂','🍷','🧁','🍗','🥘','🍦','🧋'],
    Fun:['❤️','✨','🔥','🎉','👑','💯','👍','🤌','💖','⭐','🌈','🎶','💫','🥇'],
    Badges:['FOOD LOVER','YUMMY!','FOODIE','CHEF\'S KISS','SO GOOD','MUST TRY','NOM NOM','DATE NIGHT','FRIENDS & FOOD','@RESTAURANT']};
  var FRAMES=[{id:'gold',n:'Gold'},{id:'polaroid',n:'Polaroid'},{id:'story',n:'Story bar'},{id:'min',n:'Minimal'}];
  var FORMATS=[{id:'post',n:'Post',r:5/4},{id:'story',n:'Story',r:16/9},{id:'sq',n:'Square',r:1}];
  var st={src:null,f:'warm',fr:'gold',fm:'post',dish:'',msg:'',handle:true,z:1,ox:0,oy:0,mir:false,fx:'none',stk:[],sel:-1},logo=null,aud=null,busy=false;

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
  function applyFilter(ctx,x,y,W,H,f){if(f.id==='orig'||!f)return;var im=ctx.getImageData(x,y,W,H),d=im.data,cx=W/2,cy=H/2,md=cx*cx+cy*cy,t=f.t;
    for(var j=0,p=0;j<H;j++){for(var i=0;i<W;i++,p+=4){var r=d[p]*f.b,g=d[p+1]*f.b,b=d[p+2]*f.b;
      r=(r-128)*f.c+128;g=(g-128)*f.c+128;b=(b-128)*f.c+128;var l=.299*r+.587*g+.114*b;r=l+(r-l)*f.s+t[0];g=l+(g-l)*f.s+t[1];b=l+(b-l)*f.s+t[2];
      if(f.sh||f.hl){var lw=l/255,sw2=1-lw;if(f.sh){r+=f.sh[0]*sw2;g+=f.sh[1]*sw2;b+=f.sh[2]*sw2}if(f.hl){r+=f.hl[0]*lw;g+=f.hl[1]*lw;b+=f.hl[2]*lw}}
      if(f.sp){var sr=r*.393+g*.769+b*.189,sg=r*.349+g*.686+b*.168,sb=r*.272+g*.534+b*.131;r+=(sr-r)*f.sp;g+=(sg-g)*f.sp;b+=(sb-b)*f.sp}
      if(f.l){var k=1-f.l/255;r=r*k+f.l;g=g*k+f.l;b=b*k+f.l}
      if(f.v){var dx=i-cx,dy=j-cy,q=(dx*dx+dy*dy)/md,m=1-f.v*q*1.15;r*=m;g*=m;b*=m}
      d[p]=r<0?0:r>255?255:r;d[p+1]=g<0?0:g>255?255:g;d[p+2]=b<0?0:b>255?255:b}}
    ctx.putImageData(im,x,y)}
  function coverZ(img,ctx,x,y,w,h,z,ox,oy,mir){var r=Math.max(w/img.width,h/img.height)*z,sw=w/r,sh=h/r,sx=(img.width-sw)/2-ox,sy=(img.height-sh)/2-oy;
    sx=Math.max(0,Math.min(img.width-sw,sx));sy=Math.max(0,Math.min(img.height-sh,sy));ctx.save();if(mir){ctx.translate(x+w,0);ctx.scale(-1,1);ctx.drawImage(img,sx,sy,sw,sh,0,y,w,h)}else ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);ctx.restore()}
  function rnd(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function star(ctx,x,y,r){ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r);ctx.quadraticCurveTo(x,y,x-r,y);ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill()}
  function heart(ctx,x,y,r){ctx.beginPath();ctx.moveTo(x,y+r*.9);ctx.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.8,y-r*1.3,x,y-r*.45);ctx.bezierCurveTo(x+r*.8,y-r*1.3,x+r*1.6,y-r*.2,x,y+r*.9);ctx.fill()}
  function drawFx(ctx,fx,x,y,w,h){if(fx==='none')return;var R2=rnd(11),i,n;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    if(fx==='sparkle'){n=30;for(i=0;i<n;i++){var px=x+R2()*w,py=y+R2()*h,r=w*(.008+R2()*.022);ctx.globalAlpha=.55+R2()*.45;ctx.fillStyle=R2()>.5?'#fff6d8':'#f6dc9c';ctx.shadowColor='rgba(255,230,160,.9)';ctx.shadowBlur=r*1.6;star(ctx,px,py,r)}}
    else if(fx==='hearts'){n=22;var cols=['#ff5d7d','#ff8fa3','#ffd1dc','#ff3d68'];for(i=0;i<n;i++){ctx.globalAlpha=.55+R2()*.4;ctx.fillStyle=cols[i%4];heart(ctx,x+R2()*w,y+R2()*h,w*(.012+R2()*.026))}}
    else if(fx==='confetti'){n=70;var cc=['#f6dc9c','#ff5d7d','#4fd1c5','#fff','#7c5cff','#ffb347'];for(i=0;i<n;i++){ctx.save();ctx.translate(x+R2()*w,y+R2()*h);ctx.rotate(R2()*6.28);ctx.fillStyle=cc[i%6];ctx.globalAlpha=.85;var cw=w*(.008+R2()*.014);ctx.fillRect(-cw,-cw/2.4,cw*2,cw/1.2);ctx.restore()}}
    else if(fx==='bokeh'){n=16;for(i=0;i<n;i++){var bx=x+R2()*w,by=y+R2()*h,br=w*(.03+R2()*.07),gd=ctx.createRadialGradient(bx,by,br*.2,bx,by,br);var a=.16+R2()*.22;gd.addColorStop(0,'rgba(255,224,150,'+a+')');gd.addColorStop(.85,'rgba(255,214,120,'+a*.7+')');gd.addColorStop(1,'rgba(255,214,120,0)');ctx.fillStyle=gd;ctx.beginPath();ctx.arc(bx,by,br,0,6.283);ctx.fill()}}
    ctx.restore()}
  function stkFont(k,fs){return k==='emoji'?fs+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif':'800 '+fs+'px system-ui,-apple-system,sans-serif'}
  function stkBox(ctx,sk,W){var fs=sk.s*W;ctx.font=stkFont(sk.k,fs);if(sk.k==='emoji')return{w:fs*1.25,h:fs*1.25,fs:fs};var tw=ctx.measureText(sk.t).width;return{w:tw+fs*1.3,h:fs*1.9,fs:fs}}
  function drawStickers(ctx,W,H,list,sel,preview){list.forEach(function(sk,i){var b=stkBox(ctx,sk,W);ctx.save();ctx.translate(sk.x*W,sk.y*H);ctx.rotate(sk.r);
      if(sk.k==='emoji'){ctx.font=stkFont('emoji',b.fs);ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=b.fs*.12;ctx.fillText(sk.t,0,b.fs*.06)}
      else{var g=ctx.createLinearGradient(-b.w/2,0,b.w/2,0);g.addColorStop(0,'#f6dc9c');g.addColorStop(.5,'#d9a845');g.addColorStop(1,'#f0cf86');ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=b.fs*.25;ctx.fillStyle=g;pill(ctx,-b.w/2,-b.h/2,b.w,b.h,b.h/2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#1a1205';ctx.lineWidth=Math.max(1.5,b.fs*.08);pill(ctx,-b.w/2+b.fs*.12,-b.h/2+b.fs*.12,b.w-b.fs*.24,b.h-b.fs*.24,b.h/2);ctx.stroke();ctx.font=stkFont('badge',b.fs);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#1a1205';ctx.fillText(sk.t,0,b.fs*.04)}
      if(preview&&i===sel){ctx.shadowBlur=0;ctx.setLineDash([W*.012,W*.01]);ctx.lineWidth=Math.max(2,W*.004);ctx.strokeStyle='#fff';ctx.strokeRect(-b.w/2-6,-b.h/2-6,b.w+12,b.h+12);ctx.setLineDash([])}
      ctx.restore()})}
  function pill(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
  function mark(ctx,W,H,dark){if(!logo||!logo.complete||!logo.naturalWidth)return;var h=W*.05,w=h*logo.naturalWidth/logo.naturalHeight;ctx.save();ctx.globalAlpha=.85;ctx.drawImage(logo,W-w-W*.04,H-h-W*.04,w,h);ctx.restore()}

  /* ---------- the picture ---------- */
  function draw(cv,W,filter,frame,fm,o,preview){
    var D=dims(fm,W),H=D.H,ctx=cv.getContext('2d'),F=fonts();cv.width=W;cv.height=H;
    var name=R().name||'',dish=(o.dish||'').trim(),msg=(o.msg||'').trim(),hd=o.handle&&handle()?'@'+handle():'';
    var gold=ctx.createLinearGradient(0,0,W,H);gold.addColorStop(0,'#f6dc9c');gold.addColorStop(.5,'#c99a45');gold.addColorStop(1,'#f0cf86');
    var px=0,py=0,pw=W,ph=H;
    if(frame==='polaroid'){ctx.fillStyle='#faf6ec';ctx.fillRect(0,0,W,H);var m=W*.055;px=m;py=m;pw=W-2*m;ph=H-m-W*(fm==='story'?.26:.24)}
    var src=st.src;ctx.save();ctx.beginPath();ctx.rect(px,py,pw,ph);ctx.clip();coverZ(src,ctx,px,py,pw,ph,o.z||1,o.ox||0,o.oy||0,o.mir);ctx.restore();
    applyFilter(ctx,Math.round(px),Math.round(py),Math.round(pw),Math.round(ph),filter);
    drawFx(ctx,o.fx||'none',px,py,pw,ph);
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
    if(o.stk&&o.stk.length)drawStickers(ctx,W,H,o.stk,o.sel,preview);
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
  +'.mmp{background:#0d0d0d;border-top:1px solid #2a2418;padding:10px 12px calc(12px + env(safe-area-inset-bottom,0px));max-height:48vh;overflow:auto}'
  +'.mmr{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:none}.mmr::-webkit-scrollbar{display:none}'
  +'.mmt{flex:none;width:62px;text-align:center;background:none;border:0;color:#a89a78;font:500 .62rem system-ui,sans-serif;cursor:pointer;padding:0}.mmt canvas{display:block;width:62px;height:62px;object-fit:cover;border-radius:8px;border:2px solid transparent;margin-bottom:4px}.mmt.on{color:#f6dc9c}.mmt.on canvas{border-color:#d9b46a}'
  +'.mmq{flex:none;padding:9px 14px;border-radius:20px;border:1px solid #3a3220;background:none;color:#cbbd98;font:600 .74rem system-ui,sans-serif;cursor:pointer;min-height:38px}.mmq.on{background:#d9b46a;color:#150f03;border-color:#d9b46a}'
  +'.mmi2{display:flex;gap:8px;margin:4px 0 8px}.mmi2 input{flex:1;min-width:0;padding:11px 12px;background:#161410;border:1px solid #3a3220;color:#f4efe2;border-radius:8px;font:500 .85rem system-ui,sans-serif}.mmi2 input::placeholder{color:#7d7258}'
  +'.mma{display:flex;gap:10px;margin-top:6px}.mma button{flex:1;padding:14px;border-radius:3px;border:1px solid #d9b46a;background:none;color:#f6dc9c;font:700 .75rem system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;min-height:48px}.mma .pr{background:linear-gradient(135deg,#f6dc9c,#b98a3a);color:#1a1205;border-color:transparent;flex:1.6}'
  +'.mmk{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:#d9b46a;color:#150f03;padding:10px 16px;border-radius:24px;font:600 .8rem system-ui,sans-serif;max-width:88%;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.5)}'
  +'.mml2{font:700 .62rem system-ui,sans-serif;letter-spacing:.14em;color:#8a7c5a;text-transform:uppercase;margin:6px 2px 2px}'
  +'.mmv canvas{touch-action:none;cursor:grab}.mmhint{flex:none;align-self:center;font:500 .68rem system-ui,sans-serif;color:#7d7258;margin-left:4px}'
  +'.mmcam~*{}.mmo .mmtabs,.mmp .mmtabs{display:flex;gap:6px;margin:0 0 8px}.mmp .mmtabs button{flex:1;background:none;border:1px solid #3a3220;color:#cbbd98;padding:9px 2px;font:600 .78rem system-ui,sans-serif;border-radius:10px;cursor:pointer}.mmp .mmtabs button.on{background:#d9b46a;color:#1a1206;border-color:#d9b46a}.mmg[hidden]{display:none}'
  +'.mmst{flex:none;min-width:48px;height:48px;border-radius:10px;border:1px solid #2f2a1c;background:#14110b;font-size:1.7rem;line-height:1;cursor:pointer;padding:0 8px;display:grid;place-items:center;color:#f4efe2}.mmst.bd{font:800 .66rem system-ui,sans-serif;letter-spacing:.05em;color:#1a1205;background:linear-gradient(135deg,#f6dc9c,#d9a845);border:0;padding:0 12px;white-space:nowrap}'
  +'.mmsel{align-items:center}.mmsel .mmq{padding:8px 14px}'
  +'.mmcam{position:fixed;inset:0;z-index:130;background:#000;color:#fff;display:flex;flex-direction:column;font-family:system-ui,sans-serif;animation:mmin .25s ease}.mmcam *{box-sizing:border-box}'
  +'.mmcam .cvw{position:relative;flex:1;min-height:0;overflow:hidden;background:#000}.mmcam video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
  +'.mmcam .ctp{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) 12px 10px;background:linear-gradient(rgba(0,0,0,.55),transparent);z-index:2}'
  +'.mmcam .ctp button,.mmcam .cgl{background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:20px;padding:8px 14px;font:600 .78rem system-ui,sans-serif;cursor:pointer;min-height:38px}'
  +'.mmcam .ctp .on{background:#d9b46a;color:#150f03;border-color:#d9b46a}'
  +'.mmcam .cgd{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgba(255,255,255,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.28) 1px,transparent 1px);background-size:33.34% 33.34%;display:none}.mmcam .cgd.on{display:block}'
  +'.mmcam .cct{position:absolute;inset:0;display:none;place-items:center;font:700 7rem system-ui,sans-serif;color:#fff;text-shadow:0 4px 30px rgba(0,0,0,.6);z-index:3;pointer-events:none}.mmcam .cct.on{display:grid}'
  +'.mmcam .cbt{background:#000;padding:10px 12px calc(14px + env(safe-area-inset-bottom,0px))}.mmcam .cfr{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 12px;scrollbar-width:none}.mmcam .cfr::-webkit-scrollbar{display:none}'
  +'.mmcam .cfr button{flex:none;padding:7px 13px;border-radius:18px;border:1px solid #3a3220;background:none;color:#cbbd98;font:600 .72rem system-ui,sans-serif;cursor:pointer}.mmcam .cfr .on{background:#d9b46a;color:#150f03;border-color:#d9b46a}'
  +'.mmcam .crw{display:flex;align-items:center;justify-content:space-between}.mmcam .cgl{border-radius:10px;width:84px;text-align:center}'
  +'.mmcam .csh{width:74px;height:74px;border-radius:50%;border:4px solid #fff;background:radial-gradient(#f6dc9c,#c99a45);cursor:pointer;box-shadow:0 0 0 4px rgba(0,0,0,.6) inset;padding:0}.mmcam .csh:active{transform:scale(.93)}'
  +'@media (prefers-reduced-motion:reduce){.mmo,.mmv canvas,.mmcam{animation:none}.mmfl.go{animation:none}}';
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
    document.getElementById('mmcam').onclick=function(){ac();tick();openCamera()};
    document.getElementById('mmgal').onclick=function(){ac();tick();document.getElementById('mmf2').click()};
    ['mmf1','mmf2'].forEach(function(id){document.getElementById(id).onchange=function(e){var f=e.target.files&&e.target.files[0];e.target.value='';if(f)start(f)}})}
  var mo=new MutationObserver(function(){inject()});
  function boot(){mo.observe(document.body,{childList:true,subtree:true});inject()}
  if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);

  /* ---------- editor ---------- */
  async function start(file){
    if(busy)return;busy=true;var src;
    try{src=await loadFile(file)}catch(e){busy=false;alert(e.message||'Could not open that picture.');return}
    busy=false;openEditor(src)}

  /* ---------- live camera ---------- */
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function fallbackCam(){var i=document.getElementById('mmf1');if(i)i.click()}
  async function openCamera(){
    if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){fallbackCam();return}
    var facing='environment',stream=null,timer=0,live='orig',counting=false,prevOv=document.documentElement.style.overflow;
    var o=document.createElement('div');o.className='mmcam';o.setAttribute('role','dialog');o.setAttribute('aria-label','Camera');
    o.innerHTML='<div class="cvw"><video playsinline muted autoplay></video><div class="cgd"></div><div class="cct"></div>'
      +'<div class="ctp"><button type="button" id="cmx">Close</button><span style="display:flex;gap:8px"><button type="button" id="cmt">⏱ Off</button><button type="button" id="cmg">Grid</button><button type="button" id="cmf">Flip</button></span></div></div>'
      +'<div class="cbt"><div class="cfr" id="cmfr">'+Object.keys(CSSF).map(function(k){var f=FILTERS.find(function(x){return x.id===k});return '<button type="button" data-lf="'+k+'">'+(f?f.n:k)+'</button>'}).join('')+'</div>'
      +'<div class="crw"><button class="cgl" type="button" id="cmgal">Gallery</button><button class="csh" type="button" id="cmsh" aria-label="Take photo"></button><span style="width:84px"></span></div></div>';
    document.body.appendChild(o);document.documentElement.style.overflow='hidden';
    var v=o.querySelector('video');
    function stop(){if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}}
    function close(){stop();o.remove();document.documentElement.style.overflow=prevOv}
    async function go(){stop();try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1920}},audio:false});v.srcObject=stream;await v.play().catch(function(){});v.style.transform=facing==='user'?'scaleX(-1)':'none'}catch(e){close();fallbackCam()}}
    function marks(){o.querySelectorAll('[data-lf]').forEach(function(b){b.classList.toggle('on',b.dataset.lf===live)});v.style.filter=CSSF[live]||'none'}
    o.querySelector('#cmx').onclick=close;
    o.querySelector('#cmf').onclick=function(){tick();facing=facing==='user'?'environment':'user';go()};
    o.querySelector('#cmg').onclick=function(e){tick();var g=o.querySelector('.cgd');g.classList.toggle('on');e.currentTarget.classList.toggle('on')};
    o.querySelector('#cmt').onclick=function(e){tick();timer=timer===0?3:timer===3?5:timer===5?10:0;e.currentTarget.textContent='⏱ '+(timer?timer+'s':'Off');e.currentTarget.classList.toggle('on',!!timer)};
    o.querySelectorAll('[data-lf]').forEach(function(b){b.onclick=function(){live=b.dataset.lf;tick();marks()}});
    o.querySelector('#cmgal').onclick=function(){close();var i=document.getElementById('mmf2');if(i)i.click()};
    o.querySelector('#cmsh').onclick=async function(){
      if(counting||!stream)return;var ct=o.querySelector('.cct');
      if(timer){counting=true;ct.classList.add('on');for(var i=timer;i>0;i--){ct.textContent=i;tick();await sleep(1000);if(!o.isConnected){counting=false;return}}ct.classList.remove('on');counting=false}
      var vw=v.videoWidth||1280,vh=v.videoHeight||720,k=Math.min(1,1700/Math.max(vw,vh)),c=document.createElement('canvas');c.width=Math.round(vw*k);c.height=Math.round(vh*k);
      var cx=c.getContext('2d');if(facing==='user'){cx.translate(c.width,0);cx.scale(-1,1)}cx.drawImage(v,0,0,c.width,c.height);
      shutter();var fl=document.createElement('div');fl.className='mmfl go';fl.style.zIndex=4;o.querySelector('.cvw').appendChild(fl);
      var chosen=live;close();openEditor(c,chosen)};
    marks();await go()}

  function openEditor(src,f0){
    st.src=src;st.dish=st.dish||'';st.z=1;st.ox=0;st.oy=0;st.mir=false;st.fx='none';st.stk=[];st.sel=-1;if(f0)st.f=f0;
    if(!logo){logo=new Image();logo.src='emblem.webp'}
    var o=document.createElement('div');o.className='mmo';o.setAttribute('role','dialog');o.setAttribute('aria-label','Photo editor');
    var dishes=((M&&M.items)||[]).slice(0,60).map(function(i){return '<option value="'+esc(i.name)+'"></option>'}).join('');
    o.innerHTML='<div class="mmh"><button id="mmx" type="button">Close</button><b>Your moment</b><span style="width:56px"></span></div>'
     +'<div class="mmv"><canvas id="mmcv"></canvas><div class="mmfl" id="mmfl"></div></div>'
     +'<div class="mmp"><div class="mmtabs" id="mmtb"><button class="on" data-g="f" type="button">Filters</button><button data-g="s" type="button">Stickers</button><button data-g="r" type="button">Frame</button><button data-g="p" type="button">Photo</button></div><div class="mmg" data-g="f"><div class="mml2">Filter</div><div class="mmr" id="mmfs"></div>'
     +'<div class="mml2">Effects</div><div class="mmr" id="mmfx">'+EFFECTS.map(function(f){return '<button class="mmq" data-fx="'+f.id+'" type="button">'+f.n+'</button>'}).join('')+'</div>'
     +'</div><div class="mmg" data-g="s" hidden>'
     +'<div class="mml2">Stickers · tap one, then drag it, pinch to resize</div><div class="mmr" id="mmsc">'+Object.keys(STK).map(function(k){return '<button class="mmq" data-sc="'+k+'" type="button">'+k+'</button>'}).join('')+'</div><div class="mmr" id="mmst"></div>'
     +'<div class="mmr mmsel" id="mmsel" hidden><button class="mmq" data-sa="-" type="button">Smaller</button><button class="mmq" data-sa="+" type="button">Bigger</button><button class="mmq" data-sa="r" type="button">Rotate</button><button class="mmq" data-sa="d" type="button">Delete</button></div>'
     +'</div><div class="mmg" data-g="r" hidden>'
     +'<div class="mml2">Frame</div><div class="mmr" id="mmfr">'+FRAMES.map(function(f){return '<button class="mmq" data-fr="'+f.id+'" type="button">'+f.n+'</button>'}).join('')+'</div>'
     +'<div class="mml2">Size</div><div class="mmr" id="mmfm">'+FORMATS.map(function(f){return '<button class="mmq" data-fm="'+f.id+'" type="button">'+f.n+'</button>'}).join('')+(handle()?'<button class="mmq" id="mmhd" type="button">@'+esc(handle())+'</button>':'')+'</div>'
     +'</div><div class="mmg" data-g="p" hidden>'
     +'<div class="mml2">Photo</div><div class="mmr"><button class="mmq" id="mmmir" type="button">Mirror</button><button class="mmq" id="mmrz" type="button">Reset zoom</button><span class="mmhint">Drag the photo to move it, pinch to zoom</span></div>'
     +'</div>'
     +'<div class="mmi2"><input id="mmd" list="mmdl" maxlength="40" placeholder="Dish name (optional)" value="'+esc(st.dish)+'"><datalist id="mmdl">'+dishes+'</datalist><input id="mmm" maxlength="32" placeholder="Say something (optional)" value="'+esc(st.msg)+'"></div>'
     +'<div class="mma"><button id="mmsv" type="button">Save</button><button class="pr" id="mmsh" type="button">Share</button></div></div>';
    document.body.appendChild(o);var prevOv=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
    var cv=o.querySelector('#mmcv'),pend=false;
    function paint(){if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;draw(cv,Math.round(Math.min(560,Math.max(300,innerWidth*1.2))),filterById(st.f),st.fr,st.fm,st,true);fitCv()})}
    function fitCv(){var box=cv.parentNode,aw=box.clientWidth-28,ah=box.clientHeight-8,r=cv.width/cv.height,w=Math.min(aw,ah*r);cv.style.width=Math.max(120,w)+'px';cv.style.height=Math.max(120,w/r)+'px'}
    addEventListener('resize',fitCv);
    function marks(){o.querySelectorAll('[data-fr]').forEach(function(b){b.classList.toggle('on',b.dataset.fr===st.fr)});o.querySelectorAll('[data-fm]').forEach(function(b){b.classList.toggle('on',b.dataset.fm===st.fm)});
      o.querySelectorAll('.mmt').forEach(function(b){b.classList.toggle('on',b.dataset.f===st.f)});var h=o.querySelector('#mmhd');if(h)h.classList.toggle('on',st.handle);
      o.querySelectorAll('[data-fx]').forEach(function(b){b.classList.toggle('on',b.dataset.fx===st.fx)});o.querySelector('#mmmir').classList.toggle('on',st.mir);o.querySelector('#mmsel').hidden=st.sel<0;o.querySelectorAll('[data-sc]').forEach(function(b){b.classList.toggle('on',b.dataset.sc===cat)})}
    /* filter tiles */
    var fs=o.querySelector('#mmfs');FILTERS.forEach(function(f){var b=document.createElement('button');b.type='button';b.className='mmt';b.dataset.f=f.id;var c=document.createElement('canvas'),s=124,k=Math.max(s/src.width,s/src.height);c.width=s;c.height=s;var x=c.getContext('2d');cover(src,x,0,0,s,s);applyFilter(x,0,0,s,s,f);b.appendChild(c);b.appendChild(document.createTextNode(f.n));
      b.onclick=function(){st.f=f.id;tick();marks();paint()};fs.appendChild(b)});
    var cat='Faces';
    function tray(){var el=o.querySelector('#mmst');el.innerHTML='';STK[cat].forEach(function(t){var label=t==='@RESTAURANT'?(R().name||'MY CAFE').toUpperCase().slice(0,20):t,b=document.createElement('button');b.type='button';b.className='mmst'+(cat==='Badges'?' bd':'');b.textContent=label;
      b.onclick=function(){if(st.stk.length>=20)return;tick();st.stk.push({k:cat==='Badges'?'badge':'emoji',t:label,x:.5+(Math.random()-.5)*.16,y:.5+(Math.random()-.5)*.16,s:cat==='Badges'?.05:.17,r:cat==='Badges'?(Math.random()-.5)*.25:0});st.sel=st.stk.length-1;marks();paint()};el.appendChild(b)})}
    o.querySelectorAll('[data-sc]').forEach(function(b){b.onclick=function(){cat=b.dataset.sc;tick();marks();tray()}});tray();
    o.querySelectorAll('[data-sa]').forEach(function(b){b.onclick=function(){var sk=st.stk[st.sel];if(!sk)return;var a=b.dataset.sa;tick();
      if(a==='+')sk.s=Math.min(.6,sk.s*1.18);else if(a==='-')sk.s=Math.max(.03,sk.s/1.18);else if(a==='r')sk.r+=Math.PI/12;else{st.stk.splice(st.sel,1);st.sel=-1}marks();paint()}});
    o.querySelectorAll('[data-fx]').forEach(function(b){b.onclick=function(){st.fx=b.dataset.fx;tick();marks();paint()}});
    o.querySelector('#mmmir').onclick=function(){st.mir=!st.mir;st.ox=-st.ox;tick();marks();paint()};
    o.querySelector('#mmrz').onclick=function(){st.z=1;st.ox=0;st.oy=0;tick();paint()};
    /* touch: drag or pinch a sticker, or the photo itself */
    var P={},G=null;cv.style.touchAction='none';
    function pt(e){var r=cv.getBoundingClientRect(),k=cv.width/r.width;return{x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k}}
    function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)||1}function ang(a,b){return Math.atan2(b.y-a.y,b.x-a.x)}
    function hit(p){var ctx=cv.getContext('2d');for(var i=st.stk.length-1;i>=0;i--){var sk=st.stk[i],b=stkBox(ctx,sk,cv.width),dx=p.x-sk.x*cv.width,dy=p.y-sk.y*cv.height,c=Math.cos(-sk.r),sn=Math.sin(-sk.r),lx=dx*c-dy*sn,ly=dx*sn+dy*c;if(Math.abs(lx)<=b.w/2+10&&Math.abs(ly)<=b.h/2+10)return i}return -1}
    cv.addEventListener('pointerdown',function(e){try{cv.setPointerCapture(e.pointerId)}catch(x){}var p=pt(e);P[e.pointerId]=p;var ids=Object.keys(P);
      if(ids.length===1){var h=hit(p);st.sel=h;G={mode:h>=0?'s':'p'};marks();paint()}
      else if(ids.length===2&&G){var a=P[ids[0]],b=P[ids[1]],sk=st.sel>=0?st.stk[st.sel]:null;G.d0=dist(a,b);G.a0=ang(a,b);G.s0=sk?sk.s:0;G.r0=sk?sk.r:0;G.z0=st.z}});
    cv.addEventListener('pointermove',function(e){if(!P[e.pointerId]||!G)return;var p=pt(e),q=P[e.pointerId],ids=Object.keys(P);
      if(ids.length===1){var dx=p.x-q.x,dy=p.y-q.y;
        if(G.mode==='s'&&st.sel>=0){var sk=st.stk[st.sel];sk.x+=dx/cv.width;sk.y+=dy/cv.height}
        else{var rr=Math.max(cv.width/st.src.width,cv.height/st.src.height)*st.z;st.ox+=(st.mir?-1:1)*dx/rr;st.oy+=dy/rr}}
      P[e.pointerId]=p;
      if(ids.length>=2&&G.d0){var a=P[ids[0]],b=P[ids[1]],d=dist(a,b),an=ang(a,b);
        if(G.mode==='s'&&st.sel>=0){var s2=st.stk[st.sel];s2.s=Math.max(.03,Math.min(.6,G.s0*d/G.d0));s2.r=G.r0+(an-G.a0)}
        else st.z=Math.max(1,Math.min(4,G.z0*d/G.d0))}
      paint()});
    function up(e){delete P[e.pointerId];if(!Object.keys(P).length)G=null}
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    o.querySelectorAll('[data-fr]').forEach(function(b){b.onclick=function(){st.fr=b.dataset.fr;tick();marks();paint()}});
    o.querySelectorAll('[data-fm]').forEach(function(b){b.onclick=function(){st.fm=b.dataset.fm;tick();marks();paint()}});
    var hd=o.querySelector('#mmhd');if(hd)hd.onclick=function(){st.handle=!st.handle;tick();marks();paint()};
    o.querySelector('#mmd').oninput=function(e){st.dish=e.target.value;paint()};o.querySelector('#mmm').oninput=function(e){st.msg=e.target.value;paint()};
    function close(){o.remove();document.documentElement.style.overflow=prevOv;removeEventListener('resize',fitCv)}
    o.querySelector('#mmx').onclick=close;
    o.querySelector('#mmtb').onclick=function(e){var b=e.target.closest('[data-g]');if(!b)return;o.querySelectorAll('#mmtb button').forEach(function(x){x.classList.toggle('on',x===b)});o.querySelectorAll('.mmg').forEach(function(g){g.hidden=g.dataset.g!==b.dataset.g})};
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
