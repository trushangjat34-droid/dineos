/* Extra luxury motion for the marketing site. Skipped for reduced-motion users. */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var st=document.createElement('style');st.textContent=
   '.gold{background:linear-gradient(100deg,#a87a32 0%,#f7e7bd 35%,#d9b46a 50%,#f7e7bd 65%,#a87a32 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shim 6s linear infinite}@keyframes shim{to{background-position:-220% 0}}'+
   '.hero2{position:relative}.dust{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}.hero2>*:not(.dust){position:relative;z-index:1}'+
   '.cglow{position:fixed;left:0;top:0;width:420px;height:420px;margin:-210px 0 0 -210px;border-radius:50%;pointer-events:none;z-index:1;background:radial-gradient(circle,rgba(217,180,106,.11),transparent 62%);transition:opacity .4s}'+
   '.pgrid>*{transition:transform .25s ease,box-shadow .35s;will-change:transform}.pgrid>*:hover{box-shadow:0 18px 50px rgba(217,180,106,.14)}.btn{transition:transform .2s ease,box-shadow .3s,background .3s,color .3s}.btn:hover{box-shadow:0 0 28px rgba(217,180,106,.35)}';
  document.head.appendChild(st);
  /* gold dust */
  var h=document.querySelector('.hero2');
  if(h){var c=document.createElement('canvas');c.className='dust';h.prepend(c);var x=c.getContext('2d'),P=[],W,H;
    function size(){W=c.width=h.clientWidth;H=c.height=h.clientHeight}size();addEventListener('resize',size);
    for(var i=0;i<(fine?70:36);i++)P.push({x:Math.random(),y:Math.random(),r:Math.random()*1.6+.4,v:Math.random()*.00035+.00012,a:Math.random()*6.28});
    (function f(t){x.clearRect(0,0,W,H);P.forEach(function(p){p.y-=p.v*16;p.a+=.02;if(p.y<-.02){p.y=1.02;p.x=Math.random()}
      x.globalAlpha=.25+.45*Math.abs(Math.sin(p.a));x.fillStyle='#e8c97e';x.beginPath();x.arc(p.x*W+Math.sin(p.a)*6,p.y*H,p.r,0,7);x.fill()});
      if(!document.hidden)requestAnimationFrame(f);else setTimeout(function(){requestAnimationFrame(f)},500)})()}
  if(!fine)return;
  /* cursor glow */
  var g=document.createElement('div');g.className='cglow';document.body.appendChild(g);
  addEventListener('mousemove',function(e){g.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'},{passive:true});
  /* 3D tilt + magnetic buttons */
  document.addEventListener('mousemove',function(e){
    var t=e.target.closest&&e.target.closest('.pgrid>*');
    document.querySelectorAll('.pgrid>*').forEach(function(el){if(el!==t)el.style.transform=''});
    if(t){var r=t.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;t.style.transform='perspective(800px) rotateX('+(-py*7)+'deg) rotateY('+(px*9)+'deg) translateY(-3px)'}
    var b=e.target.closest&&e.target.closest('.btn');
    document.querySelectorAll('.btn[data-mg]').forEach(function(el){if(el!==b){el.style.transform='';delete el.dataset.mg}});
    if(b&&!b.disabled){var q=b.getBoundingClientRect();b.dataset.mg=1;b.style.transform='translate('+((e.clientX-q.left-q.width/2)*.16)+'px,'+((e.clientY-q.top-q.height/2)*.22)+'px)'}
  },{passive:true});
  document.addEventListener('mouseleave',function(){document.querySelectorAll('.pgrid>*').forEach(function(el){el.style.transform=''})});
})();
