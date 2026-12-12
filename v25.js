/* DINEOS v25 owner console: Menu search + category filter, Marketing status strip, Google review QR card. Loaded last. */
(function(){
  if(typeof vMenu==='undefined'||typeof draw==='undefined')return;
  var q=function(s){return document.querySelector(s)},mq='',mc='';

  /* ---- Menu: search + category pills ---- */
  var _m=vMenu;
  vMenu=function(){_m.apply(this,arguments);if(role!=='owner')return;var v=q('#view');if(!v)return;
    var panels=Array.prototype.filter.call(v.children,function(c){return c.classList.contains('panel')&&c.querySelector('.irow')});
    if(panels.length<1||v.querySelector('#v25mf'))return;
    var names=panels.map(function(p){return (p.querySelector('.eyebrow')||{}).textContent||''});
    var d=document.createElement('div');d.id='v25mf';d.className='v25mf';
    d.innerHTML='<input type="search" id="v25q" placeholder="Search dishes" aria-label="Search dishes" value="'+esc(mq)+'"><div class="v25pills"><button class="pill'+(mc?'':' on')+'" data-c="">All</button>'+names.map(function(n){return '<button class="pill'+(mc===n?' on':'')+'" data-c="'+esc(n)+'">'+esc(n)+'</button>'}).join('')+'</div><p class="hint" id="v25n"></p>';
    v.insertBefore(d,panels[0]);
    function apply(){var low=mq.trim().toLowerCase(),shown=0;
      panels.forEach(function(p,i){var vis=0;p.querySelectorAll('.irow').forEach(function(r){var ok=(!low||r.textContent.toLowerCase().indexOf(low)>-1);r.style.display=ok?'':'none';if(ok)vis++});
        var catOk=!mc||names[i]===mc;p.style.display=(vis&&catOk)?'':'none';if(vis&&catOk)shown+=vis});
      d.querySelectorAll('.pill').forEach(function(b){b.classList.toggle('on',b.dataset.c===mc)});
      q('#v25n').textContent=(low||mc)?(shown?shown+' dish'+(shown>1?'es':'')+' shown':'No dish matches. Try another word.'):''}
    d.querySelector('#v25q').oninput=function(e){mq=e.target.value;apply()};
    d.querySelector('.v25pills').onclick=function(e){var b=e.target.closest('[data-c]');if(!b)return;mc=b.dataset.c;apply()};
    apply()};

  /* ---- Marketing: status strip ---- */
  var _r=vRest;
  vRest=function(){_r.apply(this,arguments);if(role!=='owner'||tab!=='mkt')return;var v=q('#view');if(!v||v.querySelector('#v25st'))return;
    var on=function(x){return x?'<b class="v25on">On</b>':'<b class="v25off">Off</b>'};
    var h=document.createElement('div');h.id='v25st';h.className='v25st';
    h.innerHTML='<span>Rewards '+on(R.rewards_enabled)+'</span><span>Google reviews '+on(R.review_url)+'</span><span>Photo moments '+on(R.moments_on!==false)+'</span><span>Guest music '+on(R.music_url)+'</span>';
    var pg=v.querySelector(':scope>.pgh');v.insertBefore(h,pg?pg.nextSibling:v.firstChild)};

  /* ---- Tables & QR: Google review QR card ---- */
  function drawReview(scale){
    var W=1200,H=1700,c=document.createElement('canvas');c.width=W*scale;c.height=H*scale;var x=c.getContext('2d');x.scale(scale,scale);
    x.fillStyle='#fffdf8';x.fillRect(0,0,W,H);x.strokeStyle='#b8893a';x.lineWidth=10;x.strokeRect(40,40,W-80,H-80);x.lineWidth=2;x.strokeRect(72,72,W-144,H-144);
    x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#14110c';
    var y=wrapText(x,R.name.toUpperCase(),W-260,'700 78px Georgia,serif',92,230,W/2);
    x.fillStyle='#b8893a';x.fillRect(W/2-90,y+30,180,4);
    x.fillStyle='#14110c';var y2=wrapText(x,'Enjoyed your meal?',W-240,'700 96px Georgia,serif',112,y+190,W/2);
    x.fillStyle='#7a5a20';y2=wrapText(x,'A quick Google review helps us a lot.',W-300,'400 42px Arial,sans-serif',56,y2+10,W/2);
    var qr=qrcode(0,'M');qr.addData(R.review_url);qr.make();var n=qr.getModuleCount(),S=620,m=Math.floor(S/n),sz=m*n,ox=(W-sz)/2,oy=y2+90;
    x.fillStyle='#fff';x.fillRect(ox-30,oy-30,sz+60,sz+60);x.strokeStyle='#b8893a';x.lineWidth=4;x.strokeRect(ox-30,oy-30,sz+60,sz+60);x.fillStyle='#000';
    for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(qr.isDark(r,k))x.fillRect(ox+k*m,oy+r*m,m,m);
    x.fillStyle='#14110c';x.font='700 44px Arial,sans-serif';x.fillText('SCAN TO REVIEW US ON GOOGLE',W/2,oy+sz+110);
    x.fillStyle='#b8893a';x.font='400 30px Arial,sans-serif';x.fillText('P O W E R E D   B Y   D I N E O S',W/2,H-110);
    return c}
  var _t=vTables;
  vTables=function(){_t.apply(this,arguments);if(role!=='owner')return;var v=q('#view');if(!v||v.querySelector('#v25rv'))return;
    var d=document.createElement('div');d.id='v25rv';d.className='panel';d.style.cssText='padding:18px 20px;margin-top:24px';
    if(!R.review_url){d.innerHTML='<b class="eyebrow">Google review QR card</b><p class="hint" style="margin:8px 0 12px">Add your Google review link in Marketing and you can print a card that sends guests straight to your review page.</p><button class="btn ghost sm" id="v25go">Go to Marketing</button>';v.appendChild(d);
      d.querySelector('#v25go').onclick=function(){var b=q('.tabs button[data-t="mkt"]');if(b)b.click()};return}
    d.innerHTML='<b class="eyebrow">Google review QR card</b><p class="hint" style="margin:8px 0 12px">Put this card on tables or at the counter. Guests scan it and land on your Google review page.</p><div class="acts2"><button class="btn sm" id="v25p">Print review card</button><button class="btn ghost sm" id="v25d">Download picture</button></div>';
    v.appendChild(d);
    d.querySelector('#v25p').onclick=function(){var p=q('#printArea');if(!p){p=document.createElement('div');p.id='printArea';document.body.appendChild(p)}p.innerHTML='<img src="'+drawReview(.8).toDataURL('image/png')+'" style="display:block;width:100%;max-height:97vh;object-fit:contain" alt="">';var im=p.querySelector('img');(im.decode?im.decode().catch(function(){}):Promise.resolve()).then(function(){print()})};
    d.querySelector('#v25d').onclick=function(){var a=document.createElement('a');a.href=drawReview(1).toDataURL('image/png');a.download=R.slug+'-google-review-card.png';document.body.appendChild(a);a.click();a.remove()}};
})();
