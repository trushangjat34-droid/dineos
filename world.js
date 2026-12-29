/* DINEOS v51 guest "world" layer: a different entrance for every theme, a clear how-to-order guide, a gentle nudge to finish ordering,
   a themed fly-to-cart, and a "save this menu to your phone" card after an order so guests come back.
   Light by design: short one-off animations, no always-running loops, no changes to ordering logic. */
(function(){
var root=document.getElementById('root');if(!root)return;
var L=(document.documentElement.lang||'en').slice(0,2);function lg(){var l=(document.documentElement.lang||'en').slice(0,2);return l==='hi'||l==='gu'?l:'en'}
var T={
 welcome:{en:'Welcome',hi:'स्वागत है',gu:'સ્વાગત છે'},
 how:{en:'How to order',hi:'ऑर्डर कैसे करें',gu:'ઓર્ડર કેવી રીતે કરવો'},
 s1:{en:'Tap <b>Add</b> on the dishes you like',hi:'पसंद के डिश पर <b>जोड़ें</b> दबाएं',gu:'ગમતી વાનગી પર <b>ઉમેરો</b> દબાવો'},
 s2:{en:'Tap <b>View cart</b> at the bottom',hi:'नीचे <b>कार्ट देखें</b> दबाएं',gu:'નીચે <b>કાર્ટ જુઓ</b> દબાવો'},
 s3:{en:'Press <b>Place order</b> and we start cooking',hi:'<b>ऑर्डर दें</b> दबाएं, हम बनाना शुरू करेंगे',gu:'<b>ઓર્ડર આપો</b> દબાવો, અમે બનાવવાનું શરૂ કરીશું'},
 got:{en:'Got it',hi:'समझ गया',gu:'સમજાયું'},
 nudge:{en:'Ready? Tap here to order',hi:'तैयार? ऑर्डर के लिए यहां दबाएं',gu:'તૈયાર? ઓર્ડર માટે અહીં દબાવો'},
 back:{en:'Welcome back! Good to see you again',hi:'वापसी पर स्वागत! आपको फिर देखकर अच्छा लगा',gu:'ફરી સ્વાગત! તમને ફરી જોઈને આનંદ થયો'},
 svT:{en:'Order faster next time',hi:'अगली बार तेज़ ऑर्डर करें',gu:'આગલી વખતે ઝડપી ઓર્ડર કરો'},
 svD:{en:'Save this menu on your phone. One tap and you are back here.',hi:'यह मेन्यू अपने फ़ोन में सेव करें। एक टैप में वापस यहीं।',gu:'આ મેનુ તમારા ફોનમાં સેવ કરો. એક ટેપમાં અહીં પાછા.'},
 svB:{en:'Save to phone',hi:'फ़ोन में सेव करें',gu:'ફોનમાં સેવ કરો'},
 svI:{en:'On iPhone: tap the Share button, then “Add to Home Screen”.',hi:'iPhone में: Share बटन दबाएं, फिर “Add to Home Screen”।',gu:'iPhone માં: Share બટન દબાવો, પછી “Add to Home Screen”.'},
 svA:{en:'In your browser menu choose “Add to Home screen”.',hi:'ब्राउज़र मेन्यू में “Add to Home screen” चुनें।',gu:'બ્રાઉઝર મેનુમાં “Add to Home screen” પસંદ કરો.'},
 no:{en:'Not now',hi:'अभी नहीं',gu:'હમણાં નહીં'}};
function t(k){return (T[k]||{})[lg()]||(T[k]||{}).en||''}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function reduced(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches}
function day(){return new Date().toISOString().slice(0,10)}
function M(){return window.__V43&&window.__V43.M}
function slug(){var m=M();return m&&m.restaurant&&(m.restaurant.slug||m.restaurant.id)||new URLSearchParams(location.search).get('r')||'x'}
function themeOf(R){var B=R&&R.brand,id=B&&B.theme,def=null;if(id==='custom')def=B.custom;else if(id)def=BrandLib.themeById(id);return {id:id&&id!=='custom'?id:(id==='custom'?'custom':'plain'),def:def||{bg:'#0e0d0b',card:'#1a1815',text:'#efe7d6',accent:'#d9b46a'},fun:(def&&def.fun)||''}}
function chars(x){try{return Array.from(x)}catch(e){return x.split('')}}

/* ---------- 1. themed entrance ---------- */
function stage(id){var h='',i,r;
 function rn(a,b){return Math.round(a+Math.random()*(b-a))}
 
 if(id==='cafe')h='<div class="cp"><i></i><b></b></div><u class="s1"></u><u class="s2"></u><u class="s3"></u>';
 if(id==='green')for(i=0;i<8;i++)h+='<em class="lf" style="--x:'+(i%2?rn(60,92):rn(4,36))+'%;--y:'+rn(10,86)+'%;--d:'+(i*.12)+'s;--r:'+rn(-50,50)+'deg"></em>';
 if(id==='maroon')h='<div class="dr l"></div><div class="dr r"></div><span class="gl"></span>';
 if(id==='street'){h='<div class="rl"></div>';for(i=0;i<3;i++)h+='<u class="s'+(i+1)+'"></u>'}
 if(id==='ocean'){h='<div class="wv"></div>';for(i=0;i<9;i++)h+='<em class="bb" style="--x:'+rn(5,92)+'%;--s:'+rn(8,22)+'px;--d:'+(i*.18)+'s"></em>'}
 if(id==='midnight')h='<div class="spt"></div>';
 
 
 if(id==='pastel'){var cl=['#ff7aa8','#ffd36b','#7fe0c8','#9ab8ff','#c49bff'];for(i=0;i<26;i++)h+='<em class="sp" style="--x:'+rn(2,96)+'%;--c:'+cl[i%5]+';--d:'+(Math.random()*.7).toFixed(2)+'s;--r:'+rn(-80,80)+'deg"></em>'}
 if(id==='chalk'){for(i=0;i<12;i++)h+='<em class="dt" style="--x:'+rn(20,80)+'%;--y:'+rn(40,70)+'%;--d:'+(Math.random()*.8).toFixed(2)+'s"></em>'}
 if(id==='diner'){h='<div class="ck l"></div><div class="ck r"></div>'}
 return h}
function entrance(R,id){
 try{var th=themeOf(R),key='dineos-in-'+id;if(g(key)===day())return;s(key,day());
  var d=th.def,el=document.createElement('div');el.className='w51 w51-'+th.id+(R.logo?'':' nl');el.setAttribute('role','presentation');
  el.style.cssText='--b:'+d.bg+';--c:'+d.card+';--t:'+d.text+';--a:'+d.accent;
  el.innerHTML='<div class="w51s">'+stage(th.id)+'</div><div class="w51c">'+(R.logo?'<img'+(R.logo_badge?' class="badge"':'')+' src="'+esc(R.logo)+'" alt="" onerror="this.remove()">':'')+'<b>'+esc(R.name)+'</b><small>'+esc(t('welcome'))+'</small></div>';
  document.body.appendChild(el);var done=false;function end(){if(done)return;done=true;el.classList.add('out');setTimeout(function(){el.remove()},380)}
  el.addEventListener('click',end);setTimeout(end,reduced()?900:2600)}catch(e){}}
window.__v51in=entrance;

/* ---------- 2. how to order (first visit only) ---------- */
function howCard(){
 if(g('dineos-how')==='1'||document.getElementById('w51how'))return;
 var pane=document.getElementById('pane');if(!pane||!document.querySelector('[data-a],[data-opt]'))return;
 if(document.querySelector('.cbar'))return;
 var d=document.createElement('div');d.id='w51how';d.className='w51how';
 d.innerHTML='<p>'+esc(t('how'))+'</p><ol><li><i>1</i><em>'+t('s1')+'</em></li><li><i>2</i><em>'+t('s2')+'</em></li><li><i>3</i><em>'+t('s3')+'</em></li></ol><button type="button">'+esc(t('got'))+'</button>';
 d.querySelector('button').onclick=function(){s('dineos-how','1');d.remove()};
 pane.parentNode.insertBefore(d,pane)}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-a]');if(!b)return;s('dineos-how','1');var h=document.getElementById('w51how');if(h)h.remove();fly(b)},true);

/* ---------- 3. themed fly-to-cart ---------- */
function fly(btn){try{if(reduced())return;var m=M(),R=m&&m.restaurant,th=themeOf(R),row=btn.closest('.dish')||btn.parentNode,img=row&&row.querySelector('img'),a=btn.getBoundingClientRect(),el=document.createElement('i');
 el.className='w51fly';
 if(img&&img.src)el.innerHTML='<img src="'+esc(img.src)+'" alt="">';else{var f=chars(th.fun||'🍽️');el.textContent=f[0]}
 el.style.left=(a.left+a.width/2-20)+'px';el.style.top=(a.top+a.height/2-20)+'px';document.body.appendChild(el);
 var dx=window.innerWidth/2-(a.left+a.width/2),dy=window.innerHeight-56-(a.top+a.height/2);
 var an=el.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*.5+'px,'+(dy*.5-70)+'px) scale(.9)',opacity:1,offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale(.25)',opacity:.1}],{duration:650,easing:'cubic-bezier(.4,.1,.3,1)'});
 an.onfinish=function(){el.remove();var cb=document.querySelector('.cbar .btn');if(cb&&cb.animate)cb.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:320})};
 setTimeout(function(){el.remove()},900)}catch(e){}}

