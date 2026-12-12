/* DINEOS v23 guest page: fewer floating buttons, appearance in My account, checkout upsell, reorder. */
(function(){
  if(typeof slug==='undefined'||typeof M==='undefined')return;
  var st=document.createElement('style');
  st.textContent='html.v23 .thm.fx{display:none!important}.v23row{border:1px solid var(--line2);padding:14px;margin-top:20px}.v23row .acts2{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.v23row button{background:none;border:1px solid var(--line2);color:var(--tx);padding:8px 14px;border-radius:999px;font-size:.82rem;cursor:pointer}.v23row button.on{background:var(--gold);color:#1a1206;border-color:var(--gold)}'
   +'.v23sfx{display:flex;gap:10px;align-items:center;margin-top:12px;font-size:.88rem}';
  document.head.appendChild(st);
  var t=function(k,d){try{var v=window.I18N&&I18N.t&&I18N.t(k);return v&&v!==k?v:d}catch(e){return d}};

  /* 1. One sound button: when the music button exists, the tap-sound switch moves into its panel */
  function merge(){
    var b=document.getElementById('bgm'),s=document.getElementById('snd'),m=document.getElementById('mus');
    if(!b||!s||!m)return;
    s.style.display='none';
    if(m.querySelector('#v23sfx'))return;
    var l=document.createElement('label');l.className='v23sfx';l.id='v23sfx';
    l.innerHTML='<input type="checkbox" '+(window.SFX&&SFX.isOn&&SFX.isOn()?'checked':'')+'> Tap sounds (order alerts, clicks)';
    l.querySelector('input').onchange=function(e){window.SFX&&SFX.set(e.target.checked)};
    m.appendChild(l)}
  setInterval(merge,1200);

  /* 2. Appearance (dark / light / auto) lives in My account */
  function appearance(){
    if(typeof tab==='undefined'||tab!=='me'||(typeof acct!=='undefined'&&acct.bill!=null))return;
    var pg=document.querySelector('#pane .pg');if(!pg||pg.querySelector('#v23ap')||!window.DineosTheme)return;
    var cur=DineosTheme.get(),d=document.createElement('div');d.className='v23row';d.id='v23ap';
    d.innerHTML='<p class="eyebrow">Appearance</p><div class="acts2">'+[['dark','Dark'],['light','Light'],['system','Auto']].map(function(x){return '<button data-th="'+x[0]+'" class="'+(cur===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</div>';
    d.onclick=function(e){var b=e.target.closest('[data-th]');if(!b)return;DineosTheme.set(b.dataset.th);d.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)})};
    pg.appendChild(d)}

  /* 3. Checkout upsell: up to 3 dishes the guest has not added (desserts and drinks first) */
  function upsell(){
    var go=document.querySelector('[data-place]');if(!go||document.getElementById('v23up'))return;
    var inCart={};Object.keys(cart).forEach(function(k){inCart[k.split('|')[0]]=1});
    var cn={};(M.categories||[]).forEach(function(c){cn[c.id]=c.name});
    var rx=/dessert|sweet|drink|beverage|shake|juice|lassi|tea|coffee|cold|ice|mithai/i;
    var pool=M.items.filter(function(i){return !inCart[i.id]&&i.available!==false&&!(i.options&&i.options.length)});
    var pick=pool.filter(function(i){return rx.test(cn[i.category_id]||'')}).concat(pool.filter(function(i){return i.popular})).filter(function(x,k,a){return a.indexOf(x)===k}).slice(0,3);
    if(!pick.length)return;
    var d=document.createElement('div');d.className='ups';d.id='v23up';
    d.innerHTML='<p class="eyebrow" style="margin-bottom:6px">'+t('upsell','Add something to go with it?')+'</p>'+pick.map(function(i){return '<div class="r"><span>'+esc(i.name)+' <small class="hint">'+fmt(i.price)+'</small></span><button class="btn ghost sm" data-up="'+i.id+'" type="button">+ Add</button></div>'}).join('');
    d.onclick=function(e){var b=e.target.closest('[data-up]');if(!b)return;cart[b.dataset.up]=(cart[b.dataset.up]||0)+1;render()};
    var anchor=document.querySelector('.cpbox')||go;anchor.parentNode.insertBefore(d,anchor)}

  /* 4. Reorder: on an old bill, add the same dishes to the cart again */
  function reorder(){
    if(typeof tab==='undefined'||tab!=='me'||typeof acct==='undefined'||acct.bill==null||!acct.data)return;
    var pb=document.getElementById('mpb');if(!pb||document.getElementById('v23ro'))return;
    var o=acct.data.orders[acct.bill];if(!o||!o.items||!M.active)return;
    var b=document.createElement('button');b.className='btn';b.id='v23ro';b.type='button';b.style.cssText='width:100%;margin-top:14px';b.textContent='Order these again';
    b.onclick=function(){var add=0,skip=0;
      o.items.forEach(function(x){var it=M.items.find(function(i){return i.name.toLowerCase()===String(x.name).toLowerCase()&&i.available!==false&&!(i.options&&i.options.length)});
        if(it){cart[it.id]=(cart[it.id]||0)+(+x.qty||1);add++}else skip++});
      if(!add){toast('These dishes are not on the menu right now.','bad');return}
      tab='menu';open=true;render();scrollTo(0,0);
      if(skip)toast(skip+' dish'+(skip>1?'es were':' was')+' not added (changed or unavailable).')};
    pb.parentNode.insertBefore(b,pb)}

  function tick(){try{if(M)document.documentElement.classList.add('v23');appearance();upsell();reorder()}catch(e){}}
  var root=document.getElementById('root');
  if(root)new MutationObserver(tick).observe(root,{childList:true,subtree:true});
  tick();
})();
