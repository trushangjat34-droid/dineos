/* Owner extras: menu export, activity log. Kitchen ticket printing and alerts are added below. */
(function(){
  var fmt=function(t){return new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};

  /* menu export */
  var _m=vMenu;
  vMenu=function(){_m();var a=document.querySelector('#addc');if(!a||role!=='owner')return;
    var b=document.createElement('button');b.className='btn ghost sm';b.id='mxp';b.textContent='Download menu (CSV)';a.parentNode.insertBefore(b,a);
    b.onclick=function(){var cn={};cats.forEach(function(c){cn[c.id]=c.name});
      csv('dineos-menu.csv',[['Category','Dish','Description','Price','Vegetarian','GST %','Available']].concat(items.map(function(i){return [cn[i.category_id]||'',i.name,i.description||'',i.price,i.veg?'Yes':'No',i.gst_rate==null?'':i.gst_rate,i.available?'Yes':'No']})))}};

  /* activity log in the Restaurant tab */
  var _r=vRest;
  vRest=function(){_r();if(role!=='owner')return;var v=document.querySelector('#view');if(!v)return;
    var d=document.createElement('div');d.className='panel';d.style.cssText='padding:20px;margin-top:20px';d.innerHTML='<div class="bar" style="margin:0 0 10px"><p class="eyebrow">Activity: who changed what</p><button class="btn ghost sm" id="acx" hidden>Download CSV</button></div><div id="acl"><p class="hint">Loading…</p></div>';v.appendChild(d);
    DB.sb.rpc('list_activity',{p_rid:R.id,p_limit:200}).then(function(r){var L=r.data||[],el=document.querySelector('#acl');if(!el)return;
      if(r.error){el.innerHTML='<p class="hint">Not available right now.</p>';return}
      if(!L.length){el.innerHTML='<p class="hint">Nothing yet. Changes to the menu, prices, staff, tables and settings will appear here.</p>';return}
      el.innerHTML=L.slice(0,60).map(function(x){return '<div class="irow" style="display:block"><b style="font-size:.9rem">'+esc(x.action)+'</b><br><small class="hint">'+fmt(x.at)+' · '+esc(x.who||'system')+'</small></div>'}).join('')+(L.length>60?'<p class="hint" style="margin-top:8px">Showing the latest 60. Download the CSV for all '+L.length+'.</p>':'');
      var x=document.querySelector('#acx');x.hidden=false;x.onclick=function(){csv('dineos-activity.csv',[['Time','Who','What']].concat(L.map(function(y){return [new Date(y.at).toISOString(),y.who||'',y.action]})))}})};
  /* ---------- kitchen tickets (KOT) ---------- */
  var AK='dineos-autokot';
  function auto(){try{return localStorage.getItem(AK)==='1'}catch(e){return false}}
  window.printTicket=function(o){
    var type=o.order_type==='takeaway'?'PICKUP':'TABLE '+o.table_number;
    var lines=(o.order_items||[]).map(function(i){return '<div class="l"><b>'+i.qty+' x</b> '+esc(i.name)+(i.note?'<div style="font-size:14px;font-weight:700">&gt;&gt; '+esc(i.note)+'</div>':'')+'</div>'}).join('');
    var h='<!doctype html><html><head><meta charset="utf-8"><title>Ticket #'+o.number+'</title><style>@page{size:80mm auto;margin:3mm}body{font:14px/1.35 "Courier New",monospace;width:74mm;margin:0;color:#000}h1{font-size:18px;margin:0;text-align:center}.c{text-align:center}.big{font-size:26px;font-weight:700;text-align:center;margin:4px 0}.l{font-size:17px;margin:4px 0}hr{border:0;border-top:1px dashed #000;margin:6px 0}small{font-size:11px}</style></head><body>'
      +'<h1>'+esc(R.name)+'</h1><div class="c"><small>KITCHEN TICKET</small></div><hr><div class="big">'+type+'</div><div class="c">Order #'+o.number+' · '+new Date(o.created_at).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})+'</div>'
      +(o.order_type==='takeaway'&&(o.cust_name||o.cust_phone)?'<div class="c">'+esc(o.cust_name||'')+' '+esc(o.cust_phone||'')+'</div>':'')+'<hr>'+lines+'<hr><div class="c"><small>Printed '+new Date().toLocaleString('en-IN')+'</small></div></body></html>';
    var f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
    f.contentDocument.open();f.contentDocument.write(h);f.contentDocument.close();
    setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){}setTimeout(function(){f.remove()},2000)},300)};
  var _k=vKitchen;
  vKitchen=function(){_k();
    document.querySelectorAll('[data-bill]').forEach(function(b){if(b.parentNode.querySelector('[data-kot]'))return;var t=document.createElement('button');t.className=b.className;t.dataset.kot=b.dataset.bill;t.textContent='Kitchen slip';b.parentNode.insertBefore(t,b.nextSibling)});
    var v=document.querySelector('#view');if(v&&!v.querySelector('#kotauto')){var l=document.createElement('label');l.className='chk';l.style.cssText='margin-top:16px;display:block';l.innerHTML='<input type="checkbox" id="kotauto" '+(auto()?'checked':'')+'> Print a kitchen slip automatically for every new order on this device';v.insertBefore(l,v.firstChild);
      l.querySelector('input').onchange=function(e){try{localStorage.setItem(AK,e.target.checked?'1':'0')}catch(x){}if(e.target.checked)toast('Allow printing when your browser asks. For no print window, use a kitchen printer set as default.','ok')}}};
  document.addEventListener('click',function(e){var b=e.target.closest('[data-kot]');if(!b)return;var o=orders.find(function(x){return x.id===b.dataset.kot});if(o)printTicket(o)});
  var seen=null,_lo=loadOrders;
  loadOrders=async function(){await _lo.apply(this,arguments);
    if(seen===null){seen=new Set(orders.map(function(o){return o.id}));return}
    orders.forEach(function(o){if(seen.has(o.id))return;seen.add(o.id);if(o.status==='new'&&auto()&&role!=='none')printTicket(o)})};

  /* ---------- pickup (takeaway) switch and QR ---------- */
  var _t=vTables;
  vTables=function(){_t();if(role!=='owner')return;var v=document.querySelector('#view');if(!v||v.querySelector('#pkp'))return;
    var d=document.createElement('div');d.className='panel';d.id='pkp';d.style.cssText='padding:20px;margin:20px 0';
    d.innerHTML='<p class="eyebrow" style="margin-bottom:8px">Pickup orders</p><label class="chk"><input type="checkbox" id="pke"'+(R.takeaway_enabled?' checked':'')+'> Accept pickup (takeaway) orders</label>'
      +'<p class="hint" style="margin:8px 0">Guests scan the pickup QR, choose dishes, enter name and mobile, and you see the order on the kitchen screen marked PICKUP. Payment is at the counter. No delivery.</p>'
      +'<div id="pkx"'+(R.takeaway_enabled?'':' hidden')+'><div class="acts2"><button class="btn ghost sm" id="pkd">Download pickup QR card</button><a class="linkb" target="_blank" rel="noopener" id="pkl">Open pickup link</a></div></div>';
    v.insertBefore(d,v.firstChild);
    var link=guestUrl('pickup');document.querySelector('#pkl').href=link;
    document.querySelector('#pke').onchange=function(ev){var on=ev.target.checked;
      DB.sb.from('restaurants').update({takeaway_enabled:on}).eq('id',R.id).then(function(r){if(r.error){ev.target.checked=!on;toast('Could not save','bad');return}R.takeaway_enabled=on;document.querySelector('#pkx').hidden=!on;toast(on?'Pickup orders are on':'Pickup orders are off','ok')})};
    document.querySelector('#pkd').onclick=function(){var c=drawCard({number:'pickup'},1),a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='pickup-qr-'+R.slug+'.png';document.body.appendChild(a);a.click();a.remove()}};

  /* ---------- phone alerts (web push) + keep screen awake ---------- */
  function b64u(s){var p='='.repeat((4-s.length%4)%4),b=(s+p).replace(/-/g,'+').replace(/_/g,'/'),r=atob(b),o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
  function ios(){return /iphone|ipad|ipod/i.test(navigator.userAgent)}
  function standalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
  async function pushState(){if(!('serviceWorker' in navigator)||!('PushManager' in window))return 'unsupported';if(ios()&&!standalone())return 'ios-install';if(Notification.permission==='denied')return 'denied';
    try{var reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription();return s?'on':'off'}catch(e){return 'off'}}
  async function pushOn(){var perm=await Notification.requestPermission();if(perm!=='granted')throw new Error('Notifications were not allowed');
    var k=await DB.sb.rpc('push_key');if(k.error||!k.data)throw new Error('Alerts are not set up yet');
    var reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(k.data)});
    var j=s.toJSON(),r=await DB.sb.rpc('push_save',{p_rid:R.id,p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth});if(r.error)throw new Error(r.error.message)}
  async function pushOff(){var reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription();if(s){await DB.sb.rpc('push_remove',{p_endpoint:s.endpoint});await s.unsubscribe()}}
  var wl=null;async function keepAwake(){try{if('wakeLock' in navigator&&document.visibilityState==='visible'&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',function(){wl=null})}}catch(e){}}
  document.addEventListener('visibilitychange',keepAwake);
  var _k2=vKitchen;
  vKitchen=function(){_k2();keepAwake();var v=document.querySelector('#view');if(!v||v.querySelector('#pushbox'))return;
    var d=document.createElement('div');d.id='pushbox';d.className='panel';d.style.cssText='padding:16px;margin-top:16px';d.innerHTML='<p class="eyebrow" style="margin-bottom:6px">Phone alerts</p><p class="hint" id="pxt">Checking...</p><div class="acts2" style="margin-top:8px"><button class="btn sm" id="pxb" hidden></button></div>';v.appendChild(d);
    var t=d.querySelector('#pxt'),b=d.querySelector('#pxb');
    function paint(st){b.hidden=true;
      if(st==='unsupported')t.textContent='This browser cannot send phone alerts. Keep this screen open to hear new orders.';
      else if(st==='ios-install')t.textContent='On iPhone: tap the Share button, choose Add to Home Screen, then open DINEOS from your home screen and come back here to turn alerts on.';
      else if(st==='denied')t.textContent='Alerts are blocked for this site. Allow notifications in your phone settings for this site, then reload.';
      else if(st==='on'){t.textContent='Alerts are ON for this phone: you will get a notification for every new order and when a guest calls for service, even when this screen is closed.';b.hidden=false;b.textContent='Turn off';b.onclick=function(){pushOff().then(function(){paint('off')})}}
      else{t.textContent='Get a notification on this phone for every new order and service call, even when DINEOS is closed. Free.';b.hidden=false;b.textContent='Turn on phone alerts';b.onclick=function(){b.disabled=true;pushOn().then(function(){toast('Phone alerts are on','ok');paint('on')}).catch(function(x){toast(x.message||'Could not turn on','bad')}).then(function(){b.disabled=false})}}}
    pushState().then(paint)};
})();
