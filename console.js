const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>'₹'+Math.round(+n).toLocaleString('en-IN');
const app=$('#app');
let R=null,role=null,tab='kitchen',cats=[],items=[],tbls=[],orders=[],chan=null;
function toast(m,k=''){const t=document.createElement('div');t.className='toast '+k;t.textContent=m;$('#toasts').appendChild(t);window.SFX&&SFX.play(k==='bad'?'error':k==='ok'?'success':'tick');setTimeout(()=>t.remove(),3800)}
function modal(h){$('#mc').innerHTML=h;$('#modal').hidden=false}
function close(){$('#modal').hidden=true}
$('#mx').onclick=close;$('#modal').onclick=e=>{if(e.target.id==='modal')close()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const must=r=>{if(r.error)throw new Error(r.error.message);return r.data};
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,34);
async function run(btn,fn){const o=btn.innerHTML;btn.disabled=true;try{await fn()}catch(e){toast(e.message,'bad')}btn.disabled=false;btn.innerHTML=o}

/* ---------- boot ---------- */
(async function boot(){
  if(!window.DB){app.innerHTML=`<div class="panel formw gate"><p class="eyebrow">Setup needed</p><h2 class="t" style="font-size:1.2rem;margin:10px 0">Backend not connected</h2><p class="hint">Open <b>public/config.js</b> and paste your Supabase URL and anon key, then redeploy.</p></div>`;return}
  DB.sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')recovery()});
  const s=await DB.session();window._em=s&&s.user?s.user.email:'';
  if(!s){app.innerHTML=`<div class="panel formw gate"><p class="eyebrow">Console</p><h2 class="t" style="font-size:1.2rem;margin:10px 0">Please log in</h2><p class="hint" style="margin-bottom:18px">Sign in to manage your restaurant.</p><a class="btn" href="index.html#login">Log in</a></div>`;return}
  $('#who').textContent=s.user.email;$('#out').hidden=false;$('#out').onclick=async()=>{await DB.logout();location.href='index.html'};
  const m=must(await DB.sb.from('members').select('role,restaurant_id,restaurants(*)').eq('user_id',s.user.id).limit(1));
  if(!m.length){const rq=await DB.sb.from('staff_requests').select('status').eq('user_id',s.user.id);if((rq.data||[]).some(x=>x.status==='pending')){staffWait();return}onboard(new URLSearchParams(location.search).get('venue')||'');return}
  R=m[0].restaurants;role=m[0].role;if(role==='staff')tab='kitchen';
  if(await gateFlow())return;
  await loadAll();shell();subscribe();subscribe2();checkReq();
})().catch(e=>{app.innerHTML=`<p class="err" style="color:var(--bad)">${esc(e.message)}</p>`});

function recovery(){modal(`<p class="eyebrow">Reset</p><h3>Set a new password</h3><form id="npf"><div class="fld"><label for="np">New password (8+ characters)</label><input id="np" type="password" minlength="8" required autocomplete="new-password"></div><button class="btn" type="submit" style="width:100%">Save password</button></form>`);
  $('#npf').onsubmit=async e=>{e.preventDefault();try{await DB.setPassword($('#np').value);close();toast('Password updated','ok')}catch(x){toast(x.message,'bad')}}}

/* ---------- onboarding ---------- */
function onboard(v){
  app.innerHTML=`<div class="panel formw gate"><p class="eyebrow">Step 1 of 1</p><h2 class="t" style="font-size:1.2rem;margin:10px 0 18px">Register your restaurant</h2>
  <div class="panel card" style="margin:0 0 22px;border-color:var(--gold)"><h4>Joining as staff?</h4><p>Do not create a restaurant. Enter your restaurant's web address (the owner can tell you: Restaurant tab, Staff section) and the owner will approve you.</p><div style="display:flex;gap:8px;margin-top:10px"><input id="js" placeholder="e.g. my-cafe" autocapitalize="none"><button class="btn sm" id="jb" type="button">Send request</button></div><p id="je" style="color:var(--bad);font-size:.84rem;min-height:1.2em;margin-top:6px"></p><button class="linkb" id="so" type="button">Sign out</button></div>
  <p class="eyebrow" style="margin-bottom:10px">Or register your own restaurant</p><form id="of"><div class="fld"><label for="on">Restaurant name</label><input id="on" required value="${esc(v)}"></div>
  <div class="fld"><label for="os">Web address (letters, numbers, dashes)</label><input id="os" required pattern="[a-z0-9\\-]{3,40}" value="${esc(slugify(v))}"><small class="hint">Customers will open /order.html?r=<b id="osp">${esc(slugify(v))}</b></small></div>
  <div class="row2"><div class="fld"><label for="oc">City</label><input id="oc"></div><div class="fld"><label for="ot">Number of tables</label><input id="ot" type="number" min="1" max="200" value="12" required></div></div>
  <button class="btn" type="submit" style="width:100%">Create restaurant</button></form></div>`;
  $('#so').onclick=async()=>{await DB.logout();location.href='index.html'};
  $('#jb').onclick=()=>run($('#jb'),async()=>{try{must(await DB.sb.rpc('request_join',{p_slug:$('#js').value.trim()}))}catch(x){$('#je').textContent=x.message;return}location.reload()});
  $('#os').oninput=e=>$('#osp').textContent=e.target.value;
  $('#of').onsubmit=e=>{e.preventDefault();run($('#of button'),async()=>{await DB.rpc('create_restaurant',{p_name:$('#on').value.trim(),p_slug:$('#os').value.trim(),p_city:$('#oc').value.trim(),p_tables:+$('#ot').value});toast('Restaurant created','ok');location.href='console.html'})}}

