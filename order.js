const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>'₹'+Math.round(+n).toLocaleString('en-IN');
const Q=new URLSearchParams(location.search),slug=Q.get('r'),pickup=Q.get('t')==='pickup',table=pickup?0:(+Q.get('t')||1),root=$('#root');
const KEY='dineos-track-'+slug;
let rw={phone:'',pin:'',pts:null,use:0,msg:''};try{rw.phone=localStorage.getItem('dineos-phone')||''}catch(e){}
let M=null,cat='all',cart={},open=false,placing=false,poll=null,lastStatus=null,tab=(new URLSearchParams(location.search).get('room')?'play':'menu'),psub='fr',act=null,actKey='';
const acct={phone:rw.phone,pin:'',data:null,msg:'',bill:null,chg:false,busy:false};
const squadEl=document.createElement('div'),soloEl=document.createElement('div');let squadOn=false,soloOn=false;
function toast(m,k=''){const t=document.createElement('div');t.className='toast '+k;t.textContent=m;$('#toasts').appendChild(t);window.SFX&&SFX.play(k==='bad'?'error':'tick');setTimeout(()=>t.remove(),3600)}
const by=id=>M.items.find(i=>i.id===id);
const keyOf=(id,opts)=>opts&&opts.length?id+'|'+opts.join('~'):id;
window.__V43={get M(){return M},get cart(){return cart},keyOf,addKey(k,n){cart[k]=(cart[k]||0)+(n||1);render()}};
const parse=k=>{const a=k.split('|');return{id:a[0],opts:a[1]?a[1].split('~'):[]}};
const hasOpt=it=>it&&it.options&&it.options.length>0;
const unit=k=>{const p=parse(k),it=by(p.id);let base=+it.price,add=0;(it.options||[]).forEach(g=>g.choices.forEach(c=>{if(p.opts.includes(c.name)){if(g.type==='size')base=+c.price;else add+=+c.price}}));return base+add};
const lineName=k=>{const p=parse(k),it=by(p.id);return it.name+(p.opts.length?' ('+p.opts.join(', ')+')':'')};
const fromPrice=it=>{const g=(it.options||[]).find(g=>g.type==='size');return g?Math.min(...g.choices.map(c=>+c.price)):+it.price};
const itemQty=id=>Object.entries(cart).reduce((s,[k,q])=>s+(parse(k).id===id?q:0),0);
const NOTE={};let ch=null;
let cp={in:'',ok:false,code:'',disc:0,title:'',msg:'',forSub:-1};
const cpd=()=>cp.ok?cp.disc:0;
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0),sub=()=>Object.entries(cart).reduce((s,[k,q])=>s+unit(k)*q,0);
const stepper=k=>`<span class="qty"><button data-d="${esc(k)}" aria-label="Remove one">−</button><span>${cart[k]}</span><button data-a="${esc(k)}" aria-label="Add one">+</button></span>`;
const ctl=id=>{const it=by(id);if(hasOpt(it)){const n=itemQty(id);return `<button class="btn sm" data-opt="${id}">${n?'Add more · '+n:'Choose'}</button>`}const q=cart[id]||0;return q?stepper(id):`<button class="btn sm" data-a="${id}">Add</button>`};
const chKey=()=>{const it=by(ch.id);const names=[];it.options.forEach((g,gi)=>(ch.sel[gi]||[]).forEach(n=>names.push(n)));return keyOf(ch.id,names)};
const chooserHtml=()=>{const it=by(ch.id);return `<div class="sheet" style="background:rgba(0,0,0,.6);display:flex;align-items:flex-end"><div style="width:100%;background:var(--sheet);border-top:1px solid var(--line2);padding:18px;max-height:88%;overflow:auto;animation:fadeUp .3s"><h4 style="display:flex;justify-content:space-between;font:400 .8rem var(--fd);letter-spacing:.14em;margin-bottom:8px"><span>${esc(it.name)}</span><button class="linkb" id="chx">Close</button></h4>${it.options.map((g,gi)=>`<div style="margin:14px 0 6px"><p class="eyebrow" style="margin-bottom:6px">${esc(g.name)}${g.type==='size'?' · choose one':' · optional'}</p>${g.choices.map(c=>{const on=(ch.sel[gi]||[]).includes(c.name);return `<button class="och ${on?'on':''}" data-og="${gi}" data-oc="${esc(c.name)}"><span class="ob ${g.type==='size'?'rd':'ck'}"></span><span>${esc(c.name)}</span><b>${g.type==='size'?fmt(c.price):(+c.price?'+'+fmt(c.price):'Free')}</b></button>`}).join('')}</div>`).join('')}<button class="btn" id="chadd" style="width:100%;margin-top:14px">Add to cart · ${fmt(unit(chKey()))}</button></div></div>`};
async function cpApply(code){code=(code||'').trim().toUpperCase();if(!code)return;const r=await DB.sb.rpc('coupon_check',{p_slug:slug,p_code:code,p_subtotal:sub()});
  if(r.error||!r.data)cp={in:code,ok:false,code:'',disc:0,title:'',msg:'Could not check the offer. Please try again.',forSub:-1};
  else if(r.data.ok){cp={in:code,ok:true,code:r.data.code,disc:+r.data.discount,title:r.data.title,msg:'',forSub:sub()};window.SFX&&SFX.play('success')}
  else cp={in:code,ok:false,code:'',disc:0,title:'',msg:r.data.message,forSub:-1};render()}
