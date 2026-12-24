/* DINEOS designed print menu: themes built from the restaurant's real dishes */
(function(){
var $=function(s){return document.querySelector(s)};
var slug=new URLSearchParams(location.search).get('r')||'';
var M=null,R=null;
var THEMES=[{id:'t1',name:'Vintage Trattoria',bg:'#f3ebdc',fg:'#7b2d26',ac:'#7b2d26'},{id:'t2',name:'Fire Feature',bg:'#241410',fg:'#fff',ac:'#e8541a'},{id:'t3',name:'Night Poster',bg:'#1a1a1a',fg:'#f28c1e',ac:'#f28c1e'}];
var SIZES={A4:{w:793,h:1122,fs:16},A3:{w:1122,h:1586,fs:22.6},A5:{w:559,h:793,fs:11.3}};
var S={theme:'t1',ac:'',acTouched:false,title:'',sub:'',tag:'',contact:'',size:'A4',price:true,desc:true,photo:true,veg:true,qr:false};
var KEY='dineos-mp-'+slug;
function ld(){try{var x=JSON.parse(localStorage.getItem(KEY)||'null');if(x)for(var k in x)if(k in S)S[k]=x[k]}catch(e){}}
function sv(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){return '₹'+Math.round(+n).toLocaleString('en-IN')}
function priceOf(i){var g=(i.options||[]).find(function(g){return g.type==='size'&&g.choices&&g.choices.length});
  if(g)return g.choices.map(function(c){return Math.round(+c.price)}).join(' / ').replace(/^/,'₹');return money(i.price)}
var VINE='<svg viewBox="0 0 200 300" fill="none" stroke="var(--ac)" stroke-width="2.2" stroke-linecap="round"><path d="M15 295C40 210 130 190 112 105S165 25 192 8"/><path d="M60 235C40 225 30 205 36 190C56 192 66 212 60 235Z" fill="var(--ac)" fill-opacity=".18"/><path d="M118 170C140 168 158 150 158 130C136 130 118 148 118 170Z" fill="var(--ac)" fill-opacity=".18"/><path d="M112 105C92 100 80 82 84 66C104 70 116 86 112 105Z" fill="var(--ac)" fill-opacity=".18"/><path d="M150 62C172 66 190 52 192 34C170 34 152 46 150 62Z" fill="var(--ac)" fill-opacity=".18"/><path d="M70 205C80 190 100 186 106 196"/><path d="M142 98C152 84 170 86 174 98"/></svg>';
var WAVE='<svg viewBox="0 0 120 12" preserveAspectRatio="none"><path d="M0 6C20-3 30 15 50 6S90-3 120 6"/></svg>';
function theme(){return THEMES.find(function(t){return t.id===S.theme})||THEMES[0]}
function accent(){return S.ac||theme().ac}
function defs(){var T=S.theme,name=R.name||'Restaurant';
  return{title:name,sub:T==='t1'?(R.city||'Restaurant'):T==='t2'?'Fresh · Hot · Tasty':'Restaurant & Cafe',tag:R.quote||(T==='t3'?'Great food · Good vibes':'Fresh food, made with love'),
   contact:[R.phone,[R.address,R.city].filter(Boolean).join(', ')].filter(Boolean).join('  ·  ')}}
function val(k){return (S[k]||'').trim()||defs()[k]}

function itemHtml(i){var h='<div class="itw"><div class="it">'+(S.veg?'<span class="vd '+(i.veg?'':'nv')+'"></span>':'')+'<span class="nm">'+esc(i.name)+'</span>'+(S.price?'<span class="ld"></span><span class="pr">'+priceOf(i)+'</span>':'')+'</div>'+(S.desc&&i.description?'<div class="ds">'+esc(i.description)+'</div>':'')+'</div>';
  var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
function chHtml(c){var d=document.createElement('div');d.className='ch';
  d.innerHTML=S.theme==='t1'?WAVE+'<span>'+esc(c.name)+'</span>'+WAVE:'<span>'+esc(c.name)+'</span>';return d}
function qrImg(){if(!S.qr||!R.takeaway||!window.qrcode)return '';try{var u=location.origin+location.pathname.replace(/[^/]*$/,'')+'order.html?r='+encodeURIComponent(slug)+'&t=pickup',q=qrcode(0,'M');q.addData(u);q.make();return '<img class="qr" alt="QR" src="'+q.createDataURL(4,0)+'">'}catch(e){return ''}}
function footer(first){var c=val('contact'),t=val('tag'),q=qrImg(),T=S.theme;
  var left=T==='t2'?'<span class="cta">Order now</span><span>'+esc(c)+'</span>':'<span>'+esc(c||t)+'</span>';
  return '<div class="ft"><div style="display:flex;gap:1em;align-items:center;flex-wrap:wrap;min-width:0">'+left+'</div><div style="display:flex;gap:.8em;align-items:center">'+q+'<span class="pw">DINEOS</span></div></div>'}

function mk(cls,html){var d=document.createElement('div');d.className=cls;d.innerHTML=html||'';return d}
function photos(){return M.items.filter(function(i){return i.image_url&&i.available!==false})}
function newPage(n,ctx){var sz=SIZES[S.size],T=S.theme,p=document.createElement('section');p.className='pg '+T+(n>0?' p2':'');
  p.style.cssText='--pw:'+sz.w+'px;--ph:'+sz.h+'px;--fs:'+sz.fs+'px;--ac:'+accent();
  var dec='<div class="dec">'+(T==='t1'?''+(n===0?'<div style="position:absolute;right:1.5em;top:1em;width:11em;opacity:.95">'+VINE+'</div>':'')+''+(n===0?"<div style=\"position:absolute;left:1em;top:1.2em;width:7em;transform:scaleX(-1) rotate(8deg);opacity:.9\">"+VINE+'</div>':'')+'<div style="position:absolute;left:1em;bottom:3.4em;width:6em;transform:rotate(180deg) scaleX(-1);opacity:.55">'+VINE+'</div><div style="position:absolute;right:1em;bottom:3.4em;width:6em;transform:rotate(180deg);opacity:.55">'+VINE+'</div>':'')+'</div>';
  p.innerHTML=dec;var hd=document.createElement('div');hd.className='hd';var ph=photos(),name=esc(val('title'));
  if(T==='t1'){hd.innerHTML=(n===0?'<div class="sub">'+esc(val('sub'))+'</div><div class="ttl">'+name+'</div>':'<div class="sub" style="font-size:1.1em">'+esc(val('title'))+'</div>')+(n===0&&S.photo&&ph.length?'<div class="hero">'+ph.slice(0,2).map(function(i){return '<img class="ph" alt="" src="'+esc(i.image_url)+'">'}).join('')+'</div>':'')}
  else if(T==='t2'){hd.innerHTML='<div class="sub">'+esc(val('sub'))+'</div><div class="ttl">'+name+'<em>Menu</em></div>'}
  else{var w=val('title').split(' '),last=w.pop();hd.innerHTML='<div class="sub">'+esc(val('sub'))+'</div><div class="ttl">'+(w.length?esc(w.join(' '))+' <b>'+esc(last)+'</b>':'<b>'+esc(last)+'</b>')+'</div>'+(n===0&&S.photo&&ph.length?'<div class="collage">'+ph.slice(0,4).map(function(i){return '<img class="ph" alt="" src="'+esc(i.image_url)+'">'}).join('')+'</div>':'')}
  p.appendChild(hd);
  if(T==='t2'&&n===0){var fe=M.items.filter(function(i){return i.available!==false}).sort(function(a,b){return (b.image_url?2:0)+(b.popular?1:0)-((a.image_url?2:0)+(a.popular?1:0))}).slice(0,3),LB=['Top Pick','Guest Favourite',"Chef's Special"],f=mk('feat','');
    fe.forEach(function(i,k){f.appendChild(mk('fr','<div class="tx"><div class="lb">'+LB[k]+'</div><div class="nm">'+esc(i.name)+'</div>'+(S.desc&&i.description?'<div class="ds">'+esc(i.description)+'</div>':'')+(S.price?'<div class="pr">'+priceOf(i)+'</div>':'')+'</div>'+(S.photo?(i.image_url?'<img class="ph" alt="" src="'+esc(i.image_url)+'">':'<div class="ph ni">🍽</div>'):'')))});
    p.appendChild(f)}
  else{var cols=mk('cols','');cols.appendChild(mk('col'));cols.appendChild(mk('col'));p.appendChild(cols)}
  if(T==='t3'&&n===0){var tg=val('tag');p.appendChild(mk('band','<b>'+esc(tg.length>34?'Taste the difference':tg)+'</b><span>'+esc(R.city||'')+'</span>'))}
  var ft=document.createElement('div');ft.innerHTML=footer(n===0);p.appendChild(ft.firstChild);return p}

function build(){if(!M)return;var paper=$('#paper');paper.innerHTML='';
  var cats=M.categories.map(function(c){return{c:c,items:M.items.filter(function(i){return i.category_id===c.id&&i.available!==false})}}).filter(function(x){return x.items.length});
  var blocks=[];cats.forEach(function(x){var g=mk('grp','');g.appendChild(chHtml(x.c));x.items.slice(0,2).forEach(function(i){g.appendChild(itemHtml(i))});blocks.push(g);x.items.slice(2).forEach(function(i){blocks.push(itemHtml(i))})});
  var ctx={},pn=0,pg,cols,ci;
  function start(){pg=newPage(pn,ctx);paper.appendChild(pg);cols=[].slice.call(pg.querySelectorAll('.cols .col'));ci=0;pn++;
    if(!cols.length){/* first t2 page is the feature page; menu starts on the next page */ pg=newPage(pn,{});paper.appendChild(pg);cols=[].slice.call(pg.querySelectorAll('.cols .col'));ci=0;pn++}}
  start();
  blocks.forEach(function(b){cols[ci].appendChild(b);
    if(cols[ci].scrollHeight>cols[ci].clientHeight+1&&cols[ci].children.length>1){cols[ci].removeChild(b);ci++;if(ci>=cols.length){start()}cols[ci].appendChild(b)}});
  var last=paper.lastElementChild,lc=[].slice.call(last.querySelectorAll('.cols .col'));
  if(lc.length===2&&!lc[1].children.length){var all=[].slice.call(lc[0].children),tot=lc[0].scrollHeight,lim=Math.ceil(tot/2)+8;
    if(all.length>1){lc[0].innerHTML='';lc[0].style.height=lim+'px';lc[1].style.height=lim+'px';var k=0;all.forEach(function(b){var col=lc[k];col.appendChild(b);if(col.scrollHeight>col.clientHeight+1&&col.children.length>1&&k===0){col.removeChild(b);k=1;lc[1].appendChild(b)}});
      var mh=Math.max(lc[0].scrollHeight,lc[1].scrollHeight);lc[0].style.height='';lc[1].style.height=''}}
  lc.forEach(function(c){c.style.height='auto';c.style.alignSelf='flex-start'});
  fit()}
function fit(){var sz=SIZES[S.size],paper=$('#paper'),wrap=$('#wrap'),avail=Math.min(window.innerWidth-28,760),s=Math.min(1,avail/sz.w);
  paper.style.transform='scale('+s+')';wrap.style.width=(sz.w*s)+'px';wrap.style.height=(paper.offsetHeight*s)+'px';
  var st=$('#pgsz');if(!st){st=document.createElement('style');st.id='pgsz';document.head.appendChild(st)}st.textContent='@page{size:'+S.size+';margin:0}'}

function ui(){var th=$('#themes');th.innerHTML=THEMES.map(function(t){return '<button type="button" class="th'+(t.id===S.theme?' on':'')+'" data-t="'+t.id+'"><i style="background:'+t.bg+';color:'+t.fg+'"></i>'+t.name+'</button>'}).join('');
  $('#o-title').value=S.title;$('#o-sub').value=S.sub;$('#o-tag').value=S.tag;$('#o-contact').value=S.contact;$('#o-size').value=S.size;$('#o-ac').value=accent();
  ['price','desc','photo','veg','qr'].forEach(function(k){$('#o-'+k).checked=!!S[k]});
  var d=defs();$('#o-title').placeholder=d.title;$('#o-sub').placeholder=d.sub;$('#o-tag').placeholder=d.tag;$('#o-contact').placeholder=d.contact||'Phone / address'}
function again(){sv();ui();build()}
document.addEventListener('click',function(e){var b=e.target.closest('[data-t]');if(b){S.theme=b.dataset.t;if(!S.acTouched)S.ac='';again()}});
document.addEventListener('input',function(e){var id=e.target.id||'';if(id.indexOf('o-')!==0)return;var k=id.slice(2),el=e.target;
  if(el.type==='checkbox')S[k]=el.checked;else if(k==='ac'){S.ac=el.value;S.acTouched=true}else S[k]=el.value;
  sv();clearTimeout(window.__mpt);window.__mpt=setTimeout(function(){build();if(k==='size'||k==='ac')ui()},k==='title'||k==='sub'||k==='tag'||k==='contact'?350:0)});
$('#pr').onclick=function(){window.print()};
window.addEventListener('resize',function(){if(M)fit()});
ld();
async function init(){var msg=$('#msg');
  if(!slug){msg.textContent='Open this page from your console (Menu tab → Print designed menu).';return}
  if(!window.DB||!DB.sb){msg.textContent='Could not connect. Please try again.';return}
  var r=await DB.sb.rpc('get_menu',{p_slug:slug});if(r.error||!r.data){msg.textContent='Restaurant not found.';return}
  M=r.data;R=M.restaurant||{};if(!R.takeaway){$('#qrl').style.display='none';S.qr=false}
  msg.textContent=M.items.length?'':'This restaurant has no dishes yet. Add dishes in the console first.';
  ui();build();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){build()});setTimeout(build,1200)}
init();
})();