/* ---------- data ---------- */
async function loadAll(){
  const id=R.id;
  [cats,items,tbls]=await Promise.all([
    DB.sb.from('categories').select('*').eq('restaurant_id',id).order('sort').then(must),
    DB.sb.from('items').select('*').eq('restaurant_id',id).order('name').then(must),
    DB.sb.from('tables_').select('*').eq('restaurant_id',id).order('number').then(must)]);
  await loadOrders()}
async function loadOrders(){
  const since=new Date(Date.now()-86400000*30).toISOString();
  orders=must(await DB.sb.from('orders').select('*,order_items(id,item_id,name,qty,price,gst_rate,net,note)').eq('restaurant_id',R.id).gte('created_at',since).order('created_at',{ascending:false}).limit(300)).filter(o=>o.status!=='cancelled')}
function subscribe(){
  if(chan)DB.sb.removeChannel(chan);
  chan=DB.sb.channel('orders-'+R.id).on('postgres_changes',{event:'*',schema:'public',table:'orders',filter:'restaurant_id=eq.'+R.id},async p=>{
    await loadOrders();if(p.eventType==='INSERT'){window.SFX&&SFX.play('order');const q=document.createElement('div');q.className='toast';q.textContent='New order #'+p.new.number+' · Table '+p.new.table_number;$('#toasts').appendChild(q);setTimeout(()=>q.remove(),4500)}if(['kitchen','dash'].includes(tab))draw()}).subscribe();
  setInterval(async()=>{await loadOrders();if(['kitchen','dash'].includes(tab)&&!$('#modal').offsetParent)draw()},20000)}

/* ---------- shell ---------- */
const TABS=[['kitchen','Kitchen'],['menu','Menu'],['tables','Tables & QR'],['dash','Dashboard'],['insights','Sales'],['cust','Customers'],['hist','Bills'],['team','Team'],['rest','Restaurant']];
function shell(){
  const T=role==='owner'?TABS:TABS.filter(t=>['kitchen','team','dash'].includes(t[0]));
  app.innerHTML=banner()+`<div class="bar"><div><p class="eyebrow">${esc(role)} console</p><h1 class="t" style="margin-top:8px">${esc(R.name)}</h1></div><a class="btn ghost sm" target="_blank" rel="noopener" href="order.html?r=${encodeURIComponent(R.slug)}&t=1">Preview guest menu</a></div>
  <div class="tabs" role="tablist">${T.map(t=>`<button role="tab" data-t="${t[0]}" aria-selected="${t[0]===tab}">${t[1]}</button>`).join('')}</div><div id="view"></div>`;
  $$('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;$$('.tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));draw()});$('#lgb')&&($('#lgb').onclick=()=>{modal('<h3>Legal details</h3><div id="lm"></div>');legalForm($('#lm'),LEGAL,()=>{close();shell()})});draw()}
function banner(){if(role==='owner'&&!LEGAL)return '<div class="panel card" style="border-color:var(--gold);margin-bottom:20px"><h4>Please add your legal details</h4><p>We need your business and legal details on file. It takes two minutes.</p><button class="btn sm" id="lgb" style="margin-top:10px">Add details</button></div>';return ''}
function draw(){({kitchen:vKitchen,menu:vMenu,tables:vTables,dash:vDash,insights:vInsights,cust:vCust,hist:vHist,team:vTeam,rest:vRest}[tab])()}