const cpBox=()=>{const offs=M.offers||[];return `<div class="cpbox"><p class="eyebrow" style="margin-bottom:8px">Offer code</p>${cp.ok?`<div class="cpok"><span>✓ <b>${esc(cp.code)}</b> applied · you save ${fmt(cp.disc)}</span><button class="linkb" id="cprm">Remove</button></div>`:`<div style="display:flex;gap:8px"><input id="cpc" placeholder="Enter code" maxlength="20" value="${esc(cp.in)}" style="text-transform:uppercase"><button class="btn ghost sm" id="cpa">Apply</button></div>${cp.msg?`<p class="hint" style="color:var(--bad);margin-top:6px">${esc(cp.msg)}</p>`:''}${offs.length?`<div class="cpl">${offs.map(x=>`<button data-cp="${esc(x.code)}"><b>${esc(x.code)}</b> ${esc(x.title)}</button>`).join('')}</div>`:''}`}</div>`};
const taxNote=()=>M.restaurant.gst_mode==='composition'?'No GST is charged by this restaurant.':M.restaurant.tax_included?'Menu prices include GST.':'GST is added in your final bill.';
function confetti(){const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99';document.body.appendChild(c);c.width=innerWidth;c.height=innerHeight;const x=c.getContext('2d'),P=[];for(let i=0;i<110;i++)P.push({x:innerWidth/2,y:innerHeight*.6,vx:(Math.random()-.5)*14,vy:-Math.random()*16-4,s:3+Math.random()*5,c:['#f3dfae','#d9b46a','#a87a32','#fff'][i%4],r:Math.random()*6});let f=0;(function a(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.45;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()});if(++f<100)requestAnimationFrame(a);else c.remove()})()}
window.confetti=confetti;
const SL={new:'Received',preparing:'Being prepared',ready:'Ready',completed:'Served',cancelled:'Cancelled'};
/* A saved order is only offered again while it is still active, or served but not yet paid (max 3 hours). Anything else is silently dropped, so a re-scan always opens a fresh menu. */
async function loadActive(){
  let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  act=null;if(!s||!s.token||Date.now()-s.at>3*3600e3){try{localStorage.removeItem(KEY)}catch(e){}return}
  const r=await DB.sb.rpc('track_order',{p_token:s.token});const o=r.data;
  if(r.error||!o||o.error||o.status==='cancelled'||(o.status==='completed'&&o.payment_status==='paid')||(o.status==='completed'&&Date.now()-s.at>3*3600e3)){try{localStorage.removeItem(KEY)}catch(e){}return}
  act={token:s.token,o}}
(async function(){
  if(!window.DB||!slug){root.innerHTML='<p class="pg hint">This menu link is not valid. Please scan the QR code on your table again.</p>';return}
  const r=await DB.sb.rpc('get_menu',{p_slug:slug});if(r.error||!r.data){root.innerHTML='<p class="pg hint">Restaurant not found.</p>';return}
  if(pickup&&!(r.data.restaurant&&r.data.restaurant.takeaway)){root.innerHTML='<p class="pg hint">Pickup orders are not available at this restaurant. Please scan the QR code on your table.</p>';return}
  M=r.data;document.title=M.restaurant.name+' · Menu';
  try{if(window.DineosLang&&DineosLang.menu){const L=[];(M.categories||[]).forEach(c=>L.push({n:c.name,hi:c.name_hi,gu:c.name_gu}));(M.items||[]).forEach(i=>{L.push({n:i.name,hi:i.name_hi,gu:i.name_gu,d:i.description,dhi:i.desc_hi,dgu:i.desc_gu});(i.options||[]).forEach(g=>{L.push({n:g.name});(g.choices||[]).forEach(c=>L.push({n:c.name}))})});DineosLang.menu(L)}}catch(e){}await loadActive();actKey=act?act.o.status+act.o.payment_status:'';render();
  setInterval(async()=>{if(document.hidden||trkOn)return;await loadActive();const k=act?act.o.status+act.o.payment_status:'';if(k!==actKey){actKey=k;if(!open)render()}},12000)
})();
const disc=()=>{const R=M.restaurant;if(!R.rewards||!rw.use||rw.pts==null)return 0;return Math.min(rw.use*R.point_value,Math.floor((sub()-cpd())*R.max_pct/100))};
const maxUse=()=>{const R=M.restaurant;return Math.min(rw.pts||0,Math.ceil(Math.floor((sub()-cpd())*R.max_pct/100)/R.point_value))};
function rewardsBox(){const R=M.restaurant;if(!R.rewards)return '';
  return `<div style="border:1px solid var(--line2);padding:12px;margin:14px 0"><p class="eyebrow" style="margin-bottom:8px">${esc(R.name)} Rewards · earn 1 point per ₹${R.spend_per_point}</p>
  <div style="display:grid;grid-template-columns:1fr 90px;gap:8px"><input id="rwp" inputmode="numeric" maxlength="10" placeholder="Mobile number" value="${esc(rw.phone)}" autocomplete="tel"><input id="rwn" inputmode="numeric" maxlength="4" type="password" placeholder="4-digit PIN" value="${esc(rw.pin)}" autocomplete="off"></div>
  <p class="hint" style="margin:8px 0">${rw.pts==null?'Optional. New here? Choose any 4-digit PIN and your account is created with your first order. Remember it to use your points later. By ordering with your number you agree that this restaurant keeps your number and PIN to run rewards (<a href="privacy.html" target="_blank" rel="noopener" style="color:var(--gold-hi)">Privacy Policy</a>).':'You have <b style="color:var(--gold-hi)">'+rw.pts+' points</b> (1 point = ₹'+R.point_value+').'}</p>
  ${rw.pts==null?'<p class="hint" style="margin:0 0 8px">Forgot your PIN? Ask the staff to reset it for you.</p>':''}
  ${rw.msg?`<p style="color:var(--bad);font-size:.84rem;margin-bottom:8px">${esc(rw.msg)}</p>`:''}
  ${rw.pts>0&&maxUse()>0?`<div style="display:flex;align-items:center;gap:8px"><label for="rwu" class="hint">Use points</label><input id="rwu" type="number" min="0" max="${maxUse()}" value="${Math.min(rw.use,maxUse())}" style="width:90px"><button class="linkb" id="rwm">Use max</button></div>`:''}
  <button class="btn ghost sm" id="rwc" style="margin-top:8px">Check my points</button></div>`}
let vf=false,sq='';const tgf=new Set(),TGL={jain:'Jain',nuts:'Contains nuts',spicy:'Spicy'};
const pk={name:'',phone:''};try{pk.name=localStorage.getItem('dineos-pkn')||'';pk.phone=localStorage.getItem('dineos-phone')||''}catch(e){}
const pkBox=()=>`<div style="border:1px solid var(--line2);padding:14px;margin:12px 0"><p class="eyebrow" style="margin-bottom:8px">Pickup details</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input id="pkn" placeholder="Your name" maxlength="60" value="${esc(pk.name)}"><input id="pkp" inputmode="numeric" maxlength="10" placeholder="Mobile number" value="${esc(pk.phone)}"></div><p class="hint" style="margin-top:8px">The restaurant will call or show your name when your order is ready. Pay at the counter when you collect.</p></div>`;
const callBar=()=>pickup?'':`<div style="margin-top:18px"><p class="eyebrow" style="margin-bottom:8px">Need something?</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${[['waiter','Call waiter'],['water','Water'],['bill','Ask for bill']].map(([k,l])=>`<button class="btn ghost sm" data-call="${k}">${l}</button>`).join('')}</div></div>`;
function bindCalls(){$$('[data-call]').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await DB.sb.rpc('call_staff',{p_slug:slug,p_table:table,p_kind:b.dataset.call});if(r.error||!r.data||r.data.error){toast((r.data&&r.data.error)||'Please ask a member of staff','bad');b.disabled=false;return}toast('Staff have been told. They are coming.','ok');setTimeout(()=>{b.disabled=false},20000)})}
const payNote=o=>o.status==='cancelled'?'':o.payment_status==='paid'?`<div class="paid">Paid ✓${o.payment_method?' · '+esc(o.payment_method.toUpperCase()):''}</div>`:`<div class="topay">Please pay <b>${fmt(o.total)}</b> at the counter. The staff will mark your bill as paid.</div>`;
function banner(){if(!act)return '';const o=act.o;return `<button class="actb" data-track><span><small>Your order #${o.number}</small><b>${SL[o.status]||o.status}${o.payment_status==='paid'?' · Paid ✓':o.status==='completed'?' · Pay at counter':''}</b></span><i>Track ›</i></button>`}
function render(){
  const R=M.restaurant;
  const cv=R.brand&&R.brand.cover;root.innerHTML=`<div class="top${cv?' hascover':''}"${cv?` style="background-image:linear-gradient(rgba(8,6,3,.6),rgba(8,6,3,.82)),url('${esc(cv)}');background-size:cover;background-position:center"`:''}><div class="bwrap">${R.logo?`<img class="blogo${R.logo_badge?' badge':''}" src="${esc(R.logo)}" alt="${esc(R.name)} logo" onerror="this.remove()">`:''}<div class="bt"><p class="eyebrow">${pickup?'Pickup order':'Table '+table}${R.city?' · '+esc(R.city):''}</p><h1>${esc(R.name)}</h1>${R.quote&&tab==='menu'?`<p class="qt">“${esc(R.quote)}”</p>`:''}</div></div>${tab==='menu'&&M.active?`<div class="chips"><button class="${cat==='all'?'on':''}" data-c="all">All</button>${M.categories.map(c=>`<button class="${cat===c.id?'on':''}" data-c="${c.id}">${esc(c.name)}</button>`).join('')}</div>`:'<div style="height:12px"></div>'}</div>
  <div id="pane"></div>${tab==='menu'&&count()?`<div class="cbar"><button class="btn" data-open>View cart · ${count()} item${count()>1?'s':''} · ${fmt(sub())}</button></div>`:''}
  <nav class="nav">${[['menu','Menu','🍽'],['play','Play','🎲'],['me','My account','👤']].map(([k,l,i])=>`<button data-tab="${k}" class="${tab===k?'on':''}"><i>${i}</i>${l}</button>`).join('')}</nav>`;
  $$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;open=false;render();scrollTo(0,0)});
  if(tab==='menu')menuPane();else if(tab==='play')playPane();else mePane();
  const bt=$('[data-track]');bt&&(bt.onclick=()=>tracking(act.token));
  bindCalls()}
