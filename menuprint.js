/* DINEOS designed print menu: 12 themes, editable dishes and photos */
(function(){
var $=function(s){return document.querySelector(s)};
var slug=new URLSearchParams(location.search).get('r')||'';
var M=null,R=null,UP=[];
var THEMES=[
 {id:'t1',name:'Vintage Trattoria',bg:'#f3ebdc',fg:'#7b2d26',ac:'#7b2d26',layout:'list',hero:2},
 {id:'t2',name:'Fire Feature',bg:'#241410',fg:'#fff',ac:'#e8541a',layout:'feat',hero:0},
 {id:'t3',name:'Night Poster',bg:'#1a1a1a',fg:'#f28c1e',ac:'#f28c1e',layout:'list',hero:4},
 {id:'t4',name:'Minimal White',bg:'#ffffff',fg:'#111',ac:'#d1495b',layout:'list',hero:0},
 {id:'t5',name:'Gold Luxe',bg:'#0b0b0b',fg:'#d4af37',ac:'#d4af37',layout:'single',hero:0},
 {id:'t6',name:'Chalkboard Cafe',bg:'#23312b',fg:'#f6e58d',ac:'#f6e58d',layout:'list',hero:0},
 {id:'t7',name:'Tropical Fresh',bg:'#f4fbef',fg:'#2e9e5b',ac:'#2e9e5b',layout:'cards',hero:3},
 {id:'t8',name:'Bakery Pastel',bg:'#fff0ee',fg:'#e75480',ac:'#e75480',layout:'list',hero:3},
 {id:'t9',name:'Royal Mughal',bg:'#4a0f16',fg:'#d9a441',ac:'#d9a441',layout:'list',hero:2},
 {id:'t10',name:'Street Food Pop',bg:'#ffd23f',fg:'#e63946',ac:'#e63946',layout:'three',hero:0},
 {id:'t11',name:'Modern Magazine',bg:'#f7f5f0',fg:'#ff5a36',ac:'#ff5a36',layout:'cards',hero:1},
 {id:'t12',name:'Coffee Kraft',bg:'#c9a67a',fg:'#3a2412',ac:'#5b3a1e',layout:'list',hero:2}
];
var SIZES={A4:{w:793,h:1122,fs:16},A3:{w:1122,h:1586,fs:22.6},A5:{w:559,h:793,fs:11.3}};
var S={theme:'t1',ac:'',acTouched:false,title:'',sub:'',tag:'',contact:'',size:'A4',price:true,desc:true,photo:true,veg:true,qr:false,
 catOrder:[],hideCat:{},hideItem:{},itemOrder:{},move:{},over:{},feat:[],H:[],dimg:{}};
var KEY='dineos-mp-'+slug,KUP='dineos-mp-img-'+slug;
function ld(){try{var x=JSON.parse(localStorage.getItem(KEY)||'null');if(x)for(var k in x)if(k in S)S[k]=x[k]}catch(e){}try{UP=JSON.parse(localStorage.getItem(KUP)||'[]')||[]}catch(e){UP=[]}}
function sv(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function svUp(){try{localStorage.setItem(KUP,JSON.stringify(UP))}catch(e){$('#msg').textContent='Phone storage is full, so that photo may not be remembered next time.'}}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return '₹'+Math.round(+n).toLocaleString('en-IN')}
function priceOf(i){var o=S.over[i.id];if(o&&o.price){var p=String(o.price).trim();return /^[0-9.,\s\/]+$/.test(p)?'₹'+p:p}
  var g=(i.options||[]).find(function(g){return g.type==='size'&&g.choices&&g.choices.length});
  if(g)return '₹'+g.choices.map(function(c){return Math.round(+c.price)}).join(' / ');return money(i.price)}
function nameOf(i){var o=S.over[i.id];return (o&&o.name)||i.name}
function descOf(i){var o=S.over[i.id];return (o&&o.desc!=null&&o.desc!=='')?o.desc:i.description}
var VINE='<svg viewBox="0 0 200 300" fill="none" stroke="var(--ac)" stroke-width="2.2" stroke-linecap="round"><path d="M15 295C40 210 130 190 112 105S165 25 192 8"/><path d="M60 235C40 225 30 205 36 190C56 192 66 212 60 235Z" fill="var(--ac)" fill-opacity=".18"/><path d="M118 170C140 168 158 150 158 130C136 130 118 148 118 170Z" fill="var(--ac)" fill-opacity=".18"/><path d="M112 105C92 100 80 82 84 66C104 70 116 86 112 105Z" fill="var(--ac)" fill-opacity=".18"/><path d="M150 62C172 66 190 52 192 34C170 34 152 46 150 62Z" fill="var(--ac)" fill-opacity=".18"/><path d="M70 205C80 190 100 186 106 196"/><path d="M142 98C152 84 170 86 174 98"/></svg>';
var WAVE='<svg viewBox="0 0 120 12" preserveAspectRatio="none"><path d="M0 6C20-3 30 15 50 6S90-3 120 6"/></svg>';
function theme(){return THEMES.find(function(t){return t.id===S.theme})||THEMES[0]}
function accent(){return S.ac||theme().ac}
function defs(){var T=S.theme,name=R.name||'Restaurant';
  return{title:name,sub:T==='t1'?(R.city||'Restaurant'):T==='t2'?'Fresh · Hot · Tasty':T==='t5'?'Fine dining':T==='t10'?'Hot & fresh':'Restaurant & Cafe',tag:R.quote||(T==='t3'?'Great food · Good vibes':'Fresh food, made with love'),
   contact:[R.phone,[R.address,R.city].filter(Boolean).join(', ')].filter(Boolean).join('  ·  ')}}
function val(k){return (S[k]||'').trim()||defs()[k]}

/* ---------- data model (arrangement) ---------- */
function model(all){var byCat={};M.items.forEach(function(i){if(i.available===false)return;var cid=S.move[i.id]||i.category_id;(byCat[cid]=byCat[cid]||[]).push(i)});
  var cats=(M.categories||[]).map(function(c,k){return{c:c,k:k}});
  cats.sort(function(a,b){var x=S.catOrder.indexOf(a.c.id),y=S.catOrder.indexOf(b.c.id);return (x<0?1000+a.k:x)-(y<0?1000+b.k:y)});
  return cats.map(function(o){var list=(byCat[o.c.id]||[]).map(function(i,k){return{i:i,k:k}}),io=S.itemOrder[o.c.id]||[];
    list.sort(function(a,b){var x=io.indexOf(a.i.id),y=io.indexOf(b.i.id);return (x<0?1000+a.k:x)-(y<0?1000+b.k:y)});
    var items=list.map(function(z){return z.i});
    return{c:o.c,hidden:!!S.hideCat[o.c.id],all:items,items:all?items:items.filter(function(i){return !S.hideItem[i.id]})}}).filter(function(x){return all||(!x.hidden&&x.items.length)})}
function visibleItems(){var out=[];model(false).forEach(function(x){out=out.concat(x.items)});return out}
function itemById(id){return M.items.find(function(i){return i.id===id})}
/* ---------- images ---------- */
function imgSrc(spec,fb){if(spec==='none')return '';if(!spec||spec==='auto')return fb||'';
  if(spec.indexOf('up:')===0)return UP[+spec.slice(3)]||fb||'';if(spec.indexOf('dish:')===0){var it=itemById(spec.slice(5));return (it&&it.image_url)||''}return spec}
function dishImg(i){return imgSrc(S.dimg[i.id],i.image_url)}
function pool(){return visibleItems().filter(function(i){return dishImg(i)})}
function headImg(k){var p=pool()[k];return imgSrc(S.H[k],p?dishImg(p):'')}
function feats(n){var ids=S.feat.filter(function(id){var it=itemById(id);return it&&it.available!==false&&!S.hideItem[id]}),out=ids.map(itemById);
  if(out.length<n){var rest=visibleItems().filter(function(i){return ids.indexOf(i.id)<0}).sort(function(a,b){return (dishImg(b)?2:0)+(b.popular?1:0)-((dishImg(a)?2:0)+(a.popular?1:0))});out=out.concat(rest.slice(0,n-out.length))}
  return out.slice(0,Math.max(n,ids.length>n?ids.length:n)).slice(0,n)}

/* ---------- rendering ---------- */
function itemHtml(i){var L=theme().layout,nm=esc(nameOf(i)),ds=S.desc&&descOf(i)?'<div class="ds">'+esc(descOf(i))+'</div>':'',pr=S.price?priceOf(i):'',vg=S.veg?'<span class="vd '+(i.veg?'':'nv')+'"></span>':'',h;
  if(L==='cards'){var im=S.photo?dishImg(i):'';h='<div class="itw card">'+(im?'<img class="ci" alt="" src="'+esc(im)+'">':'')+'<div class="cb"><div class="it">'+vg+'<span class="nm">'+nm+'</span></div>'+ds+(pr?'<div class="cp">'+pr+'</div>':'')+'</div></div>'}
  else h='<div class="itw"><div class="it">'+vg+'<span class="nm">'+nm+'</span>'+(pr?'<span class="ld"></span><span class="pr">'+pr+'</span>':'')+'</div>'+ds+'</div>';
  var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
function chHtml(c){var d=document.createElement('div');d.className='ch';d.innerHTML=S.theme==='t1'?WAVE+'<span>'+esc(c.name)+'</span>'+WAVE:'<span>'+esc(c.name)+'</span>';return d}
function qrImg(){if(!S.qr||!R.takeaway||!window.qrcode)return '';try{var u=location.origin+location.pathname.replace(/[^/]*$/,'')+'order.html?r='+encodeURIComponent(slug)+'&t=pickup',q=qrcode(0,'M');q.addData(u);q.make();return '<img class="qr" alt="QR" src="'+q.createDataURL(4,0)+'">'}catch(e){return ''}}
function footer(){var c=val('contact'),t=val('tag'),q=qrImg(),T=S.theme;
  var left=T==='t2'?'<span class="cta">Order now</span><span>'+esc(c)+'</span>':'<span>'+esc(c||t)+'</span>';
  return '<div class="ft"><div style="display:flex;gap:1em;align-items:center;flex-wrap:wrap;min-width:0">'+left+'</div><div style="display:flex;gap:.8em;align-items:center">'+q+'<span class="pw">DINEOS</span></div></div>'}
function mk(cls,html){var d=document.createElement('div');d.className=cls;d.innerHTML=html||'';return d}
function ttlHtml(n){var T=S.theme,name=val('title');
  if(n>0)return '<div class="ttl s">'+esc(name)+'</div>';
  if(T==='t2')return '<div class="ttl">'+esc(name)+'<em>Menu</em></div>';
  if(T==='t3'){var w=name.split(' '),last=w.pop();return '<div class="ttl">'+(w.length?esc(w.join(' '))+' <b>'+esc(last)+'</b>':'<b>'+esc(last)+'</b>')+'</div>'}
  return '<div class="ttl">'+esc(name)+'</div>'}
function newPage(n){var sz=SIZES[S.size],T=S.theme,th=theme(),p=document.createElement('section');p.className='pg '+T+' L-'+th.layout+(n>0?' p2':'');
  p.style.cssText='--pw:'+sz.w+'px;--ph:'+sz.h+'px;--fs:'+sz.fs+'px;--ac:'+accent();
  var dec='';
  if(T==='t1')dec='<div style="position:absolute;right:1.5em;top:1em;width:'+(n===0?11:0)+'em;opacity:.95">'+(n===0?VINE:'')+'</div>'+(n===0?'<div style="position:absolute;left:1em;top:1.2em;width:7em;transform:scaleX(-1) rotate(8deg);opacity:.9">'+VINE+'</div>':'')+'<div style="position:absolute;left:1em;bottom:3.4em;width:6em;transform:rotate(180deg) scaleX(-1);opacity:.55">'+VINE+'</div><div style="position:absolute;right:1em;bottom:3.4em;width:6em;transform:rotate(180deg);opacity:.55">'+VINE+'</div>';
  if(T==='t7')dec='<div style="position:absolute;left:-1em;top:-1em;width:9em;opacity:.8;transform:scaleX(-1)">'+VINE+'</div><div style="position:absolute;right:-1em;top:-1em;width:9em;opacity:.8">'+VINE+'</div>';
  p.innerHTML='<div class="dec">'+dec+'</div>';
  var hd=document.createElement('div');hd.className='hd';
  if(th.layout==='feat'){hd.innerHTML='<div class="sub">'+esc(val('sub'))+'</div>'+ttlHtml(n)}
  else{var heroN=n===0&&S.photo?th.hero:0,imgs=[];for(var k=0;k<heroN;k++){var s=headImg(k);if(s)imgs.push(s)}
    hd.innerHTML=(n===0?'<div class="sub">'+esc(val('sub'))+'</div>':'')+ttlHtml(n)+(imgs.length?'<div class="hero h'+imgs.length+'">'+imgs.map(function(s){return '<img class="ph" alt="" src="'+esc(s)+'">'}).join('')+'</div>':'')}
  p.appendChild(hd);
  if(th.layout==='feat'&&n===0){var fe=feats(3),LB=['Top Pick','Guest Favourite',"Chef's Special"],f=mk('feat','');
    fe.forEach(function(i,k){var im=S.photo?dishImg(i):'';f.appendChild(mk('fr','<div class="tx"><div class="lb">'+LB[k]+'</div><div class="nm">'+esc(nameOf(i))+'</div>'+(S.desc&&descOf(i)?'<div class="ds">'+esc(descOf(i))+'</div>':'')+(S.price?'<div class="pr">'+priceOf(i)+'</div>':'')+'</div>'+(S.photo?(im?'<img class="ph" alt="" src="'+esc(im)+'">':'<div class="ph ni">🍽</div>'):'')))});
    p.appendChild(f)}
  else{var cols=mk('cols',''),nc=th.layout==='single'?1:th.layout==='three'?3:2;for(var c=0;c<nc;c++)cols.appendChild(mk('col'));p.appendChild(cols)}
  if(T==='t3'&&n===0){var tg=val('tag');p.appendChild(mk('band','<b>'+esc(tg.length>34?'Taste the difference':tg)+'</b><span>'+esc(R.city||'')+'</span>'))}
  var ft=document.createElement('div');ft.innerHTML=footer();p.appendChild(ft.firstChild);return p}

function build(){if(!M)return;var paper=$('#paper');paper.innerHTML='';
  var cats=model(false),th=theme(),blocks=[];
  cats.forEach(function(x){var g=mk('grp','');g.appendChild(chHtml(x.c));x.items.slice(0,2).forEach(function(i){g.appendChild(itemHtml(i))});blocks.push(g);x.items.slice(2).forEach(function(i){blocks.push(itemHtml(i))})});
  var pn=0,pg,cols,ci;
  function start(){pg=newPage(pn);paper.appendChild(pg);cols=[].slice.call(pg.querySelectorAll('.cols .col'));ci=0;pn++;
    if(!cols.length){pg=newPage(pn);paper.appendChild(pg);cols=[].slice.call(pg.querySelectorAll('.cols .col'));ci=0;pn++}}
  start();
  blocks.forEach(function(b){cols[ci].appendChild(b);
    if(cols[ci].scrollHeight>cols[ci].clientHeight+1&&cols[ci].children.length>1){cols[ci].removeChild(b);ci++;if(ci>=cols.length){start()}cols[ci].appendChild(b)}});
  /* balance the last page */
  var last=paper.lastElementChild,lc=[].slice.call(last.querySelectorAll('.cols .col')),n=lc.length;
  if(n>1&&!lc[1].children.length){var all=[].slice.call(lc[0].children);
    if(all.length>n-1){var tot=lc[0].scrollHeight,lim=Math.ceil(tot/n)+10;lc[0].innerHTML='';lc.forEach(function(c){c.style.height=lim+'px'});var k=0;
      all.forEach(function(b){var col=lc[k];col.appendChild(b);if(col.scrollHeight>col.clientHeight+1&&col.children.length>1&&k<n-1){col.removeChild(b);k++;lc[k].appendChild(b)}})}}
  lc.forEach(function(c){c.style.height='auto';c.style.alignSelf='flex-start'});
  fit()}
function fit(){var sz=SIZES[S.size],paper=$('#paper'),wrap=$('#wrap'),avail=Math.min(window.innerWidth-28,760),s=Math.min(1,avail/sz.w);
  paper.style.transform='scale('+s+')';wrap.style.width=(sz.w*s)+'px';wrap.style.height=(paper.offsetHeight*s)+'px';
  var st=$('#pgsz');if(!st){st=document.createElement('style');st.id='pgsz';document.head.appendChild(st)}st.textContent='@page{size:'+S.size+';margin:0}'}

/* ---------- editor UI ---------- */
function thumb(src,cls){return src?'<img class="'+(cls||'')+'" alt="" src="'+esc(src)+'">':'<span class="noimg '+(cls||'')+'">+</span>'}
function themesUI(){$('#themes').innerHTML=THEMES.map(function(t){return '<button type="button" class="th'+(t.id===S.theme?' on':'')+'" data-t="'+t.id+'"><i style="background:'+t.bg+';color:'+t.fg+'"></i>'+t.name+'</button>'}).join('')}
function designUI(){$('#o-title').value=S.title;$('#o-sub').value=S.sub;$('#o-tag').value=S.tag;$('#o-contact').value=S.contact;$('#o-size').value=S.size;$('#o-ac').value=accent();
  ['price','desc','photo','veg','qr'].forEach(function(k){$('#o-'+k).checked=!!S[k]});
  var d=defs();$('#o-title').placeholder=d.title;$('#o-sub').placeholder=d.sub;$('#o-tag').placeholder=d.tag;$('#o-contact').placeholder=d.contact||'Phone / address'}
function dishesUI(){var h='<p class="note">Arrange what goes where. Use the arrows to move, tick to show or hide, ★ to feature a dish (used by Fire Feature), and ✎ to edit the name, price, description, category or photo for this printed menu only.</p>';
  var F=S.feat.map(itemById).filter(Boolean);
  h+='<div class="fbox"><b>Featured dishes</b> '+(F.length?F.map(function(i,k){return '<span class="fchip">'+esc(nameOf(i))+' <button data-fu="'+i.id+'">↑</button><button data-fx="'+i.id+'">×</button></span>'}).join(''):'<small>None chosen: the page picks popular dishes with photos. Tap ★ on a dish to choose.</small>')+'</div>';
  var ms=model(true),catList=(M.categories||[]);
  ms.forEach(function(x,ci){h+='<div class="cat'+(x.hidden?' off':'')+'"><div class="chd"><label><input type="checkbox" data-ch="'+x.c.id+'" '+(x.hidden?'':'checked')+'> <b>'+esc(x.c.name)+'</b></label><span><button data-cu="'+ci+'">↑</button><button data-cd="'+ci+'">↓</button></span></div>';
    x.all.forEach(function(i){var on=!S.hideItem[i.id],fav=S.feat.indexOf(i.id)>=0,op=S.open===i.id;
      h+='<div class="ir'+(on?'':' off')+'"><label class="ck"><input type="checkbox" data-ih="'+i.id+'" '+(on?'checked':'')+'></label><span class="nmx">'+esc(nameOf(i))+'<small>'+esc(priceOf(i))+'</small></span><span class="bs"><button class="'+(fav?'fav':'')+'" data-if="'+i.id+'" title="Feature">★</button><button data-iu="'+i.id+'" data-c="'+x.c.id+'">↑</button><button data-id="'+i.id+'" data-c="'+x.c.id+'">↓</button><button data-ie="'+i.id+'">✎</button></span></div>';
      if(op){var o=S.over[i.id]||{};h+='<div class="ied"><label>Name<input data-ov="name" data-i="'+i.id+'" value="'+esc(o.name||'')+'" placeholder="'+esc(i.name)+'"></label><label>Price<input data-ov="price" data-i="'+i.id+'" value="'+esc(o.price||'')+'" placeholder="'+esc(priceOf(i))+'"></label><label>Description<input data-ov="desc" data-i="'+i.id+'" value="'+esc(o.desc||'')+'" placeholder="'+esc(i.description||'')+'"></label><label>Category<select data-mv="'+i.id+'">'+catList.map(function(c){return '<option value="'+c.id+'"'+(c.id===x.c.id?' selected':'')+'>'+esc(c.name)+'</option>'}).join('')+'</select></label><div class="pb"><span>Photo</span><button data-ip="'+i.id+'">'+thumb(dishImg(i),'sm')+'</button><button data-ipn="'+i.id+'" class="lk">Remove photo</button></div></div>'}});
    h+='</div>'});
  h+='<p><button class="lk" id="reset">Reset arrangement</button></p>';$('#tp-dishes').innerHTML=h}
function photosUI(){var th=theme(),h='';
  if(th.hero>0){h+='<p class="note">Header photos for <b>'+th.name+'</b> ('+th.hero+'). Tap a photo to choose another one or upload your own.</p><div class="slots">';for(var k=0;k<th.hero;k++)h+='<button data-slot="'+k+'">'+thumb(headImg(k),'sl')+'<small>Photo '+(k+1)+'</small></button>';h+='</div>'}
  else h+='<p class="note"><b>'+th.name+'</b> has no header photos. Dish photos show on the featured rows and photo cards of other themes. Edit a single dish photo in "Arrange dishes" (✎).</p>';
  h+='<p class="note" style="margin-top:12px">My uploaded photos ('+UP.length+'/8). They stay on this phone only and are never uploaded.</p><div class="slots">'+UP.map(function(s,k){return '<span class="up"><img class="sl" alt="" src="'+s+'"><button data-udel="'+k+'">×</button></span>'}).join('')+(UP.length<8?'<button data-uadd="1"><span class="noimg sl">+</span><small>Add photo</small></button>':'')+'</div>';
  $('#tp-photos').innerHTML=h}
function allUI(){themesUI();designUI();dishesUI();photosUI()}
function again(full){sv();themesUI();if(full){dishesUI();photosUI();designUI()}build()}

/* photo picker */
function picker(cb){var o=document.createElement('div');o.className='mpv';var dishes=[],seen={};M.items.forEach(function(i){if(i.image_url&&!seen[i.image_url]){seen[i.image_url]=1;dishes.push(i)}});
  o.innerHTML='<div class="mpc"><div class="mph"><b>Choose a photo</b><button data-pc="1">Close</button></div><div class="mpg"><button data-pk="auto"><span class="noimg sl">A</span><small>Automatic</small></button><button data-pk="none"><span class="noimg sl">∅</span><small>No photo</small></button><button data-pu="1"><span class="noimg sl">+</span><small>Upload</small></button>'
   +UP.map(function(s,k){return '<button data-pk="up:'+k+'"><img class="sl" alt="" src="'+s+'"><small>Mine '+(k+1)+'</small></button>'}).join('')+dishes.map(function(i){return '<button data-pk="dish:'+i.id+'"><img class="sl" alt="" src="'+esc(i.image_url)+'"><small>'+esc(i.name.slice(0,14))+'</small></button>'}).join('')+'</div></div>';
  document.body.appendChild(o);
  o.addEventListener('click',function(e){var b=e.target.closest('button');if(!b&&e.target!==o)return;
    if(e.target===o||(b&&b.dataset.pc)){o.remove();return}
    if(b.dataset.pk){o.remove();cb(b.dataset.pk);return}
    if(b.dataset.pu){upload(function(idx){o.remove();cb('up:'+idx)})}})}
function upload(done){var f=$('#upfile');f.value='';f.onchange=function(){var file=f.files&&f.files[0];if(!file)return;var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){var m=800,r=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    var url=c.toDataURL('image/jpeg',.82);if(UP.length>=8)UP.shift();UP.push(url);svUp();done(UP.length-1)};im.onerror=function(){$('#msg').textContent='That file could not be read as a photo.'};im.src=rd.result};rd.readAsDataURL(file)};f.click()}

/* events */
function ids(arr,id,dir){var k=arr.indexOf(id);if(k<0)return arr;var j=k+dir;if(j<0||j>=arr.length)return arr;var t=arr[k];arr[k]=arr[j];arr[j]=t;return arr}
document.addEventListener('click',function(e){var t=e.target,b=t.closest&&t.closest('button');
  var th=t.closest&&t.closest('[data-t]');if(th){S.theme=th.dataset.t;if(!S.acTouched)S.ac='';again(true);return}
  var tab=t.closest&&t.closest('[data-tab]');if(tab){document.querySelectorAll('#tabs button').forEach(function(x){x.classList.toggle('on',x===tab)});['design','dishes','photos'].forEach(function(n){$('#tp-'+n).hidden=n!==tab.dataset.tab});return}
  if(!b||!M)return;var d=b.dataset;
  if(d.cu!=null||d.cd!=null){var cur=model(true).map(function(x){return x.c.id}),c=cur[+(d.cu!=null?d.cu:d.cd)];S.catOrder=ids(cur,c,d.cu!=null?-1:1);again(true);return}
  if(d.iu||d.id){var cid=d.c,mm=model(true).find(function(x){return x.c.id===cid}),arr=mm.all.map(function(i){return i.id});S.itemOrder[cid]=ids(arr,d.iu||d.id,d.iu?-1:1);again(true);return}
  if(d.if){var k=S.feat.indexOf(d.if);if(k>=0)S.feat.splice(k,1);else{if(S.feat.length>=6)S.feat.shift();S.feat.push(d.if)}again(true);return}
  if(d.fu){S.feat=ids(S.feat,d.fu,-1);again(true);return}if(d.fx){S.feat=S.feat.filter(function(x){return x!==d.fx});again(true);return}
  if(d.ie){S.open=S.open===d.ie?null:d.ie;dishesUI();return}
  if(d.ip){picker(function(spec){S.dimg[d.ip]=spec;again(true)});return}
  if(d.ipn){S.dimg[d.ipn]='none';again(true);return}
  if(d.slot!=null){picker(function(spec){S.H[+d.slot]=spec;again(true)});return}
  if(d.uadd){upload(function(){photosUI();again(false)});return}
  if(d.udel!=null){var k2=+d.udel;UP.splice(k2,1);Object.keys(S.dimg).forEach(function(i){if(S.dimg[i].indexOf('up:')===0){var n=+S.dimg[i].slice(3);S.dimg[i]=n===k2?'auto':n>k2?'up:'+(n-1):S.dimg[i]}});S.H=S.H.map(function(s){if(s&&s.indexOf('up:')===0){var n=+s.slice(3);return n===k2?'auto':n>k2?'up:'+(n-1):s}return s});svUp();again(true);return}
  if(b.id==='reset'){S.catOrder=[];S.hideCat={};S.hideItem={};S.itemOrder={};S.move={};S.over={};S.feat=[];S.dimg={};S.H=[];S.open=null;again(true)}});
document.addEventListener('change',function(e){var t=e.target;if(!M)return;
  if(t.dataset.ch){S.hideCat[t.dataset.ch]=!t.checked;again(true);return}
  if(t.dataset.ih){S.hideItem[t.dataset.ih]=!t.checked;again(true);return}
  if(t.dataset.mv){var it=itemById(t.dataset.mv);if(t.value===it.category_id)delete S.move[it.id];else S.move[it.id]=t.value;again(true)}});
document.addEventListener('input',function(e){var el=e.target,id=el.id||'';
  if(el.dataset&&el.dataset.ov){var o=S.over[el.dataset.i]=S.over[el.dataset.i]||{};o[el.dataset.ov]=el.value;sv();clearTimeout(window.__mpt);window.__mpt=setTimeout(build,350);return}
  if(id.indexOf('o-')!==0)return;var k=id.slice(2);
  if(el.type==='checkbox')S[k]=el.checked;else if(k==='ac'){S.ac=el.value;S.acTouched=true}else S[k]=el.value;
  sv();clearTimeout(window.__mpt);window.__mpt=setTimeout(function(){build();if(k==='size')designUI()},k==='title'||k==='sub'||k==='tag'||k==='contact'?350:0)});
$('#pr').onclick=function(){window.print()};
window.addEventListener('resize',function(){if(M)fit()});
ld();
async function init(){var msg=$('#msg');
  if(!slug){msg.textContent='Open this page from your console (Menu tab → Print designed menu).';return}
  if(!window.DB||!DB.sb){msg.textContent='Could not connect. Please try again.';return}
  var r=await DB.sb.rpc('get_menu',{p_slug:slug});if(r.error||!r.data){msg.textContent='Restaurant not found.';return}
  M=r.data;R=M.restaurant||{};if(!R.takeaway){$('#qrl').style.display='none';S.qr=false}
  if(!THEMES.some(function(t){return t.id===S.theme}))S.theme='t1';
  msg.textContent=M.items.length?'':'This restaurant has no dishes yet. Add dishes in the console first.';
  allUI();build();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){build()});setTimeout(build,1200)}
init();
})();
