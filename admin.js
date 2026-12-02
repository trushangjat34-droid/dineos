const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app=$('#app');document.addEventListener('click',e=>{if(e.target.id==='mx'||e.target.id==='modal')$('#modal').hidden=true});document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#modal').hidden=true});let tab='rest',RS=[],LS=[];
function toast(m,k=''){const t=document.createElement('div');t.className='toast '+k;t.textContent=m;$('#toasts').appendChild(t);window.SFX&&SFX.play(k==='bad'?'error':k==='ok'?'success':'tick');setTimeout(()=>t.remove(),3600)}
const must=r=>{if(r.error)throw new Error(r.error.message);return r.data};
const gate=(t,p)=>app.innerHTML=`<div class="panel formw gate"><p class="eyebrow">DINEOS</p><h2 class="t" style="font-size:1.2rem;margin:10px 0">${t}</h2><p class="hint">${p}</p></div>`;
const notFound=()=>{$('#out').hidden=false;gate('Page not found','There is nothing here.')};
function loginForm(msg){app.innerHTML=`<div class="panel formw gate"><p class="eyebrow">Founder access</p><h2 class="t" style="font-size:1.2rem;margin:10px 0 18px">Sign in</h2><form id="af"><div class="fld"><label for="ae">Email</label><input id="ae" type="email" autocomplete="username" required></div><div class="fld"><label for="ap">Password</label><input id="ap" type="password" autocomplete="current-password" required></div><p class="hint" id="am" style="color:var(--bad);min-height:1.2em">${msg||''}</p><button class="btn" type="submit" style="width:100%">Enter</button></form></div>`;
  $('#af').onsubmit=async e=>{e.preventDefault();const b=$('#af button');b.disabled=true;try{await DB.login($('#ae').value.trim(),$('#ap').value);boot()}catch(x){b.disabled=false;$('#am').textContent='Sign in failed. Check your details.'}}}
async function boot(){
  const s=await DB.session();if(!s)return loginForm();
  $('#out').hidden=false;$('#out').onclick=async()=>{await DB.logout();location.href='index.html'};
  const a=await DB.sb.rpc('is_admin');if(a.data!==true){await DB.logout();$('#out').hidden=true;return loginForm('Sign in failed. Check your details.')}
  await load();draw()}