function menuPane(){
  const R=M.restaurant,pane=$('#pane');
  if(!M.active){pane.innerHTML=banner()+`<div class="pg"><div class="panel card"><h4>Not open for orders yet</h4><p>This restaurant is not taking digital orders right now. Please ask a member of staff.</p></div>${callBar()}</div>`;return}
  const L=M.items.filter(i=>(cat==='all'||i.category_id===cat)&&(!vf||i.veg)&&[...tgf].every(t=>(i.tags||[]).includes(t))&&(!sq||(i.name+' '+(i.description||'')).toLowerCase().includes(sq.toLowerCase())));
  pane.innerHTML=banner()+`<div id="list"><div class="fbar"><input id="sq" type="search" placeholder="Search dishes" value="${esc(sq)}" autocomplete="off"><button class="vfb ${vf?'on':''}" id="vf" aria-pressed="${vf}"><span class="vd"></span>Veg only</button></div>${M.items.some(i=>(i.tags||[]).length)?`<div class="tgf">${Object.keys(TGL).filter(t=>M.items.some(i=>(i.tags||[]).includes(t))).map(t=>`<button class="${tgf.has(t)?'on':''}" data-tgf="${t}" aria-pressed="${tgf.has(t)}">${TGL[t]}</button>`).join('')}</div>`:''}${L.length?L.map((i,k)=>`<div class="dish" style="animation-delay:${Math.min(k,10)*45}ms${i.image_url?';grid-template-columns:76px 1fr auto':''}">${i.image_url?`<img src="${esc(i.image_url)}" alt="" loading="lazy" style="width:76px;height:76px;object-fit:cover;border:1px solid var(--line2)">`:''}<div><h5><span class="vd ${i.veg?'':'nv'}"></span>${esc(i.name)}${i.popular?'<em class="pop">Chef\'s pick</em>':''}${(i.tags||[]).map(t=>`<em class="tgb tg-${t}">${TGL[t]}</em>`).join('')}</h5><p>${esc(i.description||'')}</p><span class="pr">${hasOpt(i)?(i.options.some(g=>g.type==='size')?'from ':'')+fmt(fromPrice(i)):fmt(i.price)}</span></div><div style="align-self:center">${ctl(i.id)}</div></div>`).join(''):'<p class="pg hint">No dishes available right now.</p>'}<p class="hint" style="padding:16px 0">${taxNote()}</p>${callBar()}</div>
  ${open?`<div class="sheet" style="background:rgba(0,0,0,.6);display:flex;align-items:flex-end"><div style="width:100%;background:var(--sheet);border-top:1px solid var(--line2);padding:18px;max-height:88%;overflow:auto;animation:fadeUp .3s"><h4 style="display:flex;justify-content:space-between;font:400 .8rem var(--fd);letter-spacing:.14em;margin-bottom:8px"><span>YOUR CART</span><button class="linkb" data-close>Close</button></h4>${Object.entries(cart).map(([k,q])=>`<div class="cl"><div><b>${esc(lineName(k))}</b><br><small style="color:var(--mut)">${fmt(unit(k))} each</small></div>${stepper(k)}<span>${fmt(unit(k)*q)}</span></div><input class="ln" data-n="${esc(k)}" placeholder="Note for the kitchen (e.g. less spicy, no onion)" maxlength="100" value="${esc(NOTE[k]||'')}">`).join('')}${pickup?pkBox():''}${cpBox()}${rewardsBox()}<div class="tot"><span>Items total</span><span>${fmt(sub())}</span></div>${cpd()?`<div class="tot" style="color:var(--gold-hi)"><span>Offer ${esc(cp.code)}</span><span>−${fmt(cpd())}</span></div>`:''}${disc()?`<div class="tot" style="color:var(--gold-hi)"><span>Rewards discount</span><span>−${fmt(disc())}</span></div>`:''}<p class="hint" style="margin-top:6px">${taxNote()} Your exact bill with CGST and SGST appears after you order.</p><button class="btn" style="width:100%;margin-top:14px" data-place ${placing?'disabled':''}>${placing?'<span class="spin"></span> Placing order':'Place order'}</button><p class="hint" style="margin-top:8px;text-align:center">Pay at the counter after you order. The staff will mark it paid.</p></div></div>`:''}`;
  $$('[data-c]').forEach(b=>b.onclick=()=>{cat=b.dataset.c;render()});$$('[data-tgf]').forEach(b=>b.onclick=()=>{tgf.has(b.dataset.tgf)?tgf.delete(b.dataset.tgf):tgf.add(b.dataset.tgf);render()});const vfb=$('#vf');vfb&&(vfb.onclick=()=>{vf=!vf;render()});const sqi=$('#sq');sqi&&(sqi.oninput=e=>{sq=e.target.value;const p=e.target.selectionStart;render();const n=$('#sq');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(x){}}});$$('[data-a]').forEach(b=>b.onclick=()=>{cart[b.dataset.a]=(cart[b.dataset.a]||0)+1;render()});
  $$('[data-d]').forEach(b=>b.onclick=()=>{const id=b.dataset.d;if(--cart[id]<=0){delete cart[id];delete NOTE[id]}if(!count())open=false;render()});
  $$('[data-opt]').forEach(b=>b.onclick=()=>{const it=by(b.dataset.opt);ch={id:it.id,sel:{}};it.options.forEach((g,gi)=>{if(g.type==='size'&&g.choices.length===1)ch.sel[gi]=[g.choices[0].name]});render()});
  $$('[data-og]').forEach(b=>b.onclick=()=>{const gi=+b.dataset.og,nm=b.dataset.oc,g=by(ch.id).options[gi],cur=ch.sel[gi]||[];ch.sel[gi]=g.type==='size'?[nm]:(cur.includes(nm)?cur.filter(x=>x!==nm):cur.concat(nm));render()});
  $('#chx')&&($('#chx').onclick=()=>{ch=null;render()});
  $('#chadd')&&($('#chadd').onclick=()=>{const it=by(ch.id);const miss=it.options.findIndex((g,gi)=>g.type==='size'&&!(ch.sel[gi]||[]).length);if(miss>=0){toast('Please choose '+it.options[miss].name.toLowerCase(),'bad');return}const k=chKey();cart[k]=(cart[k]||0)+1;ch=null;try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}render()});
  $$('[data-n]').forEach(i=>i.oninput=e=>{NOTE[i.dataset.n]=e.target.value});
  $('#cpa')&&($('#cpa').onclick=()=>cpApply($('#cpc').value));$('#cpc')&&($('#cpc').oninput=e=>{cp.in=e.target.value},$('#cpc').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();cpApply($('#cpc').value)}});
  $('#cprm')&&($('#cprm').onclick=()=>{cp={in:'',ok:false,code:'',disc:0,title:'',msg:'',forSub:-1};render()});
  $$('[data-cp]').forEach(b=>b.onclick=()=>cpApply(b.dataset.cp));
  if(ch)pane.insertAdjacentHTML('beforeend',chooserHtml()),bindChooser();
  if(open&&cp.ok&&cp.forSub!==sub()){cp.forSub=sub();cpApply(cp.code)}
  $('#pkn')&&($('#pkn').oninput=e=>{pk.name=e.target.value});$('#pkp')&&($('#pkp').oninput=e=>{pk.phone=e.target.value.replace(/\D/g,'')});$('[data-open]')&&($('[data-open]').onclick=()=>{open=true;render()});$('[data-close]')&&($('[data-close]').onclick=()=>{open=false;render()});
  const rp=$('#rwp'),rn=$('#rwn');
  if(rp){rp.oninput=()=>{rw.phone=rp.value.replace(/\D/g,'');rw.pts=null;rw.use=0};rn.oninput=()=>{rw.pin=rn.value.replace(/\D/g,'');rw.pts=null;rw.use=0};
    $('#rwc').onclick=async()=>{rw.msg='';const r=await DB.sb.rpc('rewards_check',{p_slug:slug,p_phone:rw.phone,p_pin:rw.pin});if(r.error)rw.msg=r.error.message;else if(r.data.error)rw.msg=r.data.error;else if(!r.data.exists){rw.pts=null;rw.msg='';toast('No account yet. It will be created when you order.')}else{rw.pts=r.data.points;SFX.play('on')}render()};
    $('#rwu')&&($('#rwu').oninput=e=>{rw.use=Math.max(0,Math.min(maxUse(),Math.floor(+e.target.value||0)))},$('#rwu').onchange=render,$('#rwm').onclick=()=>{rw.use=maxUse();render()})}
  $('[data-place]')&&($('[data-place]').onclick=place)}
