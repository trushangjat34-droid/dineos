/* Console part 2: approval gate, legal details, sales insights, customers, waiter calls. */
let LEGAL=null,CALLS=[],REP=null,repDays=30,repQ='';
const STATES=['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh','Chandigarh','Puducherry','Andaman and Nicobar Islands','Dadra and Nagar Haveli and Daman and Diu','Lakshadweep'];
const BT={proprietorship:'Proprietorship (individual)',partnership:'Partnership firm',llp:'LLP',private_limited:'Private limited company',other:'Other'};
const csv=(name,rows)=>{const t=rows.map(r=>r.map(c=>{c=String(c??'');return /[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+t],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();a.remove()};
const dmy=d=>new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short'});

/* ---------- gate: legal form -> pending -> welcome ---------- */
async function gateFlow(){
  if(role==='owner'){const r=await DB.sb.from('restaurant_legal').select('*').eq('restaurant_id',R.id).maybeSingle();LEGAL=r.data||null}
  if(R.status==='approved'){welcomeOnce();return false}
  await loadFee();
  if(role==='owner'&&!LEGAL){legalScreen();return true}
  if(role==='owner'&&FEE.amount>0&&!PAYS.some(p=>p.status!=='rejected')){payScreen();return true}
  waitScreen();return true}
async function loadFee(){const f=await DB.sb.rpc('get_fee');FEE=f.data||{amount:0};if(role==='owner'){const p=await DB.sb.from('restaurant_payments').select('*').eq('restaurant_id',R.id).order('created_at',{ascending:false});PAYS=p.data||[]}}
function payScreen(){
  const last=PAYS[0],link=`upi://pay?pa=${encodeURIComponent(FEE.upi||'')}&pn=${encodeURIComponent(FEE.payee||'DINEOS')}&am=${FEE.amount}&cu=INR&tn=${encodeURIComponent('DINEOS '+R.slug)}`;
  app.innerHTML=`<div class="gx">${stepper(2)}<div class="panel formw gate" style="max-width:560px;margin:20px auto;text-align:center"><p class="eyebrow">One-time registration fee</p><h2 class="t gold" style="font-size:2rem;margin:10px 0">${fmt(FEE.amount)}</h2>
  <p class="hint" style="margin-bottom:16px">Pay this once to activate ${esc(R.name)}. After the DINEOS team confirms your payment, your restaurant is approved.</p>
  ${last&&last.status==='rejected'?`<div class="panel card" style="border-color:var(--bad);text-align:left;margin-bottom:14px"><h4>Payment not verified</h4><p>${esc(last.note||R.status_note||'Please check the transaction ID and send it again.')}</p></div>`:''}
  <canvas id="pq" width="240" height="240" style="background:#fff;padding:10px;max-width:100%"></canvas>
  <p style="margin:12px 0 2px"><b>${esc(FEE.upi||'')}</b></p><p class="hint">${esc(FEE.payee||'')}</p>
  <div class="acts2" style="justify-content:center;margin:12px 0"><a class="btn sm" href="${esc(link)}">Open my UPI app</a><button class="btn ghost sm" id="pcp">Copy UPI ID</button></div>
  ${FEE.instructions?`<p class="hint" style="margin-bottom:14px">${esc(FEE.instructions)}</p>`:''}
  <form id="pf" style="text-align:left"><div class="fld"><label for="pu">After paying, enter the UPI transaction ID (UTR)</label><input id="pu" required maxlength="30" placeholder="e.g. 412345678901" autocomplete="off"></div><p id="pe" style="color:var(--bad);font-size:.86rem;min-height:1.2em"></p><button class="btn" type="submit" style="width:100%">I have paid</button></form></div></div>`;
  try{const q=qrcode(0,'M');q.addData(link);q.make();const n=q.getModuleCount(),cv=$('#pq'),x=cv.getContext('2d'),m=Math.floor(240/n),o=(240-m*n)/2;x.fillStyle='#fff';x.fillRect(0,0,240,240);x.fillStyle='#000';for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(o+k*m,o+r*m,m,m)}catch(e){}
  $('#pcp').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(FEE.upi||'').then(()=>toast('UPI ID copied','ok'),()=>toast(FEE.upi||''))};
  $('#pf').onsubmit=e=>{e.preventDefault();run($('#pf button'),async()=>{try{must(await DB.sb.rpc('submit_payment',{p_rid:R.id,p_utr:$('#pu').value.trim()}))}catch(x){$('#pe').textContent=x.message;SFX.play('error');return}await loadFee();SFX.play('success');waitScreen()})}}
let FEE={amount:0},PAYS=[];
function stepper(n){return `<div class="stp">${(FEE.amount>0?['Restaurant created','Legal details','Registration fee','Admin review','Go live']:['Restaurant created','Legal details','Admin review','Go live']).map((s,i)=>`<div class="${i<n?'d':i===n?'cur':''}"><i>${i<n?'✓':i+1}</i><span>${s}</span></div>`).join('')}</div>`}
function legalScreen(){
  app.innerHTML=`<div class="gx">${stepper(1)}<div class="panel formw gate" style="max-width:640px;margin:20px auto"><p class="eyebrow">Almost there</p><h2 class="t" style="font-size:1.2rem;margin:10px 0 6px">Business and legal details</h2><p class="hint" style="margin-bottom:18px">We need these once to verify your business before your restaurant goes live. They are private and only the DINEOS team can see them.</p><div id="lf"></div></div></div>`;
  legalForm($('#lf'),LEGAL,()=>{location.reload()})}
function legalForm(el,L,done){L=L||{};
  const f=(id,label,v,extra='')=>`<div class="fld"><label for="${id}">${label}</label><input id="${id}" value="${esc(v||'')}" ${extra}></div>`;
  el.innerHTML=`<form id="lgf" novalidate><p class="eyebrow" style="margin:0 0 10px">Owner</p>
  ${f('lo','Owner full name (as on PAN)',L.owner_name,'required maxlength="80" autocomplete="name"')}<div class="row2">${f('lp','Owner mobile (10 digits)',L.owner_phone,'required inputmode="numeric" maxlength="10" autocomplete="tel"')}${f('lpan','Owner PAN',L.owner_pan,'required maxlength="10" style="text-transform:uppercase" placeholder="ABCDE1234F"')}</div>
  <p class="eyebrow" style="margin:16px 0 10px">Business</p>
  <div class="fld"><label for="lt">Business type</label><select id="lt">${Object.entries(BT).map(([k,v])=>`<option value="${k}" ${L.business_type===k?'selected':''}>${v}</option>`).join('')}</select></div>
  ${f('ln','Registered business name',L.legal_name||R.name,'required maxlength="120"')}${f('la','Registered address',L.reg_address,'required maxlength="240"')}
  <div class="row2">${f('lz','Pincode',L.pincode,'required inputmode="numeric" maxlength="6"')}<div class="fld"><label for="ls">State</label><select id="ls"><option value="">Select</option>${STATES.map(s=>`<option ${L.state===s?'selected':''}>${s}</option>`).join('')}</select></div></div>
  <div class="row2">${f('lf14','FSSAI licence number (14 digits)',L.fssai_no,'required inputmode="numeric" maxlength="14"')}${f('lg','GSTIN (if registered)',L.gstin,'maxlength="15" style="text-transform:uppercase"')}</div>
  <p class="eyebrow" style="margin:16px 0 10px">Bank account for payouts (optional now)</p>
  ${f('lbh','Account holder name',L.bank_holder,'maxlength="80"')}<div class="row2">${f('lba','Account number',L.bank_account,'inputmode="numeric" maxlength="18"')}${f('lbi','IFSC code',L.bank_ifsc,'maxlength="11" style="text-transform:uppercase"')}</div>
  <label class="chk" style="margin-top:14px"><input id="ld" type="checkbox" ${L.declared?'checked':''}>I confirm these details are true and I am authorised to register this business on DINEOS.</label>
  <p id="lerr" style="color:var(--bad);font-size:.86rem;min-height:1.3em;margin:8px 0"></p><button class="btn" type="submit" style="width:100%">${L.restaurant_id?'Save details':'Submit for review'}</button></form>`;
  $('#lgf').onsubmit=e=>{e.preventDefault();const v=id=>$('#'+id).value.trim(),U=id=>v(id).toUpperCase(),bad=m=>{$('#lerr').textContent=m;SFX.play('error')};
    if(v('lo').length<2)return bad('Enter the owner name.');if(!/^[6-9]\d{9}$/.test(v('lp')))return bad('Enter a valid 10-digit mobile number.');
    if(!/^[A-Z]{5}\d{4}[A-Z]$/.test(U('lpan')))return bad('PAN must look like ABCDE1234F.');if(v('ln').length<2)return bad('Enter the registered business name.');
    if(v('la').length<8)return bad('Enter the full registered address.');if(!/^\d{6}$/.test(v('lz')))return bad('Pincode must be 6 digits.');if(!v('ls'))return bad('Select the state.');
    if(!/^\d{14}$/.test(v('lf14')))return bad('FSSAI licence number has 14 digits.');
    if(v('lg')&&!/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(U('lg')))return bad('GSTIN should have 15 characters, like 27ABCDE1234F1Z5.');
    if(v('lba')&&!/^\d{6,18}$/.test(v('lba')))return bad('Account number should be 6 to 18 digits.');if(v('lbi')&&!/^[A-Z]{4}0[A-Z\d]{6}$/.test(U('lbi')))return bad('IFSC should look like HDFC0001234.');
    if(!$('#ld').checked)return bad('Please tick the confirmation.');
    run($('#lgf button'),async()=>{const row={restaurant_id:R.id,owner_name:v('lo'),owner_phone:v('lp'),owner_pan:U('lpan'),business_type:v('lt'),legal_name:v('ln'),reg_address:v('la'),pincode:v('lz'),state:v('ls'),gstin:U('lg')||null,fssai_no:v('lf14'),bank_holder:v('lbh')||null,bank_account:v('lba')||null,bank_ifsc:U('lbi')||null,declared:true,updated_at:new Date().toISOString()};
      must(await DB.sb.from('restaurant_legal').upsert(row,{onConflict:'restaurant_id'}));LEGAL=row;SFX.play('success');toast('Details saved','ok');done&&done()})}}
let waitT=null;
function waitScreen(){
  const blocked=R.status==='blocked';
  app.innerHTML=`<div class="gx">${stepper(FEE.amount>0?3:2)}<div class="panel formw gate wt" style="max-width:560px;margin:20px auto;text-align:center">
  <div class="orb ${blocked?'bad':''}"><img src="emblem.webp" alt=""></div>
  <p class="eyebrow">${blocked?'Not approved':'Approval pending'}</p><h2 class="t" style="font-size:1.25rem;margin:10px 0">${blocked?'We need a few changes':'Thank you, '+esc(R.name)}</h2>
  <p class="hint" style="margin-bottom:16px">${blocked?'Your restaurant is not live yet.':(FEE.amount>0&&PAYS[0]&&PAYS[0].status==='submitted'?'We received your payment details and are verifying the transaction. ':'')+'The DINEOS team is checking your business details. This usually takes less than a day. Your console opens automatically as soon as you are approved.'}</p>
  ${R.status_note?`<div class="panel card" style="border-color:var(--gold);text-align:left;margin-bottom:16px"><h4>Message from DINEOS</h4><p>${esc(R.status_note)}</p></div>`:''}
  <div class="acts2" style="justify-content:center">${role==='owner'&&FEE.amount>0&&PAYS[0]&&PAYS[0].status==='rejected'?'<button class="btn sm" id="wp">Pay again</button>':''}${role==='owner'?'<button class="btn ghost sm" id="wl">Edit my details</button>':''}<button class="btn ghost sm" id="wr">Check status</button></div></div></div>`;
  const chk=async()=>{if(role==='owner')await loadFee();const r=await DB.sb.from('restaurants').select('*').eq('id',R.id).single();if(r.data&&r.data.status==='approved'){clearInterval(waitT);R=r.data;SFX.play('success');await loadAll();welcomeOnce(true);shell();subscribe();subscribe2()}else if(r.data){const ch=r.data.status!==R.status||r.data.status_note!==R.status_note;R=r.data;if(ch)waitScreen();else toast('Still waiting for approval')}};
  $('#wp')&&($('#wp').onclick=()=>{clearInterval(waitT);payScreen()});
  $('#wr').onclick=chk;$('#wl')&&($('#wl').onclick=()=>{clearInterval(waitT);app.innerHTML=`<div class="gx"><div class="panel formw gate" style="max-width:640px;margin:20px auto"><h2 class="t" style="font-size:1.2rem;margin:0 0 14px">Edit your details</h2><div id="lf"></div><button class="btn ghost sm" id="wb" style="margin-top:12px">Back</button></div></div>`;legalForm($('#lf'),LEGAL,waitScreen);$('#wb').onclick=waitScreen});
  clearInterval(waitT);waitT=setInterval(async()=>{if(!document.hidden&&!$('#modal').offsetParent&&$('.wt'))await chk().catch(()=>{})},15000)}
function welcomeOnce(force){
  const k='dineos-welcomed-'+R.id;try{if(!force&&localStorage.getItem(k))return;localStorage.setItem(k,'1')}catch(e){}
  const w=document.createElement('div');w.className='welc';w.innerHTML=`<div><div class="orb"><img src="emblem.webp" alt=""></div><p class="eyebrow">You are approved</p><h1>Welcome, <span class="gold">${esc(R.name)}</span></h1><p>Your restaurant is live on DINEOS.</p></div>`;document.body.appendChild(w);
  SFX.play('order');setTimeout(()=>SFX.play('success'),600);
  const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:201;pointer-events:none';document.body.appendChild(c);c.width=innerWidth;c.height=innerHeight;const x=c.getContext('2d'),P=[];
  for(let i=0;i<140;i++)P.push({x:innerWidth/2,y:innerHeight/2,vx:(Math.random()-.5)*16,vy:(Math.random()-.7)*14,s:2+Math.random()*4,c:['#f3dfae','#d9b46a','#a87a32','#fff'][i%4]});let f=0;
  (function a(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.25;x.fillStyle=p.c;x.fillRect(p.x,p.y,p.s,p.s)});if(++f<130)requestAnimationFrame(a);else c.remove()})();
  setTimeout(()=>{w.classList.add('out');setTimeout(()=>w.remove(),700)},3300);w.onclick=()=>{w.classList.add('out');setTimeout(()=>w.remove(),700)}}

