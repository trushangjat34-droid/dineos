/* DINEOS v23 owner console: clearer tabs (Today & Sales, Settings, Marketing), setup checklist, weekly summary.
   Loaded last in console.html. It only re-arranges and adds; nothing is removed from the data. */
(function(){
  if(typeof TABS==='undefined'||typeof draw==='undefined')return;
  var q=function(s){return document.querySelector(s)};
  /* ---- tab list ---- */
  var di=TABS.findIndex(function(t){return t[0]==='dash'});
  if(di>=0)TABS.splice(di,2,['dash','Today & Sales']);
  TABS.forEach(function(t){if(t[0]==='tables')t[1]='Tables & Pickup QR';if(t[0]==='rest')t[1]='Settings'});
  var ri=TABS.findIndex(function(t){return t[0]==='rest'});TABS.splice(ri+1,0,['mkt','Marketing']);
  var _dr=draw;draw=function(){if(tab==='mkt')return vRest();return _dr()};

  /* ---- Settings / Marketing split ---- */
  var _r=vRest;
  vRest=function(){_r();if(role!=='owner')return;var v=q('#view');if(!v)return;
    var box=v.querySelector('#v16box');
    var wf=v.querySelector('#wf'),rp=wf&&wf.closest('.panel');
    if(box&&rp&&!box.contains(rp)){rp.style.cssText+=';margin:20px 0 0;max-width:none';box.insertBefore(rp,box.firstChild)}
    var acl=v.querySelector('#acl'),ap=acl&&acl.closest('.panel');
    if(ap&&!ap.parentNode.matches('details')){var d=document.createElement('details');d.style.marginTop='20px';
      var sm=document.createElement('summary');sm.textContent='Activity log: who changed what';sm.style.cssText='cursor:pointer;padding:12px 0;font-size:.85rem;color:var(--mut)';
      d.appendChild(sm);ap.parentNode.insertBefore(d,ap);d.appendChild(ap);ap.style.marginTop='0'}
    Array.prototype.forEach.call(v.children,function(c){
      if(tab==='mkt')c.style.display=(c===box)?'':'none';else if(c===box)c.style.display='none'});
    var h=document.createElement('p');h.className='hint';h.style.margin='24px 0 0';
    h.textContent=tab==='mkt'?'Everything that brings guests back: rewards, offers, Google reviews, photo moments, music and feedback.':'Your restaurant details, GST, staff and legal details.';
    v.insertBefore(h,v.firstChild);
    if(tab==='mkt'&&box){var f=box.firstElementChild;if(f)f.style.marginTop='16px'}};

  /* ---- Today & Sales ---- */
  var sub='today';
  var _d=vDash,_i=vInsights;
  function pills(){var v=q('#view');if(!v||role!=='owner'||v.querySelector('.subtabs'))return;
    var w=document.createElement('div');w.className='subtabs';
    w.innerHTML='<button data-sub="today" class="'+(sub==='today'?'on':'')+'">Today</button><button data-sub="sales" class="'+(sub==='sales'?'on':'')+'">Sales reports</button>';
    v.insertBefore(w,v.firstChild);
    w.onclick=function(e){var b=e.target.closest('[data-sub]');if(!b)return;sub=b.dataset.sub;vDash()}}
  vInsights=async function(){await _i.apply(this,arguments);pills()};
  vDash=function(){
    if(sub==='sales'&&role==='owner'){return vInsights()}
    _d();
    if(role!=='owner')return;
    var v=q('#view');if(!v)return;
    v.insertAdjacentHTML('afterbegin',weekHtml());
    pills();var list=checklist();if(list)v.insertBefore(list,v.querySelector('.subtabs').nextSibling)};

  /* ---- this week vs last week ---- */
  function weekHtml(){
    var now=Date.now(),W=7*864e5,A=[],B=[];
    orders.forEach(function(o){var a=now-new Date(o.created_at);if(a<W)A.push(o);else if(a<2*W)B.push(o)});
    if(!A.length&&!B.length)return '<div class="panel" style="padding:18px;margin-top:16px"><p class="eyebrow">This week vs last week</p><p class="hint" style="margin-top:8px">Your weekly summary appears here after your first orders.</p></div>';
    var sum=function(L){return L.reduce(function(s,o){return s+ +o.total},0)};
    var ra=sum(A),rb=sum(B);
    var chg=function(a,b){if(!b)return '<small>no orders last week</small>';var p=Math.round((a-b)/b*100);return '<small class="'+(p>=0?'up':'dn')+'">'+(p>=0?'▲ ':'▼ ')+Math.abs(p)+'% vs last week</small>'};
    var sold={};A.forEach(function(o){o.order_items.forEach(function(x){sold[x.name]=(sold[x.name]||0)+x.qty})});
    var top=Object.keys(sold).sort(function(a,b){return sold[b]-sold[a]}).slice(0,3);
    var hrs={};A.forEach(function(o){var h=new Date(o.created_at).getHours();hrs[h]=(hrs[h]||0)+1});
    var bh=Object.keys(hrs).sort(function(a,b){return hrs[b]-hrs[a]})[0];
    var hl=function(h){h=+h;var f=function(x){return (x%12||12)+(x%24<12?' am':' pm')};return f(h)+' to '+f(h+1)};
    return '<div class="panel" style="padding:18px;margin-top:16px"><p class="eyebrow">This week vs last week</p><div class="wk" style="margin-top:12px">'
      +'<div class="panel"><small>Sales</small><b>'+fmt(ra)+'</b>'+chg(ra,rb)+'</div>'
      +'<div class="panel"><small>Orders</small><b>'+A.length+'</b>'+chg(A.length,B.length)+'</div>'
      +'<div class="panel"><small>Busiest hour</small><b style="font-size:1.1rem">'+(bh===undefined?'-':hl(bh))+'</b></div>'
      +'<div class="panel"><small>Top dishes</small><div style="margin-top:6px;font-size:.88rem">'+(top.length?top.map(function(n){return esc(n)+' <span class="hint">×'+sold[n]+'</span>'}).join('<br>'):'-')+'</div></div></div>'
      +(orders.length>=300?'<p class="hint" style="margin-top:10px">Based on your latest 300 orders.</p>':'')+'</div>'}

  /* ---- setup checklist for new owners ---- */
  function key(k){return 'dineos-'+k+'-'+(R&&R.id)}
  function getf(k){try{return localStorage.getItem(key(k))==='1'}catch(e){return false}}
  function setf(k){try{localStorage.setItem(key(k),'1')}catch(e){}}
  document.addEventListener('click',function(e){if(e.target.closest('#tprint,[data-dl],#pkd'))setf('qr')});
  function checklist(){
    if(role!=='owner'||!R||getf('ckhide'))return null;
    var plans=typeof FEE!=='undefined'&&FEE&&FEE.plans_enabled,pl=window.__plan&&window.__plan();
    var S=[['Add your dishes',items.length>0,'menu','Open Menu'],
      ['Add legal and business details',!!(typeof LEGAL!=='undefined'&&LEGAL),'__legal','Add details'],
      ['Print or download your table QR cards',getf('qr'),'tables','Open QR cards'],
      ['Place a test order from a QR (it shows on Kitchen)',orders.length>0,'__test','Open guest page']];
    if(plans)S.push(['Choose a plan',!!(pl&&pl.plan),'__plan','Choose']);
    var done=S.filter(function(s){return s[1]}).length;
    if(done===S.length)return null;
    var d=document.createElement('div');d.className='chk3';
    d.innerHTML='<div class="bar" style="margin:0 0 6px"><p class="eyebrow">Get ready: '+done+' of '+S.length+' done</p><button class="linkb" id="ckh">Hide</button></div>'
      +S.map(function(s,i){return '<div class="stp'+(s[1]?' ok':'')+'"><i>'+(s[1]?'✓':'')+'</i><span>'+esc(s[0])+'</span>'+(s[1]?'':'<button class="btn ghost sm" data-ck="'+i+'">'+esc(s[3])+'</button>')+'</div>'}).join('');
    d.querySelector('#ckh').onclick=function(){setf('ckhide');d.remove()};
    d.addEventListener('click',function(e){var b=e.target.closest('[data-ck]');if(!b)return;var s=S[+b.dataset.ck],g=s[2];
      if(g==='__legal'){var l=q('#lgb');if(l)l.click();return}
      if(g==='__plan'){var p=q('[data-plan]');if(p)p.click();return}
      if(g==='__test'){window.open('order.html?r='+encodeURIComponent(R.slug)+'&t=1','_blank','noopener');return}
      var t=q('.tabs [data-t="'+g+'"]');if(t)t.click()});
    return d}
  var _k=vKitchen;
  vKitchen=function(){_k();if(role!=='owner')return;var v=q('#view');if(!v||v.querySelector('.chk3'))return;var c=checklist();if(c)v.insertBefore(c,v.firstChild)};
})();
