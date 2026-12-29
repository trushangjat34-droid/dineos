/* v49 guest: signature order animation for the cafe's theme (falling emoji for a few seconds) */
(function(){
if(!document.getElementById('root')||!window.BrandLib)return;
function fun(){var m=window.__V43&&window.__V43.M,b=m&&m.restaurant&&m.restaurant.brand;if(!b||!b.theme||b.theme==='custom')return '';var t=BrandLib.themeById(b.theme);return t&&t.fun||''}
function chars(s){try{return Array.from(s)}catch(e){return s.split('')}}
function burst(){
 var f=chars(fun());if(!f.length)return;
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(!document.getElementById('v49fxcss')){var st=document.createElement('style');st.id='v49fxcss';st.textContent='#v49fx{position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden}#v49fx i{position:absolute;top:-8vh;font-style:normal;animation:v49f linear forwards;will-change:transform}@keyframes v49f{to{transform:translate3d(var(--dx),112vh,0) rotate(var(--rt))}}';document.head.appendChild(st)}
 var L=document.getElementById('v49fx');if(L)L.remove();L=document.createElement('div');L.id='v49fx';
 for(var n=0;n<22;n++){var e=document.createElement('i');e.textContent=f[n%f.length];
  e.style.cssText='left:'+Math.round(Math.random()*96)+'vw;font-size:'+(18+Math.round(Math.random()*16))+'px;animation-duration:'+(2.4+Math.random()*1.8).toFixed(2)+'s;animation-delay:'+(Math.random()*1.1).toFixed(2)+'s;--dx:'+Math.round(-40+Math.random()*80)+'px;--rt:'+Math.round(-200+Math.random()*400)+'deg';L.appendChild(e)}
 document.body.appendChild(L);setTimeout(function(){L.remove()},5600)}
window.addEventListener('dineos:placed',burst);
window.DineosThemeBurst=burst;
})();