/* ---------- waiter calls + new order alarm ---------- */
const CK={waiter:'Call waiter',bill:'Wants the bill',water:'Water'};
async function loadCalls(){const r=await DB.sb.from('service_calls').select('*').eq('restaurant_id',R.id).eq('done',false).order('created_at');CALLS=r.data||[]}
function callsHtml(){return CALLS.length?`<div class="panel" style="margin-top:24px;padding:14px 18px;border-color:var(--gold)"><p class="eyebrow" style="margin-bottom:10px">Table requests</p><div class="acts2">${CALLS.map(c=>`<span class="chipx" style="display:inline-flex;align-items:center;gap:10px;padding:.5em .9em">Table ${c.table_number} · ${CK[c.kind]||c.kind} · ${ago(c)} min <button class="btn sm" data-cd="${c.id}">Done</button></span>`).join('')}</div></div>`:''}
function bindCalls(){$$('[data-cd]').forEach(b=>b.onclick=()=>run(b,async()=>{must(await DB.sb.from('service_calls').update({done:true}).eq('id',b.dataset.cd));CALLS=CALLS.filter(c=>c.id!==b.dataset.cd);if(tab==='kitchen')draw()}))}
function subscribe2(){
  loadCalls().then(()=>{if(tab==='kitchen')draw()});
  DB.sb.channel('calls-'+R.id).on('postgres_changes',{event:'*',schema:'public',table:'service_calls',filter:'restaurant_id=eq.'+R.id},async p=>{await loadCalls();if(p.eventType==='INSERT'){SFX.play('status');toast('Table '+p.new.table_number+': '+(CK[p.new.kind]||'request'))}if(tab==='kitchen')draw()}).subscribe();
  setInterval(()=>{if(document.hidden)return;if(orders.some(o=>o.status==='new'&&ago(o)>=1))SFX.play('order')},25000)}