/* ---------- 4. nudge to finish the order ---------- */
var last=Date.now();['pointerdown','scroll','keydown'].forEach(function(ev){window.addEventListener(ev,function(){last=Date.now();var n=document.querySelector('.cbar .btn.w51n');if(n)n.classList.remove('w51n');var tp=document.getElementById('w51tip');if(tp)tp.remove()},{passive:true,capture:true})});
setInterval(function(){try{var b=document.querySelector('.cbar .btn');if(!b||document.hidden||Date.now()-last<9000||b.classList.contains('w51n')||document.querySelector('.sheet'))return;
 b.classList.add('w51n');if(!document.getElementById('w51tip')){var tp=document.createElement('div');tp.id='w51tip';tp.className='w51tip';tp.textContent=t('nudge')+' ↓';b.closest('.cbar').appendChild(tp)}}catch(e){}},2000);

/* ---------- 5. welcome back + save to phone ---------- */
var vk=null;
function visits(){var sl=slug(),k='dineos-vis-'+sl,n=parseInt(g(k)||'0',10)||0;if(sessionStorage.getItem('w51v-'+sl)!=='1'){try{sessionStorage.setItem('w51v-'+sl,'1')}catch(e){}n++;s(k,String(n));vk=n}else vk=n;return vk}
function welcomeBack(){try{if(sessionStorage.getItem('w51wb'))return;var n=visits();if(n<2||!g('dineos-usual-'+slug()))return;sessionStorage.setItem('w51wb','1');
 var p=document.createElement('div');p.className='w51wb';p.textContent='👋 '+t('back');document.body.appendChild(p);setTimeout(function(){p.classList.add('out');setTimeout(function(){p.remove()},400)},3800)}catch(e){}}