/* ---------- kitchen ---------- */
const ST=['new','preparing','ready','completed'],LB={new:'New',preparing:'Preparing',ready:'Ready',completed:'Completed'},NX=['Start preparing','Mark ready','Complete'];
const ago=o=>Math.max(0,Math.floor((Date.now()-new Date(o.created_at))/60000));
function vKitchen(){
  const day=Date.now()-86400000;
  $('#view').innerHTML=callsHtml()+availHtml()+`<div class="kb" style="margin-top:24px">${ST.map((s,i)=>{const L=orders.filter(o=>o.status===s&&(s!=='completed'||new Date(o.created_at)>day)).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
  return `<div class="panel kc"><h4><span class="p-${s}">${LB[s]}</span><span>${L.length}</span></h4>${L.length?L.map(o=>`<div class="ko"><div class="h"><span>#${o.number} · ${o.order_type==='takeaway'?'PICKUP · '+esc(o.cust_name||'')+' '+esc(o.cust_phone||''):'Table '+o.table_number+(typeof tblTag==='function'?tblTag(o.table_number):'')}</span><span class="tm ${ago(o)>15&&s!=='completed'?'late':''}">${ago(o)} min</span></div><ul>${o.order_items.map(x=>`<li>${x.qty}× ${esc(x.name)}${x.note?`<br><small class="nt">✎ ${esc(x.note)}</small>`:''}</li>`).join('')}</ul>${payRow(o)}<button class="linkb" data-bill="${o.id}" style="text-align:left">View bill</button>${s!=='completed'?` · <button class="linkb" data-edit="${o.id}">Edit</button>${s!=='new'||true?` · <button class="linkb" data-cancel="${o.id}" style="color:var(--bad)">Cancel</button>`:''}`:''}<div class="bs">${i?`<button class="btn ghost" data-k="back" data-id="${o.id}">Back</button>`:''}${i<3?`<button class="btn" data-k="adv" data-id="${o.id}">${NX[i]}</button>`:''}</div></div>`).join(''):'<p class="empty">No orders here</p>'}</div>`}).join('')}</div>`;
  bindCalls();bindTools();$$('[data-k]').forEach(b=>b.onclick=()=>run(b,async()=>{const o=orders.find(x=>x.id===b.dataset.id),n=ST[ST.indexOf(o.status)+(b.dataset.k==='adv'?1:-1)];must(await DB.sb.from('orders').update({status:n}).eq('id',o.id));o.status=n;draw()}))}

/* ---------- menu ---------- */
function vMenu(){
  $('#view').innerHTML=`<div class="bar" style="margin-top:24px"><p class="hint">${items.length} dishes in ${cats.length} categories</p><div class="acts2"><button class="btn ghost sm" id="addc">Add category</button><button class="btn sm" id="addi">Add dish</button></div></div>
  ${!items.length?'<div class="panel card"><h4>Your menu is empty</h4><p>Add a category, then add your first dish. Guests see it instantly.</p></div>':''}
  ${cats.concat([{id:null,name:'Uncategorised'}]).map(c=>{const L=items.filter(i=>(i.category_id||null)===c.id);if(!L.length&&c.id===null)return '';return `<div class="panel" style="padding:18px 20px;margin-bottom:16px"><div class="bar" style="margin:0 0 6px"><b class="eyebrow">${esc(c.name)}</b>${c.id?`<span class="acts2"><button class="linkb" data-ec="${c.id}">Rename</button><button class="linkb" data-dc="${c.id}">Delete</button></span>`:''}</div>${L.length?L.map(i=>`<div class="irow"><div>${i.image_url?`<img src="${esc(i.image_url)}" alt="" style="width:56px;height:56px;object-fit:cover;border:1px solid var(--line2);float:left;margin-right:12px">`:''}<b>${esc(i.name)} ${i.veg?'':'<span class="chipx">Non-veg</span>'} ${i.available?'':'<span class="chipx" style="color:var(--bad)">Sold out</span>'}</b><small>${esc(i.description||'')}</small><small style="color:var(--gold-hi)">${fmt(i.price)}</small></div><div class="acts2"><button class="btn ghost sm" data-ea="${i.id}">${i.available?'Sold out':'Available'}</button><button class="btn ghost sm" data-ei="${i.id}">Edit</button><button class="btn ghost sm" data-di="${i.id}">Delete</button></div></div>`).join(''):'<p class="hint">No dishes yet.</p>'}</div>`}).join('')}`;
  $('#addc').onclick=()=>catForm();$('#addi').onclick=()=>itemForm();
  $$('[data-ec]').forEach(b=>b.onclick=()=>catForm(cats.find(c=>c.id===b.dataset.ec)));
  $$('[data-dc]').forEach(b=>b.onclick=()=>confirmDel('this category (its dishes stay, uncategorised)',async()=>{must(await DB.sb.from('categories').delete().eq('id',b.dataset.dc));await loadAll();vMenu()}));
  $$('[data-ei]').forEach(b=>b.onclick=()=>itemForm(items.find(i=>i.id===b.dataset.ei)));
  $$('[data-di]').forEach(b=>b.onclick=()=>confirmDel('this dish',async()=>{must(await DB.sb.from('items').delete().eq('id',b.dataset.di));await loadAll();vMenu()}));
  $$('[data-ea]').forEach(b=>b.onclick=()=>run(b,async()=>{const i=items.find(x=>x.id===b.dataset.ea);must(await DB.sb.from('items').update({available:!i.available}).eq('id',i.id));await loadAll();vMenu()}))}