/* ---------- sales insights ---------- */
const miniBars=(vals,labels,fmtv)=>{const mx=Math.max(1,...vals),w=100/vals.length;return `<svg viewBox="0 0 100 46" preserveAspectRatio="none" style="width:100%;height:150px;display:block">${vals.map((v,i)=>`<rect x="${i*w+w*.12}" y="${44-v/mx*40}" width="${w*.76}" height="${Math.max(.6,v/mx*40)}" fill="url(#g1)"><title>${labels[i]}: ${fmtv(v)}</title></rect>`).join('')}<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dfae"/><stop offset="1" stop-color="#a87a32"/></linearGradient></defs></svg>`};
async function vInsights(){
  $('#view').innerHTML=`<div class="bar" style="margin-top:24px"><div class="tabs" style="margin:0;border:0">${[7,30,90].map(d=>`<button data-rd="${d}" aria-selected="${d===repDays}">${d} days</button>`).join('')}</div><button class="btn ghost sm" id="rx">Download CSV</button></div><div id="ri"><p class="hint">Loading…</p></div>`;
  $$('[data-rd]').forEach(b=>b.onclick=()=>{repDays=+b.dataset.rd;REP=null;vInsights()});
  const r=await DB.sb.rpc('owner_report',{p_rid:R.id,p_days:repDays});if(tab!=='insights')return;if(r.error){$('#ri').innerHTML='<p class="hint">'+esc(r.error.message)+'</p>';return}REP=r.data;const T=REP.totals,D=REP.daily,H=Array.from({length:24},(_,h)=>(REP.hourly.find(x=>x.h===h)||{orders:0}).orders),mxh=Math.max(...H),best=H.indexOf(mxh);
  $('#ri').innerHTML=`<div class="kpis"><div class="panel kpi"><span>Revenue</span><b>${fmt(T.revenue)}</b></div><div class="panel kpi"><span>Orders</span><b>${T.orders}</b></div><div class="panel kpi"><span>Average order</span><b>${fmt(T.orders?T.revenue/T.orders:0)}</b></div><div class="panel kpi"><span>GST collected</span><b>${fmt(T.gst)}</b></div></div>
  <div class="dg" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))"><div class="panel"><h4>Daily revenue</h4>${miniBars(D.map(x=>+x.revenue),D.map(x=>dmy(x.d)),fmt)}<div class="hint" style="display:flex;justify-content:space-between;font-size:.74rem"><span>${dmy(D[0].d)}</span><span>${dmy(D[D.length-1].d)}</span></div></div>
  <div class="panel"><h4>Busiest hours</h4>${miniBars(H,H.map((_,h)=>h+':00'),v=>v+' orders')}<p class="hint" style="font-size:.8rem;margin-top:8px">${mxh?'Peak time: '+(best%12||12)+(best<12?' AM':' PM')+' ('+mxh+' orders)':'Appears after your first orders.'}</p></div></div>
  <div class="dg" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))"><div class="panel"><h4>Top dishes</h4><div class="bars">${REP.top.length?REP.top.map(t=>`<div><div class="h"><span>${esc(t.name)}</span><span>${t.qty} · ${fmt(t.revenue)}</span></div><i style="width:${t.qty/REP.top[0].qty*100}%"></i></div>`).join(''):'<p class="hint">Sales appear here after your first orders.</p>'}</div></div>
  <div class="panel"><h4>Money summary</h4><div class="mrow"><span>Total billed</span><b>${fmt(T.revenue)}</b></div><div class="mrow"><span>Of which GST (CGST+SGST)</span><b>${fmt(T.gst)}</b></div><div class="mrow"><span>Service charge</span><b>${fmt(T.service)}</b></div><div class="mrow"><span>Reward discounts given</span><b>${fmt(T.discount)}</b></div><div class="mrow"><span>Payment collected at counter</span><b>${fmt(T.collected)}</b></div><div class="mrow"><span>Not collected yet</span><b style="color:${+T.unpaid>0?'var(--bad)':'var(--gold-hi)'}">${fmt(T.unpaid)}</b></div><p class="hint" style="font-size:.78rem;margin-top:10px">Use these figures with your accountant for GST filing. The last ${repDays} days, Indian time.</p></div></div>`;
  $('#rx').onclick=()=>csv('dineos-sales-'+repDays+'d.csv',[['Date','Orders','Revenue']].concat(D.map(x=>[x.d,x.orders,x.revenue])).concat([[],['Dish','Qty','Revenue']]).concat(REP.top.map(t=>[t.name,t.qty,t.revenue])))}

