const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app=$('#app');let tab='rest',RS=[],LS=[];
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
function vRest(){
  $('#v').innerHTML=RS.length?RS.map(r=>`<div class="row panel" style="padding:18px"><div><b>${esc(r.name)} <span class="pill ${PILL[r.status]}">${r.status}</span></b><small>${esc(r.owner_email||'')} · ${esc(r.city||'')} · ${r.orders} orders · /order.html?r=${esc(r.slug)}</small><small>Registered ${new Date(r.created_at).toLocaleDateString('en-IN')}${r.gstin?' · GSTIN '+esc(r.gstin):''}</small></div><div class="acts2">${r.status!=='approved'?`<button class="btn sm" data-s="approved" data-id="${r.id}">Approve</button>`:''}${r.status!=='blocked'?`<button class="btn ghost sm" data-s="blocked" data-id="${r.id}">Block</button>`:''}${r.status==='approved'?`<button class="btn ghost sm" data-s="pending" data-id="${r.id}">Set pending</button>`:''}</div></div>`).join(''):'<p class="hint">No restaurants have registered yet.</p>';
  $$('[data-s]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{must(await DB.sb.rpc('admin_set_status',{p_id:b.dataset.id,p_status:b.dataset.s}));toast('Updated','ok');await load();draw()}catch(e){toast(e.message,'bad');b.disabled=false}})}
function vMsg(){
  $('#v').innerHTML=LS.length?LS.map(l=>`<div class="row panel" style="padding:18px"><div><b>${esc(l.name)} <span class="pill ${l.status==='new'?'p-new':'p-completed'}">${l.status}</span> <span class="pill p-completed">${l.kind}</span></b><small>${esc(l.email)}${l.venue?' · '+esc(l.venue):''} · ${new Date(l.created_at).toLocaleString('en-IN')}</small></div>${l.message?`<div class="msg">${esc(l.message)}</div>`:''}<div class="acts2"><a class="btn sm" href="mailto:${encodeURIComponent(l.email).replace('%40','@')}?subject=${encodeURIComponent('Re: your message to DINEOS')}">Reply by email</a><button class="btn ghost sm" data-c="${esc(l.email)}">Copy email</button>${l.status==='new'?`<button class="btn ghost sm" data-r="${l.id}">Mark replied</button>`:''}</div></div>`).join(''):'<p class="hint">No messages yet.</p>';
  $$('[data-c]').forEach(b=>b.onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText(b.dataset.c):Promise.reject()).then(()=>toast('Copied '+b.dataset.c,'ok')).catch(()=>toast('Copy failed. Select the email manually.','bad'))});
  $$('[data-r]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{must(await DB.sb.from('leads').update({status:'replied'}).eq('id',b.dataset.r));await load();draw()}catch(e){toast(e.message,'bad');b.disabled=false}})}
