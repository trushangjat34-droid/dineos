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
  const s=await DB.session();
  if(!s){app.innerHTML=`<div class="panel formw gate"><p class="eyebrow">Console</p><h2 class="t" style="font-size:1.2rem;margin:10px 0">Please log in</h2><p class="hint" style="margin-bottom:18px">Sign in to manage your restaurant.</p><a class="btn" href="index.html#login">Log in</a></div>`;return}
  $('#who').textContent=s.user.email;$('#out').hidden=false;$('#out').onclick=async()=>{await DB.logout();location.href='index.html'};
  const m=must(await DB.sb.from('members').select('role,restaurant_id,restaurants(*)').eq('user_id',s.user.id).limit(1));
  if(!m.length){onboard(new URLSearchParams(location.search).get('venue')||'');return}
  R=m[0].restaurants;role=m[0].role;if(role==='staff')tab='kitchen';
  await loadAll();shell();subscribe();
})().catch(e=>{app.innerHTML=`<p class="err" style="color:var(--bad)">${esc(e.message)}</p>`});

function recovery(){modal(`<p class="eyebrow">Reset</p><h3>Set a new password</h3><form id="npf"><div class="fld"><label for="np">New password (8+ characters)</label><input id="np" type="password" minlength="8" required autocomplete="new-password"></div><button class="btn" type="submit" style="width:100%">Save password</button></form>`);
  $('#npf').onsubmit=async e=>{e.preventDefault();try{await DB.setPassword($('#np').value);close();toast('Password updated','ok')}catch(x){toast(x.message,'bad')}}}

/* ---------- onboarding ---------- */
function onboard(v){
  app.innerHTML=`<div class="panel formw gate"><p class="eyebrow">Step 1 of 1</p><h2 class="t" style="font-size:1.2rem;margin:10px 0 18px">Register your restaurant</h2>
  <form id="of"><div class="fld"><label for="on">Restaurant name</label><input id="on" required value="${esc(v)}"></div>
  <div class="fld"><label for="os">Web address (letters, numbers, dashes)</label><input id="os" required pattern="[a-z0-9\\-]{3,40}" value="${esc(slugify(v))}"><small class="hint">Customers will open /order.html?r=<b id="osp">${esc(slugify(v))}</b></small></div>
  <div class="row2"><div class="fld"><label for="oc">City</label><input id="oc"></div><div class="fld"><label for="ot">Number of tables</label><input id="ot" type="number" min="1" max="200" value="12" required></div></div>
  <button class="btn" type="submit" style="width:100%">Create restaurant</button></form></div>`;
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
  orders=must(await DB.sb.from('orders').select('*,order_items(name,qty,price)').eq('restaurant_id',R.id).gte('created_at',since).order('created_at',{ascending:false}).limit(300))}
function subscribe(){
  if(chan)DB.sb.removeChannel(chan);
  chan=DB.sb.channel('orders-'+R.id).on('postgres_changes',{event:'*',schema:'public',table:'orders',filter:'restaurant_id=eq.'+R.id},async p=>{
    await loadOrders();if(p.eventType==='INSERT'){window.SFX&&SFX.play('order');const q=document.createElement('div');q.className='toast';q.textContent='New order #'+p.new.number+' · Table '+p.new.table_number;$('#toasts').appendChild(q);setTimeout(()=>q.remove(),4500)}if(['kitchen','dash'].includes(tab))draw()}).subscribe();
  setInterval(async()=>{await loadOrders();if(['kitchen','dash'].includes(tab)&&!$('#modal').offsetParent)draw()},20000)}

/* ---------- shell ---------- */
const TABS=[['kitchen','Kitchen'],['menu','Menu'],['tables','Tables & QR'],['dash','Dashboard'],['rest','Restaurant']];
function shell(){
  const T=role==='owner'?TABS:TABS.filter(t=>t[0]==='kitchen'||t[0]==='dash');
  app.innerHTML=`<div class="bar"><div><p class="eyebrow">${esc(role)} console</p><h1 class="t" style="margin-top:8px">${esc(R.name)}</h1></div><a class="btn ghost sm" target="_blank" rel="noopener" href="order.html?r=${encodeURIComponent(R.slug)}&t=1">Preview guest menu</a></div>
  <div class="tabs" role="tablist">${T.map(t=>`<button role="tab" data-t="${t[0]}" aria-selected="${t[0]===tab}">${t[1]}</button>`).join('')}</div><div id="view"></div>`;
  $$('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;$$('.tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));draw()});draw()}