/* ---------- customers ---------- */
async function vCust(){
  $('#view').innerHTML=`<p class="hint" style="margin-top:24px">Loading…</p>`;
  if(!REP){const r=await DB.sb.rpc('owner_report',{p_rid:R.id,p_days:30});if(r.error){$('#view').innerHTML='<p class="hint">'+esc(r.error.message)+'</p>';return}REP=r.data}if(tab!=='cust')return;
  const C=REP.customers,rep=C.filter(c=>c.visits>1).length,pts=C.reduce((s,c)=>s+c.points,0);
  $('#view').innerHTML=`${R.rewards_enabled?'':'<div class="panel card" style="margin:24px 0 0;border-color:var(--gold)"><h4>Rewards are off</h4><p>Turn on rewards in the Restaurant tab so customers can join with their mobile number and you can see them here.</p></div>'}
  <div class="kpis" style="margin-top:24px"><div class="panel kpi"><span>Reward customers</span><b>${C.length}</b></div><div class="panel kpi"><span>Came back</span><b>${rep}</b></div><div class="panel kpi"><span>Points held</span><b>${pts}</b></div><div class="panel kpi"><span>Average spend</span><b>${fmt(C.length?C.reduce((s,c)=>s+ +c.spent,0)/C.length:0)}</b></div></div>
  <div class="panel" style="padding:20px"><div class="bar" style="margin-bottom:12px"><input id="cq" placeholder="Search by mobile number" inputmode="numeric" style="max-width:260px" value="${esc(repQ)}"><button class="btn ghost sm" id="cx">Download CSV</button></div><div class="dtw"><table><thead><tr><th>Mobile</th><th>Visits</th><th>Total spent</th><th>Points</th><th>Last visit</th><th></th></tr></thead><tbody id="cb"></tbody></table></div></div>
  <p class="hint" style="margin-top:12px;font-size:.8rem">Customer details are for running your own restaurant only. Please do not share or sell them.</p>`;
  const paint=()=>{const q=repQ.replace(/\D/g,''),L=C.filter(c=>!q||c.phone.includes(q));$('#cb').innerHTML=L.map(c=>`<tr><td>${esc(c.phone)}</td><td>${c.visits}</td><td>${fmt(c.spent)}</td><td>${c.points}</td><td>${c.last_visit?dmy(c.last_visit):'–'}</td><td><button class="linkb" data-rp="${esc(c.phone)}">Reset PIN</button></td></tr>`).join('')||'<tr><td colspan="6" class="hint">No customers yet.</td></tr>';resetPinButtons()};paint();
  $('#cq').oninput=e=>{repQ=e.target.value;paint()};
  $('#cx').onclick=()=>csv('dineos-customers.csv',[['Mobile','Visits','Total spent','Points','Last visit','Joined']].concat(C.map(c=>[c.phone,c.visits,c.spent,c.points,c.last_visit||'',c.joined])))}