function bindChooser(){
  $$('[data-og]').forEach(b=>b.onclick=()=>{const gi=+b.dataset.og,nm=b.dataset.oc,g=by(ch.id).options[gi],cur=ch.sel[gi]||[];ch.sel[gi]=g.type==='size'?[nm]:(cur.includes(nm)?cur.filter(x=>x!==nm):cur.concat(nm));render()});
  $('#chx').onclick=()=>{ch=null;render()};
  $('#chadd').onclick=()=>{const it=by(ch.id);const miss=it.options.findIndex((g,gi)=>g.type==='size'&&!(ch.sel[gi]||[]).length);if(miss>=0){toast('Please choose '+it.options[miss].name.toLowerCase(),'bad');return}const k=chKey();cart[k]=(cart[k]||0)+1;ch=null;try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}render()}}
/* ---- Play tab ---- */
function playPane(){
  const pane=$('#pane');pane.innerHTML=banner()+`<div class="pg"><div class="chips2"><button data-ps="fr" class="${psub==='fr'?'on':''}">With friends</button><button data-ps="solo" class="${psub==='solo'?'on':''}">Play alone</button></div><div id="pv"></div></div>`;
  $$('[data-ps]').forEach(b=>b.onclick=()=>{psub=b.dataset.ps;playPane();const bt=$('[data-track]');bt&&(bt.onclick=()=>tracking(act.token))});
  const pv=$('#pv');
  if(psub==='fr'){if(!squadOn){squadOn=true;if(window.Squad&&window.Eng)Squad.mount(squadEl,{slug,table,toast,room:(Q.get('room')||'').toUpperCase()});else squadEl.innerHTML='<p class="hint">Games could not load. Check your internet and reload.</p>'}pv.appendChild(squadEl)}
  else{if(!soloOn){soloOn=true;Games.mount(soloEl,{state:()=>act&&act.o.has_rewards?{spun:act.o.spun,has_rewards:true,rewards_on:true}:{spun:false,has_rewards:false,rewards_on:!!M.restaurant.rewards},spin:async()=>{const r=await DB.sb.rpc('spin_wheel',{p_token:act.token});return r.error?{error:r.error.message}:r.data},refresh:()=>loadActive()})}pv.appendChild(soloEl)}}
