const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>'₹'+Math.round(+n).toLocaleString('en-IN');
const Q=new URLSearchParams(location.search),slug=Q.get('r'),table=+Q.get('t')||1,root=$('#root');
const KEY='dineos-track-'+slug;
let M=null,cat='all',cart={},open=false,placing=false,poll=null;
function toast(m,k=''){const t=document.createElement('div');t.className='toast '+k;t.textContent=m;$('#toasts').appendChild(t);window.SFX&&SFX.play(k==='bad'?'error':'tick');setTimeout(()=>t.remove(),3500)}
const by=id=>M.items.find(i=>i.id===id);
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0),sub=()=>Object.entries(cart).reduce((s,[id,q])=>s+by(id).price*q,0);
const ctl=id=>{const q=cart[id]||0;return q?`<span class="qty"><button data-d="${id}" aria-label="Remove one">−</button><span>${q}</span><button data-a="${id}" aria-label="Add one">+</button></span>`:`<button class="btn sm" data-a="${id}">Add</button>`};
(async function(){
  if(!window.DB||!slug){root.innerHTML='<p class="pg hint">This menu link is not valid. Please scan the QR code on your table again.</p>';return}
  try{const saved=localStorage.getItem(KEY);if(saved){const t=JSON.parse(saved);if(Date.now()-t.at<6*3600e3){tracking(t.token);return}}}catch(e){}
  const r=await DB.sb.rpc('get_menu',{p_slug:slug});if(r.error||!r.data){root.innerHTML='<p class="pg hint">Restaurant not found.</p>';return}M=r.data;document.title=M.restaurant.name+' · Menu';menu()
})();
function menu(){
  const L=M.items.filter(i=>cat==='all'||i.category_id===cat);
  root.innerHTML=`<div class="top"><p class="eyebrow">Table ${table}</p><h1>${esc(M.restaurant.name)}</h1><div class="chips"><button class="${cat==='all'?'on':''}" data-c="all">All</button>${M.categories.map(c=>`<button class="${cat===c.id?'on':''}" data-c="${c.id}">${esc(c.name)}</button>`).join('')}</div></div>
  <div id="list">${L.length?L.map(i=>`<div class="dish"><div><h5><span class="vd ${i.veg?'':'nv'}"></span>${esc(i.name)}</h5><p>${esc(i.description||'')}</p><span class="pr" style="color:var(--gold-hi)">${fmt(i.price)}</span></div><div style="align-self:center">${ctl(i.id)}</div></div>`).join(''):'<p class="pg hint">No dishes available right now.</p>'}</div>
  ${count()?`<div class="cbar"><button class="btn" data-open>View cart · ${count()} item${count()>1?'s':''} · ${fmt(sub())}</button></div>`:''}
  ${open?`<div class="sheet" style="background:rgba(0,0,0,.6);display:flex;align-items:flex-end"><div style="width:100%;background:#12100d;border-top:1px solid var(--line2);padding:18px;max-height:88%;overflow:auto"><h4 style="display:flex;justify-content:space-between;font:400 .8rem var(--fd);letter-spacing:.14em;margin-bottom:8px"><span>YOUR CART</span><button class="linkb" data-close>Close</button></h4>${Object.entries(cart).map(([id,q])=>`<div class="cl"><div><b>${esc(by(id).name)}</b><br><small style="color:var(--mut)">${fmt(by(id).price)} each</small></div>${ctl(id)}<span>${fmt(by(id).price*q)}</span></div>`).join('')}<div class="sm"><span>Subtotal</span><span>${fmt(sub())}</span></div><div class="sm"><span>GST 5%</span><span>${fmt(sub()*.05)}</span></div><div class="tot"><span>Total</span><span>${fmt(sub()*1.05)}</span></div><button class="btn" style="width:100%;margin-top:14px" data-place ${placing?'disabled':''}>${placing?'<span class="spin"></span> Placing order':'Place order'}</button><p class="hint" style="margin-top:8px;text-align:center">Pay at the table. The final bill is confirmed by the restaurant.</p></div></div>`:''}`;
  $$('[data-c]').forEach(b=>b.onclick=()=>{cat=b.dataset.c;menu()});$$('[data-a]').forEach(b=>b.onclick=()=>{cart[b.dataset.a]=(cart[b.dataset.a]||0)+1;menu()});
  $$('[data-d]').forEach(b=>b.onclick=()=>{const id=b.dataset.d;if(--cart[id]<=0)delete cart[id];if(!count())open=false;menu()});
  $('[data-open]')&&($('[data-open]').onclick=()=>{open=true;menu()});$('[data-close]')&&($('[data-close]').onclick=()=>{open=false;menu()});
  $('[data-place]')&&($('[data-place]').onclick=place)}
async function place(){
  placing=true;menu();
  const lines=Object.entries(cart).map(([id,qty])=>({id,qty})),r=await DB.sb.rpc('place_order',{p_slug:slug,p_table:table,p_lines:lines});
  placing=false;if(r.error){toast(r.error.message,'bad');menu();return}
  try{localStorage.setItem(KEY,JSON.stringify({token:r.data.token,at:Date.now()}))}catch(e){}
  cart={};open=false;tracking(r.data.token)}
function tracking(token){
  async function tick(){const r=await DB.sb.rpc('track_order',{p_token:token});if(r.error||!r.data){root.innerHTML='<p class="pg hint">Order not found.</p>';clearInterval(poll);return}const o=r.data,S=['new','preparing','ready','completed'],L=['Received','Preparing','Ready','Served'],i=S.indexOf(o.status);
    root.innerHTML=`<div class="top" style="padding-bottom:12px"><p class="eyebrow">Table ${o.table}</p><h1>Order #${o.number}</h1></div><div class="pg"><p class="eyebrow">Live status</p><h4 style="font:400 1rem var(--fd);margin:8px 0">${['We have your order','Being prepared','Ready, on its way','Enjoy your meal'][i]}</h4><div class="step">${L.map((s,k)=>`<div class="${o.status==='completed'||k<i?'d':k===i?'cur':''}"><i>${o.status==='completed'||k<i?'✓':k+1}</i>${s}</div>`).join('')}</div><div class="panel" style="padding:14px;font-size:.88rem">${o.items.map(x=>`<div class="sm"><span>${x.qty}× ${esc(x.name)}</span><span>${fmt(x.price*x.qty)}</span></div>`).join('')}<div class="tot"><span>Total incl. GST</span><span>${fmt(o.total)}</span></div></div><button class="btn ghost" style="width:100%;margin-top:16px" id="more">Order more</button></div>`;
    $('#more').onclick=async()=>{clearInterval(poll);try{localStorage.removeItem(KEY)}catch(e){}location.reload()};
    if(o.status==='completed')clearInterval(poll)}
  tick();poll=setInterval(tick,4000)}