var dip=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dip=e});
function standalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone}
function saveCard(){
 if(standalone()||g('dineos-save')==='1'||document.getElementById('w51save'))return;var gm=document.getElementById('gm');if(!gm)return;
 var ios=/iphone|ipad|ipod/i.test(navigator.userAgent),d=document.createElement('div');d.id='w51save';d.className='w51save';
 d.innerHTML='<b>'+esc(t('svT'))+'</b><p>'+esc(t('svD'))+'</p><div class="w51sa"><button type="button" class="btn sm">'+esc(t('svB'))+'</button><button type="button" class="ghost">'+esc(t('no'))+'</button></div><small></small>';
 gm.parentNode.insertBefore(d,gm);
 d.querySelector('.btn').onclick=function(){if(dip){dip.prompt();dip.userChoice&&dip.userChoice.then(function(){s('dineos-save','1');d.remove()})}else{d.querySelector('small').textContent=ios?t('svI'):t('svA')}};
 d.querySelector('.ghost').onclick=function(){s('dineos-save','1');d.remove()}}

var tick=0;new MutationObserver(function(){if(tick)return;tick=1;requestAnimationFrame(function(){tick=0;try{howCard();saveCard()}catch(e){}})}).observe(root,{childList:true,subtree:true});
setTimeout(welcomeBack,3200);
})();