(async()=>{if(!window.DB)return gate('Not connected','The backend is not configured.');await boot()})().catch(e=>gate('Error',esc(e.message)));
async function load(){RS=must(await DB.sb.rpc('admin_overview'));LS=must(await DB.sb.from('leads').select('*').order('created_at',{ascending:false}).limit(200))}
function draw(){
  const pend=RS.filter(r=>r.status==='pending').length,nw=LS.filter(l=>l.status==='new').length;
  app.innerHTML=`<p class="eyebrow">DINEOS admin</p><h1 class="t" style="margin:8px 0 22px">Control panel</h1><div class="tabs" role="tablist"><button role="tab" data-t="rest" aria-selected="${tab==='rest'}">Restaurants${pend?` (${pend} waiting)`:''}</button><button role="tab" data-t="msg" aria-selected="${tab==='msg'}">Messages${nw?` (${nw} new)`:''}</button></div><div id="v" style="margin-top:20px"></div>`;
  $$('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});
  tab==='rest'?vRest():vMsg()}
const PILL={pending:'p-preparing',approved:'p-ready',blocked:'p-completed'};
const BTX={proprietorship:'Proprietorship',partnership:'Partnership firm',llp:'LLP',private_limited:'Private limited company',other:'Other'};
const inr=n=>'₹'+Math.round(+n||0).toLocaleString('en-IN');
function vRest(){
  const tot=RS.reduce((s,r)=>s+ +r.revenue,0),live=RS.filter(r=>r.status==='approved').length;
  $('#v').innerHTML=`<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="panel kpi"><span>Restaurants</span><b>${RS.length}</b></div><div class="panel kpi"><span>Live</span><b>${live}</b></div><div class="panel kpi"><span>Waiting</span><b>${RS.filter(r=>r.status==='pending').length}</b></div><div class="panel kpi"><span>Total billed</span><b>${inr(tot)}</b></div></div>`+(RS.length?RS.map(r=>`<div class="row panel" style="padding:18px"><div><b>${esc(r.name)} <span class="pill ${PILL[r.status]}">${r.status}</span> <span class="pill ${r.legal_done?'p-ready':'p-new'}">${r.legal_done?'Details submitted':'Details missing'}</span></b><small>${esc(r.owner_email||'')} · ${esc(r.city||'')} · ${r.orders} orders · ${inr(r.revenue)}</small><small>Registered ${new Date(r.created_at).toLocaleDateString('en-IN')} · /order.html?r=${esc(r.slug)}</small></div><div class="acts2"><button class="btn sm" data-o="${r.id}">Open</button></div></div>`).join(''):'<p class="hint">No restaurants have registered yet.</p>');
  $$('[data-o]').forEach(b=>b.onclick=()=>openR(b.dataset.o))}
async function openR(id){
  $('#mc').innerHTML='<p class="hint">Loading…</p>';$('#modal').hidden=false;
  try{const d=must(await DB.sb.rpc('admin_restaurant_detail',{p_id:id})),r=d.restaurant,L=d.legal,S=d.stats,row=(k,v)=>v?`<div class="mrow"><span>${k}</span><b style="text-align:right;word-break:break-word">${esc(v)}</b></div>`:'';
    $('#mc').innerHTML=`<p class="eyebrow">Restaurant</p><h3 style="margin:6px 0 4px">${esc(r.name)} <span class="pill ${PILL[r.status]}">${r.status}</span></h3><p class="hint" style="margin-bottom:14px">${esc(d.owner_email||'')} · registered ${new Date(r.created_at).toLocaleDateString('en-IN')}</p>
    <div class="kpis" style="grid-template-columns:repeat(2,1fr)"><div class="panel kpi"><span>Orders</span><b>${S.orders}</b></div><div class="panel kpi"><span>Billed (30 days)</span><b>${inr(S.revenue30)}</b></div></div>
    <p class="hint" style="font-size:.8rem;margin:6px 0 14px">${S.dishes} dishes · ${S.tables} tables · ${S.staff} staff · ${S.customers} reward customers · last order ${S.last_order?new Date(S.last_order).toLocaleDateString('en-IN'):'never'} · total ${inr(S.revenue)}</p>
    <p class="eyebrow" style="margin:12px 0 6px">Legal details</p>${L?row('Owner',L.owner_name)+row('Owner mobile',L.owner_phone)+row('PAN',L.owner_pan)+row('Business type',BTX[L.business_type])+row('Registered name',L.legal_name)+row('Address',L.reg_address+', '+L.state+' '+L.pincode)+row('FSSAI',L.fssai_no)+row('GSTIN',L.gstin)+row('Bank',L.bank_holder?L.bank_holder+' · '+(L.bank_account||'')+' · '+(L.bank_ifsc||''):'')+row('Submitted',new Date(L.submitted_at).toLocaleString('en-IN')):'<p class="hint">The owner has not submitted legal details yet.</p>'}
    ${r.status_note?`<p class="hint" style="margin-top:12px">Message shown to owner: <b>${esc(r.status_note)}</b></p>`:''}
    <div class="fld" style="margin-top:16px"><label for="an">Private note (only you see this)</label><textarea id="an" rows="3" maxlength="4000">${esc(d.note)}</textarea></div><button class="btn ghost sm" id="ans">Save note</button>
    <div class="fld" style="margin-top:16px"><label for="sm">Message to owner (shown when blocked or set to pending)</label><input id="sm" maxlength="300" placeholder="e.g. FSSAI number does not match. Please correct it."></div>
    <div class="acts2" style="margin-top:6px">${r.status!=='approved'?'<button class="btn" data-s="approved">Approve</button>':''}${r.status!=='blocked'?'<button class="btn ghost" data-s="blocked">Block</button>':''}${r.status!=='pending'?'<button class="btn ghost" data-s="pending">Set pending</button>':''}</div>`;
    $('#ans').onclick=async e=>{e.target.disabled=true;try{must(await DB.sb.rpc('admin_save_note',{p_id:id,p_note:$('#an').value}));toast('Note saved','ok')}catch(x){toast(x.message,'bad')}e.target.disabled=false};
    $$('#mc [data-s]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{must(await DB.sb.rpc('admin_set_status',{p_id:id,p_status:b.dataset.s,p_note:$('#sm').value}));toast('Updated','ok');$('#modal').hidden=true;await load();draw()}catch(x){toast(x.message,'bad');b.disabled=false}})
  }catch(e){$('#mc').innerHTML='<p class="hint">'+esc(e.message)+'</p>'}}
function vMsg(){
  $('#v').innerHTML=LS.length?LS.map(l=>`<div class="row panel" style="padding:18px"><div><b>${esc(l.name)} <span class="pill ${l.status==='new'?'p-new':'p-completed'}">${l.status}</span> <span class="pill p-completed">${l.kind}</span></b><small>${esc(l.email)}${l.venue?' · '+esc(l.venue):''} · ${new Date(l.created_at).toLocaleString('en-IN')}</small></div>${l.message?`<div class="msg">${esc(l.message)}</div>`:''}<div class="acts2"><a class="btn sm" href="mailto:${encodeURIComponent(l.email).replace('%40','@')}?subject=${encodeURIComponent('Re: your message to DINEOS')}">Reply by email</a><button class="btn ghost sm" data-c="${esc(l.email)}">Copy email</button>${l.status==='new'?`<button class="btn ghost sm" data-r="${l.id}">Mark replied</button>`:''}</div></div>`).join(''):'<p class="hint">No messages yet.</p>';
  $$('[data-c]').forEach(b=>b.onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText(b.dataset.c):Promise.reject()).then(()=>toast('Copied '+b.dataset.c,'ok')).catch(()=>toast('Copy failed. Select the email manually.','bad'))});
  $$('[data-r]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{must(await DB.sb.from('leads').update({status:'replied'}).eq('id',b.dataset.r));await load();draw()}catch(e){toast(e.message,'bad');b.disabled=false}})}
