/* v43 guest extras: stamp card, order your usual, pairs well with, steam, photo viewer */
(function(){
var root=document.getElementById('root');if(!root)return;
var qs=new URLSearchParams(location.search),slug=qs.get('r')||'';
function V(){return window.__V43}
function M(){var v=V();return v&&v.M}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lg(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
var lang=function(){var l=(document.documentElement.lang||'en').slice(0,2);return l==='hi'||l==='gu'?l:'en'};
var T={
 stampT:{en:'Your stamp card',hi:'आपका स्टैम्प कार्ड',gu:'તમારું સ્ટેમ્પ કાર્ડ'},
 stampN:{en:'more order(s) for a free treat',hi:'और ऑर्डर पर मुफ़्त ट्रीट',gu:'વધુ ઓર્ડરે ફ્રી ટ્રીટ'},
 stampF:{en:'Card full! Show this to our staff for your free treat.',hi:'कार्ड पूरा! मुफ़्त ट्रीट के लिए स्टाफ को दिखाएँ।',gu:'કાર્ડ પૂરું! ફ્રી ટ્રીટ માટે સ્ટાફને બતાવો.'},
 usualT:{en:'Order your usual',hi:'अपना पिछला ऑर्डर दोहराएँ',gu:'તમારો અગાઉનો ઓર્ડર ફરી કરો'},
 usualB:{en:'Add all',hi:'सब जोड़ें',gu:'બધું ઉમેરો'},
 pairT:{en:'Pairs well with',hi:'इसके साथ अच्छा लगेगा',gu:'આની સાથે સરસ લાગશે'},
 add:{en:'Add',hi:'जोड़ें',gu:'ઉમેરો'},close:{en:'Close',hi:'बंद करें',gu:'બંધ કરો'}
};
function t(k){return T[k][lang()]}
var TOTAL=6;function RR(){var m=M();return m&&m.restaurant||{}}function tot(){var g=parseInt(RR().stamps_goal,10);return g>=3&&g<=12?g:6}
/* ---- stamp card (opt-in per restaurant: brand.stamps, or ?stamps=1 to preview on this phone) ---- */
function stampsOn(){var m=M();if(!m)return false;var b=m.restaurant&&m.restaurant.brand;if(m.restaurant&&m.restaurant.stamps_locked)return false;return !!(m.restaurant&&m.restaurant.stamps_on)||!!(b&&b.stamps)||lg('dineos-stamps-preview')==='1'}
if(qs.get('stamps')==='1')lg('dineos-stamps-preview','1');if(qs.get('stamps')==='0')lg('dineos-stamps-preview','0');
function stampCount(){return parseInt(lg('dineos-stamps-'+slug)||'0',10)||0}
function stampHtml(){var TOTAL=tot(),n=stampCount(),f=n>0&&n%TOTAL===0,k=f?TOTAL:n%TOTAL,cups='';
 for(var i=0;i<TOTAL;i++)cups+='<i class="'+(i<k?'on':'')+(i===k-1&&window.__v43new?' pop':'')+'"><svg viewBox="0 0 24 24"><path d="M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8z" fill="currentColor"/><path d="M16 9h2.5a2.5 2.5 0 0 1 0 5H16" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 21h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></i>';
 return '<div class="v43stamp"><p class="eyebrow">'+t('stampT')+'</p><div class="v43cups">'+cups+'</div><small>'+(f?(RR().stamps_reward?esc(RR().stamps_reward)+' — ':'')+t('stampF'):(TOTAL-k)+' '+t('stampN'))+'</small></div>'}
/* ---- usual ---- */
function usualLines(){try{var a=JSON.parse(lg('dineos-usual-'+slug)||'null');var m=M();if(!a||!a.length||!m)return null;
  var ok=a.every(function(l){return m.items.some(function(i){return i.id===l.id})});return ok?a:null}catch(e){return null}}
function usualHtml(){var a=usualLines(),m=M();if(!a)return '';var by=function(id){return m.items.find(function(i){return i.id===id})};
 var names=a.map(function(l){return esc(by(l.id).name)+(l.qty>1?' ×'+l.qty:'')}).join(', ');
 return '<div class="v43usual"><div><p class="eyebrow">'+t('usualT')+'</p><span>'+names+'</span></div><button type="button" class="btn sm" data-v43u="1">'+t('usualB')+'</button></div>'}
window.addEventListener('dineos:placed',function(e){var l=e.detail&&e.detail.lines;if(!l||!l.length)return;lg('dineos-usual-'+slug,JSON.stringify(l));
 lg('dineos-stamps-'+slug,String(stampCount()+1));window.__v43new=1;setTimeout(function(){window.__v43new=0},4000)});
/* ---- pairs ---- */
var DR=/drink|beverage|coffee|tea|chai|shake|juice|lassi|cold|mocktail|soda|brew/i,DS=/dessert|sweet|ice|cake|brownie|kulfi/i,SD=/side|starter|snack|fries|bread|naan|roti/i;
function pairs(){var v=V(),m=M();if(!v||!m)return [];var cart=v.cart,ids={},cats={};
 Object.keys(cart).forEach(function(k){ids[k.split('|')[0]]=1});
 var cn={};(m.categories||[]).forEach(function(c){cn[c.id]=c.name});
 var inCart=m.items.filter(function(i){return ids[i.id]});if(!inCart.length)return [];
 function has(re){return inCart.some(function(i){return re.test((cn[i.category_id]||'')+' '+i.name)})}
 var want=!has(DR)?DR:!has(DS)?DS:SD;
 var c=m.items.filter(function(i){return !ids[i.id]&&!(i.options&&i.options.length)&&i.available!==false&&want.test((cn[i.category_id]||'')+' '+i.name)});
 c.sort(function(a,b){return (b.popular?1:0)-(a.popular?1:0)});return c.slice(0,3)}
function pairHtml(){var p=pairs();if(!p.length)return '';var f=function(n){return '₹'+Math.round(+n).toLocaleString('en-IN')};
 return '<div class="v43pair"><p class="eyebrow">'+t('pairT')+'</p><div>'+p.map(function(i){return '<button type="button" data-v43p="'+esc(i.id)+'"><b>'+esc(i.name)+'</b><small>'+f(i.price)+' · + '+t('add')+'</small></button>'}).join('')+'</div></div>'}
/* ---- steam + sparkle ---- */
var HOT=/chai|tea|coffee|latte|cappuccino|espresso|soup|hot |cocoa|chocolate|maggi|momo|noodle|biryani|pizza|burger|dal|paneer|curry/i,SW=/gulab|jamun|ice cream|brownie|cake|kulfi|dessert|rasmalai|rasgulla|halwa|sundae/i;
function fx(){var m=M();if(!m)return;root.querySelectorAll('#list .dish').forEach(function(d){if(d.dataset.v43)return;var h=d.querySelector('h5');if(!h)return;
  var nm=(h.textContent||'').trim(),it=m.items.find(function(i){return nm.indexOf(i.name)>-1});if(!it)return;d.dataset.v43='1';
  var hasImg=!!d.querySelector(':scope > img');
  if(/iced|cold|shake|lassi|juice/i.test(it.name))return;
  if(SW.test(it.name)){d.insertAdjacentHTML('beforeend','<span class="v43spk'+(hasImg?' im':'')+'" aria-hidden="true"><i></i><i></i><i></i></span>')}
  else if(HOT.test(it.name)){d.insertAdjacentHTML('beforeend','<span class="v43st'+(hasImg?' im':'')+'" aria-hidden="true"><i></i><i></i><i></i></span>')}})}
/* ---- photo viewer ---- */
function viewer(img){var m=M(),src=img.getAttribute('src'),it=m.items.find(function(i){return i.image_url===src});if(!it)return;
 var o=document.createElement('div');o.className='v43vw';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
 var opt=it.options&&it.options.length;
 o.innerHTML='<div class="v43bk" style="background-image:url(\''+esc(src)+'\')"></div><div class="v43cd"><img src="'+esc(src)+'" alt=""><h4>'+esc(it.name)+'</h4>'+(it.description?'<p>'+esc(it.description)+'</p>':'')+'<b>₹'+Math.round(+it.price).toLocaleString('en-IN')+'</b><div class="v43bt"><button type="button" class="btn" data-v43a="1">'+t('add')+'</button><button type="button" class="btn ghost" data-v43x="1">'+t('close')+'</button></div></div>';
 document.body.appendChild(o);requestAnimationFrame(function(){o.classList.add('in')});
 function close(){o.classList.remove('in');setTimeout(function(){o.remove()},220)}
 o.addEventListener('click',function(e){if(e.target.closest('[data-v43a]')){close();if(opt){var b=root.querySelector('[data-opt="'+it.id+'"]');b&&b.click()}else V().addKey(it.id,1);return}
  if(e.target.closest('[data-v43x]')||e.target===o||e.target.classList.contains('v43bk'))close()});
 document.addEventListener('keydown',function k(e){if(e.key==='Escape'){close();document.removeEventListener('keydown',k)}})}
document.addEventListener('click',function(e){var im=e.target.closest&&e.target.closest('#list .dish > img');if(im&&M()){e.preventDefault();viewer(im);return}
 var u=e.target.closest&&e.target.closest('[data-v43u]');if(u){var a=usualLines(),v=V();if(a){a.forEach(function(l){v.addKey(v.keyOf(l.id,l.opts),l.qty)})}return}
 var p=e.target.closest&&e.target.closest('[data-v43p]');if(p){V().addKey(p.getAttribute('data-v43p'),1)}},true);
/* ---- enhance on every re-render ---- */
var busy=false;function enhance(){if(busy)return;busy=true;try{var m=M();if(!m)return;var pane=document.getElementById('pane');
 if(pane&&root.querySelector('#list')){
  var sig=(stampsOn()?stampCount()+'|':'-|')+JSON.stringify(usualLines())+'|'+Object.keys(V().cart).length;
  var ex=pane.querySelector('.v43top');
  if(!ex||ex.dataset.sig!==sig){if(ex)ex.remove();var h=(stampsOn()?stampHtml():'')+(Object.keys(V().cart).length?'':usualHtml());
   if(h){var d=document.createElement('div');d.className='v43top';d.dataset.sig=sig;d.innerHTML=h;var list=pane.querySelector('#list');pane.insertBefore(d,list)}}}
 var sh=root.querySelector('.sheet [data-close]');
 if(sh){var box=sh.closest('div[style*="max-height"]'),pp=box&&box.querySelector('.v43pair'),ph=pairHtml();
  if(box&&ph){if(!pp||pp.outerHTML!==ph){if(pp)pp.remove();var w=document.createElement('div');w.innerHTML=ph;var first=box.querySelector('.cl');if(first)first.parentNode.insertBefore(w.firstChild,first)}}else if(pp)pp.remove()}
 fx()}catch(e){}finally{busy=false}}
new MutationObserver(function(){Promise.resolve().then(enhance)}).observe(root,{childList:true,subtree:true});
})();
