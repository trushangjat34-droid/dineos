/* v48 owner console: stamp card settings, "Test my map", admin-lock notices */
(function(){
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function ok(){return typeof R!=='undefined'&&R&&typeof role!=='undefined'&&role==='owner'}
function add(){if(!ok())return;
 var v=document.querySelector('#view');if(!v)return;
 var ra=document.querySelector('#ra');
 if(ra&&!document.querySelector('#v48map')){var b=document.createElement('button');b.type='button';b.id='v48map';b.className='btn ghost sm';b.style.marginTop='8px';b.textContent='Test my map';
  b.onclick=function(){var q=[document.querySelector('#rn').value,ra.value,document.querySelector('#rc').value].map(function(x){return x.trim()}).filter(Boolean).join(', ');
   window.open('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q),'_blank','noopener')};
  ra.parentNode.appendChild(b);var sm=document.createElement('small');sm.className='hint';sm.style.display='block';sm.textContent='Opens Google Maps so you can check guests will find the right place.';ra.parentNode.appendChild(sm)}
 var anchor=document.querySelector('#v47box')||document.querySelector('#v16box');
 if(anchor&&!document.querySelector('#v48box')){
  var lk=!!R.stamps_locked,g=R.stamps_goal||6,d=document.createElement('div');d.id='v48box';
  d.innerHTML='<div class="panel" style="padding:20px;margin-top:20px"><p class="eyebrow">Stamp card</p><p class="hint" style="margin:8px 0 12px">Guests collect one stamp for each order on their own phone. When the card is full they show it to your staff for the reward you choose. Keep it off unless you really give the reward.</p>'
   +(lk?'<p class="hint" style="color:#e6a23c">The DINEOS team has switched this feature off for your cafe. Contact support to enable it.</p>':'')
   +'<label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="v48on"'+(R.stamps_on&&!lk?' checked':'')+(lk?' disabled':'')+'> Show stamp card to guests</label>'
   +'<div class="row2"><div class="fld"><label for="v48g">Orders to fill the card (3 to 12)</label><input id="v48g" type="number" min="3" max="12" value="'+esc(g)+'"'+(lk?' disabled':'')+'></div>'
   +'<div class="fld"><label for="v48r">Reward (shown to guests)</label><input id="v48r" maxlength="60" placeholder="e.g. Free coffee" value="'+esc(R.stamps_reward||'')+'"'+(lk?' disabled':'')+'></div></div>'
   +'<button class="btn" id="v48s"'+(lk?' disabled':'')+'>Save stamp card</button></div>';
  anchor.parentNode.insertBefore(d,anchor.nextSibling);
  document.querySelector('#v48s').onclick=function(){var btn=this;run(btn,async function(){var n=parseInt(document.querySelector('#v48g').value,10),on=document.querySelector('#v48on').checked,rw=document.querySelector('#v48r').value.trim();
   if(!(n>=3&&n<=12))throw new Error('Choose a number between 3 and 12');if(on&&!rw)throw new Error('Type the reward guests will get, or switch the card off');
   var row={stamps_on:on,stamps_goal:n,stamps_reward:rw||null};must(await DB.sb.from('restaurants').update(row).eq('id',R.id));Object.assign(R,row);toast(on?'Saved. Guests now see the stamp card.':'Saved. Stamp card is off.','ok')})}}
 if(R.watch_locked){var w=document.querySelector('#v47on');if(w&&!w.dataset.v48){w.dataset.v48=1;w.checked=false;w.disabled=true;var p=document.createElement('p');p.className='hint';p.style.color='#e6a23c';p.textContent='The DINEOS team has switched Watch off for your cafe. Contact support to enable it.';w.closest('label').parentNode.insertBefore(p,w.closest('label'))}}
}
new MutationObserver(function(){Promise.resolve().then(add)}).observe(document.body,{childList:true,subtree:true});
})();
