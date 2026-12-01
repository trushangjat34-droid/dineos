const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>'₹'+Math.round(+n).toLocaleString('en-IN');
const Q=new URLSearchParams(location.search),slug=Q.get('r'),table=+Q.get('t')||1,root=$('#root');
const KEY='dineos-track-'+slug;
let M=null,cat='all',cart={},open=false,placing=false,poll=null,lastStatus=null;
function toast(m,k=''){const t=document.createElement('div');t.className='toast '+k;t.textContent=m;$('#toasts').appendChild(t);window.SFX&&SFX.play(k==='bad'?'error':'tick');setTimeout(()=>t.remove(),3600)}
const by=id=>M.items.find(i=>i.id===id);
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0),sub=()=>Object.entries(cart).reduce((s,[id,q])=>s+by(id).price*q,0);
const ctl=id=>{const q=cart[id]||0;return q?`<span class="qty"><button data-d="${id}" aria-label="Remove one">−</button><span>${q}</span><button data-a="${id}" aria-label="Add one">+</button></span>`:`<button class="btn sm" data-a="${id}">Add</button>`};
const taxNote=()=>M.restaurant.gst_mode==='composition'?'No GST is charged by this restaurant.':M.restaurant.tax_included?'Menu prices include GST.':'GST is added in your final bill.';
function confetti(){const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99';document.body.appendChild(c);c.width=innerWidth;c.height=innerHeight;const x=c.getContext('2d'),P=[];for(let i=0;i<110;i++)P.push({x:innerWidth/2,y:innerHeight*.6,vx:(Math.random()-.5)*14,vy:-Math.random()*16-4,s:3+Math.random()*5,c:['#f3dfae','#d9b46a','#a87a32','#fff'][i%4],r:Math.random()*6});let f=0;(function a(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.45;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()});if(++f<100)requestAnimationFrame(a);else c.remove()})()}
(async function(){
  if(!window.DB||!slug){root.innerHTML='<p class="pg hint">This menu link is not valid. Please scan the QR code on your table again.</p>';return}
  try{const saved=localStorage.getItem(KEY);if(saved){const t=JSON.parse(saved);if(Date.now()-t.at<6*3600e3){tracking(t.token);return}}}catch(e){}
  const r=await DB.sb.rpc('get_menu',{p_slug:slug});if(r.error||!r.data){root.innerHTML='<p class="pg hint">Restaurant not found.</p>';return}M=r.data;document.title=M.restaurant.name+' · Menu';menu()
})();
function menu(){
  const R=M.restaurant;
  if(!M.active){root.innerHTML=`<div class="top" style="padding-bottom:16px"><p class="eyebrow">Table ${table}</p><h1>${esc(R.name)}</h1></div><div class="pg"><div class="panel card"><h4>Not open for orders yet</h4><p>This restaurant is not taking digital orders right now. Please ask a member of staff.</p></div></div>`;return}
  const L=M.items.filter(i=>cat==='all'||i.category_id===cat);
  root.innerHTML=`<div class="top"><p class="eyebrow">Table ${table}${R.city?' · '+esc(R.city):''}</p><h1>${esc(R.name)}</h1>${R.quote?`<p class="qt">“${esc(R.quote)}”</p>`:''}<div class="chips"><button class="${cat==='all'?'on':''}" data-c="all">All</button>${M.categories.map(c=>`<button class="${cat===c.id?'on':''}" data-c="${c.id}">${esc(c.name)}</button>`).join('')}</div></div>
  <div id="list">${L.length?L.map((i,k)=>`<div class="dish" style="animation-delay:${Math.min(k,10)*45}ms"><div><h5><span class="vd ${i.veg?'':'nv'}"></span>${esc(i.name)}</h5><p>${esc(i.description||'')}</p><span class="pr">${fmt(i.price)}</span></div><div style="align-self:center">${ctl(i.id)}</div></div>`).join(''):'<p class="pg hint">No dishes available right now.</p>'}<p class="hint" style="padding:16px 0">${taxNote()}</p></div>
  ${count()?`<div class="cbar"><button class="btn" data-open>View cart · ${count()} item${count()>1?'s':''} · ${fmt(sub())}</button></div>`:''}
  ${open?`<div class="sheet" style="background:rgba(0,0,0,.6);display:flex;align-items:flex-end"><div style="width:100%;background:#12100d;border-top:1px solid var(--line2);padding:18px;max-height:88%;overflow:auto;animation:fadeUp .3s"><h4 style="display:flex;justify-content:space-between;font:400 .8rem var(--fd);letter-spacing:.14em;margin-bottom:8px"><span>YOUR CART</span><button class="linkb" data-close>Close</button></h4>${Object.entries(cart).map(([id,q])=>`<div class="cl"><div><b>${esc(by(id).name)}</b><br><small style="color:var(--mut)">${fmt(by(id).price)} each</small></div>${ctl(id)}<span>${fmt(by(id).price*q)}</span></div>`).join('')}<div class="tot"><span>Items total</span><span>${fmt(sub())}</span></div><p class="hint" style="margin-top:6px">${taxNote()} Your exact bill with CGST and SGST appears after you order.</p><button class="btn" style="width:100%;margin-top:14px" data-place ${placing?'disabled':''}>${placing?'<span class="spin"></span> Placing order':'Place order'}</button><p class="hint" style="margin-top:8px;text-align:center">Pay at the table.</p></div></div>`:''}`;
  $$('[data-c]').forEach(b=>b.onclick=()=>{cat=b.dataset.c;menu()});$$('[data-a]').forEach(b=>b.onclick=()=>{cart[b.dataset.a]=(cart[b.dataset.a]||0)+1;menu()});
  $$('[data-d]').forEach(b=>b.onclick=()=>{const id=b.dataset.d;if(--cart[id]<=0)delete cart[id];if(!count())open=false;menu()});
  $('[data-open]')&&($('[data-open]').onclick=()=>{open=true;menu()});$('[data-close]')&&($('[data-close]').onclick=()=>{open=false;menu()});
  $('[data-place]')&&($('[data-place]').onclick=place)}
async function place(){
  placing=true;menu();
  const lines=Object.entries(cart).map(([id,qty])=>({id,qty})),r=await DB.sb.rpc('place_order',{p_slug:slug,p_table:table,p_lines:lines});
  placing=false;if(r.error){toast(r.error.message,'bad');menu();return}
  try{localStorage.setItem(KEY,JSON.stringify({token:r.data.token,at:Date.now()}))}catch(e){}
  cart={};open=false;confetti();tracking(r.data.token)}
function tracking(token){
  async function tick(){const r=await DB.sb.rpc('track_order',{p_token:token});if(r.error||!r.data){root.innerHTML='<p class="pg hint">Order not found.</p>';clearInterval(poll);return}const o=r.data,S=['new','preparing','ready','completed'],L=['Received','Preparing','Ready','Served'],i=S.indexOf(o.status);
    if(lastStatus&&lastStatus!==o.status&&window.SFX)SFX.play(o.status==='ready'?'order':'status');lastStatus=o.status;
    const bill=billHtml(o);
    root.innerHTML=`<div class="top" style="padding-bottom:12px"><p class="eyebrow">Table ${o.table}</p><h1>Order #${o.number}</h1></div><div class="pg"><p class="eyebrow">Live status</p><h4 style="font:400 1rem var(--fd);margin:8px 0">${['We have your order','Being prepared','Ready, on its way','Enjoy your meal'][i]}</h4><div class="step">${L.map((s,k)=>`<div class="${o.status==='completed'||k<i?'d':k===i?'cur':''}"><i>${o.status==='completed'||k<i?'✓':k+1}</i>${s}</div>`).join('')}</div>${bill}<div style="display:grid;gap:10px;margin-top:18px"><button class="btn ghost" id="pb">Print or save bill</button><button class="btn ghost" id="more">Order more</button></div></div>`;
    $('#pb').onclick=()=>printBill(bill);
    $('#more').onclick=async()=>{clearInterval(poll);try{localStorage.removeItem(KEY)}catch(e){}location.reload()};
    if(o.status==='completed')clearInterval(poll)}
  tick();poll=setInterval(tick,4000)}