/* ---------- legal panel in Restaurant tab ---------- */
function legalPanel(){const el=$('#lgp');if(!el)return;
  el.innerHTML=`<p class="eyebrow" style="margin-bottom:10px">Legal details ${LEGAL?'<span class="pill p-ready">On file</span>':'<span class="pill p-preparing">Missing</span>'}</p>${LEGAL?`<p class="hint">${esc(LEGAL.legal_name)} · ${BT[LEGAL.business_type]||''}<br>PAN ${esc(LEGAL.owner_pan.slice(0,2))}xxxxxx${esc(LEGAL.owner_pan.slice(-2))} · FSSAI ${esc(LEGAL.fssai_no)}</p><button class="btn ghost sm" id="lge" style="margin-top:12px">Edit legal details</button>`:`<p class="hint">Please add your business and legal details. This is required for verification.</p><button class="btn sm" id="lge" style="margin-top:12px">Add legal details</button>`}`;
  $('#lge').onclick=()=>{modal(`<h3>Legal details</h3><div id="lm"></div>`);legalForm($('#lm'),LEGAL,()=>{close();legalPanel();if(typeof shell==='function'){shell();}})}}

/* ---------- cancel / edit orders, sold-out, staff list, history, PIN reset ---------- */
let availOpen=false,HIST=[],hq={q:'',from:'',to:''};
const itemById=id=>items.find(i=>i.id===id);
function availHtml(){const off=items.filter(i=>!i.available).length;
  return `<details class="panel" id="avd" style="margin-top:14px;padding:12px 18px" ${availOpen?'open':''}><summary style="cursor:pointer;font-size:.86rem">Sold-out dishes <span class="hint">(${off} off the menu)</span></summary><p class="hint" style="margin:10px 0">Tap a dish to hide it from the guest menu. Tap again to bring it back.</p><div class="acts2">${items.map(i=>`<button class="btn sm ${i.available?'ghost':''}" data-av="${i.id}" style="${i.available?'':'text-decoration:line-through;opacity:.8'}">${esc(i.name)}</button>`).join('')||'<span class="hint">No dishes yet.</span>'}</div></details>`}
