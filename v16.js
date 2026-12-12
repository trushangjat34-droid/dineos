/* v16 owner tools: bulk menu upload, offers and coupons, guest feedback, Google review link. */
(function(){
  var DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  function parseCsv(t){var rows=[],r=[],c='',q=false,i;t=t.replace(/^﻿/,'');
    for(i=0;i<t.length;i++){var ch=t[i];
      if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
      else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}
      else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.some(function(x){return x.trim()}))rows.push(r);r=[]}
      else c+=ch}
    r.push(c);if(r.some(function(x){return x.trim()}))rows.push(r);return rows}
  function yes(v){return !/^(no|n|false|0|non)/i.test(String(v||'').trim())}

  /* ---- bulk menu upload (Menu tab) ---- */
  var _m=vMenu;
  vMenu=function(){_m();if(role!=='owner')return;var a=document.querySelector('#mxp')||document.querySelector('#addc');if(!a||document.querySelector('#mimp'))return;
    var b=document.createElement('button');b.className='btn ghost sm';b.id='mimp';b.textContent='Upload menu (CSV)';a.parentNode.insertBefore(b,a);b.onclick=importDlg};
  /* ---- bulk delete (Menu tab) ---- */
  var SEL=null;
  var _m2=vMenu;
  vMenu=function(){_m2();if(role!=='owner'||!items.length)return;var a=document.querySelector('#mimp')||document.querySelector('#addc');if(!a||document.querySelector('#msel'))return;
    var b=document.createElement('button');b.className='btn ghost sm';b.id='msel';b.textContent=SEL?'Done selecting':'Select dishes';a.parentNode.insertBefore(b,a);
    b.onclick=function(){SEL=SEL?null:new Set();vMenu()};
    if(!SEL)return;
    document.querySelectorAll('[data-di]').forEach(function(d){var row=d.closest('.irow');if(!row)return;var id=d.dataset.di;d.style.display='none';
      var cb=document.createElement('input');cb.type='checkbox';cb.className='dsel';cb.checked=SEL.has(id);cb.setAttribute('aria-label','Select dish');cb.style.cssText='width:22px;height:22px;flex:none;margin-right:12px;accent-color:#d9b46a';
      cb.onchange=function(){cb.checked?SEL.add(id):SEL.delete(id);bar()};row.style.alignItems='center';row.insertBefore(cb,row.firstChild)});
    var bx=document.createElement('div');bx.id='selbar';bx.style.cssText='position:sticky;bottom:0;z-index:5;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:12px 14px;margin:0 0 16px;background:var(--sheet);border:1px solid var(--gold);border-radius:12px';
    bx.innerHTML='<b id="selc" style="flex:1;min-width:90px"></b><button class="btn ghost sm" id="sela">Select all</button><button class="btn sm" id="seld" style="background:var(--bad);color:#fff;border-color:var(--bad)">Delete</button>';
    document.querySelector('#view').appendChild(bx);
    function bar(){$('#selc').textContent=SEL.size+' of '+items.length+' selected';$('#seld').disabled=!SEL.size;$('#sela').textContent=SEL.size===items.length?'Clear':'Select all'}
    bar();
    $('#sela').onclick=function(){if(SEL.size===items.length)SEL.clear();else items.forEach(function(i){SEL.add(i.id)});document.querySelectorAll('.dsel').forEach(function(c,k){});vMenu()};
    $('#seld').onclick=function(){var n=SEL.size,ids=Array.from(SEL);
      confirmDel(n===items.length?'your WHOLE menu ('+n+' dishes)':n+' dish'+(n>1?'es':''),async function(){
        for(var i=0;i<ids.length;i+=100){must(await DB.sb.from('items').delete().in('id',ids.slice(i,i+100)).eq('restaurant_id',R.id))}
        SEL=null;await loadAll();vMenu();toast(n+' deleted','ok')})}};

  function importDlg(){
    modal('<h3>Upload your menu</h3><p class="hint" style="margin:8px 0 12px">Fill a spreadsheet with these columns, save it as CSV, and upload it. Dishes with the same name in the same category are updated; others are added.</p><div class="acts2" style="margin-bottom:12px"><button class="btn ghost sm" id="mtpl">Download template</button></div><div class="fld"><label for="mfile">CSV file</label><input id="mfile" type="file" accept=".csv,text/csv"></div><div id="mprev"></div><div class="acts2"><button class="btn" id="mgo" disabled>Import</button><button class="btn ghost" id="mcl">Close</button></div>');
    var rows=[];$('#mcl').onclick=close;
    $('#mtpl').onclick=function(){csv('dineos-menu-template.csv',[['Category','Dish','Description','Price','Vegetarian','GST %'],['Starters','Paneer Tikka','Smoky cottage cheese',220,'Yes',''],['Mains','Chicken Curry','House masala',260,'No',5]])};
    $('#mfile').onchange=function(e){var f=e.target.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){
      var T=parseCsv(String(rd.result)),pv=$('#mprev'),err=[];rows=[];
      if(T.length<2){pv.innerHTML='<p class="hint" style="color:var(--bad)">No dishes found.</p>';$('#mgo').disabled=true;return}
      var H=T[0].map(function(x){return x.trim().toLowerCase()});
      function col(){for(var k=0;k<arguments.length;k++){var ix=H.indexOf(arguments[k]);if(ix>=0)return ix}return -1}
      var cc=col('category'),cn=col('dish','name','item'),cd=col('description'),cp=col('price'),cv=col('vegetarian','veg'),cg=col('gst %','gst','gst%');
      if(cn<0||cp<0){pv.innerHTML='<p class="hint" style="color:var(--bad)">The first row must have the headings Dish and Price. Download the template to see.</p>';$('#mgo').disabled=true;return}
      T.slice(1).forEach(function(r,k){var n=(r[cn]||'').trim(),p=parseFloat(String(r[cp]||'').replace(/[₹,\s]/g,''));
        if(!n){return}if(!(p>=0)){err.push('Row '+(k+2)+': "'+n+'" has no valid price');return}
        var g=cg>=0&&String(r[cg]||'').trim()!==''?parseFloat(r[cg]):null;
        rows.push({category:cc>=0?(r[cc]||'').trim():'',name:n.slice(0,80),description:cd>=0?(r[cd]||'').trim().slice(0,200):'',price:p,veg:cv>=0?yes(r[cv]):true,gst:g})});
      if(rows.length>300){err.push('Too many rows ('+rows.length+'). Upload at most 300 at a time.')}
      pv.innerHTML='<p style="margin:10px 0"><b>'+rows.length+'</b> dishes ready'+(err.length?', <span style="color:var(--bad)">'+err.length+' skipped</span>':'')+'.</p>'+(err.length?'<ul class="hint" style="margin:0 0 10px 18px">'+err.slice(0,5).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'')+'<div class="hint" style="max-height:120px;overflow:auto;margin-bottom:12px">'+rows.slice(0,6).map(function(x){return esc((x.category||'No category')+' · '+x.name+' · ₹'+x.price)}).join('<br>')+(rows.length>6?'<br>…':'')+'</div>';
      $('#mgo').disabled=!rows.length||rows.length>300};rd.readAsText(f)};
    $('#mgo').onclick=function(){run($('#mgo'),async function(){var d=must(await DB.sb.rpc('menu_import',{p_rid:R.id,p_rows:rows}));close();toast('Added '+d.added+', updated '+d.updated+' dishes','ok');await loadAll();vMenu()})}}

  /* ---- Restaurant tab: review link, feedback, coupons ---- */
  var _r=vRest;
  vRest=function(){_r();if(role!=='owner')return;var v=document.querySelector('#view');if(!v||v.querySelector('#v16box'))return;
    var d=document.createElement('div');d.id='v16box';
    d.innerHTML='<div class="panel" style="padding:20px;margin-top:20px"><p class="eyebrow">Google review link</p><p class="hint" style="margin:8px 0 12px">Guests who rate you 4 or 5 stars see a "Rate us on Google" button that opens this link.</p><div class="fld"><label for="rvu">Link</label><input id="rvu" inputmode="url" placeholder="https://g.page/r/…" value="'+esc(R.review_url||'')+'"></div><button class="btn sm" id="rvs">Save link</button></div>'
     +'<div class="panel" style="padding:20px;margin-top:20px"><p class="eyebrow">Photo moments (Instagram)</p><p class="hint" style="margin:8px 0 12px">Guests can take a photo of their table, add a filter and your branded frame, and share it on Instagram. It is free marketing for you. Photos stay on the guest phone.</p><label class="chk"><input id="mmon" type="checkbox" '+(R.moments_on===false?'':'checked')+'>Let guests capture moments</label><div class="fld"><label for="mmh">Your Instagram name</label><input id="mmh" maxlength="40" placeholder="yourcafe" autocapitalize="none" value="'+esc(R.insta_handle||'')+'"><small class="hint">Without the @. It is printed on the photo so guests tag you.</small></div><div class="fld"><label for="mmt">Hashtags (optional)</label><input id="mmt" maxlength="120" placeholder="#yourcafe #pune #foodie" autocapitalize="none" value="'+esc(R.moment_tags||'')+'"><small class="hint">Up to 5. They are added to the caption.</small></div><button class="btn sm" id="mms">Save</button><p class="hint" id="mmst" style="margin-top:12px"></p></div>'
     +'<div class="panel" style="padding:20px;margin-top:20px"><p class="eyebrow">Guest music (Hindi playlist)</p><p class="hint" style="margin:8px 0 12px">Paste a Spotify or YouTube playlist link. Guests see a music button on your menu page and can play it on their own phone. Leave it empty to hide the button.</p><div class="fld"><label for="mus">Playlist link</label><input id="mus" inputmode="url" autocapitalize="none" placeholder="https://open.spotify.com/playlist/…" value="'+esc(R.music_url||'')+'"><small class="hint">In Spotify or YouTube, open the playlist, tap Share, then Copy link.</small></div><div class="fld"><label for="mussec">Play each song for</label><select id="mussec"><option value="30">30 seconds (main part)</option><option value="45">45 seconds (main part)</option><option value="60">60 seconds (main part)</option><option value="90">90 seconds (main part)</option><option value="0">Full song</option></select><small class="hint">Works with YouTube playlists. Guests can also switch to full songs. Spotify links play Spotify short previews.</small></div><button class="btn sm" id="muss">Save music</button><p class="hint" id="musm" style="margin-top:10px"></p></div>'
     +'<div class="panel" style="padding:20px;margin-top:20px"><div class="bar" style="margin:0 0 10px"><p class="eyebrow">Offers and coupons</p><button class="btn sm" id="cpn">New offer</button></div><div id="cpl"><p class="hint">Loading…</p></div></div>'
     +'<div class="panel" style="padding:20px;margin-top:20px"><p class="eyebrow">Guest feedback</p><div id="fbl"><p class="hint">Loading…</p></div></div>';
    v.appendChild(d);
    $('#rvs').onclick=function(){run($('#rvs'),async function(){var u=$('#rvu').value.trim();if(u&&!/^https:\/\/\S+$/.test(u))throw new Error('The link must start with https://');must(await DB.sb.from('restaurants').update({review_url:u||null}).eq('id',R.id));R.review_url=u||null;toast('Saved','ok')})};
    $('#mms').onclick=function(){run($('#mms'),async function(){var h=$('#mmh').value.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/[\/?].*$/,'').replace(/^@/,'');
      if(h&&!/^[A-Za-z0-9._]{1,30}$/.test(h))throw new Error('Instagram name: letters, numbers, dot and underscore only');
      var tg=($('#mmt').value.match(/[A-Za-z0-9_\u0900-\u0DFF]+/g)||[]).slice(0,5).map(function(x){return '#'+x}).join(' ');
      must(await DB.sb.from('restaurants').update({moments_on:$('#mmon').checked,insta_handle:h||null,moment_tags:tg||null}).eq('id',R.id));R.moments_on=$('#mmon').checked;R.insta_handle=h||null;R.moment_tags=tg||null;$('#mmh').value=h;$('#mmt').value=tg;toast('Saved','ok')})};
    DB.sb.rpc('moment_stats',{p_rid:R.id}).then(function(r){var e=$('#mmst');if(!e||r.error||!r.data)return;var d=r.data;e.textContent=d.total?d.total+' moments created ('+d.shared+' shared) · '+d.week+' this week':'No moments yet. They will show here.'},function(){});
    $('#mussec').value=String(R.music_secs===undefined||R.music_secs===null?45:R.music_secs);
    $('#muss').onclick=function(){run($('#muss'),async function(){var u=$('#mus').value.trim();if(u&&!/^https:\/\//.test(u))throw new Error('The link must start with https://');
      if(u&&!(window.DineosEmbed&&window.DineosEmbed(u)))throw new Error('Use a Spotify playlist or a YouTube video or playlist link');
      var ms=+$('#mussec').value;must(await DB.sb.from('restaurants').update({music_url:u||null,music_secs:ms}).eq('id',R.id));R.music_url=u||null;R.music_secs=ms;$('#musm').textContent=u?'Saved. Guests now see the music button.':'Music is off.';toast('Saved','ok')})};
    $('#cpn').onclick=function(){cpForm()};loadCoupons();loadFeedback()};
  async function loadCoupons(){var el=$('#cpl');if(!el)return;var r=await DB.sb.from('coupons').select('*').eq('restaurant_id',R.id).order('created_at',{ascending:false});if(!$('#cpl'))return;
    if(r.error){el.innerHTML='<p class="hint">Not available right now.</p>';return}
    var L=r.data||[];window.__cps=L;
    el.innerHTML=L.length?L.map(function(c){return '<div class="mrow" style="align-items:center"><span><b style="color:var(--gold-hi)">'+esc(c.code)+'</b> '+(c.active?'':'<span class="pill p-completed">off</span> ')+(c.public?'<span class="pill p-ready">shown to guests</span> ':'')+'<br><small class="hint">'+(c.kind==='percent'?c.value+'% off':'₹'+c.value+' off')+(c.min_order>0?' · min ₹'+c.min_order:'')+(c.max_discount?' · up to ₹'+c.max_discount:'')+' · used '+c.uses+(c.max_uses?'/'+c.max_uses:'')+'</small></span><button class="linkb" data-ce="'+c.id+'">Edit</button></div>'}).join(''):'<p class="hint">No offers yet. Make a code like WELCOME10 and guests can enter it at checkout.</p>';
    el.querySelectorAll('[data-ce]').forEach(function(b){b.onclick=function(){cpForm(L.find(function(x){return x.id===b.dataset.ce}))}})}
  function cpForm(c){c=c||{};var dd=c.days||[0,1,2,3,4,5,6];
    modal('<h3>'+(c.id?'Edit':'New')+' offer</h3><form id="cpf"><div class="row2"><div class="fld"><label for="cc">Code</label><input id="cc" required maxlength="20" style="text-transform:uppercase" placeholder="WELCOME10" value="'+esc(c.code||'')+'"></div><div class="fld"><label for="ct">Title shown to guests</label><input id="ct" maxlength="60" placeholder="10% off your first order" value="'+esc(c.title||'')+'"></div></div>'
     +'<div class="row2"><div class="fld"><label for="ck">Type</label><select id="ck"><option value="percent" '+(c.kind==='flat'?'':'selected')+'>Percent off</option><option value="flat" '+(c.kind==='flat'?'selected':'')+'>Flat ₹ off</option></select></div><div class="fld"><label for="cv">Value</label><input id="cv" type="number" min="1" step="0.5" required value="'+(c.value||'')+'"></div></div>'
     +'<div class="row2"><div class="fld"><label for="cm">Minimum order (₹)</label><input id="cm" type="number" min="0" value="'+(c.min_order||0)+'"></div><div class="fld"><label for="cx">Max discount (₹, optional)</label><input id="cx" type="number" min="0" value="'+(c.max_discount||'')+'"></div></div>'
     +'<div class="row2"><div class="fld"><label for="cs">Starts</label><input id="cs" type="date" value="'+(c.starts_on||'')+'"></div><div class="fld"><label for="ce">Ends</label><input id="ce" type="date" value="'+(c.ends_on||'')+'"></div></div>'
     +'<div class="row2"><div class="fld"><label for="cf1">From time</label><input id="cf1" type="time" value="'+(c.from_time?String(c.from_time).slice(0,5):'')+'"></div><div class="fld"><label for="ct1">To time</label><input id="ct1" type="time" value="'+(c.to_time?String(c.to_time).slice(0,5):'')+'"></div></div>'
     +'<div class="fld"><label>Days</label><div class="acts2">'+DAYS.map(function(n,k){return '<label class="chk" style="margin:0"><input type="checkbox" data-dy="'+k+'" '+(dd.indexOf(k)>=0?'checked':'')+'>'+n+'</label>'}).join('')+'</div></div>'
     +'<div class="fld"><label for="cu">Total uses allowed (blank = unlimited)</label><input id="cu" type="number" min="1" value="'+(c.max_uses||'')+'"></div>'
     +'<label class="chk"><input id="cpu" type="checkbox" '+(c.public?'checked':'')+'>Show this offer to guests on the menu</label><label class="chk"><input id="cac" type="checkbox" '+(c.id&&!c.active?'':'checked')+'>Active</label>'
     +'<button class="btn" type="submit" style="width:100%;margin-top:10px">Save offer</button>'+(c.id?'<button class="btn ghost" type="button" id="cdel" style="width:100%;margin-top:8px">Delete offer</button>':'')+'</form>');
    $('#cpf').onsubmit=function(e){e.preventDefault();run($('#cpf button'),async function(){
      var days=Array.prototype.map.call(document.querySelectorAll('[data-dy]:checked'),function(x){return +x.dataset.dy});if(!days.length)throw new Error('Pick at least one day');
      var k=$('#ck').value,v=+$('#cv').value;if(k==='percent'&&v>100)throw new Error('Percent cannot be more than 100');
      var row={restaurant_id:R.id,code:$('#cc').value.trim().toUpperCase(),title:$('#ct').value.trim()||null,kind:k,value:v,min_order:+$('#cm').value||0,max_discount:$('#cx').value?+$('#cx').value:null,starts_on:$('#cs').value||null,ends_on:$('#ce').value||null,from_time:$('#cf1').value||null,to_time:$('#ct1').value||null,days:days,max_uses:$('#cu').value?+$('#cu').value:null,public:$('#cpu').checked,active:$('#cac').checked};
      if(!/^[A-Z0-9]{3,20}$/.test(row.code))throw new Error('Code: 3 to 20 letters or numbers, no spaces');
      must(c.id?await DB.sb.from('coupons').update(row).eq('id',c.id):await DB.sb.from('coupons').insert(row));close();toast('Offer saved','ok');loadCoupons()})};
    if(c.id)$('#cdel').onclick=function(){run($('#cdel'),async function(){must(await DB.sb.from('coupons').delete().eq('id',c.id));close();toast('Deleted','ok');loadCoupons()})}}
  async function loadFeedback(){var el=$('#fbl');if(!el)return;var r=await DB.sb.rpc('list_feedback',{p_rid:R.id});if(!$('#fbl'))return;
    if(r.error||!r.data){el.innerHTML='<p class="hint">Not available right now.</p>';return}
    var d=r.data,rows=d.rows||[];
    el.innerHTML=d.count?'<p style="margin:6px 0 12px"><b style="font-size:1.6rem;color:var(--gold-hi)">'+(+d.avg).toFixed(1)+'</b> ★ <span class="hint">from '+d.count+' rating'+(d.count>1?'s':'')+'</span></p>'+rows.slice(0,15).map(function(x){return '<div class="irow" style="display:block"><b>'+'★'.repeat(x.rating)+'<span style="opacity:.3">'+'★'.repeat(5-x.rating)+'</span></b> <small class="hint">· order #'+(x.order_number||'')+' · '+new Date(x.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'})+'</small>'+(x.comment?'<br><span>'+esc(x.comment)+'</span>':'')+'</div>'}).join(''):'<p class="hint">No ratings yet. Guests are asked to rate once their order is ready.</p>'}
})();