async function shrink(file){const url=URL.createObjectURL(file),img=await new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>no(new Error('That file is not a picture.'));m.src=url}),k=Math.min(1,800/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
  for(const q of [.82,.7,.55]){const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<950000)return b}throw new Error('Photo is too large. Try a smaller one.')}
async function uploadPhoto(file){const b=await shrink(file),p=R.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.jpg',r=await DB.sb.storage.from('dish-photos').upload(p,b,{contentType:'image/jpeg'});if(r.error)throw new Error(r.error.message);return DB.sb.storage.from('dish-photos').getPublicUrl(p).data.publicUrl}
function confirmDel(what,fn){modal(`<h3>Delete ${what}?</h3><p class="hint" style="margin-bottom:18px">This cannot be undone.</p><div class="acts2"><button class="btn" id="yes">Delete</button><button class="btn ghost" id="no">Cancel</button></div>`);$('#no').onclick=close;$('#yes').onclick=()=>run($('#yes'),async()=>{await fn();close();toast('Deleted','ok')})}
function catForm(c){modal(`<h3>${c?'Rename':'New'} category</h3><form id="cf"><div class="fld"><label for="cn">Name</label><input id="cn" required value="${esc(c?.name||'')}"></div><button class="btn" type="submit" style="width:100%">Save</button></form>`);
  $('#cf').onsubmit=e=>{e.preventDefault();run($('#cf button'),async()=>{const n=$('#cn').value.trim();must(c?await DB.sb.from('categories').update({name:n}).eq('id',c.id):await DB.sb.from('categories').insert({restaurant_id:R.id,name:n,sort:cats.length}));close();await loadAll();vMenu()})}}
function optTxt(i,t){const g=((i&&i.options)||[]).find(x=>x.type===t);return g?g.choices.map(c=>c.name+' = '+c.price).join('\n'):''}
function optParse(txt,type,label){const seen=new Set(),ch=[];for(const raw of txt.split('\n')){const l=raw.trim();if(!l)continue;const m=l.match(/^(.+?)\s*[=:]\s*(\d+(?:\.\d+)?)$/);if(!m)throw new Error(label+': write each line like  Name = price  ("'+l.slice(0,30)+'")');const n=m[1].replace(/[|~]/g,' ').trim().slice(0,30);if(!n)throw new Error(label+': a name is empty');if(seen.has(n.toLowerCase()))throw new Error(label+': "'+n+'" is repeated');seen.add(n.toLowerCase());ch.push({name:n,price:+m[2]})}
  if(ch.length>12)throw new Error(label+': at most 12 choices');return ch.length?{name:label,type,choices:ch}:null}
function itemForm(i){modal(`<h3>${i?'Edit':'Add'} dish</h3><form id="if"><div class="fld"><label for="in">Name</label><input id="in" required maxlength="80" value="${esc(i?.name||'')}"></div><div class="fld"><label for="id">Description</label><input id="id" maxlength="200" value="${esc(i?.description||'')}"></div>
  <div class="row2"><div class="fld"><label for="ip">Price (₹)</label><input id="ip" type="number" min="0" step="0.5" required value="${i?.price??''}"></div><div class="fld"><label for="ic">Category</label><select id="ic"><option value="">None</option>${cats.map(c=>`<option value="${c.id}" ${i?.category_id===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div></div>
  <div class="fld"><label for="ig">GST % for this dish (optional)</label><input id="ig" type="number" min="0" max="40" step="0.5" placeholder="Blank = restaurant rate (${R.gst_mode==='composition'?'no GST':R.gst_rate+'%'})" value="${i?.gst_rate??''}"><small class="hint">Use for items with a different rate, such as packaged goods.</small></div>
  <div class="fld"><label for="iph">Dish photo (optional)</label><input id="iph" type="file" accept="image/*"><small class="hint">It is resized automatically. ${i?.image_url?'Choose a new one to replace the current photo.':''}</small></div>
  <div class="fld"><label for="isz">Sizes (optional)</label><textarea id="isz" rows="2" placeholder="One per line, e.g.&#10;Half = 120&#10;Full = 220">${esc(optTxt(i,'size'))}</textarea><small class="hint">Guest must pick one. The price here replaces the dish price.</small></div>
  <div class="fld"><label for="iex">Extras (optional)</label><textarea id="iex" rows="2" placeholder="One per line, e.g.&#10;Extra cheese = 30&#10;Butter = 10">${esc(optTxt(i,'extra'))}</textarea><small class="hint">Guest may add any. The price is added on top.</small></div>
  <label class="chk"><input id="iv" type="checkbox" ${i&&!i.veg?'':'checked'}>Vegetarian</label>
  <div class="fld"><label>Dish tags (guests can filter by these)</label><div class="tgrow">${[['jain','Jain'],['nuts','Contains nuts'],['spicy','Spicy']].map(([k,l])=>`<label class="chk"><input type="checkbox" data-tg="${k}" ${i&&(i.tags||[]).includes(k)?'checked':''}>${l}</label>`).join('')}</div></div>
  <label class="chk"><input id="ipop" type="checkbox" ${i&&i.popular?'checked':''}>Mark as Chef's pick (shows a gold tag to guests)</label><button class="btn" type="submit" style="width:100%;margin-top:10px">Save dish</button></form>`);
  $('#if').onsubmit=e=>{e.preventDefault();run($('#if button'),async()=>{const g=$('#ig').value.trim(),row={restaurant_id:R.id,name:$('#in').value.trim(),description:$('#id').value.trim(),price:+$('#ip').value,category_id:$('#ic').value||null,veg:$('#iv').checked,popular:$('#ipop').checked,tags:[...document.querySelectorAll('[data-tg]:checked')].map(x=>x.dataset.tg),options:[optParse($('#isz').value,'size','Size'),optParse($('#iex').value,'extra','Extras')].filter(Boolean),gst_rate:g===''?null:+g},f=$('#iph').files[0];if(f)row.image_url=await uploadPhoto(f);must(i?await DB.sb.from('items').update(row).eq('id',i.id):await DB.sb.from('items').insert(row));close();toast('Saved','ok');await loadAll();vMenu()})}}

/* ---------- tables & QR ---------- */
const QUOTES=['Good food, good mood.','Made fresh. Served with love.','Great meals begin with great company.','Slow down, sit back, enjoy every bite.','Where every table has a story.','Taste the difference.','Come hungry. Leave happy.'];
const guestUrl=n=>location.origin+location.pathname.replace(/[^/]*$/,'')+'order.html?r='+encodeURIComponent(R.slug)+'&t='+n;
function wrapText(x,txt,maxW,font,lh,y,cx){x.font=font;const w=txt.split(' ');let l='',lines=[];w.forEach(t=>{const tt=l?l+' '+t:t;if(x.measureText(tt).width>maxW&&l){lines.push(l);l=t}else l=tt});if(l)lines.push(l);lines.forEach((s,i)=>x.fillText(s,cx,y+i*lh));return y+lines.length*lh}
let LOGOIMG=null,LOGOKEY;function loadLogo(){return new Promise(function(ok){if(!R.logo_url){LOGOIMG=null;return ok()}const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{LOGOIMG=i;ok()};i.onerror=()=>{LOGOIMG=null;ok()};i.src=R.logo_url})}
function drawCard(t,scale){const W=1200,H=1700,c=document.createElement('canvas');c.width=W*scale;c.height=H*scale;const x=c.getContext('2d');x.scale(scale,scale);
  x.fillStyle='#fffdf8';x.fillRect(0,0,W,H);x.strokeStyle=(/^#[0-9a-fA-F]{6}$/.test(R.brand_color||'')?R.brand_color:'#b8893a');x.lineWidth=10;x.strokeRect(40,40,W-80,H-80);x.lineWidth=2;x.strokeRect(72,72,W-144,H-144);
  x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#14110c';
  const AC=/^#[0-9a-fA-F]{6}$/.test(R.brand_color||'')?R.brand_color:'#b8893a';let top=230;
  if(LOGOIMG){const k=Math.min(360/LOGOIMG.width,150/LOGOIMG.height),lw=LOGOIMG.width*k,lh=LOGOIMG.height*k;if(R.logo_badge){x.fillStyle='#fff';x.fillRect(W/2-lw/2-22,130-12,lw+44,lh+24);x.strokeStyle='#ddd';x.lineWidth=2;x.strokeRect(W/2-lw/2-22,130-12,lw+44,lh+24);x.fillStyle='#14110c'}x.drawImage(LOGOIMG,W/2-lw/2,130,lw,lh);top=130+lh+120}
  let y=wrapText(x,R.name.toUpperCase(),W-260,'700 78px Georgia,serif',92,top,W/2);
  x.fillStyle='#7a5a20';y=wrapText(x,[R.address,R.city].filter(Boolean).join(', '),W-300,'400 36px Arial,sans-serif',46,y+10,W/2);
  x.fillStyle=AC;x.fillRect(W/2-90,y+30,180,4);
  x.fillStyle='#14110c';x.font='700 120px Georgia,serif';x.fillText(t.number==='pickup'?'PICKUP':'TABLE '+t.number,W/2,y+190);
  const q=qrcode(0,'M');q.addData(guestUrl(t.number));q.make();const n=q.getModuleCount(),S=LOGOIMG?470:620,m=Math.floor(S/n),sz=m*n,ox=(W-sz)/2,oy=y+250;
  x.fillStyle='#fff';x.fillRect(ox-30,oy-30,sz+60,sz+60);x.strokeStyle='#b8893a';x.lineWidth=4;x.strokeRect(ox-30,oy-30,sz+60,sz+60);x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(ox+k*m,oy+r*m,m,m);
  x.fillStyle='#14110c';x.font='700 44px Arial,sans-serif';x.fillText((t.number==='pickup'?'SCAN TO ORDER FOR PICKUP':'SCAN TO VIEW MENU & ORDER'),W/2,oy+sz+110);
  x.fillStyle='#7a5a20';const qt=R.quote||QUOTES[0];wrapText(x,'\u201C'+qt+'\u201D',W-300,'italic 44px Georgia,serif',58,oy+sz+190,W/2);
  if(R.follow_url){x.fillStyle='#14110c';x.font='600 36px Arial,sans-serif';x.fillText(R.follow_url.replace(/^https:\/\/(www\.)?/,'').replace(/\/$/,''),W/2,H-150)}
  x.fillStyle='#b8893a';x.font='400 30px Arial,sans-serif';x.fillText('P O W E R E D   B Y   D I N E O S',W/2,H-100);
  return c}
function vTables(){if(LOGOKEY!==R.logo_url){LOGOKEY=R.logo_url;loadLogo().then(()=>{if(LOGOIMG&&tab==='tables')draw()})}
  const has=QUOTES.includes(R.quote);
  $('#view').innerHTML=`<div class="panel formw" style="max-width:none;margin:24px 0;padding:20px"><p class="eyebrow" style="margin-bottom:10px">Quote printed on every QR card</p><div class="row2"><div class="fld" style="margin:0"><label for="qs">Choose a quote</label><select id="qs">${QUOTES.map(q=>`<option ${R.quote===q?'selected':''}>${esc(q)}</option>`).join('')}<option value="__c" ${R.quote&&!has?'selected':''}>Write my own…</option></select></div><div class="fld" style="margin:0"><label for="qc">Your own quote (max 140 characters)</label><input id="qc" maxlength="140" value="${esc(R.quote&&!has?R.quote:'')}" placeholder="Type here"></div></div><button class="btn sm" id="qsave" style="margin-top:14px">Save quote</button></div>
  <div class="bar"><p class="hint">Each card shows your restaurant name, table number, QR code and quote.</p><div class="acts2"><button class="btn ghost sm" id="tadd">Add table</button><button class="btn sm" id="tprint">Print all cards</button></div></div><div class="qgrid" id="qg"></div>`;
  const g=$('#qg');tbls.forEach(t=>{const w=document.createElement('div');w.className='panel qrcard';const im=document.createElement('img');im.alt='QR card for table '+t.number;im.style.cssText='width:100%;height:auto;background:#fff;padding:0';im.src=drawCard(t,.28).toDataURL('image/png');w.appendChild(im);
    w.insertAdjacentHTML('beforeend',`<b>Table ${t.number}</b><div class="acts2"><button class="linkb" data-dl="${t.number}">Download image</button><a class="linkb" target="_blank" rel="noopener" href="${guestUrl(t.number)}">Open</a></div>`);g.appendChild(w)});
  $$('[data-dl]').forEach(b=>b.onclick=()=>{const t=tbls.find(x=>x.number==b.dataset.dl);drawCard(t,1).toBlob(bl=>{const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=R.slug+'-table-'+t.number+'.png';document.body.appendChild(a);a.click();a.remove()},'image/png')});
  $('#qsave').onclick=()=>run($('#qsave'),async()=>{const v=$('#qs').value==='__c'?$('#qc').value.trim():$('#qs').value;must(await DB.sb.from('restaurants').update({quote:v||null}).eq('id',R.id));R.quote=v||null;toast('Quote saved','ok');vTables()});
  $('#tprint').onclick=()=>{toast('Preparing cards…');setTimeout(()=>{let p=$('#printArea');if(!p){p=document.createElement('div');p.id='printArea';document.body.appendChild(p)}p.innerHTML=tbls.map(t=>`<img src="${drawCard(t,.8).toDataURL('image/png')}" style="display:block;width:100%;max-height:97vh;object-fit:contain;page-break-after:always" alt="">`).join('');const im=[...p.querySelectorAll('img')];Promise.all(im.map(i=>i.decode?i.decode().catch(()=>0):0)).then(()=>print())},50)};
  $('#tadd').onclick=()=>run($('#tadd'),async()=>{const n=(tbls.at(-1)?.number||0)+1;must(await DB.sb.from('tables_').insert({restaurant_id:R.id,number:n}));await loadAll();vTables();toast('Table '+n+' added','ok')})}

/* ---------- dashboard (real data) ---------- */
function vDash(){
  const today=new Date();today.setHours(0,0,0,0);const T=orders.filter(o=>new Date(o.created_at)>=today),rev=T.reduce((s,o)=>s+ +o.total,0),open=orders.filter(o=>o.status!=='completed'),act=new Set(open.map(o=>o.table_number)).size;
  const sold={};orders.forEach(o=>o.order_items.forEach(x=>sold[x.name]=(sold[x.name]||0)+x.qty));const top=Object.entries(sold).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=top[0]?.[1]||1;
  $('#view').innerHTML=`<div class="kpis" style="margin-top:24px"><div class="panel kpi"><span>Revenue today</span><b>${fmt(rev)}</b></div><div class="panel kpi"><span>Orders today</span><b>${T.length}</b></div><div class="panel kpi"><span>Active tables</span><b>${act} / ${tbls.length}</b></div><div class="panel kpi"><span>Avg. order</span><b>${fmt(T.length?rev/T.length:0)}</b></div><div class="panel kpi"><span>Collected today</span><b>${fmt(T.filter(o=>o.payment_status==='paid').reduce((s,o)=>s+ +o.total,0))}</b></div><div class="panel kpi"><span>To collect</span><b style="color:${T.some(o=>o.payment_status!=='paid')?'var(--bad)':'inherit'}">${fmt(T.filter(o=>o.payment_status!=='paid').reduce((s,o)=>s+ +o.total,0))}</b></div></div>
  <div class="dg"><div class="panel"><h4>Recent orders <span class="hint" style="text-transform:none;letter-spacing:0">tap a row for the bill</span></h4><div class="dtw"><table><thead><tr><th>#</th><th>Table</th><th>Items</th><th>Status</th><th>Total</th></tr></thead><tbody>${orders.slice(0,10).map(o=>`<tr data-bill="${o.id}" style="cursor:pointer"><td>${o.number}</td><td>${o.table_number}</td><td>${o.order_items.map(x=>x.qty+'× '+esc(x.name)).join(', ')}</td><td><span class="pill p-${o.status}">${LB[o.status]}</span></td><td>${fmt(o.total)}</td></tr>`).join('')||'<tr><td colspan="5" class="hint">No orders yet.</td></tr>'}</tbody></table></div></div>
  <div class="panel"><h4>Reward customers</h4><div id="rwl"><p class="hint">Loading…</p></div></div><div class="panel"><h4>Popular (last 30 days)</h4><div class="bars">${top.map(([n,q])=>`<div><div class="h"><span>${esc(n)}</span><span>${q}</span></div><i style="width:${q/mx*100}%"></i></div>`).join('')||'<p class="hint">Sales appear here after your first orders.</p>'}</div></div></div>`;
  DB.sb.from('reward_accounts').select('phone,points,created_at').eq('restaurant_id',R.id).order('points',{ascending:false}).limit(8).then(r=>{const el=$('#rwl');if(!el)return;el.innerHTML=r.error?'<p class="hint">Only the owner can see this.</p>':(r.data||[]).length?r.data.map(x=>`<div class="h" style="display:flex;justify-content:space-between;padding:6px 0"><span>${esc(x.phone.slice(0,2)+'xxxxx'+x.phone.slice(7))}</span><span>${x.points} pts</span></div>`).join(''):'<p class="hint">Customers appear here when they join rewards.</p>'})}

/* ---------- restaurant settings + staff ---------- */
const GSTMODES={standard5:['Restaurant or cafe: 5% GST (no input tax credit)',5],hotel18:['Restaurant inside a hotel (room tariff ₹7,500 or more): 18% GST',18],composition:['Composition scheme: no GST on the bill (Bill of Supply)',0],custom:['Custom GST rate',null]};
function vRest(){
  $('#view').innerHTML=`<div class="split" style="margin-top:24px;align-items:start"><div class="panel formw" style="margin:0;max-width:none"><p class="eyebrow" style="margin-bottom:14px">Restaurant and billing details</p><form id="rf"><div class="fld"><label for="rn">Name</label><input id="rn" required value="${esc(R.name)}"></div><div class="fld"><label for="ra">Address (printed on bill and QR card)</label><input id="ra" maxlength="160" value="${esc(R.address||'')}"></div><div class="row2"><div class="fld"><label for="rc">City</label><input id="rc" value="${esc(R.city||'')}"></div><div class="fld"><label for="rp">Phone</label><input id="rp" value="${esc(R.phone||'')}"></div></div><div class="fld"><label for="rg">GSTIN (15 characters)</label><input id="rg" maxlength="15" value="${esc(R.gstin||'')}" style="text-transform:uppercase"><small class="err"></small></div>
  <div class="fld"><label for="rm">GST type</label><select id="rm">${Object.entries(GSTMODES).map(([k,v])=>`<option value="${k}" ${R.gst_mode===k?'selected':''}>${v[0]}</option>`).join('')}</select></div>
  <div class="row2"><div class="fld"><label for="rr">GST rate %</label><input id="rr" type="number" min="0" max="40" step="0.5" value="${R.gst_rate}"></div><div class="fld"><label for="rs">Service charge % (optional)</label><input id="rs" type="number" min="0" max="20" step="0.5" value="${R.service_charge_pct}"></div></div>
  <label class="chk"><input id="ri" type="checkbox" ${R.prices_include_tax?'checked':''}>My menu prices already include GST</label>
  <p class="hint" style="margin:6px 0 16px">Rates are for guidance only. Please confirm your GST type and rate with your accountant. Dishes with their own GST % use that instead.</p><button class="btn" type="submit">Save changes</button></form></div>
  <div class="panel formw" style="margin:0;max-width:none"><p class="eyebrow" style="margin-bottom:14px">Kitchen staff</p><p class="hint" style="margin-bottom:14px">Staff can see orders and change their status. They cannot edit your menu or amounts. They must register at the website first.</p><form id="sf"><div class="fld"><label for="se">Staff email</label><input id="se" type="email" required></div><button class="btn" type="submit">Add staff</button></form><div id="stl" style="margin-top:16px"></div></div>
  <div class="panel formw" style="margin:0;max-width:none"><p class="eyebrow" style="margin-bottom:14px">Rewards for customers</p><p class="hint" style="margin-bottom:14px">Customers enter their mobile number and a 4-digit PIN when ordering. They earn points when the order is served and can use them for a discount on later orders.</p><form id="wf"><label class="chk"><input id="we" type="checkbox" ${R.rewards_enabled?'checked':''}>Turn on rewards</label><div class="row2"><div class="fld"><label for="ws">Spend ₹ for 1 point</label><input id="ws" type="number" min="1" max="1000" step="1" value="${R.reward_spend_per_point}"></div><div class="fld"><label for="wv">1 point is worth ₹</label><input id="wv" type="number" min="0.1" max="100" step="0.1" value="${R.reward_point_value}"></div></div><div class="fld"><label for="wm">Most of a bill points can pay (%)</label><input id="wm" type="number" min="0" max="100" step="1" value="${R.reward_max_pct}"></div><button class="btn" type="submit">Save rewards</button></form></div>
  <div class="panel formw" id="lgp" style="margin:0;max-width:none"></div></div>`;legalPanel();loadStaff();
  $('#wf').onsubmit=e=>{e.preventDefault();run($('#wf button'),async()=>{const row={rewards_enabled:$('#we').checked,reward_spend_per_point:Math.max(1,Math.round(+$('#ws').value||10)),reward_point_value:+$('#wv').value||1,reward_max_pct:Math.min(100,Math.max(0,Math.round(+$('#wm').value)))};must(await DB.sb.from('restaurants').update(row).eq('id',R.id));Object.assign(R,row);toast('Rewards saved','ok')})};
  const sync=()=>{const m=$('#rm').value,v=GSTMODES[m][1];if(v!==null)$('#rr').value=m==='composition'?R.gst_rate:v;$('#rr').disabled=m!=='custom'};$('#rm').onchange=sync;sync();
  $('#rf').onsubmit=e=>{e.preventDefault();const gs=$('#rg').value.trim().toUpperCase();if(gs&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(gs)){$('#rg').setAttribute('aria-invalid','true');$('#rg').focus();toast('That GSTIN does not look right. It has 15 characters, like 27ABCDE1234F1Z5.','bad');return}$('#rg').setAttribute('aria-invalid','false');
    run($('#rf button'),async()=>{const m=$('#rm').value,row={name:$('#rn').value.trim(),address:$('#ra').value.trim()||null,city:$('#rc').value.trim(),phone:$('#rp').value.trim(),gstin:gs||null,gst_mode:m,gst_rate:m==='composition'?R.gst_rate:(+$('#rr').value),service_charge_pct:+$('#rs').value||0,prices_include_tax:$('#ri').checked};must(await DB.sb.from('restaurants').update(row).eq('id',R.id));Object.assign(R,row);toast('Saved','ok')})};
  $('#sf').onsubmit=e=>{e.preventDefault();run($('#sf button'),async()=>{await DB.rpc('add_staff',{p_restaurant:R.id,p_email:$('#se').value.trim().toLowerCase()});$('#se').value='';toast('Staff added','ok');loadStaff()})}}
/* ---------- bills ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-bill]');if(!b)return;const o=orders.find(x=>x.id===b.dataset.bill);if(!o)return;const h=billHtml(billFromOrder(o,R));modal(h+'<div class="acts2" style="margin-top:16px;justify-content:center"><button class="btn sm" id="pb">Print bill</button><button class="btn ghost sm" id="cb">Close</button></div>');$('#cb').onclick=close;$('#pb').onclick=()=>printBill(h)});