function bindTools(){
  $('#avd')&&($('#avd').ontoggle=e=>{availOpen=e.target.open});
  $$('[data-av]').forEach(b=>b.onclick=()=>run(b,async()=>{const i=itemById(b.dataset.av),n=!i.available;must(await DB.sb.rpc('set_available',{p_item:i.id,p_avail:n}));i.available=n;toast(i.name+(n?' is back on the menu':' marked sold out'),'ok');draw()}));
  $$('[data-pay]').forEach(b=>b.onclick=()=>run(b,async()=>{const o=orders.find(x=>x.id===b.dataset.id);must(await DB.sb.rpc('set_payment',{p_order:o.id,p_paid:true,p_method:b.dataset.pay}));o.payment_status='paid';o.payment_method=b.dataset.pay;SFX.play('success');toast('Payment of '+fmt(o.total)+' recorded','ok');draw()}));
  $$('[data-unpay]').forEach(b=>b.onclick=()=>run(b,async()=>{const o=orders.find(x=>x.id===b.dataset.unpay);must(await DB.sb.rpc('set_payment',{p_order:o.id,p_paid:false}));o.payment_status='unpaid';o.payment_method=null;draw()}));
  $$('[data-cancel]').forEach(b=>b.onclick=()=>{const o=orders.find(x=>x.id===b.dataset.cancel);modal(`<h3>Cancel order #${o.number}?</h3><p class="hint" style="margin:10px 0 18px">Table ${o.table_number}. The guest's bill is voided${o.points_redeemed>0?' and their '+o.points_redeemed+' reward points are returned':''}. This cannot be undone.</p><div class="acts2"><button class="btn" id="cy">Yes, cancel order</button><button class="btn ghost" id="cn">Keep it</button></div>`);$('#cn').onclick=close;
    $('#cy').onclick=()=>run($('#cy'),async()=>{must(await DB.sb.rpc('cancel_order',{p_order:o.id}));orders=orders.filter(x=>x.id!==o.id);close();SFX.play('remove');toast('Order cancelled','ok');draw()})});
  $$('[data-edit]').forEach(b=>b.onclick=()=>editOrder(orders.find(x=>x.id===b.dataset.edit)))}
