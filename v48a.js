/* v48 admin: profile check + feature locks, called from the restaurant detail panel */
(function(){
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
window.v48detail=async function(id){
 var mc=document.querySelector('#mc');if(!mc||document.querySelector('#v48p'))return;
 var d=document.createElement('div');d.id='v48p';d.className='panel';d.style.cssText='padding:16px;margin-top:16px';d.innerHTML='<p class="eyebrow">Profile check</p><p class="hint">Loading…</p>';mc.appendChild(d);
 try{var r=await DB.sb.rpc('admin_profile_check',{p_id:id});if(r.error)throw r.error;var p=r.data||{};
  var rows=[['Logo',p.logo],['Cover photo',p.cover],['Address',p.address],['City',p.city],['Phone',p.phone],['Google Maps link',p.maps],['Google review link',p.review],['Instagram',p.instagram],['WhatsApp',p.whatsapp],['Music link',p.music],['Dishes added ('+(p.dishes||0)+')',p.dishes>0],['Dishes with photos ('+(p.dishes_photo||0)+')',p.dishes_photo>0],['Tables ('+(p.tables||0)+')',p.tables>0]];
  var done=rows.filter(function(x){return x[1]}).length;
  var h='<p class="eyebrow">Profile check · '+done+' of '+rows.length+' done</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px;margin:10px 0">'+rows.map(function(x){return '<span style="font-size:13px;color:'+(x[1]?'#6fcf97':'#e57373')+'">'+(x[1]?'✓ ':'✗ ')+esc(x[0])+'</span>'}).join('')+'</div>'
   +'<p class="eyebrow" style="margin-top:12px">Feature switches for this cafe</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'
   +'<button class="btn ghost sm" data-k="watch" data-l="'+(p.watch_locked?1:0)+'">Watch: '+(p.watch_locked?'LOCKED OFF · unlock':(p.watch_on?'on · lock off':'off · lock off'))+'</button>'
   +'<button class="btn ghost sm" data-k="stamps" data-l="'+(p.stamps_locked?1:0)+'">Stamp card: '+(p.stamps_locked?'LOCKED OFF · unlock':(p.stamps_on?'on · lock off':'off · lock off'))+'</button></div>'
   +'<p class="hint" style="margin-top:8px">Locking switches the feature off and stops the owner turning it on. Unlocking lets the owner choose again.</p>';
  d.innerHTML=h;
  d.querySelectorAll('button[data-k]').forEach(function(b){b.onclick=async function(){b.disabled=true;try{var x=await DB.sb.rpc('admin_set_feature_lock',{p_id:id,p_key:b.dataset.k,p_locked:b.dataset.l!=='1'});if(x.error)throw x.error;toast('Saved','ok');d.remove();window.v48detail(id)}catch(e){toast(e.message,'bad');b.disabled=false}}})
 }catch(e){d.innerHTML='<p class="eyebrow">Profile check</p><p class="hint">Could not load: '+esc(e.message||e)+'</p>'}}
})();