/* ---- My account tab ---- */
function mePane(){
  const R=M.restaurant,pane=$('#pane'),a=acct;let h=banner()+'<div class="pg">';
  if(a.bill!=null){const o=a.data.orders[a.bill];
    h+=`<button class="linkb" data-back>‹ Back to my orders</button><div style="margin:12px 0">${payNote(o)}</div>${billHtml(o)}<button class="btn ghost" id="mpb" style="width:100%;margin-top:14px">Print or save bill</button></div>`;pane.innerHTML=h;
    $('[data-back]').onclick=()=>{a.bill=null;render()};$('#mpb').onclick=()=>printBill(billHtml(o));return}
  if(!R.rewards){h+=`<div class="panel card"><h4>My account</h4><p>This restaurant does not run a rewards programme, so there is no account to sign in to. Your bill is always shown in the order tracker after you order.</p></div></div>`;pane.innerHTML=h;return}
  if(!a.data){
    h+=`<p class="eyebrow">${esc(M.restaurant.name)} rewards and past bills</p><h4 style="font:400 1.1rem var(--fd);margin:8px 0 12px">Sign in with your mobile number and PIN</h4>
    <div style="display:grid;grid-template-columns:1fr 100px;gap:8px"><input id="mp" inputmode="numeric" maxlength="10" placeholder="Mobile number" value="${esc(a.phone)}" autocomplete="tel"><input id="mn" inputmode="numeric" maxlength="4" type="password" placeholder="PIN" value="${esc(a.pin)}" autocomplete="off"></div>
    ${a.msg?`<p style="color:var(--bad);font-size:.86rem;margin-top:8px">${esc(a.msg)}</p>`:''}
    <button class="btn" id="mg" style="width:100%;margin-top:12px" ${a.busy?'disabled':''}>${a.busy?'<span class="spin"></span> Checking':'Show my points and bills'}</button>
    <div style="border:1px solid var(--line2);padding:14px;margin-top:20px"><p class="eyebrow" style="margin-bottom:8px">How rewards work</p><p class="hint" style="line-height:1.6">Earn 1 point for every ₹${R.spend_per_point} you spend. Points are added when your order is served. At checkout, enter your mobile number and PIN in the cart and use your points to save ₹${R.point_value} per point. A new number gets an account with its first order, using any 4-digit PIN you choose. Forgot your PIN? Ask the staff to reset it.</p></div></div>`;
    pane.innerHTML=h;
    $('#mp').oninput=e=>{a.phone=e.target.value.replace(/\D/g,'')};$('#mn').oninput=e=>{a.pin=e.target.value.replace(/\D/g,'')};
    $('#mg').onclick=async()=>{a.busy=true;a.msg='';render();const r=await DB.sb.rpc('my_orders',{p_slug:slug,p_phone:a.phone,p_pin:a.pin});a.busy=false;
      if(r.error||!r.data||r.data.error){a.msg=(r.data&&r.data.error)||(r.error&&r.error.message)||'Could not sign in. Check your number and PIN.';SFX.play('error')}else{a.data=r.data;rw.phone=a.phone;rw.pin=a.pin;rw.pts=r.data.points;try{localStorage.setItem('dineos-phone',a.phone)}catch(e){}SFX.play('on')}render()};return}
  const D=a.data;
  h+=`<div style="border:1px solid var(--gold);padding:16px;background:rgba(217,180,106,.07);text-align:center"><p class="eyebrow">Your points</p><div style="font:400 2.4rem var(--fd);color:var(--gold-hi);margin:6px 0">${D.points}</div><p class="hint">Worth ${fmt(D.points*R.point_value)}. Use them in the cart when you order.</p></div>
  <p class="eyebrow" style="margin:20px 0 8px">Past bills</p>${D.orders.length?D.orders.map((o,i)=>`<button class="ordrow" data-b="${i}"><span><b>#${o.number}</b> · ${new Date(o.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}<br><small>${SL[o.status]||o.status}${o.status!=='cancelled'?(o.payment_status==='paid'?' · Paid':' · Unpaid'):''}</small></span><span>${fmt(o.total)} ›</span></button>`).join(''):'<p class="hint">No orders yet.</p>'}
  <p class="hint" style="margin-top:14px"><button class="linkb" id="mchg">Change my PIN</button> · <button class="linkb" id="mout">Sign out</button> · <button class="linkb" id="mdel">Delete my rewards data</button></p>
  ${a.chg?`<div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;margin-top:8px"><input id="mo" inputmode="numeric" maxlength="4" type="password" placeholder="Old PIN"><input id="mnn" inputmode="numeric" maxlength="4" type="password" placeholder="New PIN"><button class="btn sm" id="mgo">Save</button></div>`:''}${a.msg?`<p style="color:var(--bad);font-size:.84rem;margin-top:8px">${esc(a.msg)}</p>`:''}</div>`;
  pane.innerHTML=h;
  $$('[data-b]').forEach(b=>b.onclick=()=>{a.bill=+b.dataset.b;render();scrollTo(0,0)});
  $('#mout').onclick=()=>{a.data=null;a.pin='';a.msg='';rw.pin='';rw.pts=null;render()};
  $('#mchg').onclick=()=>{a.chg=!a.chg;a.msg='';render()};
  $('#mdel').onclick=async()=>{if(!confirm('Delete your rewards account and points at this restaurant? This cannot be undone. Your past bills stay with the restaurant for tax records, without your mobile number.'))return;const r=await DB.sb.rpc('rewards_delete',{p_slug:slug,p_phone:a.phone,p_pin:a.pin});if(r.error||!r.data||r.data.error){a.msg=(r.data&&r.data.error)||(r.error&&r.error.message)||'Could not delete.';render();return}a.data=null;a.pin='';rw.pin='';rw.pts=null;rw.use=0;a.msg='Your rewards data has been deleted.';render()};
  $('#mgo')&&($('#mgo').onclick=async()=>{const n=$('#mnn').value;const r=await DB.sb.rpc('rewards_change_pin',{p_slug:slug,p_phone:a.phone,p_old:$('#mo').value,p_new:n});if(r.error||(r.data&&r.data.error)){a.msg=r.error?r.error.message:r.data.error;SFX.play('error')}else{a.msg='';a.chg=false;a.pin=n;rw.pin=n;SFX.play('success');toast('PIN changed','ok')}render()})}
async function place(){
  if(pickup){if(pk.name.trim().length<2){toast('Please enter your name','bad');return}if(pk.phone.length<10){toast('Please enter your 10-digit mobile number','bad');return}try{localStorage.setItem('dineos-pkn',pk.name)}catch(e){}}
  placing=true;render();
  const lines=Object.entries(cart).map(([k,qty])=>{const p=parse(k),n=(NOTE[k]||'').trim();return{id:p.id,qty,opts:p.opts,note:n||undefined}}),useR=M.restaurant.rewards&&rw.phone.length>=10,r=await DB.sb.rpc('place_order',{p_slug:slug,p_table:table,p_lines:lines,p_phone:useR?rw.phone:null,p_pin:useR?rw.pin:null,p_redeem:useR?Math.min(rw.use,maxUse()):0,p_type:pickup?'takeaway':'dinein',p_name:pickup?pk.name.trim():null,p_cphone:pickup?pk.phone:null,p_coupon:cp.ok?cp.code:null});
  placing=false;if(r.error){toast(r.error.message,'bad');render();return}if(r.data.error){rw.msg=r.data.error;toast(r.data.error,'bad');render();return}
  try{if(useR)localStorage.setItem('dineos-phone',rw.phone)}catch(e){}
  try{localStorage.setItem(KEY,JSON.stringify({token:r.data.token,at:Date.now()}))}catch(e){}
  try{window.dispatchEvent(new CustomEvent('dineos:placed',{detail:{lines:lines.map(l=>({id:l.id,qty:l.qty,opts:l.opts}))}}))}catch(e){}
  cart={};for(const k in NOTE)delete NOTE[k];cp={in:'',ok:false,code:'',disc:0,title:'',msg:'',forSub:-1};open=false;acct.data=null;confetti();tracking(r.data.token)}
/* ---- order tracking (own screen, opened from the banner or after ordering) ---- */
let trkOn=false;
function tracking(token){
  let built=false,O=null;trkOn=true;clearInterval(poll);lastStatus=null;
  function back(){clearInterval(poll);trkOn=false;loadActive().then(()=>{actKey=act?act.o.status+act.o.payment_status:'';tab='menu';render();scrollTo(0,0)})}
  function shell(){root.innerHTML=`<div class="top" style="padding-bottom:12px"><button class="linkb" id="bk" style="margin-bottom:6px">‹ Back to menu</button><p class="eyebrow" id="tt"></p><h1 id="th"></h1></div><div class="pg"><div id="live"></div><div id="fbk"></div><div id="gm"></div>${callBar()}<div style="display:grid;gap:10px;margin-top:18px"><button class="btn ghost" id="pb">Print or save bill</button><button class="btn ghost" id="more">Order more</button></div></div>`;
    bindCalls();$('#pb').onclick=()=>printBill(billHtml(O));$('#bk').onclick=back;$('#more').onclick=back;
    Games.mount($('#gm'),{state:()=>({spun:O.spun,has_rewards:O.has_rewards,rewards_on:O.rewards_on}),spin:async()=>{const r=await DB.sb.rpc('spin_wheel',{p_token:token});return r.error?{error:r.error.message}:r.data},refresh:()=>tick()});built=true}
  async function tick(){const r=await DB.sb.rpc('track_order',{p_token:token});if(r.error||!r.data){root.innerHTML='<p class="pg hint">Order not found.</p>';clearInterval(poll);try{localStorage.removeItem(KEY)}catch(e){}return}const o=r.data,S=['new','preparing','ready','completed'],L=['Received','Preparing','Ready','Served'],i=S.indexOf(o.status);
    if(lastStatus&&lastStatus!==o.status&&window.SFX)SFX.play(o.status==='ready'?'order':'status');lastStatus=o.status;
    o.rewards_on=o.has_rewards||(M&&M.restaurant.rewards);O=o;if(!built)shell();
    $('#tt').textContent=o.order_type==='takeaway'?'Pickup':'Table '+o.table;$('#th').textContent='Order #'+o.number;
    if(o.status==='cancelled'){clearInterval(poll);try{localStorage.removeItem(KEY)}catch(e){}$('#live').innerHTML='<div style="border:1px solid var(--bad);padding:16px;margin:10px 0"><b style="color:var(--bad)">This order was cancelled</b><p class="hint" style="margin-top:6px">Please speak to the staff if this is a surprise. Any reward points you used have been returned.</p></div>';$('#gm').innerHTML='';return}
    const bill=billHtml(o);
    $('#live').innerHTML=`<p class="eyebrow">Live status</p><h4 style="font:400 1rem var(--fd);margin:8px 0">${['We have your order','Being prepared','Ready, on its way','Enjoy your meal'][i]}</h4><div class="step">${L.map((s,k)=>`<div class="${o.status==='completed'||k<i?'d':k===i?'cur':''}"><i>${o.status==='completed'||k<i?'✓':k+1}</i>${s}</div>`).join('')}</div>${payNote(o)}${o.has_rewards?`<div style="border:1px solid var(--gold);padding:12px 14px;margin:16px 0;background:rgba(217,180,106,.07)"><b style="color:var(--gold-hi)">${o.points_final?'You earned '+o.points_earned+' points':'You will earn '+o.points_earned+' points'}</b>${o.points_redeemed?`<br><small class="hint">${o.points_redeemed} points used, saving ${fmt(o.discount-(o.coupon_discount||0))}.</small>`:''}</div>`:''}${bill}`;
    fbRender(o);
    if(o.status==='completed'&&o.payment_status==='paid'){clearInterval(poll);try{localStorage.removeItem(KEY)}catch(e){}}}
  let fbRate=0,fbDone=null;
  function fbRender(o){const box=$('#fbk');if(!box)return;if(!(o.status==='ready'||o.status==='completed')){box.innerHTML='';box.dataset.sig='';return}
    const url=(fbDone&&fbDone.url)||(o.restaurant&&o.restaurant.review_url)||(M&&M.restaurant&&M.restaurant.review_url)||'',rating=fbDone?fbDone.rating:o.rated,sig=(rating||0)+'|'+url;
    if(rating){if(box.dataset.sig===sig)return;box.dataset.sig=sig;box.innerHTML=`<div class="fbk"><div class="stars" aria-hidden="true">${[1,2,3,4,5].map(n=>`<button type="button" tabindex="-1" class="${n<=rating?'on':''}">★</button>`).join('')}</div><b>Thank you for your feedback</b><p class="hint" style="margin-top:6px">${rating>=4?'We are glad you enjoyed it.':'It goes straight to the restaurant so they can improve.'}</p>${url?`<div class="v42g"><span>Want to also post it on Google?</span><a href="${esc(url)}" target="_blank" rel="noopener">Optional</a></div>`:''}</div>`;return}
    if(box.dataset.sig==='ask')return;box.dataset.sig='ask';
    box.innerHTML=`<div class="fbk"><b>How was your meal?</b><div class="stars" role="radiogroup" aria-label="Rating">${[1,2,3,4,5].map(n=>`<button type="button" data-st="${n}" aria-label="${n} star${n>1?'s':''}">★</button>`).join('')}</div><textarea id="fbc" rows="2" maxlength="300" placeholder="Tell the restaurant (optional)"></textarea><button class="btn" id="fbs" disabled style="width:100%;margin-top:10px">Send feedback</button></div>`;
    box.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{fbRate=+b.dataset.st;box.querySelectorAll('[data-st]').forEach(x=>x.classList.toggle('on',+x.dataset.st<=fbRate));$('#fbs').disabled=false;try{navigator.vibrate&&navigator.vibrate(6)}catch(x){}});
    $('#fbs').onclick=async()=>{$('#fbs').disabled=true;const r=await DB.sb.rpc('submit_feedback',{p_token:token,p_rating:fbRate,p_comment:$('#fbc').value||null});if(r.error||!r.data||!r.data.ok){toast((r.error&&r.error.message)||'Could not send','bad');$('#fbs').disabled=false;return}fbDone={rating:fbRate,url:r.data.review_url};box.dataset.sig='';window.SFX&&SFX.play('success');fbRender(O)}}
  tick();poll=setInterval(tick,4000)}