function editOrder(o){
  if(o.order_items.some(x=>!x.item_id)){toast('This order has a deleted dish and cannot be edited. Cancel it instead.','bad');return}
  const L=o.order_items.map(x=>({id:x.item_id,name:x.name,price:+x.price,qty:x.qty}));
  const paint=()=>{const avail=items.filter(i=>i.available&&!L.some(l=>l.id===i.id));
    modal(`<h3>Edit order #${o.number} · Table ${o.table_number}</h3><div style="margin:14px 0">${L.map((l,k)=>`<div class="mrow" style="align-items:center"><span>${esc(l.name)}<br><small class="hint">${fmt(l.price)} each</small></span><span style="display:flex;align-items:center;gap:8px"><button class="btn ghost sm" data-q="${k}" data-d="-1">−</button><b>${l.qty}</b><button class="btn ghost sm" data-q="${k}" data-d="1">+</button><button class="linkb" data-rm="${k}">Remove</button></span></div>`).join('')}</div>
    ${avail.length?`<div class="fld"><label for="ea">Add a dish</label><select id="ea"><option value="">Choose…</option>${avail.map(i=>`<option value="${i.id}">${esc(i.name)} · ${fmt(i.price)}</option>`).join('')}</select></div>`:''}
    <p class="hint" style="margin:8px 0 16px">Taxes and the total are recalculated when you save.${+o.discount>0?' Any rewards discount stays, up to the new items total.':''}</p><div class="acts2"><button class="btn" id="es">Save changes</button><button class="btn ghost" id="ec">Close</button></div>`);
    $$('[data-q]').forEach(b=>b.onclick=()=>{const l=L[+b.dataset.q];l.qty=Math.max(1,Math.min(50,l.qty+ +b.dataset.d));paint()});
    $$('[data-rm]').forEach(b=>b.onclick=()=>{L.splice(+b.dataset.rm,1);paint()});
    $('#ea')&&($('#ea').onchange=e=>{const i=itemById(e.target.value);if(i){L.push({id:i.id,name:i.name,price:+i.price,qty:1});paint()}});
    $('#ec').onclick=close;
    $('#es').onclick=()=>{if(!L.length){toast('An order needs at least one dish. Use Cancel order instead.','bad');return}run($('#es'),async()=>{must(await DB.sb.rpc('edit_order',{p_order:o.id,p_lines:L.map(l=>({id:l.id,qty:l.qty}))}));await loadOrders();close();SFX.play('success');toast('Order updated','ok');draw()})}};
  paint()}
async function loadStaff(){const el=$('#stl');if(!el)return;const r=await DB.sb.rpc('list_staff',{p_rid:R.id});if(r.error){el.innerHTML='';return}const rq=await DB.sb.rpc('list_requests',{p_rid:R.id}),RQ=rq.data||[];
  el.innerHTML=(RQ.length?'<p class="eyebrow" style="margin-bottom:8px">Waiting for your approval</p>'+RQ.map(m=>`<div class="mrow" style="align-items:center"><span>${esc(m.email)}</span><span><button class="btn sm" data-ra="${m.user_id}">Approve</button> <button class="linkb" data-rd2="${m.user_id}">Decline</button></span></div>`).join('')+'<div style="height:14px"></div>':'')+'<p class="eyebrow" style="margin-bottom:8px">Team</p>'+r.data.map(m=>`<div class="mrow" style="align-items:center"><span>${esc(m.email)} <span class="pill ${m.role==='owner'?'p-ready':'p-preparing'}">${m.role}</span></span>${m.role==='staff'?`<button class="linkb" data-rs="${m.user_id}">Remove</button>`:''}</div>`).join('');
  $$('[data-ra]',el).forEach(b=>b.onclick=()=>run(b,async()=>{must(await DB.sb.rpc('answer_request',{p_rid:R.id,p_user:b.dataset.ra,p_approve:true}));toast('Staff approved','ok');loadStaff()}));
  $$('[data-rd2]',el).forEach(b=>b.onclick=()=>run(b,async()=>{must(await DB.sb.rpc('answer_request',{p_rid:R.id,p_user:b.dataset.rd2,p_approve:false}));toast('Request declined');loadStaff()}));
  $$('[data-rs]',el).forEach(b=>b.onclick=()=>run(b,async()=>{must(await DB.sb.rpc('remove_staff',{p_rid:R.id,p_user:b.dataset.rs}));toast('Staff removed','ok');loadStaff()}))}