function draw(){({kitchen:vKitchen,menu:vMenu,tables:vTables,dash:vDash,rest:vRest}[tab])()}

/* ---------- kitchen ---------- */
const ST=['new','preparing','ready','completed'],LB={new:'New',preparing:'Preparing',ready:'Ready',completed:'Completed'},NX=['Start preparing','Mark ready','Complete'];
const ago=o=>Math.max(0,Math.floor((Date.now()-new Date(o.created_at))/60000));
function vKitchen(){
  const day=Date.now()-86400000;
  $('#view').innerHTML=`<div class="kb" style="margin-top:24px">${ST.map((s,i)=>{const L=orders.filter(o=>o.status===s&&(s!=='completed'||new Date(o.created_at)>day)).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
  return `<div class="panel kc"><h4><span class="p-${s}">${LB[s]}</span><span>${L.length}</span></h4>${L.length?L.map(o=>`<div class="ko"><div class="h"><span>#${o.number} · Table ${o.table_number}</span><span class="tm ${ago(o)>15&&s!=='completed'?'late':''}">${ago(o)} min</span></div><ul>${o.order_items.map(x=>`<li>${x.qty}× ${esc(x.name)}</li>`).join('')}</ul><div class="bs">${i?`<button class="btn ghost" data-k="back" data-id="${o.id}">Back</button>`:''}${i<3?`<button class="btn" data-k="adv" data-id="${o.id}">${NX[i]}</button>`:''}</div></div>`).join(''):'<p class="empty">No orders here</p>'}</div>`}).join('')}</div>`;
  $$('[data-k]').forEach(b=>b.onclick=()=>run(b,async()=>{const o=orders.find(x=>x.id===b.dataset.id),n=ST[ST.indexOf(o.status)+(b.dataset.k==='adv'?1:-1)];must(await DB.sb.from('orders').update({status:n}).eq('id',o.id));o.status=n;draw()}))}

/* ---------- menu ---------- */
function vMenu(){
  $('#view').innerHTML=`<div class="bar" style="margin-top:24px"><p class="hint">${items.length} dishes in ${cats.length} categories</p><div class="acts2"><button class="btn ghost sm" id="addc">Add category</button><button class="btn sm" id="addi">Add dish</button></div></div>
  ${!items.length?'<div class="panel card"><h4>Your menu is empty</h4><p>Add a category, then add your first dish. Guests see it instantly.</p></div>':''}
  ${cats.concat([{id:null,name:'Uncategorised'}]).map(c=>{const L=items.filter(i=>(i.category_id||null)===c.id);if(!L.length&&c.id===null)return '';return `<div class="panel" style="padding:18px 20px;margin-bottom:16px"><div class="bar" style="margin:0 0 6px"><b class="eyebrow">${esc(c.name)}</b>${c.id?`<span class="acts2"><button class="linkb" data-ec="${c.id}">Rename</button><button class="linkb" data-dc="${c.id}">Delete</button></span>`:''}</div>${L.length?L.map(i=>`<div class="irow"><div><b>${esc(i.name)} ${i.veg?'':'<span class="chipx">Non-veg</span>'} ${i.available?'':'<span class="chipx" style="color:var(--bad)">Sold out</span>'}</b><small>${esc(i.description||'')}</small><small style="color:var(--gold-hi)">${fmt(i.price)}</small></div><div class="acts2"><button class="btn ghost sm" data-ea="${i.id}">${i.available?'Sold out':'Available'}</button><button class="btn ghost sm" data-ei="${i.id}">Edit</button><button class="btn ghost sm" data-di="${i.id}">Delete</button></div></div>`).join(''):'<p class="hint">No dishes yet.</p>'}</div>`}).join('')}`;
  $('#addc').onclick=()=>catForm();$('#addi').onclick=()=>itemForm();
  $$('[data-ec]').forEach(b=>b.onclick=()=>catForm(cats.find(c=>c.id===b.dataset.ec)));
  $$('[data-dc]').forEach(b=>b.onclick=()=>confirmDel('this category (its dishes stay, uncategorised)',async()=>{must(await DB.sb.from('categories').delete().eq('id',b.dataset.dc));await loadAll();vMenu()}));
  $$('[data-ei]').forEach(b=>b.onclick=()=>itemForm(items.find(i=>i.id===b.dataset.ei)));
  $$('[data-di]').forEach(b=>b.onclick=()=>confirmDel('this dish',async()=>{must(await DB.sb.from('items').delete().eq('id',b.dataset.di));await loadAll();vMenu()}));
  $$('[data-ea]').forEach(b=>b.onclick=()=>run(b,async()=>{const i=items.find(x=>x.id===b.dataset.ea);must(await DB.sb.from('items').update({available:!i.available}).eq('id',i.id));await loadAll();vMenu()}))}
