/* Landing page live demo: a guest phone and a kitchen screen, looping. Tap the phone to try it. No server calls. */
(function(){
  var root=document.getElementById('demo');if(!root)return;
  var RM=function(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
  var D=[['Paneer Tikka',280],['Masala Dosa',160],['Cold Coffee',120]],cart={},n=0,orderNo=41,timer=null,auto=true,step=0;
  var $=function(s){return root.querySelector(s)};
  function fmt(v){return '₹'+v}
  function sub(){return Object.keys(cart).reduce(function(a,k){return a+D[k][1]*cart[k]},0)}
  function cnt(){return Object.keys(cart).reduce(function(a,k){return a+cart[k]},0)}
  function paint(){$('#dg').innerHTML=D.map(function(d,i){return '<div class="dm"><div><b>'+d[0]+'</b><span>'+fmt(d[1])+'</span></div>'+(cart[i]?'<span class="dq"><i data-m="'+i+'">−</i>'+cart[i]+'<i data-p="'+i+'">+</i></span>':'<button data-p="'+i+'">Add</button>')+'</div>'}).join('');
    var b=$('#dc');b.hidden=!cnt();b.textContent='View cart · '+cnt()+' item'+(cnt()>1?'s':'')+' · '+fmt(sub())}
  function bump(){var b=$('#dc');b.classList.remove('cbump');void b.offsetWidth;b.classList.add('cbump')}
  function add(i,sound){cart[i]=(cart[i]||0)+1;paint();if(!RM())bump();if(sound&&window.SFX)SFX.play('add')}
  function place(){if(!cnt())return;orderNo++;var items=Object.keys(cart).map(function(k){return cart[k]+'× '+D[k][0]}),t=sub();cart={};paint();
    $('#dp').textContent='Order placed. We have your order.';$('#dp').hidden=false;if(window.SFX)SFX.play('order');
    var k=$('#dk'),el=document.createElement('div');el.className='dko'+(RM()?'':' kpulse');el.innerHTML='<b>#'+orderNo+' · Table 4</b><span>'+items.join(', ')+'</span><em>NEW</em>';k.insertBefore(el,k.firstChild);while(k.children.length>2)k.removeChild(k.lastChild);
    $('#dbell').classList.add('on');setTimeout(function(){$('#dbell').classList.remove('on')},1600);
    setTimeout(function(){el.querySelector('em').textContent='PREPARING';el.classList.remove('kpulse')},2600);setTimeout(function(){el.querySelector('em').textContent='READY';$('#dp').textContent='Your order is ready.'},4600);
    setTimeout(function(){$('#dp').hidden=true},6200)}
  var script=[function(){add(0)},function(){add(1)},function(){add(0)},place];
  function loop(){if(!auto)return;timer=setTimeout(function(){script[step%script.length]();step++;loop()},step%script.length===3?2800:1300)}
  root.addEventListener('click',function(e){var p=e.target.closest('[data-p]'),m=e.target.closest('[data-m]'),pl=e.target.closest('#dc');
    if(!p&&!m&&!pl&&!e.target.closest('#dwatch'))return;auto=false;clearTimeout(timer);
    if(p)add(+p.dataset.p,true);else if(m){var i=+m.dataset.m;if(--cart[i]<=0)delete cart[i];paint()}else if(pl)place();
    else if(e.target.closest('#dwatch')){auto=true;cart={};paint();loop()}});
  paint();
  if('IntersectionObserver' in window&&!RM()){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting&&!timer&&auto){loop()}else if(!x.isIntersecting){clearTimeout(timer);timer=null}})},{threshold:.35});io.observe(root)}
  else if(!RM())loop();
})();