const inrf=n=>'₹'+(+n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
async function vHist(){
  $('#view').innerHTML=`<div class="panel" style="margin-top:24px;padding:20px"><div class="row2"><div class="fld"><label for="hq">Bill / order number or mobile</label><input id="hq" value="${esc(hq.q)}" placeholder="e.g. 128 or INV-00128"></div><div class="fld"><label>Date range</label><div class="row2"><input id="hf" type="date" value="${hq.from}"><input id="ht" type="date" value="${hq.to}"></div></div></div><div class="acts2"><button class="btn sm" id="hs">Search</button><button class="btn ghost sm" id="hx">Download GST register (CSV)</button></div></div><div id="hr" class="panel" style="padding:20px;margin-top:14px"><p class="hint">Loading…</p></div>`;
  const go=async()=>{hq={q:$('#hq').value,from:$('#hf').value,to:$('#ht').value};$('#hr').innerHTML='<p class="hint">Searching…</p>';
    const r=await DB.sb.rpc('search_orders',{p_rid:R.id,p_q:hq.q||null,p_from:hq.from||null,p_to:hq.to||null});if(tab!=='hist')return;if(r.error){$('#hr').innerHTML='<p class="hint">'+esc(r.error.message)+'</p>';return}HIST=r.data;
    $('#hr').innerHTML=HIST.length?`<p class="hint" style="margin-bottom:10px">${HIST.length}${HIST.length>=300?'+':''} orders. Tap a row for the bill.</p><div class="dtw"><table><thead><tr><th>Bill</th><th>Date</th><th>Table</th><th>Status</th><th>GST</th><th>Total</th></tr></thead><tbody>${HIST.map((o,k)=>`<tr data-hb="${k}" style="cursor:pointer"><td>${esc(o.invoice_no||'#'+o.number)}</td><td>${new Date(o.created_at).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</td><td>${o.table_number}</td><td><span class="pill p-${o.status}">${o.status}</span></td><td>${inrf(+o.cgst+ +o.sgst)}</td><td>${inrf(o.total)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="hint">No orders match. Try a different number or dates.</p>';
    $$('[data-hb]').forEach(t=>t.onclick=()=>{const o=HIST[+t.dataset.hb],h=billHtml(billFromOrder(o,R));modal((o.status==='cancelled'?'<p class="pill p-completed" style="margin-bottom:10px">Cancelled order</p>':'')+h+'<div class="acts2" style="margin-top:16px;justify-content:center"><button class="btn sm" id="pb">Print bill</button><button class="btn ghost sm" id="cb">Close</button></div>');$('#cb').onclick=close;$('#pb').onclick=()=>printBill(h)})};
  $('#hs').onclick=go;$('#hq').onkeydown=e=>{if(e.key==='Enter')go()};
  $('#hx').onclick=()=>{if(!HIST.length){toast('Search first, then download','bad');return}csv('dineos-gst-register.csv',[['Invoice','Date','Order no','Table','Status','Taxable value','Service charge','CGST','SGST','Round off','Total']].concat(HIST.filter(o=>o.status!=='cancelled').map(o=>[o.invoice_no,new Date(o.created_at).toLocaleDateString('en-IN'),o.number,o.table_number,o.status,o.subtotal,o.service_charge,o.cgst,o.sgst,o.round_off,o.total])))};
  go()}
function resetPinButtons(){$$('[data-rp]').forEach(b=>b.onclick=()=>{modal(`<h3>Reset PIN</h3><p class="hint" style="margin:10px 0 18px">Make a new PIN for ${esc(b.dataset.rp)}? Their old PIN stops working. Only do this after you are sure it is really the customer.</p><div class="acts2"><button class="btn" id="ry">Reset PIN</button><button class="btn ghost" id="rn">Cancel</button></div>`);$('#rn').onclick=close;
  $('#ry').onclick=()=>run($('#ry'),async()=>{const d=must(await DB.sb.rpc('owner_reset_pin',{p_rid:R.id,p_phone:b.dataset.rp}));modal(`<h3>New PIN</h3><p style="font:400 2.4rem var(--fd);letter-spacing:.3em;text-align:center;margin:18px 0" class="gold">${esc(d.pin)}</p><p class="hint" style="text-align:center">Tell ${esc(b.dataset.rp)} this PIN. They can change it on the order page after signing in.</p><div class="acts2" style="justify-content:center;margin-top:16px"><button class="btn ghost" id="rc">Done</button></div>`);$('#rc').onclick=close})})}

function payRow(o){if(o.payment_status==='paid')return `<div class="payrow paid">✓ Paid ${fmt(o.total)} · ${esc(o.payment_method||'')}${role==='owner'?` <button class="linkb" data-unpay="${o.id}">undo</button>`:''}</div>`;
  return `<div class="payrow"><span>Collect ${fmt(o.total)}</span><span>${['cash','upi','card'].map(m=>`<button class="btn sm ghost" data-pay="${m}" data-id="${o.id}">${m==='upi'?'UPI':m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</span></div>`}
async function checkReq(){if(role!=='owner')return;const r=await DB.sb.rpc('list_requests',{p_rid:R.id});if(r.data&&r.data.length)toast(r.data.length+' staff waiting for your approval. Open the Restaurant tab.')}
function staffWait(rq){app.innerHTML=`<div class="panel formw gate" style="text-align:center;max-width:520px;margin:30px auto"><div class="orb"><img src="emblem.webp" alt=""></div><p class="eyebrow">Request sent</p><h2 class="t" style="font-size:1.2rem;margin:10px 0">Waiting for the owner</h2><p class="hint" style="margin-bottom:16px">The restaurant owner has to approve you under Restaurant → Staff. Once approved, sign in again to start.</p><div class="acts2" style="justify-content:center"><button class="btn ghost sm" id="sw1">Check again</button><button class="btn ghost sm" id="sw2">Sign out</button></div></div>`;$('#sw1').onclick=()=>location.reload();$('#sw2').onclick=async()=>{await DB.logout();location.href='index.html'}}