function confirmDel(what,fn){modal(`<h3>Delete ${what}?</h3><p class="hint" style="margin-bottom:18px">This cannot be undone.</p><div class="acts2"><button class="btn" id="yes">Delete</button><button class="btn ghost" id="no">Cancel</button></div>`);$('#no').onclick=close;$('#yes').onclick=()=>run($('#yes'),async()=>{await fn();close();toast('Deleted','ok')})}
function catForm(c){modal(`<h3>${c?'Rename':'New'} category</h3><form id="cf"><div class="fld"><label for="cn">Name</label><input id="cn" required value="${esc(c?.name||'')}"></div><button class="btn" type="submit" style="width:100%">Save</button></form>`);
  $('#cf').onsubmit=e=>{e.preventDefault();run($('#cf button'),async()=>{const n=$('#cn').value.trim();must(c?await DB.sb.from('categories').update({name:n}).eq('id',c.id):await DB.sb.from('categories').insert({restaurant_id:R.id,name:n,sort:cats.length}));close();await loadAll();vMenu()})}}
function itemForm(i){modal(`<h3>${i?'Edit':'Add'} dish</h3><form id="if"><div class="fld"><label for="in">Name</label><input id="in" required maxlength="80" value="${esc(i?.name||'')}"></div><div class="fld"><label for="id">Description</label><input id="id" maxlength="200" value="${esc(i?.description||'')}"></div>
  <div class="row2"><div class="fld"><label for="ip">Price (₹)</label><input id="ip" type="number" min="0" step="0.5" required value="${i?.price??''}"></div><div class="fld"><label for="ic">Category</label><select id="ic"><option value="">None</option>${cats.map(c=>`<option value="${c.id}" ${i?.category_id===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div></div>
  <label class="chk"><input id="iv" type="checkbox" ${i&&!i.veg?'':'checked'}>Vegetarian</label><button class="btn" type="submit" style="width:100%;margin-top:10px">Save dish</button></form>`);
  $('#if').onsubmit=e=>{e.preventDefault();run($('#if button'),async()=>{const row={restaurant_id:R.id,name:$('#in').value.trim(),description:$('#id').value.trim(),price:+$('#ip').value,category_id:$('#ic').value||null,veg:$('#iv').checked};must(i?await DB.sb.from('items').update(row).eq('id',i.id):await DB.sb.from('items').insert(row));close();toast('Saved','ok');await loadAll();vMenu()})}}

/* ---------- tables & QR ---------- */
const guestUrl=n=>location.origin+location.pathname.replace(/[^/]*$/,'')+'order.html?r='+encodeURIComponent(R.slug)+'&t='+n;
function qrImg(url){const q=qrcode(0,'M');q.addData(url);q.make();return q.createDataURL(6,2)}
function vTables(){
  $('#view').innerHTML=`<div class="bar" style="margin-top:24px"><p class="hint">Each code opens your live menu for that table.</p><div class="acts2"><button class="btn ghost sm" id="tadd">Add table</button><button class="btn sm" id="tprint">Print all codes</button></div></div><div class="qgrid">${tbls.map(t=>`<div class="panel qrcard"><img alt="QR code for table ${t.number}" src="${qrImg(guestUrl(t.number))}"><b>Table ${t.number}</b><div class="acts2"><a class="linkb" download="table-${t.number}.gif" href="${qrImg(guestUrl(t.number))}">Download</a><a class="linkb" target="_blank" rel="noopener" href="${guestUrl(t.number)}">Open</a></div></div>`).join('')}</div>`;
  $('#tprint').onclick=()=>print();
  $('#tadd').onclick=()=>run($('#tadd'),async()=>{const n=(tbls.at(-1)?.number||0)+1;must(await DB.sb.from('tables_').insert({restaurant_id:R.id,number:n}));await loadAll();vTables();toast('Table '+n+' added','ok')})}

/* ---------- dashboard (real data) ---------- */
function vDash(){
  const today=new Date();today.setHours(0,0,0,0);const T=orders.filter(o=>new Date(o.created_at)>=today),rev=T.reduce((s,o)=>s+ +o.total,0),open=orders.filter(o=>o.status!=='completed'),act=new Set(open.map(o=>o.table_number)).size;
  const sold={};orders.forEach(o=>o.order_items.forEach(x=>sold[x.name]=(sold[x.name]||0)+x.qty));const top=Object.entries(sold).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=top[0]?.[1]||1;
  $('#view').innerHTML=`<div class="kpis" style="margin-top:24px"><div class="panel kpi"><span>Revenue today</span><b>${fmt(rev)}</b></div><div class="panel kpi"><span>Orders today</span><b>${T.length}</b></div><div class="panel kpi"><span>Active tables</span><b>${act} / ${tbls.length}</b></div><div class="panel kpi"><span>Avg. order</span><b>${fmt(T.length?rev/T.length:0)}</b></div></div>
  <div class="dg"><div class="panel"><h4>Recent orders</h4><div class="dtw"><table><thead><tr><th>#</th><th>Table</th><th>Items</th><th>Status</th><th>Total</th></tr></thead><tbody>${orders.slice(0,10).map(o=>`<tr><td>${o.number}</td><td>${o.table_number}</td><td>${o.order_items.map(x=>x.qty+'× '+esc(x.name)).join(', ')}</td><td><span class="pill p-${o.status}">${LB[o.status]}</span></td><td>${fmt(o.total)}</td></tr>`).join('')||'<tr><td colspan="5" class="hint">No orders yet.</td></tr>'}</tbody></table></div></div>
  <div class="panel"><h4>Popular (last 30 days)</h4><div class="bars">${top.map(([n,q])=>`<div><div class="h"><span>${esc(n)}</span><span>${q}</span></div><i style="width:${q/mx*100}%"></i></div>`).join('')||'<p class="hint">Sales appear here after your first orders.</p>'}</div></div></div>`}

/* ---------- restaurant settings + staff ---------- */
function vRest(){
  $('#view').innerHTML=`<div class="split" style="margin-top:24px;align-items:start"><div class="panel formw" style="margin:0;max-width:none"><p class="eyebrow" style="margin-bottom:14px">Restaurant details</p><form id="rf"><div class="fld"><label for="rn">Name</label><input id="rn" required value="${esc(R.name)}"></div><div class="row2"><div class="fld"><label for="rc">City</label><input id="rc" value="${esc(R.city||'')}"></div><div class="fld"><label for="rp">Phone</label><input id="rp" value="${esc(R.phone||'')}"></div></div><div class="fld"><label for="rg">GSTIN</label><input id="rg" value="${esc(R.gstin||'')}"></div><button class="btn" type="submit">Save changes</button></form></div>
  <div class="panel formw" style="margin:0;max-width:none"><p class="eyebrow" style="margin-bottom:14px">Kitchen staff</p><p class="hint" style="margin-bottom:14px">Staff can see orders and change their status. They cannot edit your menu. They must register at the website first.</p><form id="sf"><div class="fld"><label for="se">Staff email</label><input id="se" type="email" required></div><button class="btn" type="submit">Add staff</button></form></div></div>`;
  $('#rf').onsubmit=e=>{e.preventDefault();run($('#rf button'),async()=>{const row={name:$('#rn').value.trim(),city:$('#rc').value.trim(),phone:$('#rp').value.trim(),gstin:$('#rg').value.trim()};must(await DB.sb.from('restaurants').update(row).eq('id',R.id));Object.assign(R,row);toast('Details saved','ok')})};
  $('#sf').onsubmit=e=>{e.preventDefault();run($('#sf button'),async()=>{await DB.rpc('add_staff',{p_restaurant:R.id,p_email:$('#se').value.trim().toLowerCase()});$('#se').value='';toast('Staff added','ok')})}}
