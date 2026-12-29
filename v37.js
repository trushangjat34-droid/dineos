/* DINEOS v37 owner console: "Share & Posters" tab.
   Share link, full printable menu book (cover + all pages, PDF / print), festival and occasion posters (customisable).
   Everything is drawn on the owner's phone with canvas. Nothing is uploaded.
   The menu book is built from the live menu every time, so it always matches the site. */
(function(){
  var W3=window;
  /* ---------- helpers ---------- */
  function seed(s){return function(){s=(s*16807)%2147483647;return(s-1)/2147483646}}
  function lines(x,txt,maxW,font){x.font=font;var w=String(txt||'').split(/\s+/),l='',L=[];w.forEach(function(t){if(!t)return;var tt=l?l+' '+t:t;if(x.measureText(tt).width>maxW&&l){L.push(l);l=t}else l=tt});if(l)L.push(l);return L}
  function wrap(x,txt,maxW,font,lh,y,cx,max){var L=lines(x,txt,maxW,font);if(max&&L.length>max){L=L.slice(0,max);L[max-1]=L[max-1].replace(/\s*\S*$/,'')+'…'}x.font=font;L.forEach(function(s,i){x.fillText(s,cx,y+i*lh)});return y+L.length*lh}
  function fit(x,txt,maxW,px,weight,fam){var s=px;do{x.font=weight+' '+s+'px '+fam;if(x.measureText(txt).width<=maxW||s<30)break;s-=4}while(true);return s}
  function star(x,cx,cy,r,n,fill){x.beginPath();for(var i=0;i<n*2;i++){var a=i*Math.PI/n-Math.PI/2,rr=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fillStyle=fill;x.fill()}
  function glow(x,cx,cy,r,col,a){var g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,col.replace('A',a));g.addColorStop(1,col.replace('A',0));x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)}
  function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
  function validHex(c){return /^#[0-9a-fA-F]{6}$/.test(c||'')}
  function qrDraw(x,url,X,Y,size){if(typeof qrcode==='undefined')return false;var q=qrcode(0,'M');q.addData(url);q.make();var n=q.getModuleCount(),m=Math.floor(size/n),sz=m*n,ox=X+(size-sz)/2,oy=Y+(size-sz)/2;x.fillStyle='#fff';x.fillRect(X-16,Y-16,size+32,size+32);x.fillStyle='#000';for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(ox+k*m,oy+r*m,m,m);return true}
  function logoBox(x,img,cx,y,mw,mh,badge){if(!img)return 0;var k=Math.min(mw/img.width,mh/img.height),w=img.width*k,h=img.height*k;if(badge){x.fillStyle='#fff';rr(x,cx-w/2-18,y-12,w+36,h+24,18);x.fill()}x.drawImage(img,cx-w/2,y,w,h);return h}
  function loadImg(u){return new Promise(function(ok){if(!u)return ok(null);var i=new Image();i.crossOrigin='anonymous';i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=u})}
  var MOTIFS={diya:'Diyas',mandala:'Mandala',splash:'Colour splash',moon:'Moon and stars',tree:'Tree',fire:'Fireworks',burst:'Sunburst',kite:'Kites',tricolor:'Flag colours',hearts:'Hearts',balloons:'Balloons',flowers:'Flower garland',confetti:'Confetti',none:'None'};
  /* ---------- festivals and occasions ---------- */
  var FEST=[
    {id:'diwali',g:'f',n:'Diwali',head:'Happy Diwali',sub:'Light up your evening with great food',bg:['#2a0a05','#7a1d05'],acc:'#ffc94d',motif:'diya'},
    {id:'navratri',g:'f',n:'Navratri',head:'Happy Navratri',sub:'Dance, feast and celebrate with us',bg:['#3b0a2a','#b0213f'],acc:'#ffd166',motif:'mandala'},
    {id:'dussehra',g:'f',n:'Dussehra',head:'Happy Dussehra',sub:'Celebrate the day with a special meal',bg:['#2b0d03','#a63a08'],acc:'#ffcf5a',motif:'burst'},
    {id:'holi',g:'f',n:'Holi',head:'Happy Holi',sub:'Colour your day with good food',bg:['#14123a','#6d1b9a'],acc:'#ffe14d',motif:'splash'},
    {id:'eid',g:'f',n:'Eid',head:'Eid Mubarak',sub:'Celebrate together over a feast',bg:['#04231f','#0b5d4f'],acc:'#f3d98a',motif:'moon'},
    {id:'uttarayan',g:'f',n:'Uttarayan',head:'Happy Uttarayan',sub:'Fly high, eat well, enjoy the day',bg:['#0a2a4a','#1e88c8'],acc:'#fff3a0',motif:'kite'},
    {id:'raksha',g:'f',n:'Raksha Bandhan',head:'Happy Raksha Bandhan',sub:'Celebrate the bond over a lovely meal',bg:['#3a0d3d','#c2185b'],acc:'#ffd36b',motif:'mandala'},
    {id:'ganesh',g:'f',n:'Ganesh Chaturthi',head:'Ganpati Bappa Morya',sub:'Happy Ganesh Chaturthi from our family to yours',bg:['#4a1408','#d9480f'],acc:'#ffe08a',motif:'flowers'},
    {id:'janmashtami',g:'f',n:'Janmashtami',head:'Happy Janmashtami',sub:'Celebrate with family and good food',bg:['#071a3a','#1b4a8a'],acc:'#ffe08a',motif:'flowers'},
    {id:'xmas',g:'f',n:'Christmas',head:'Merry Christmas',sub:'Warm food for cosy moments',bg:['#0b2a16','#1b5e34'],acc:'#ff7b7b',motif:'tree'},
    {id:'ny',g:'f',n:'New Year',head:'Happy New Year',sub:'Start the year with a great meal',bg:['#050510','#1b1b60'],acc:'#f3d98a',motif:'fire'},
    {id:'republic',g:'f',n:'Republic Day',head:'Happy Republic Day',sub:'Proud to serve you, every day',bg:['#0b1d4a','#14397a'],acc:'#ffffff',motif:'tricolor'},
    {id:'independence',g:'f',n:'Independence Day',head:'Happy Independence Day',sub:'Celebrate freedom with great food',bg:['#0b1d4a','#14397a'],acc:'#ffffff',motif:'tricolor'},
    {id:'valentine',g:'o',n:"Valentine's Day",head:"Valentine's Special",sub:'A table for two, made special',bg:['#3a0a1e','#c2185b'],acc:'#ffc1d6',motif:'hearts'},
    {id:'mothers',g:'o',n:"Mother's Day",head:"Happy Mother's Day",sub:'Treat the one who feeds everyone',bg:['#3a1230','#b5487a'],acc:'#ffe0ec',motif:'flowers'},
    {id:'weekend',g:'o',n:'Weekend special',head:'Weekend Special',sub:'Make your weekend delicious',bg:['#0b0b2b','#4a1f8a'],acc:'#ffd166',motif:'confetti'},
    {id:'opening',g:'o',n:'Grand opening',head:'Grand Opening',sub:'Come and taste something new',bg:['#111111','#3a2a08'],acc:'#ffd24d',motif:'balloons'},
    {id:'newmenu',g:'o',n:'New menu',head:'New Menu Is Here',sub:'Fresh dishes, fresh flavours',bg:['#0b2a2a','#117a6b'],acc:'#ffe08a',motif:'confetti'},
    {id:'happy',g:'o',n:'Happy hours',head:'Happy Hours',sub:'Good food, good mood',bg:['#2a0a2a','#b0136b'],acc:'#ffe14d',motif:'balloons'},
    {id:'offer',g:'o',n:'Special offer',head:'Special Offer',sub:'Today only at our restaurant',bg:['#0b0b0b','#2d2413'],acc:'#d4af37',motif:'burst'}];
  var HFONT={bold:'800 {s}px Montserrat,Arial Black,sans-serif',elegant:'700 {s}px "Playfair Display",Georgia,serif',classic:'italic 700 {s}px Georgia,serif'};
  function motif(x,m,W,H,acc,r){var cx=W/2,top=H*.02,mh=H*.3,i,j,k;
    if(m==='diya'){for(i=0;i<3;i++){var s=i==1?1.25:.85,px=cx+(i-1)*W*.28,py=top+mh*(i==1?.62:.72),R=70*s*(W/1080);
        glow(x,px,py-R*.6,R*3.2,'rgba(255,200,80,A)',.55);
        x.fillStyle='#b4691a';x.beginPath();x.ellipse(px,py,R*1.25,R*.5,0,0,Math.PI);x.fill();x.fillStyle='#e29a3a';x.beginPath();x.ellipse(px,py,R*1.25,R*.22,0,0,Math.PI*2);x.fill();
        x.beginPath();x.moveTo(px,py-R*1.9);x.quadraticCurveTo(px+R*.5,py-R*.7,px,py-R*.2);x.quadraticCurveTo(px-R*.5,py-R*.7,px,py-R*1.9);x.fillStyle='#fff3c4';x.fill()}
      for(k=0;k<26;k++)star(x,r()*W,r()*mh+top,6+r()*10,4,'rgba(255,225,140,'+(.3+r()*.6)+')')}
    else if(m==='mandala'){var R0=mh*.46,cy=top+mh*.52;glow(x,cx,cy,R0*1.6,'rgba(255,209,102,A)',.35);
      for(var ring=0;ring<4;ring++){var n=10+ring*4,rad=R0*(1-ring*.2);for(i=0;i<n;i++){var a=i/n*Math.PI*2+ring*.2;x.save();x.translate(cx+Math.cos(a)*rad*.72,cy+Math.sin(a)*rad*.72);x.rotate(a);x.fillStyle=ring%2?acc:'rgba(255,255,255,.85)';x.globalAlpha=.8;x.beginPath();x.ellipse(0,0,rad*.22,rad*.09,0,0,Math.PI*2);x.fill();x.restore()}}
      x.globalAlpha=1;x.fillStyle=acc;x.beginPath();x.arc(cx,cy,R0*.1,0,Math.PI*2);x.fill()}
    else if(m==='splash'){var cols=['#ff3d81','#ffe14d','#2dd4bf','#60a5fa','#fb923c','#a78bfa'];for(i=0;i<22;i++){var px=r()*W,py=top+r()*mh,R=30+r()*90;x.globalAlpha=.55;x.fillStyle=cols[i%6];x.beginPath();x.arc(px,py,R,0,Math.PI*2);x.fill();for(j=0;j<6;j++){x.beginPath();x.arc(px+(r()-.5)*R*3,py+(r()-.5)*R*3,R*.18,0,Math.PI*2);x.fill()}}x.globalAlpha=1}
    else if(m==='moon'){var cy=top+mh*.5,R=mh*.36;glow(x,cx,cy,R*2.4,'rgba(243,217,138,A)',.3);var oc=document.createElement('canvas');oc.width=oc.height=Math.ceil(R*2.4);var ox=oc.getContext('2d');ox.fillStyle=acc;ox.beginPath();ox.arc(R*1.2,R*1.2,R,0,Math.PI*2);ox.fill();ox.globalCompositeOperation='destination-out';ox.beginPath();ox.arc(R*1.2+R*.42,R*1.2-R*.1,R*.88,0,Math.PI*2);ox.fill();x.drawImage(oc,cx-R*1.2,cy-R*1.2);
      for(i=0;i<24;i++)star(x,r()*W,top+r()*mh,6+r()*12,5,'rgba(255,240,190,'+(.3+r()*.6)+')');star(x,cx+R*.9,cy-R*.35,R*.22,5,acc)}
    else if(m==='tree'){var cy2=top+mh*.9,bw=mh*.55;for(i=0;i<3;i++){var w=bw*(1-i*.25),y0=cy2-i*mh*.26;x.fillStyle=i%2?'#2e8b50':'#237a42';x.beginPath();x.moveTo(cx,y0-mh*.4);x.lineTo(cx+w/2,y0);x.lineTo(cx-w/2,y0);x.closePath();x.fill();for(j=0;j<4;j++){x.fillStyle=['#ff5a5a','#ffd166','#fff','#7dd3fc'][j];x.beginPath();x.arc(cx+(r()-.5)*w*.6,y0-r()*mh*.25,7,0,Math.PI*2);x.fill()}}
      star(x,cx,cy2-mh*.26*2-mh*.4,34,5,'#ffd166');for(i=0;i<60;i++){x.fillStyle='rgba(255,255,255,'+(.3+r()*.6)+')';x.beginPath();x.arc(r()*W,top+r()*mh*1.1,2+r()*4,0,Math.PI*2);x.fill()}}
    else if(m==='fire'){var fc=['#f3d98a','#ff7ab6','#7dd3fc','#fff'];for(var b=0;b<4;b++){var bx=W*(.2+b*.2)+(r()-.5)*60,by=top+mh*(.3+r()*.4),n2=22,R2=60+r()*80;x.strokeStyle=fc[b%4];x.lineWidth=4;x.lineCap='round';for(i=0;i<n2;i++){var a2=i/n2*Math.PI*2;x.globalAlpha=.9;x.beginPath();x.moveTo(bx+Math.cos(a2)*R2*.35,by+Math.sin(a2)*R2*.35);x.lineTo(bx+Math.cos(a2)*R2,by+Math.sin(a2)*R2);x.stroke();x.fillStyle=fc[b%4];x.beginPath();x.arc(bx+Math.cos(a2)*R2*1.12,by+Math.sin(a2)*R2*1.12,4,0,Math.PI*2);x.fill()}}x.globalAlpha=1}
    else if(m==='kite'){var kc=['#ff5a5f','#ffd166','#06d6a0','#ffffff','#f78c6b','#a78bfa'];for(i=0;i<6;i++){var kx=W*(.1+i*.16)+(r()-.5)*30,ky=top+mh*(.2+((i*37)%5)/9),ks=44+r()*34;x.save();x.translate(kx,ky);x.rotate((r()-.5)*.8);x.fillStyle=kc[i];x.beginPath();x.moveTo(0,-ks*1.2);x.lineTo(ks*.8,0);x.lineTo(0,ks*1.4);x.lineTo(-ks*.8,0);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=2;x.beginPath();x.moveTo(0,-ks*1.2);x.lineTo(0,ks*1.4);x.moveTo(-ks*.8,0);x.lineTo(ks*.8,0);x.stroke();x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.beginPath();x.moveTo(0,ks*1.4);x.quadraticCurveTo(-30,ks*2.4,10,ks*3.4);x.stroke();x.restore()}
      glow(x,cx,top+mh*.1,W*.5,'rgba(255,240,160,A)',.25)}
    else if(m==='tricolor'){var cy3=top+mh*.5,R3=mh*.36;glow(x,cx-W*.28,cy3,mh*.8,'rgba(255,153,51,A)',.45);glow(x,cx+W*.28,cy3,mh*.8,'rgba(19,136,8,A)',.45);
      x.fillStyle='#ff9933';rr(x,cx-W*.36,cy3-R3-24,W*.72,18,9);x.fill();x.fillStyle='#fff';rr(x,cx-W*.36,cy3+R3+6,W*.72,18,9);x.fill();x.fillStyle='#138808';rr(x,cx-W*.36,cy3+R3+34,W*.72,18,9);x.fill();
      x.strokeStyle='#fff';x.lineWidth=7;x.beginPath();x.arc(cx,cy3,R3,0,Math.PI*2);x.stroke();x.lineWidth=3;for(i=0;i<24;i++){var a3=i/24*Math.PI*2;x.beginPath();x.moveTo(cx,cy3);x.lineTo(cx+Math.cos(a3)*R3,cy3+Math.sin(a3)*R3);x.stroke()}x.fillStyle='#fff';x.beginPath();x.arc(cx,cy3,R3*.12,0,Math.PI*2);x.fill()}
    else if(m==='hearts'){function heart(hx,hy,s,fill){x.save();x.translate(hx,hy);x.scale(s,s);x.beginPath();x.moveTo(0,.3);x.bezierCurveTo(-.9,-.4,-.5,-1,0,-.55);x.bezierCurveTo(.5,-1,.9,-.4,0,.3);x.fillStyle=fill;x.fill();x.restore()}
      glow(x,cx,top+mh*.55,mh*.9,'rgba(255,80,130,A)',.4);for(i=0;i<22;i++)heart(r()*W,top+r()*mh,20+r()*60,'rgba(255,'+(120+Math.floor(r()*100))+',160,'+(.25+r()*.5)+')');heart(cx,top+mh*.58,mh*.55,acc)}
    else if(m==='balloons'){var bc=['#ff5a5f','#ffd166','#06d6a0','#60a5fa','#f472b6','#a78bfa'];for(i=0;i<9;i++){var bx2=W*(.06+i*.11)+(r()-.5)*30,by2=top+mh*(.25+r()*.45),br=46+r()*30;x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=2;x.beginPath();x.moveTo(bx2,by2+br*1.2);x.quadraticCurveTo(bx2-20,by2+br*2.2,bx2+6,by2+br*3.2);x.stroke();x.fillStyle=bc[i%6];x.beginPath();x.ellipse(bx2,by2,br*.82,br,0,0,Math.PI*2);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(bx2-br*.3,by2-br*.35,br*.18,br*.3,.5,0,Math.PI*2);x.fill()}}
    else if(m==='flowers'){for(var side=0;side<2;side++){for(i=0;i<=16;i++){var t=i/16,gx=side?W-t*W*.6:t*W*.6,gy=top-10+Math.sin(t*Math.PI*.9)*mh*.62;[['#ff8c1a',26],['#ffb300',16]].forEach(function(c,q2){x.fillStyle=c[0];x.beginPath();x.arc(gx,gy+(i%2?6:0),c[1],0,Math.PI*2);x.fill()})}}
      glow(x,cx,top+mh*.45,mh*.8,'rgba(255,200,80,A)',.3);for(i=0;i<5;i++)star(x,W*(.3+i*.1),top+mh*(.3+(i%2)*.25),12,4,'rgba(255,230,150,.8)')}
    else if(m==='confetti'){var cc=['#ff5a5f','#ffd166','#06d6a0','#60a5fa','#f472b6','#fff'];for(i=0;i<70;i++){x.save();x.translate(r()*W,top+r()*mh*1.1);x.rotate(r()*3);x.fillStyle=cc[i%6];x.globalAlpha=.85;x.fillRect(-9,-4,18+r()*10,8);x.restore()}x.globalAlpha=1;glow(x,cx,top+mh*.5,mh*.8,'rgba(255,255,255,A)',.08)}
    else if(m==='burst'){var cy4=top+mh*.55;x.save();x.translate(cx,cy4);for(i=0;i<28;i++){x.rotate(Math.PI*2/28);var g=x.createLinearGradient(0,0,0,-mh);g.addColorStop(0,'rgba(212,175,55,.45)');g.addColorStop(1,'rgba(212,175,55,0)');x.fillStyle=g;x.beginPath();x.moveTo(-16,0);x.lineTo(16,0);x.lineTo(0,-mh*.95);x.closePath();x.fill()}x.restore();for(i=0;i<20;i++)star(x,r()*W,top+r()*mh,6+r()*10,4,'rgba(255,225,140,'+(.3+r()*.6)+')')}}
  /* ---------- poster ---------- */
  function poster(o){/* o:{R,logo,fest,head,sub,offer,fmt,url,scale,cust:{c1,c2,acc,motif,font,qr,logo,frame}} */
    var f=Object.assign({},o.fest),cu=o.cust||{},R=o.R,W=1080,H=o.fmt==='post'?1080:1920,S=o.scale||1,c=document.createElement('canvas');c.width=W*S;c.height=H*S;var x=c.getContext('2d');x.scale(S,S);
    if(validHex(cu.c1)&&validHex(cu.c2))f.bg=[cu.c1,cu.c2];if(validHex(cu.acc))f.acc=cu.acc;if(cu.motif)f.motif=cu.motif;
    var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,f.bg[0]);g.addColorStop(1,f.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
    var acc=f.acc;glow(x,W/2,H*.35,W*.9,'rgba(255,255,255,A)',.07);
    if(o.real)o.real.back(x,W,H,f,acc,o.fmt==='post');else if(f.motif!=='none')motif(x,f.motif,W,H,acc,seed(f.id.length*977+13));
    if(cu.frame!==false){x.strokeStyle=acc;x.globalAlpha=.7;x.lineWidth=6;x.strokeRect(36,36,W-72,H-72);x.lineWidth=2;x.strokeRect(58,58,W-116,H-116);x.globalAlpha=1}
    x.textAlign='center';x.textBaseline='alphabetic';
    var post=o.fmt==='post',y=H*(post?.37:.4);
    var lh=cu.logo===false?0:logoBox(x,o.logo,W/2,y,post?240:380,post?90:150,R.logo_badge);if(lh)y+=lh+(post?40:60);
    x.fillStyle='#fff';var ns=fit(x,R.name.toUpperCase(),W-200,post?54:64,'700','Georgia,serif');x.font='700 '+ns+'px Georgia,serif';x.fillText(R.name.toUpperCase(),W/2,y+ns*.4);y+=ns*.4+(post?44:80);
    var hd=(o.head||f.head),ft=HFONT[cu.font]||HFONT.bold,fam=ft.replace('{s}','100').replace(/^.*?100px /,''),wt=ft.split(' {s}px')[0],hs=fit(x,hd,W-160,post?120:170,wt,fam);
    if(o.real)o.real.head(x,hd,ft.replace('{s}',hs),W/2,y+hs*.9,acc,hs);else{x.fillStyle=acc;x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=24;x.font=ft.replace('{s}',hs);x.fillText(hd,W/2,y+hs*.9);x.shadowBlur=0}y+=hs*.9+(post?64:90);
    x.fillStyle='rgba(255,255,255,.92)';y=wrap(x,o.sub||f.sub,W-220,'500 '+(post?36:54)+'px Georgia,serif',post?46:70,y,W/2,2);
    if(o.offer){y+=post?22:40;x.font='800 '+(post?44:58)+'px Montserrat,Arial Black,sans-serif';var tw=Math.min(W-160,x.measureText(o.offer).width+90),ph=post?96:126;
      var pg=x.createLinearGradient(0,y,0,y+ph);pg.addColorStop(0,'#fff6d6');pg.addColorStop(1,acc);x.fillStyle=pg;rr(x,W/2-tw/2,y,tw,ph,ph/2);x.fill();x.fillStyle='#1a1205';var os=fit(x,o.offer,tw-70,post?44:58,'800','Montserrat,Arial Black,sans-serif');x.font='800 '+os+'px Montserrat,Arial Black,sans-serif';x.fillText(o.offer,W/2,y+ph/2+os*.36)}
    var bh=post?190:300,by=H-bh-80;x.fillStyle='rgba(0,0,0,.35)';rr(x,80,by,W-160,bh,28);x.fill();
    var qs=post?120:190,hasQ=cu.qr!==false&&o.url&&qrDraw(x,o.url,110+16,by+(bh-qs)/2,qs);
    var tx=hasQ?110+qs+70:W/2;x.textAlign=hasQ?'left':'center';x.fillStyle='#fff';x.font='700 '+(post?34:44)+'px Montserrat,Arial,sans-serif';
    if(hasQ){x.fillText('Scan to order',tx,by+bh/2-(post?6:14));x.fillStyle=acc;x.font='500 '+(post?26:32)+'px Arial,sans-serif';if(R.city)x.fillText(R.city,tx,by+bh/2+(post?36:48))}
    else{var cta=[R.address,R.city].filter(Boolean).join(', ')||R.name;wrap(x,cta,W-260,'700 '+(post?32:40)+'px Montserrat,Arial,sans-serif',post?42:52,by+bh/2-(post?8:16),W/2,2);if(R.phone){x.fillStyle=acc;x.font='600 '+(post?28:34)+'px Arial,sans-serif';x.fillText(R.phone,W/2,by+bh-(post?30:48))}}
    x.textAlign='center';x.fillStyle='rgba(255,255,255,.55)';x.font='400 24px Arial,sans-serif';x.fillText('P O W E R E D   B Y   D I N E O S',W/2,H-40);
    if(o.real)o.real.front(x,W,H);
    return c}

  /* ---------- menu book (A4 pages) ---------- */
  var PW=1240,PH=1754,MX=96;
  var BASE=[{id:'dark',name:'Dark gold',bg:'#0e0d0b',card:'#1a1815',tx:'#efe7d6',mut:'#a69a80',acc:'#d9b46a',on:'#1a1206',hf:'Georgia,serif',bf:'Arial,sans-serif'},
            {id:'light',name:'Light cream',bg:'#fffdf8',card:'#f3ecdc',tx:'#14110c',mut:'#6b5d3f',acc:'#a97a2d',on:'#ffffff',hf:'Georgia,serif',bf:'Arial,sans-serif'}];
  function palettes(R,full){var BL=W3.BrandLib,L=BASE.slice();if(!full||!BL)return L;
    function fromTheme(id,name,t){var d=BL.theme(t);if(!d)return null;var fs=d.font&&d.font.fs?d.font.fs:'Georgia,serif',bf=d.fontKey==='playful'?"'Poppins',Arial,sans-serif":'Arial,sans-serif';if(d.fontKey==='modern')fs='Arial,sans-serif';if(d.fontKey==='classic')fs='Georgia,serif';
      return{id:id,name:name,bg:d.bg,card:d.card,tx:d.tx,mut:d.mut,acc:d.gold,on:d.on,hf:fs,bf:bf,link:d.font&&d.font.link}}
    if(R.brand_theme){var t=R.brand_theme==='custom'?R.brand_custom:BL.themeById(R.brand_theme);var p=t&&fromTheme('site','My site theme',t);if(p)L.unshift(p)}
    BL.themes.forEach(function(t){var p=fromTheme(t.id,t.name,t);if(p)L.push(p)});return L}
  function priceNum(n){n=+n;return '₹'+(n%1?n.toFixed(2):n)}
  function sizeLine(it){var g=(it.options||[]).find(function(o){return o.type==='size'});return g&&g.choices&&g.choices.length>1?g.choices.map(function(c){return c.name+' '+priceNum(c.price)}).join('  ·  '):''}
  function vegMark(x,X,Y,veg){var c=veg?'#1c8a3a':'#c0392b';x.strokeStyle=c;x.lineWidth=2.5;x.strokeRect(X,Y,22,22);x.fillStyle=c;x.beginPath();x.arc(X+11,Y+11,6,0,Math.PI*2);x.fill()}
  function pageFrame(x,P,n,total,R,url){x.fillStyle=P.bg;x.fillRect(0,0,PW,PH);x.strokeStyle=P.acc;x.lineWidth=4;x.strokeRect(36,36,PW-72,PH-72);x.lineWidth=1.2;x.strokeRect(52,52,PW-104,PH-104)}
  function menuBook(o){/* o:{R,cats,items,logo,cover,P,line,desc,showCover,url,scale} -> array of canvases */
    var R=o.R,P=o.P,S=o.scale||1,pages=[],tm=document.createElement('canvas').getContext('2d');
    function mk(){var c=document.createElement('canvas');c.width=PW*S;c.height=PH*S;var x=c.getContext('2d');x.scale(S,S);x.textBaseline='alphabetic';pages.push({c:c,x:x});return pages[pages.length-1]}
    var avail=o.items.filter(function(i){return i.available!==false}),groups=[];
    o.cats.forEach(function(ct){var L=avail.filter(function(i){return i.category_id===ct.id});if(L.length)groups.push({n:ct.name,L:L})});
    var un=avail.filter(function(i){return !i.category_id||!o.cats.some(function(ct){return ct.id===i.category_id})});if(un.length)groups.push({n:groups.length?'More dishes':'Menu',L:un});
    /* cover */
    if(o.showCover!==false){var cv=mk(),x=cv.x;pageFrame(x,P);x.textAlign='center';var y=150;
      if(o.cover){var k=Math.max((PW-104)/o.cover.width,720/o.cover.height),w=o.cover.width*k,h=o.cover.height*k;x.save();x.beginPath();x.rect(52,52,PW-104,760);x.clip();x.drawImage(o.cover,PW/2-w/2,52+380-h/2,w,h);var g=x.createLinearGradient(0,500,0,812);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,P.bg);x.fillStyle=g;x.fillRect(52,500,PW-104,312);x.restore();y=860}
      else{x.fillStyle=P.acc;for(var i=0;i<5;i++)star(x,PW/2+(i-2)*60,y-60+(i==2?-10:0),i==2?18:10,4,P.acc);y=200}
      var lh=o.logo?logoBox(x,o.logo,PW/2,y,420,o.cover?170:240,R.logo_badge):0;y+=lh?lh+60:20;
      x.fillStyle=P.tx;var ns=fit(x,R.name.toUpperCase(),PW-260,86,'700',P.hf);x.font='700 '+ns+'px '+P.hf;x.fillText(R.name.toUpperCase(),PW/2,y+ns*.7);y+=ns*.7+70;
      x.fillStyle=P.acc;x.font='600 38px '+P.bf;x.letterSpacing='14px';x.fillText('M E N U',PW/2+7,y);x.letterSpacing='0px';y+=50;x.fillRect(PW/2-90,y,180,4);y+=70;
      if(o.line){x.fillStyle=P.mut;x.font='italic 34px '+P.hf;y=wrap(x,o.line,PW-340,'italic 34px '+P.hf,46,y,PW/2,2)+10}
      var loc=[R.address,R.city].filter(Boolean).join(', ');x.fillStyle=P.mut;x.font='400 26px '+P.bf;if(loc)wrap(x,loc,PW-300,'400 26px '+P.bf,36,PH-190,PW/2,2);if(R.phone){x.fillStyle=P.acc;x.font='600 28px '+P.bf;x.fillText(R.phone,PW/2,PH-110)}}
    /* flow */
    var colW=(PW-MX*2-60)/2,top=190,bot=PH-150;
    function blockH(it){var h=44;tm.font='400 22px '+P.bf;if(o.desc!==false&&it.description){var n=Math.min(2,lines(tm,it.description,colW-34-130,'400 22px '+P.bf).length);h+=n*29}if(sizeLine(it))h+=30;return h+22}
    var pg=null,col=0,y=top,cnt=0,x2,pm=0;
    function newPage(){pg=mk();x2=pg.x;pageFrame(x2,P);x2.textAlign='center';x2.fillStyle=P.acc;x2.font='600 24px '+P.bf;x2.letterSpacing='8px';x2.fillText(R.name.toUpperCase().slice(0,40),PW/2+4,110);x2.letterSpacing='0px';x2.globalAlpha=.5;x2.fillRect(PW/2-60,126,120,2);x2.globalAlpha=1;col=0;y=top;pm=0}
    function nextCol(){if(col===0){pm=Math.max(pm,y);col=1;y=top}else newPage()}
    newPage();
    groups.forEach(function(gp){
      var first=gp.L[0],need=84+(first?blockH(first):0);if(y+need>bot)nextCol();
      var X=MX+col*(colW+60);x2.textAlign='left';x2.fillStyle=P.acc;var hs=fit(x2,gp.n.toUpperCase(),colW,34,'700',P.hf);x2.font='700 '+hs+'px '+P.hf;x2.letterSpacing='3px';x2.fillText(gp.n.toUpperCase(),X,y+34);x2.letterSpacing='0px';x2.globalAlpha=.55;x2.fillRect(X,y+52,colW,2);x2.globalAlpha=1;y+=84;
      gp.L.forEach(function(it,ix){var h=blockH(it);if(y+h>bot){nextCol();X=MX+col*(colW+60);x2.textAlign='left';x2.fillStyle=P.acc;x2.font='italic 600 24px '+P.hf;x2.fillText(gp.n+' (continued)',X,y+26);y+=54}
        var Y=y;vegMark(x2,X,Y+6,it.veg!==false);var nx=X+36,pw=110;x2.textAlign='left';x2.fillStyle=P.tx;x2.font='600 30px '+P.hf;var nm=it.name;while(x2.measureText(nm).width>colW-36-pw&&nm.length>4)nm=nm.slice(0,-2);if(nm!==it.name)nm+='…';x2.fillText(nm,nx,Y+28);
        x2.textAlign='right';x2.fillStyle=P.acc;x2.font='700 30px '+P.bf;x2.fillText(priceNum(it.price),X+colW,Y+28);x2.textAlign='left';var yy=Y+28;
        if(o.desc!==false&&it.description){x2.fillStyle=P.mut;var L=lines(x2,it.description,colW-34-130,'400 22px '+P.bf).slice(0,2),all=lines(x2,it.description,colW-34-130,'400 22px '+P.bf);if(all.length>2)L[1]=L[1].replace(/\s*\S*$/,'')+'…';x2.font='400 22px '+P.bf;L.forEach(function(s,i){x2.fillText(s,nx,yy+30+i*29)});yy+=L.length*29}
        var sl=sizeLine(it);if(sl){x2.fillStyle=P.acc;x2.font='500 21px '+P.bf;x2.fillText(sl,nx,yy+32)}
        y+=h;cnt++})
      y+=12});
    /* closing block */
    var tk=!!o.url,ch=250,cyTop=PH-150-ch+10;if(Math.max(pm,y)>cyTop-30)newPage();
    var cy=PH-150-ch+10,cx0=MX;x2=pg.x;x2.fillStyle=P.card;rr(x2,cx0,cy,PW-MX*2,ch,26);x2.fill();x2.strokeStyle=P.acc;x2.lineWidth=2;rr(x2,cx0,cy,PW-MX*2,ch,26);x2.stroke();
    var qs=150,qx=cx0+60;var hasQ=tk&&qrDraw(x2,o.url,qx+14,cy+(ch-qs)/2,qs);var tx=hasQ?qx+qs+90:cx0+60;x2.textAlign='left';
    x2.fillStyle=P.tx;x2.font='700 38px '+P.hf;x2.fillText(hasQ?'Scan to order':R.name,tx,cy+78);x2.fillStyle=P.mut;x2.font='400 24px '+P.bf;var yy2=cy+120;
    [hasQ?'Order from your phone. No app needed.':'',[R.address,R.city].filter(Boolean).join(', '),R.phone?'Call: '+R.phone:'',R.ig_url?'Instagram: '+R.ig_url.replace(/^https?:\/\/(www\.)?/,'').slice(0,46):''].filter(Boolean).slice(0,4).forEach(function(s,i){x2.fillText(s,tx,yy2+i*34)});
    x2.textAlign='center';x2.fillStyle=P.mut;x2.font='400 22px '+P.bf;if(R.gst_mode&&R.gst_mode!=='none')x2.fillText(R.prices_include_tax?'All prices include taxes.':'Taxes extra as applicable.',PW/2,PH-112);
    /* footers */
    var total=pages.length;pages.forEach(function(p,i){var x3=p.x;x3.textAlign='center';x3.fillStyle=P.mut;x3.globalAlpha=.8;x3.font='400 20px '+P.bf;x3.letterSpacing='5px';x3.fillText('POWERED BY DINEOS',PW/2+2,PH-72);x3.letterSpacing='0px';if(!(i===0&&o.showCover!==false)){x3.textAlign='right';x3.fillText(String(i+1-(o.showCover!==false?1:0))+' / '+(total-(o.showCover!==false?1:0)),PW-MX,PH-72)}x3.globalAlpha=1});
    return pages.map(function(p){return p.c})}
  /* ---------- PDF (A4, one JPEG per page) ---------- */
  function pdf(cs){var enc=new TextEncoder(),parts=[],off=0,xr=[];function push(b){if(typeof b==='string')b=enc.encode(b);parts.push(b);off+=b.length}
    function bytes(c){var d=c.toDataURL('image/jpeg',.9).split(',')[1],s=atob(d),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
    push('%PDF-1.4\n');var n=cs.length;xr[1]=off;push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    xr[2]=off;push('2 0 obj\n<< /Type /Pages /Count '+n+' /Kids ['+cs.map(function(_,i){return (3+3*i)+' 0 R'}).join(' ')+'] >>\nendobj\n');
    cs.forEach(function(c,i){var p=3+3*i,ct='q 595 0 0 842 0 0 cm /Im0 Do Q',jb=bytes(c);
      xr[p]=off;push(p+' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 '+(p+2)+' 0 R >> >> /Contents '+(p+1)+' 0 R >>\nendobj\n');
      xr[p+1]=off;push((p+1)+' 0 obj\n<< /Length '+ct.length+' >>\nstream\n'+ct+'\nendstream\nendobj\n');
      xr[p+2]=off;push((p+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+c.width+' /Height '+c.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jb.length+' >>\nstream\n');push(jb);push('\nendstream\nendobj\n')});
    var N=3+3*n,xo=off;push('xref\n0 '+N+'\n0000000000 65535 f \n');for(var i=1;i<N;i++)push(('0000000000'+xr[i]).slice(-10)+' 00000 n \n');
    push('trailer\n<< /Size '+N+' /Root 1 0 R >>\nstartxref\n'+xo+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}
  function printPages(cs){var f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;top:0;width:210mm;height:297mm;border:0';document.body.appendChild(f);var d=f.contentWindow.document;d.open();
    d.write('<!doctype html><html><head><style>@page{size:A4;margin:0}html,body{margin:0;padding:0}img{display:block;width:210mm;height:297mm;page-break-after:always}</style></head><body>'+cs.map(function(c){return '<img src="'+c.toDataURL('image/jpeg',.92)+'">'}).join('')+'</body></html>');d.close();
    setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){}setTimeout(function(){f.remove()},60000)},700)}
  W3.V37={poster:poster,menuBook:menuBook,pdf:pdf,FEST:FEST,MOTIFS:MOTIFS,palettes:palettes,printPages:printPages};

  /* ---------- UI ---------- */
  if(typeof TABS==='undefined'||typeof draw==='undefined'||typeof vRest==='undefined')return;
  var q=function(s,r){return (r||document).querySelector(s)};
  var mi=TABS.findIndex(function(t){return t[0]==='mkt'});TABS.splice(mi+1,0,['share','Share & Posters']);
  var _d=draw;draw=function(){if(tab==='share')return vShare();return _d()};
  var st=document.createElement('style');st.textContent='.v37 .pnl{padding:18px;margin-bottom:16px}.v37 h4{font:600 1.15rem "Cormorant Garamond",serif;margin:0 0 4px}.v37 h5{font-size:.74rem;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);margin:14px 0 6px}.v37 .sub{color:var(--mut);font-size:.86rem;margin-bottom:14px}.v37 .pv{display:block;max-width:300px;width:100%;margin:14px auto;border-radius:12px;border:1px solid var(--line2);background:#000}.v37 .strip{display:flex;gap:12px;overflow-x:auto;padding:6px 2px 12px;scroll-snap-type:x mandatory}.v37 .strip img{height:360px;width:auto;border-radius:8px;border:1px solid var(--line2);scroll-snap-align:center;flex:none;background:#000}.v37 .lk{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.v37 .lk button{flex:1 1 30%;min-width:90px;border:1px solid var(--line2);border-radius:12px;background:none;color:var(--tx);padding:10px 8px;font-size:.82rem;cursor:pointer}.v37 .lk button.on{border-color:var(--gold);background:rgba(217,180,106,.12);font-weight:600}.v37 .acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px}.v37 .acts .btn{flex:1;min-width:130px}.v37 .urlb{word-break:break-all;font-size:.82rem;padding:10px 12px;border:1px dashed var(--line2);border-radius:10px;margin:8px 0;color:var(--mut)}.v37 .cz{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0}.v37 .cz label{font-size:.72rem;color:var(--mut);display:block}.v37 .cz input[type=color]{width:100%;height:42px;border:1px solid var(--line2);border-radius:10px;background:none;padding:2px}.v37 .tgl{display:flex;gap:14px;flex-wrap:wrap;margin:10px 0;font-size:.86rem}.v37 .tgl label{display:flex;gap:6px;align-items:center}.v37 select{width:100%}';document.head.appendChild(st);
  function shareUrl(){return location.origin+location.pathname.replace(/[^/]*$/,'')+'order.html?r='+encodeURIComponent(R.slug)+'&t=pickup'}
  function save(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},6000)}
  function dl(c,name){c.toBlob(function(b){save(b,name)},'image/png')}
  function shareFile(blob,name,type,text){var f=new File([blob],name,{type:type});if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:text}).catch(function(){})}else{save(blob,name);toast('Saved. Attach it in WhatsApp or Instagram.','ok')}}
  var KEY='dineos-v37-';var ST={f:'diwali',fmt:'story',theme:'dark',head:'',sub:'',offer:'',line:'',desc:true,cover:true,cu:{qr:true,logo:true,frame:true,font:'bold'}};
  function vShare(){if(role!=='owner')return;
    try{var sv=JSON.parse(localStorage.getItem(KEY+R.id)||'null');if(sv&&typeof sv==='object'){['f','fmt','theme','line','desc','cover'].forEach(function(k){if(sv[k]!==undefined)ST[k]=sv[k]});if(sv.cu)ST.cu=Object.assign(ST.cu,sv.cu)}}catch(e){}
    var v=q('#view'),url=shareUrl(),tk=!!R.takeaway,full=true,logo=null,cover=null,tmr=null;
    v.innerHTML='<div class="v37" style="margin-top:20px">'
     +'<div class="panel pnl"><h4>Share your menu link</h4><p class="sub">Send your menu to guests on WhatsApp or put it in your Instagram bio. Guests can order pickup from it.</p>'
     +(tk?'<div class="urlb" id="v37u">'+esc(url)+'</div><div class="acts"><button class="btn" id="v37wa">Share on WhatsApp</button><button class="btn ghost" id="v37cp">Copy link</button></div>'
        :'<div class="urlb">Pickup orders are off, so a shareable ordering link is not available. Turn on Pickup in Settings to use this.</div>')+'</div>'
     +'<div class="panel pnl"><h4>Printable menu book</h4><p class="sub">Your full menu as a ready-to-print A4 booklet: cover page, every dish, prices and a QR code. It is made from your live menu, so when you change dishes or prices on the site, the booklet updates too. Just open this tab again.</p>'
     +'<h5>Design</h5><div class="lk" id="v37k"></div><p class="hint" id="v37kh" style="display:none">More menu designs and your cover photo come with a paid plan.</p>'
     +'<div class="fld"><label for="v37l">Cover line (optional)</label><input id="v37l" maxlength="60" placeholder="Example: Fresh. Tasty. Made with love."></div>'
     +'<div class="tgl"><label><input type="checkbox" id="v37c"> Cover page</label><label><input type="checkbox" id="v37d"> Dish descriptions</label></div>'
     +'<p class="sub" id="v37pn">Preparing pages…</p><div class="strip" id="v37st"></div>'
     +'<div class="acts"><button class="btn" id="v37pdf">Download PDF</button><button class="btn ghost" id="v37pr">Print</button><button class="btn ghost" id="v37psh">Share PDF</button></div><p class="hint" style="margin-top:10px">Tip: for best print quality choose A4 and "Actual size" in the print screen.</p></div>'
     +'<div class="panel pnl"><h4>Festival and offer posters</h4><p class="sub">Pick a festival or occasion, change the words and colours, and share. Your logo and name are added automatically.</p>'
     +'<h5>Festivals</h5><div class="lk" id="v37f1"></div><h5>Occasions</h5><div class="lk" id="v37f2"></div>'
     +'<div class="lk" id="v37t"><button data-m="story">Story (tall)</button><button data-m="post">Post (square)</button></div>'
     +'<div class="fld"><label for="v37h">Headline</label><input id="v37h" maxlength="30"></div><div class="fld"><label for="v37s">Message</label><input id="v37s" maxlength="70"></div><div class="fld"><label for="v37o">Offer (optional)</label><input id="v37o" maxlength="36" placeholder="Example: Flat 10% off today"></div>'
     +'<h5>Make it yours</h5><div class="cz"><div><label>Top colour</label><input type="color" id="v37c1"></div><div><label>Bottom colour</label><input type="color" id="v37c2"></div><div><label>Accent</label><input type="color" id="v37ca"></div></div>'
     +'<div class="fld"><label for="v37m">Decoration</label><select id="v37m">'+Object.keys(MOTIFS).map(function(k){return '<option value="'+k+'">'+MOTIFS[k]+'</option>'}).join('')+'</select></div>'
     +'<div class="fld"><label>Poster look</label><div class="lk" id="v37lk"><button data-l="real">Realistic 3D</button><button data-l="art">Classic art</button></div><small class="hint" id="v37lh"></small></div>'
     +'<div class="fld"><label for="v37ft">Headline style</label><select id="v37ft"><option value="bold">Bold modern</option><option value="elegant">Elegant serif</option><option value="classic">Classic italic</option></select></div>'
     +'<div class="tgl"><label><input type="checkbox" id="v37q"> QR code</label><label><input type="checkbox" id="v37lg"> My logo</label><label><input type="checkbox" id="v37fr"> Gold frame</label></div>'
     +'<div class="acts"><button class="btn ghost" id="v37bc">Use my brand colour</button><button class="btn ghost" id="v37rs">Reset design</button></div>'
     +'<img class="pv" id="v37pp" alt="Poster preview"><div class="acts"><button class="btn" id="v37pd">Download poster</button><button class="btn ghost" id="v37ps">Share</button></div><p class="hint" style="margin-top:10px">Tip: only promise offers you will honour. Make sure the offer is set up as a coupon or at the counter.</p></div></div>';
    function fest(){return FEST.find(function(f){return f.id===ST.f})}
    function pals(){return palettes(R,full)}
    function pal(){var L=pals();return L.find(function(p){return p.id===ST.theme})||L[0]}
    function persist(){try{localStorage.setItem(KEY+R.id,JSON.stringify({f:ST.f,fmt:ST.fmt,theme:ST.theme,line:ST.line,desc:ST.desc,cover:ST.cover,cu:ST.cu}))}catch(e){}}
    function book(sc){return menuBook({R:R,cats:cats,items:items,logo:logo,cover:full?cover:null,P:pal(),line:ST.line.trim(),desc:ST.desc,showCover:ST.cover,url:tk?url:null,scale:sc})}
    function wantReal(){return ST.cu.look!=='art'&&W3.P3D&&W3.P3D.ready()}
    function pst(sc){var f=fest(),mo=ST.cu.motif||f.motif,real=null;if(wantReal()&&mo!=='none'){try{real=W3.P3D.make({motif:mo,scale:sc})}catch(e){real=null}}return poster({real:real,R:R,logo:logo,fest:f,head:ST.head.trim()||f.head,sub:ST.sub.trim()||f.sub,offer:ST.offer.trim(),fmt:ST.fmt,url:tk?url:null,scale:sc,cust:ST.cu})}
    function ui(){var L=pals();q('#v37k').innerHTML=L.map(function(p){return '<button data-k="'+p.id+'" style="'+'border-left:6px solid '+p.acc+'">'+esc(p.name)+'</button>'}).join('');q('#v37kh').style.display=full?'none':'block';
      var fs=function(g){return FEST.filter(function(f){return f.g===g}).map(function(f){return '<button data-f="'+f.id+'">'+esc(f.n)+'</button>'}).join('')};q('#v37f1').innerHTML=fs('f');q('#v37f2').innerHTML=fs('o');
      q('#v37l').value=ST.line;q('#v37c').checked=ST.cover;q('#v37d').checked=ST.desc;sync()}
    function sync(){var f=fest(),cu=ST.cu;q('#v37h').value=ST.head||f.head;q('#v37s').value=ST.sub||f.sub;q('#v37o').value=ST.offer;q('#v37c1').value=validHex(cu.c1)?cu.c1:f.bg[0];q('#v37c2').value=validHex(cu.c2)?cu.c2:f.bg[1];q('#v37ca').value=validHex(cu.acc)?cu.acc:f.acc;q('#v37m').value=cu.motif||f.motif;q('#v37ft').value=cu.font||'bold';q('#v37q').checked=cu.qr!==false;q('#v37lg').checked=cu.logo!==false;q('#v37fr').checked=cu.frame!==false;marks()}
    function marks(){q('#v37k').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.k===pal().id)});['#v37f1','#v37f2'].forEach(function(s){q(s).querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.f===ST.f)})});q('#v37t').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.m===ST.fmt)});var lk=q('#v37lk');if(lk)lk.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.l===(ST.cu.look==='art'?'art':'real'))})}
    function prev(){clearTimeout(tmr);tmr=setTimeout(function(){persist();marks();
      try{var cs=book(.3);q('#v37st').innerHTML='';cs.forEach(function(c){var i=new Image();i.src=c.toDataURL('image/jpeg',.8);q('#v37st').appendChild(i)});q('#v37pn').textContent=cs.length+' page'+(cs.length>1?'s':'')+' · '+items.filter(function(i){return i.available!==false}).length+' dishes · A4'}catch(e){q('#v37pn').textContent='Could not build preview'}
      try{q('#v37pp').src=pst(.3).toDataURL('image/png')}catch(e){}
      var lh=q('#v37lh');if(ST.cu.look!=='art'&&W3.P3D&&!W3.P3D.ready()&&!ST.p3fail){if(lh)lh.textContent='Loading the 3D engine…';W3.P3D.load().then(function(){if(!W3.P3D.ready())throw 0;if(lh)lh.textContent='';prev()}).catch(function(){ST.p3fail=1;if(lh)lh.textContent='3D is not available on this phone or network, so the classic poster is shown.'})}
      else if(lh&&ST.cu.look!=='art'&&ST.p3fail)lh.textContent='3D is not available on this phone or network, so the classic poster is shown.';else if(lh)lh.textContent=''},40)}
    function onFont(){var p=pal();var l=p.link;if(l&&!document.querySelector('link[href="'+l+'"]')){var k=document.createElement('link');k.rel='stylesheet';k.href=l;document.head.appendChild(k)}}
    q('#v37k').onclick=function(e){var b=e.target.closest('[data-k]');if(!b)return;ST.theme=b.dataset.k;onFont();var fp=pal().link;(document.fonts&&fp?Promise.race([document.fonts.load('700 30px "Playfair Display"'),document.fonts.load('600 30px Poppins'),new Promise(function(r){setTimeout(r,1500)})]):Promise.resolve()).catch(function(){}).then(prev)};
    function fsel(e){var b=e.target.closest('[data-f]');if(!b)return;ST.f=b.dataset.f;ST.head='';ST.sub='';ST.cu=Object.assign({},ST.cu,{c1:undefined,c2:undefined,acc:undefined,motif:undefined});sync();prev()}
    q('#v37f1').onclick=fsel;q('#v37f2').onclick=fsel;
    q('#v37lk').onclick=function(e){var b=e.target.closest('[data-l]');if(!b)return;ST.cu.look=b.dataset.l;ST.p3fail=0;prev()};
    q('#v37t').onclick=function(e){var b=e.target.closest('[data-m]');if(!b)return;ST.fmt=b.dataset.m;prev()};
    q('#v37l').oninput=function(e){ST.line=e.target.value;prev()};q('#v37c').onchange=function(e){ST.cover=e.target.checked;prev()};q('#v37d').onchange=function(e){ST.desc=e.target.checked;prev()};
    q('#v37h').oninput=function(e){ST.head=e.target.value;prev()};q('#v37s').oninput=function(e){ST.sub=e.target.value;prev()};q('#v37o').oninput=function(e){ST.offer=e.target.value;prev()};
    [['#v37c1','c1'],['#v37c2','c2'],['#v37ca','acc']].forEach(function(a){q(a[0]).oninput=function(e){ST.cu[a[1]]=e.target.value;prev()}});
    q('#v37m').onchange=function(e){ST.cu.motif=e.target.value;prev()};q('#v37ft').onchange=function(e){ST.cu.font=e.target.value;prev()};
    [['#v37q','qr'],['#v37lg','logo'],['#v37fr','frame']].forEach(function(a){q(a[0]).onchange=function(e){ST.cu[a[1]]=e.target.checked;prev()}});
    q('#v37bc').onclick=function(){if(validHex(R.brand_color)){ST.cu.acc=R.brand_color;sync();prev()}else toast('Set your brand colour in the Restaurant tab first','bad')};
    q('#v37rs').onclick=function(){ST.cu={qr:true,logo:true,frame:true,font:'bold'};ST.head='';ST.sub='';ST.offer='';sync();prev()};
    q('#v37pdf').onclick=function(){var b=pdf(book(1));save(b,R.slug+'-menu.pdf')};
    q('#v37psh').onclick=function(){shareFile(pdf(book(1)),R.slug+'-menu.pdf','application/pdf',R.name+' menu')};
    q('#v37pr').onclick=function(){printPages(book(1))};
    q('#v37pd').onclick=function(){dl(pst(1),R.slug+'-'+ST.f+'-'+ST.fmt+'.png')};
    q('#v37ps').onclick=function(){pst(1).toBlob(function(b){shareFile(b,R.slug+'-'+ST.f+'.png','image/png',(ST.head||fest().head)+' from '+R.name)},'image/png')};
    if(tk){q('#v37cp').onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(function(){toast('Link copied','ok')},function(){var r=document.createRange();r.selectNodeContents(q('#v37u'));var s=getSelection();s.removeAllRanges();s.addRange(r);toast('Link selected. Tap copy.','ok')})};
      q('#v37wa').onclick=function(){var t=R.name+' menu. Order here: '+url;if(navigator.share)navigator.share({text:t}).catch(function(){});else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')}}
    ui();
    var fullP=Promise.resolve(DB.sb.rpc('brand_full',{rid:R.id})).then(function(r){full=r.error?true:r.data!==false}).catch(function(){});
    fullP.then(function(){if(!pals().some(function(p){return p.id===ST.theme}))ST.theme='dark';ui();return Promise.all([loadImg(R.logo_url),full?loadImg(R.cover_url):null])}).then(function(a){logo=a[0];cover=a[1];onFont();prev()});
  }
})();
