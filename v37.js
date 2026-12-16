/* DINEOS v37 owner console: "Share & Posters" tab. Menu card image, festival posters, share link.
   Everything is drawn on the owner's phone (canvas). Nothing is uploaded. Loaded after v33.js. */
(function(){
  var W3=window;
  /* ---------- helpers ---------- */
  function seed(s){return function(){s=(s*16807)%2147483647;return(s-1)/2147483646}}
  function wrap(x,txt,maxW,font,lh,y,cx,max){x.font=font;var w=String(txt||'').split(' '),l='',L=[];w.forEach(function(t){var tt=l?l+' '+t:t;if(x.measureText(tt).width>maxW&&l){L.push(l);l=t}else l=tt});if(l)L.push(l);if(max&&L.length>max){L=L.slice(0,max);L[max-1]=L[max-1].replace(/\s*\S*$/,'')+'…'}L.forEach(function(s,i){x.fillText(s,cx,y+i*lh)});return y+L.length*lh}
  function fit(x,txt,maxW,px,weight,fam){var s=px;do{x.font=weight+' '+s+'px '+fam;if(x.measureText(txt).width<=maxW||s<30)break;s-=4}while(true);return s}
  function star(x,cx,cy,r,n,fill){x.beginPath();for(var i=0;i<n*2;i++){var a=i*Math.PI/n-Math.PI/2,rr=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fillStyle=fill;x.fill()}
  function glow(x,cx,cy,r,col,a){var g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,col.replace('A',a));g.addColorStop(1,col.replace('A',0));x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)}
  function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
  function validHex(c){return /^#[0-9a-fA-F]{6}$/.test(c||'')}
  function qrDraw(x,url,X,Y,size){if(typeof qrcode==='undefined')return false;var q=qrcode(0,'M');q.addData(url);q.make();var n=q.getModuleCount(),m=Math.floor(size/n),sz=m*n,ox=X+(size-sz)/2,oy=Y+(size-sz)/2;x.fillStyle='#fff';x.fillRect(X-16,Y-16,size+32,size+32);x.fillStyle='#000';for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(ox+k*m,oy+r*m,m,m);return true}
  function logoBox(x,img,cx,y,mw,mh,badge){if(!img)return 0;var k=Math.min(mw/img.width,mh/img.height),w=img.width*k,h=img.height*k;if(badge){x.fillStyle='#fff';rr(x,cx-w/2-18,y-12,w+36,h+24,18);x.fill()}x.drawImage(img,cx-w/2,y,w,h);return h}
  /* ---------- festivals ---------- */
  var FEST=[
    {id:'diwali',n:'Diwali',head:'Happy Diwali',sub:'Light up your evening with great food',bg:['#2a0a05','#7a1d05'],acc:'#ffc94d',motif:'diya'},
    {id:'navratri',n:'Navratri',head:'Happy Navratri',sub:'Dance, feast and celebrate with us',bg:['#3b0a2a','#b0213f'],acc:'#ffd166',motif:'mandala'},
    {id:'holi',n:'Holi',head:'Happy Holi',sub:'Colour your day with good food',bg:['#14123a','#6d1b9a'],acc:'#ffe14d',motif:'splash'},
    {id:'eid',n:'Eid',head:'Eid Mubarak',sub:'Celebrate together over a feast',bg:['#04231f','#0b5d4f'],acc:'#f3d98a',motif:'moon'},
    {id:'xmas',n:'Christmas',head:'Merry Christmas',sub:'Warm food for cosy moments',bg:['#0b2a16','#1b5e34'],acc:'#ff7b7b',motif:'tree'},
    {id:'ny',n:'New Year',head:'Happy New Year',sub:'Start the year with a great meal',bg:['#050510','#1b1b60'],acc:'#f3d98a',motif:'fire'},
    {id:'offer',n:'Special offer',head:'Special Offer',sub:'Today only at our restaurant',bg:['#0b0b0b','#2d2413'],acc:'#d4af37',motif:'burst'}];
  function motif(x,m,W,H,acc,r){var cx=W/2,top=H*.02,mh=H*.3;
    if(m==='diya'){for(var i=0;i<3;i++){var s=i==1?1.25:.85,px=cx+(i-1)*W*.28,py=top+mh*(i==1?.62:.72),R=70*s*(W/1080);
        glow(x,px,py-R*.6,R*3.2,'rgba(255,200,80,A)',.55);
        x.fillStyle='#b4691a';x.beginPath();x.ellipse(px,py,R*1.25,R*.5,0,0,Math.PI);x.fill();x.fillStyle='#e29a3a';x.beginPath();x.ellipse(px,py,R*1.25,R*.22,0,0,Math.PI*2);x.fill();
        x.beginPath();x.moveTo(px,py-R*1.9);x.quadraticCurveTo(px+R*.5,py-R*.7,px,py-R*.2);x.quadraticCurveTo(px-R*.5,py-R*.7,px,py-R*1.9);x.fillStyle='#fff3c4';x.fill()}
      for(var k=0;k<26;k++)star(x,r()*W,r()*mh+top,6+r()*10,4,'rgba(255,225,140,'+(.3+r()*.6)+')')}
    else if(m==='mandala'){var R0=mh*.46,cy=top+mh*.52;glow(x,cx,cy,R0*1.6,'rgba(255,209,102,A)',.35);
      for(var ring=0;ring<4;ring++){var n=10+ring*4,rad=R0*(1-ring*.2);for(var i=0;i<n;i++){var a=i/n*Math.PI*2+ring*.2;x.save();x.translate(cx+Math.cos(a)*rad*.72,cy+Math.sin(a)*rad*.72);x.rotate(a);x.fillStyle=ring%2?acc:'rgba(255,255,255,.85)';x.globalAlpha=.8;x.beginPath();x.ellipse(0,0,rad*.22,rad*.09,0,0,Math.PI*2);x.fill();x.restore()}}
      x.globalAlpha=1;x.fillStyle=acc;x.beginPath();x.arc(cx,cy,R0*.1,0,Math.PI*2);x.fill()}
    else if(m==='splash'){var cols=['#ff3d81','#ffe14d','#2dd4bf','#60a5fa','#fb923c','#a78bfa'];for(var i=0;i<22;i++){var px=r()*W,py=top+r()*mh,R=30+r()*90;x.globalAlpha=.55;x.fillStyle=cols[i%6];x.beginPath();x.arc(px,py,R,0,Math.PI*2);x.fill();for(var j=0;j<6;j++){x.beginPath();x.arc(px+(r()-.5)*R*3,py+(r()-.5)*R*3,R*.18,0,Math.PI*2);x.fill()}}x.globalAlpha=1}
    else if(m==='moon'){var cy=top+mh*.5,R=mh*.36;glow(x,cx,cy,R*2.4,'rgba(243,217,138,A)',.3);var oc=document.createElement('canvas');oc.width=oc.height=Math.ceil(R*2.4);var ox=oc.getContext('2d');ox.fillStyle=acc;ox.beginPath();ox.arc(R*1.2,R*1.2,R,0,Math.PI*2);ox.fill();ox.globalCompositeOperation='destination-out';ox.beginPath();ox.arc(R*1.2+R*.42,R*1.2-R*.1,R*.88,0,Math.PI*2);ox.fill();x.drawImage(oc,cx-R*1.2,cy-R*1.2);
      for(var i=0;i<24;i++)star(x,r()*W,top+r()*mh,6+r()*12,5,'rgba(255,240,190,'+(.3+r()*.6)+')');star(x,cx+R*.9,cy-R*.35,R*.22,5,acc)}
    else if(m==='tree'){var cy=top+mh*.9,bw=mh*.55;for(var i=0;i<3;i++){var w=bw*(1-i*.25),y0=cy-i*mh*.26;x.fillStyle=i%2?'#2e8b50':'#237a42';x.beginPath();x.moveTo(cx,y0-mh*.4);x.lineTo(cx+w/2,y0);x.lineTo(cx-w/2,y0);x.closePath();x.fill();for(var j=0;j<4;j++){x.fillStyle=['#ff5a5a','#ffd166','#fff','#7dd3fc'][j];x.beginPath();x.arc(cx+(r()-.5)*w*.6,y0-r()*mh*.25,7,0,Math.PI*2);x.fill()}}
      star(x,cx,cy-mh*.26*2-mh*.4,34,5,'#ffd166');for(var i=0;i<60;i++){x.fillStyle='rgba(255,255,255,'+(.3+r()*.6)+')';x.beginPath();x.arc(r()*W,top+r()*mh*1.1,2+r()*4,0,Math.PI*2);x.fill()}}
    else if(m==='fire'){var cols=['#f3d98a','#ff7ab6','#7dd3fc','#fff'];for(var b=0;b<4;b++){var bx=W*(.2+b*.2)+(r()-.5)*60,by=top+mh*(.3+r()*.4),n=22,R=60+r()*80;x.strokeStyle=cols[b%4];x.lineWidth=4;x.lineCap='round';for(var i=0;i<n;i++){var a=i/n*Math.PI*2;x.globalAlpha=.9;x.beginPath();x.moveTo(bx+Math.cos(a)*R*.35,by+Math.sin(a)*R*.35);x.lineTo(bx+Math.cos(a)*R,by+Math.sin(a)*R);x.stroke();x.fillStyle=cols[b%4];x.beginPath();x.arc(bx+Math.cos(a)*R*1.12,by+Math.sin(a)*R*1.12,4,0,Math.PI*2);x.fill()}}x.globalAlpha=1}
    else{var cy=top+mh*.55;x.save();x.translate(cx,cy);for(var i=0;i<28;i++){x.rotate(Math.PI*2/28);var g=x.createLinearGradient(0,0,0,-mh);g.addColorStop(0,'rgba(212,175,55,.45)');g.addColorStop(1,'rgba(212,175,55,0)');x.fillStyle=g;x.beginPath();x.moveTo(-16,0);x.lineTo(16,0);x.lineTo(0,-mh*.95);x.closePath();x.fill()}x.restore();for(var i=0;i<20;i++)star(x,r()*W,top+r()*mh,6+r()*10,4,'rgba(255,225,140,'+(.3+r()*.6)+')')}}
  /* ---------- poster ---------- */
  function poster(o){/* o:{R,logo,fest,head,sub,offer,fmt:'story'|'post',url,scale} */
    var f=o.fest,R=o.R,W=1080,H=o.fmt==='post'?1080:1920,S=o.scale||1,c=document.createElement('canvas');c.width=W*S;c.height=H*S;var x=c.getContext('2d');x.scale(S,S);
    var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,f.bg[0]);g.addColorStop(1,f.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
    var acc=f.acc,brand=validHex(R.brand_color)?R.brand_color:acc;
    glow(x,W/2,H*.35,W*.9,'rgba(255,255,255,A)',.07);
    motif(x,f.motif,W,H,acc,seed(f.id.length*977+13));
    x.strokeStyle=acc;x.globalAlpha=.7;x.lineWidth=6;x.strokeRect(36,36,W-72,H-72);x.lineWidth=2;x.strokeRect(58,58,W-116,H-116);x.globalAlpha=1;
    x.textAlign='center';x.textBaseline='alphabetic';
    var post=o.fmt==='post',y=H*(post?.37:.4);
    var lh=logoBox(x,o.logo,W/2,y,post?240:380,post?90:150,R.logo_badge);if(lh)y+=lh+(post?40:60);
    x.fillStyle='#fff';var ns=fit(x,R.name.toUpperCase(),W-200,post?54:64,'700','Georgia,serif');x.font='700 '+ns+'px Georgia,serif';x.fillText(R.name.toUpperCase(),W/2,y+ns*.4);y+=ns*.4+(post?44:80);
    var hd=(o.head||f.head),hs=fit(x,hd,W-160,post?120:170,'800','Montserrat,Arial Black,sans-serif');
    x.fillStyle=acc;x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=24;x.font='800 '+hs+'px Montserrat,Arial Black,sans-serif';x.fillText(hd,W/2,y+hs*.9);x.shadowBlur=0;y+=hs*.9+(post?64:90);
    x.fillStyle='rgba(255,255,255,.92)';y=wrap(x,o.sub||f.sub,W-220,'500 '+(post?36:54)+'px Georgia,serif',post?46:70,y,W/2,2);
    if(o.offer){y+=post?22:40;x.font='800 '+(post?44:58)+'px Montserrat,Arial Black,sans-serif';var tw=Math.min(W-160,x.measureText(o.offer).width+90),ph=post?96:126;
      var pg=x.createLinearGradient(0,y,0,y+ph);pg.addColorStop(0,'#fff6d6');pg.addColorStop(1,acc);x.fillStyle=pg;rr(x,W/2-tw/2,y,tw,ph,ph/2);x.fill();x.fillStyle='#1a1205';var os=fit(x,o.offer,tw-70,post?44:58,'800','Montserrat,Arial Black,sans-serif');x.font='800 '+os+'px Montserrat,Arial Black,sans-serif';x.fillText(o.offer,W/2,y+ph/2+os*.36);y+=ph}
    /* bottom band */
    var bh=post?190:300,by=H-bh-80;x.fillStyle='rgba(0,0,0,.35)';rr(x,80,by,W-160,bh,28);x.fill();
    var qs=post?120:190,hasQ=o.url&&qrDraw(x,o.url,110+16,by+(bh-qs)/2,qs);
    var tx=hasQ?110+qs+70:W/2,ta=hasQ?'left':'center';x.textAlign=ta;x.fillStyle='#fff';x.font='700 '+(post?34:44)+'px Montserrat,Arial,sans-serif';
    var cta=hasQ?'Scan to order':[R.address,R.city].filter(Boolean).join(', ')||R.name;
    if(hasQ){x.fillText('Scan to order',tx,by+bh/2-(post?6:14));x.fillStyle=acc;x.font='500 '+(post?26:32)+'px Arial,sans-serif';var sub=[R.city].filter(Boolean).join('');if(sub)x.fillText(sub,tx+0,by+bh/2+(post?36:48))}
    else x.fillText(cta,W/2,by+bh/2+10);
    x.textAlign='center';x.fillStyle='rgba(255,255,255,.55)';x.font='400 24px Arial,sans-serif';x.fillText('P O W E R E D   B Y   D I N E O S',W/2,H-40);
    return c}
  /* ---------- menu card ---------- */
  function palette(R,kind){var BL=W3.BrandLib,acc=validHex(R.brand_color)?R.brand_color:null;
    if(kind==='brand'&&BL&&R.brand_theme){var t=R.brand_theme==='custom'?R.brand_custom:BL.themeById(R.brand_theme);var d=t&&BL.theme(t);if(d)return{bg:d.bg,card:d.card,tx:d.tx,mut:d.mut,acc:d.gold,on:d.on,font:d.fontKey==='elegant'?'"Playfair Display",Georgia,serif':d.fontKey==='modern'?'Arial,sans-serif':'Georgia,serif'}}
    if(kind==='light')return{bg:'#fffdf8',card:'#f3ecdc',tx:'#14110c',mut:'#6b5d3f',acc:acc||'#b8893a',on:'#fff',font:'Georgia,serif'};
    return{bg:'#0e0d0b',card:'#1a1815',tx:'#efe7d6',mut:'#a69a80',acc:acc||'#d9b46a',on:'#1a1206',font:'Georgia,serif'}}
  function menuCard(o){/* o:{R,cats,items,logo,kind,url,scale} */
    var R=o.R,P=palette(R,o.kind),S=o.scale||1,W=1080,H=1350,c=document.createElement('canvas');c.width=W*S;c.height=H*S;var x=c.getContext('2d');x.scale(S,S);
    x.fillStyle=P.bg;x.fillRect(0,0,W,H);x.strokeStyle=P.acc;x.lineWidth=6;x.strokeRect(34,34,W-68,H-68);x.lineWidth=1.5;x.strokeRect(54,54,W-108,H-108);
    x.textAlign='center';x.textBaseline='alphabetic';var y=110;
    var lh=logoBox(x,o.logo,W/2,y,300,110,R.logo_badge);if(lh)y+=lh+60;else y+=30;
    x.fillStyle=P.tx;var ns=fit(x,R.name.toUpperCase(),W-200,64,'700',P.font);x.font='700 '+ns+'px '+P.font;x.fillText(R.name.toUpperCase(),W/2,y+ns*.5);y+=ns*.5+34;
    x.fillStyle=P.mut;x.font='400 28px Arial,sans-serif';var loc=[R.address,R.city].filter(Boolean).join(', ');if(loc){wrap(x,loc,W-240,'400 28px Arial,sans-serif',36,y,W/2,1);y+=18}
    x.fillStyle=P.acc;x.fillRect(W/2-70,y+10,140,4);y+=70;
    var avail=o.items.filter(function(i){return i.available!==false}),groups=[];
    o.cats.forEach(function(ct){var L=avail.filter(function(i){return i.category_id===ct.id});if(L.length)groups.push({n:ct.name,L:L})});
    var un=avail.filter(function(i){return !i.category_id||!o.cats.some(function(ct){return ct.id===i.category_id})});if(un.length)groups.push({n:'More',L:un});
    var bottom=H-330,rows=[],total=avail.length,shown=0;
    /* flatten into rows: heading or item; two columns of items inside a category */
    var colW=(W-220)/2;x.textAlign='left';
    groups.forEach(function(gp){if(y>bottom-20)return;
      x.fillStyle=P.acc;x.font='700 30px Montserrat,Arial,sans-serif';x.fillText(gp.n.toUpperCase().slice(0,28),110,y);y+=14;x.fillStyle=P.acc;x.globalAlpha=.4;x.fillRect(110,y,W-220,2);x.globalAlpha=1;y+=44;
      for(var i=0;i<gp.L.length;i+=2){if(y>bottom)break;[0,1].forEach(function(k){var it=gp.L[i+k];if(!it)return;var X=110+k*(colW+0);x.fillStyle=P.tx;x.font='600 28px '+P.font;var nm=it.name;while(x.measureText(nm).width>colW-130&&nm.length>4)nm=nm.slice(0,-2);if(nm!==it.name)nm+='…';x.fillText(nm,X,y);x.fillStyle=P.acc;x.font='700 28px Arial,sans-serif';x.textAlign='right';x.fillText('₹'+(+it.price),X+colW-30,y);x.textAlign='left';shown++});y+=52}
      y+=18});
    x.textAlign='center';
    if(shown<total){x.fillStyle=P.mut;x.font='italic 28px '+P.font;x.fillText('+ '+(total-shown)+' more dishes. Scan to see everything.',W/2,Math.min(y,bottom+30))}
    /* footer: QR */
    var fy=H-300;x.fillStyle=P.card;rr(x,90,fy,W-180,210,26);x.fill();
    var qs=140,ok=o.url&&qrDraw(x,o.url,90+44,fy+35,qs);
    x.textAlign='left';x.fillStyle=P.tx;x.font='700 40px '+P.font;x.fillText(ok?'Scan to order':R.name,ok?90+44+qs+60:120,fy+95);x.fillStyle=P.mut;x.font='400 26px Arial,sans-serif';x.fillText(ok?'Order from your phone. No app needed.':'',90+44+qs+60,fy+140);
    x.textAlign='center';x.fillStyle=P.mut;x.globalAlpha=.8;x.font='400 22px Arial,sans-serif';x.fillText('P O W E R E D   B Y   D I N E O S',W/2,H-62);x.globalAlpha=1;
    return c}
  W3.V37={poster:poster,menuCard:menuCard,FEST:FEST};

  /* ---------- UI ---------- */
  if(typeof TABS==='undefined'||typeof draw==='undefined'||typeof vRest==='undefined')return;
  var q=function(s,r){return (r||document).querySelector(s)};
  var mi=TABS.findIndex(function(t){return t[0]==='mkt'});TABS.splice(mi+1,0,['share','Share & Posters']);
  var _d=draw;draw=function(){if(tab==='share')return vShare();return _d()};
  var st=document.createElement('style');st.textContent='.v37 .pnl{padding:18px;margin-bottom:16px}.v37 h4{font:600 1.15rem "Cormorant Garamond",serif;margin:0 0 4px}.v37 .sub{color:var(--mut);font-size:.86rem;margin-bottom:14px}.v37 .pv{display:block;max-width:300px;width:100%;margin:14px auto;border-radius:12px;border:1px solid var(--line2);background:#000}.v37 .lk{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.v37 .lk button{flex:1;min-width:90px;border:1px solid var(--line2);border-radius:12px;background:none;color:var(--tx);padding:10px 8px;font-size:.85rem;cursor:pointer}.v37 .lk button.on{border-color:var(--gold);background:rgba(217,180,106,.12);font-weight:600}.v37 .acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px}.v37 .acts .btn{flex:1;min-width:130px}.v37 .urlb{word-break:break-all;font-size:.82rem;padding:10px 12px;border:1px dashed var(--line2);border-radius:10px;margin:8px 0;color:var(--mut)}';document.head.appendChild(st);
  function shareUrl(){return location.origin+location.pathname.replace(/[^/]*$/,'')+'order.html?r='+encodeURIComponent(R.slug)+'&t=pickup'}
  function dl(c,name){c.toBlob(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)},'image/png')}
  function shareImg(c,name,text){c.toBlob(function(b){var f=new File([b],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:text}).catch(function(){})}else{dl(c,name);toast('Image saved. Attach it in WhatsApp or Instagram.','ok')}},'image/png')}
  var ST={f:'diwali',fmt:'story',kind:'dark',head:'',sub:'',offer:''};
  function vShare(){if(role!=='owner')return;
    var v=q('#view');var url=shareUrl(),tk=!!R.takeaway;
    v.innerHTML='<div class="v37" style="margin-top:20px">'
     +'<div class="panel pnl"><h4>Share your menu link</h4><p class="sub">Send your menu to guests on WhatsApp or put it in your Instagram bio. Guests can order pickup from it.</p>'
     +(tk?'<div class="urlb" id="v37u">'+esc(url)+'</div><div class="acts"><button class="btn" id="v37wa">Share on WhatsApp</button><button class="btn ghost" id="v37cp">Copy link</button></div>'
        :'<div class="urlb">Pickup orders are off, so a shareable ordering link is not available. Turn on Pickup in Settings to use this.</div>')+'</div>'
     +'<div class="panel pnl"><h4>Menu card image</h4><p class="sub">A clean picture of your menu with your logo and a QR code. Good for WhatsApp status and Instagram.</p>'
     +'<div class="lk" id="v37k"><button data-k="dark">Dark gold</button><button data-k="light">Light cream</button>'+(R.brand_theme?'<button data-k="brand">My brand theme</button>':'')+'</div>'
     +'<img class="pv" id="v37mp" alt="Menu card preview"><div class="acts"><button class="btn" id="v37md">Download image</button><button class="btn ghost" id="v37ms">Share</button></div></div>'
     +'<div class="panel pnl"><h4>Festival posters</h4><p class="sub">Pick a festival, edit the words if you like, and share. Your logo and name are added automatically.</p>'
     +'<div class="lk" id="v37f">'+FEST.map(function(f){return '<button data-f="'+f.id+'">'+f.n+'</button>'}).join('')+'</div>'
     +'<div class="lk" id="v37t"><button data-m="story">Story (tall)</button><button data-m="post">Post (square)</button></div>'
     +'<div class="fld"><label for="v37h">Headline</label><input id="v37h" maxlength="30"></div><div class="fld"><label for="v37s">Message</label><input id="v37s" maxlength="70"></div><div class="fld"><label for="v37o">Offer (optional)</label><input id="v37o" maxlength="36" placeholder="Example: Flat 10% off today"></div>'
     +'<img class="pv" id="v37pp" alt="Poster preview"><div class="acts"><button class="btn" id="v37pd">Download poster</button><button class="btn ghost" id="v37ps">Share</button></div><p class="hint" style="margin-top:10px">Tip: only promise offers you will honour. Make sure the offer is set up as a coupon or at the counter.</p></div></div>';
    var logo=null,tmr=null;
    function load(){return new Promise(function(ok){if(!R.logo_url)return ok();var i=new Image();i.crossOrigin='anonymous';i.onload=function(){logo=i;ok()};i.onerror=function(){ok()};i.src=R.logo_url})}
    function fest(){return FEST.find(function(f){return f.id===ST.f})}
    function mcard(sc){return menuCard({R:R,cats:cats,items:items,logo:logo,kind:ST.kind,url:tk?url:null,scale:sc})}
    function pst(sc){var f=fest();return poster({R:R,logo:logo,fest:f,head:ST.head.trim()||f.head,sub:ST.sub.trim()||f.sub,offer:ST.offer.trim(),fmt:ST.fmt,url:tk?url:null,scale:sc})}
    function pv(){clearTimeout(tmr);tmr=setTimeout(function(){try{q('#v37mp').src=mcard(.4).toDataURL('image/png');q('#v37pp').src=pst(.3).toDataURL('image/png')}catch(e){toast('Preview failed','bad')}
      q('#v37k').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.k===ST.kind)});q('#v37f').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.f===ST.f)});q('#v37t').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.m===ST.fmt)})},30)}
    function setFest(id){ST.f=id;ST.head='';ST.sub='';var f=fest();q('#v37h').value=f.head;q('#v37s').value=f.sub;pv()}
    q('#v37k').onclick=function(e){var b=e.target.closest('[data-k]');if(!b)return;ST.kind=b.dataset.k;pv()};
    q('#v37f').onclick=function(e){var b=e.target.closest('[data-f]');if(!b)return;setFest(b.dataset.f)};
    q('#v37t').onclick=function(e){var b=e.target.closest('[data-m]');if(!b)return;ST.fmt=b.dataset.m;pv()};
    q('#v37h').oninput=function(e){ST.head=e.target.value;pv()};q('#v37s').oninput=function(e){ST.sub=e.target.value;pv()};q('#v37o').oninput=function(e){ST.offer=e.target.value;pv()};
    q('#v37md').onclick=function(){dl(mcard(1),R.slug+'-menu-card.png')};
    q('#v37ms').onclick=function(){shareImg(mcard(1),R.slug+'-menu-card.png',R.name+' menu')};
    q('#v37pd').onclick=function(){dl(pst(1),R.slug+'-'+ST.f+'-'+ST.fmt+'.png')};
    q('#v37ps').onclick=function(){shareImg(pst(1),R.slug+'-'+ST.f+'.png',(ST.head||fest().head)+' from '+R.name)};
    if(tk){q('#v37cp').onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(function(){toast('Link copied','ok')},function(){var r=document.createRange();r.selectNodeContents(q('#v37u'));var s=getSelection();s.removeAllRanges();s.addRange(r);toast('Link selected. Tap copy.','ok')})};
      q('#v37wa').onclick=function(){var t=R.name+' menu. Order here: '+url;if(navigator.share)navigator.share({text:t}).catch(function(){});else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')}}
    load().then(function(){setFest(ST.f)});
  }
})();
