/* Play-alone games (shown on the Play tab and while waiting for an order). No rewards, no money, nothing is stored except your best score on this phone. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)};
  var st=document.createElement('style');st.textContent=
   '.gm{margin-top:18px}.gm h4{font:600 1.05rem Inter,sans-serif;margin-bottom:4px}.gm .sub{color:var(--mut);font-size:.84rem;margin-bottom:12px}'+
   '.g48h{display:flex;gap:8px;align-items:stretch;margin-bottom:12px}.g48h .sc{flex:1;border:1px solid var(--line);border-radius:12px;padding:8px 12px}.g48h .sc small{display:block;color:var(--mut);font-size:.68rem;letter-spacing:.12em;text-transform:uppercase}.g48h .sc b{font:600 1.3rem Inter,sans-serif;color:var(--gold-hi)}'+
   '.b48{position:relative;width:100%;max-width:400px;margin:0 auto;aspect-ratio:1;border-radius:16px;background:#2a2112;touch-action:none;user-select:none;overflow:hidden;border:2px solid var(--gold)}'+
   '.b48 .bg{position:absolute;width:25%;height:25%;padding:4px;box-sizing:border-box}.b48 .bg i{display:block;width:100%;height:100%;border-radius:10px;background:rgba(255,255,255,.05)}'+
   '.b48 .t{position:absolute;left:0;top:0;width:25%;height:25%;padding:4px;box-sizing:border-box;transition:transform .13s ease-out}.b48 .t b{display:flex;width:100%;height:100%;align-items:center;justify-content:center;border-radius:10px;font:700 1.5rem Inter,sans-serif;color:#2a1c06;box-shadow:0 2px 6px rgba(0,0,0,.35)}'+
   '.b48 .t.n b{animation:g48n .18s ease-out}.b48 .t.m b{animation:g48m .2s ease-out}@keyframes g48n{from{transform:scale(.3);opacity:0}}@keyframes g48m{50%{transform:scale(1.18)}}'+
   '.b48 .ov{position:absolute;inset:0;background:rgba(15,12,6,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:16px}.b48 .ov b{font:600 1.5rem "Cormorant Garamond",serif;color:var(--gold-hi)}'+
   '.g48a{display:flex;gap:8px;justify-content:center;margin-top:14px}'+
   '.soon{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:20px}.soon div{border:1px dashed var(--line);border-radius:12px;padding:10px 12px;color:var(--mut);font-size:.82rem}.soon b{display:block;color:var(--tx);font-weight:600}.soon em{font-style:normal;font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:var(--gold)}'+
   '@media(prefers-reduced-motion:reduce){.b48 .t,.b48 .t b{transition:none;animation:none}}';
  document.head.appendChild(st);
  function sfx(n,k){try{window.SFX&&SFX.play(n,k)}catch(e){}}
  var CL={2:'#f3e6c4',4:'#ecd9a0',8:'#f0b868',16:'#ec9a52',32:'#e8794a',64:'#e2573a',128:'#e9c75a',256:'#e6bd3c',512:'#e0b01e',1024:'#d9a300',2048:'#fff1b8'};
  function bestGet(){try{return +localStorage.getItem('dineos-best-2048')||0}catch(e){return 0}}
  function bestSet(v){try{localStorage.setItem('dineos-best-2048',v)}catch(e){}}
  function g2048(box){
    var T=[],id=0,score=0,best=bestGet(),prev=null,over=false,won=false,keep=false,dead=false;
    box.innerHTML='<div class="g48h"><div class="sc"><small>Score</small><b id="gs">0</b></div><div class="sc"><small>Best</small><b id="gb">'+best+'</b></div></div><div class="b48" id="bd"></div><div class="g48a"><button class="btn ghost sm" id="gu">Undo</button><button class="btn sm" id="gn">New game</button></div><p class="hint" style="text-align:center;margin-top:10px">Swipe to slide tiles. Join equal numbers to reach 2048.</p>';
    var bd=$('#bd',box);
    for(var i=0;i<16;i++){var c=document.createElement('div');c.className='bg';c.style.transform='translate('+(i%4)*100+'%,'+Math.floor(i/4)*100+'%)';c.innerHTML='<i></i>';bd.appendChild(c)}
    function snap(){return {t:T.map(function(x){return {v:x.v,r:x.r,c:x.c}}),s:score}}
    function add(){var f=[];for(var r=0;r<4;r++)for(var c=0;c<4;c++)if(!T.some(function(x){return x.r===r&&x.c===c}))f.push([r,c]);if(!f.length)return;var p=f[Math.floor(Math.random()*f.length)];T.push({id:++id,v:Math.random()<.9?2:4,r:p[0],c:p[1],n:1})}
    function pos(d,i,k){return d===0?[i,k]:d===2?[i,3-k]:d===1?[k,i]:[3-k,i]}
    function kOf(d,t){return d===0?t.c:d===2?3-t.c:d===1?t.r:3-t.r}
    function paint(gone){
      [].forEach.call(bd.querySelectorAll('.t'),function(e){if(!T.some(function(x){return 't'+x.id===e.id}))e.remove()});
      T.forEach(function(x){var e=document.getElementById('t'+x.id);if(!e||!bd.contains(e)){e=document.createElement('div');e.id='t'+x.id;e.className='t';e.innerHTML='<b></b>';bd.appendChild(e)}
        e.style.transform='translate('+x.c*100+'%,'+x.r*100+'%)';var b=e.firstChild;b.textContent=x.v;b.style.background=CL[x.v]||'#fff1b8';b.style.fontSize=x.v>=1024?'1.15rem':x.v>=128?'1.3rem':'1.5rem';
        e.classList.toggle('n',!!x.n);e.classList.toggle('m',!!x.m);x.n=0;x.m=0});
      $('#gs',box).textContent=score;if(score>best){best=score;bestSet(best)}$('#gb',box).textContent=best}
    function can(){if(T.length<16)return true;return T.some(function(a){return T.some(function(b){return a.v===b.v&&Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1})})}
    function move(d){
      if(over||dead)return;var before=snap(),moved=false;
      for(var i=0;i<4;i++){var line=T.filter(function(t){return (d===0||d===2)?t.r===i:t.c===i}).sort(function(a,b){return kOf(d,a)-kOf(d,b)});
        var k=0,last=null;line.forEach(function(t){
          if(last&&last.v===t.v&&!last.m){var p=pos(d,i,k-1);t.r=p[0];t.c=p[1];last.v*=2;last.m=1;score+=last.v;t.dead=1;moved=true;last=null}
          else{var p2=pos(d,i,k);if(t.r!==p2[0]||t.c!==p2[1])moved=true;t.r=p2[0];t.c=p2[1];k++;last=t}
          if(t.dead)last=null})}
      if(!moved)return;
      prev=before;var gone=T.filter(function(t){return t.dead});T=T.filter(function(t){return !t.dead});
      /* keep merged-away tiles visible while they slide */
      gone.forEach(function(t){var e=document.getElementById('t'+t.id);if(e){e.style.transform='translate('+t.c*100+'%,'+t.r*100+'%)';setTimeout(function(){e.remove()},140)}});
      add();paint();sfx(gone.length?'tap':'soft',gone.length);
      if(!won&&!keep&&T.some(function(x){return x.v>=2048})){won=true;ov('You made 2048! 🎉','Keep going');sfx('success');window.confetti&&window.confetti()}
      else if(!can()){dead=true;ov('No moves left','Try again');sfx('soft')}}
    function ov(msg,btn){var o=document.createElement('div');o.className='ov';o.innerHTML='<b>'+msg+'</b><button class="btn sm">'+btn+'</button>';bd.appendChild(o);o.lastChild.onclick=function(){o.remove();if(dead)fresh();else keep=true}}
    function fresh(){T=[];score=0;prev=null;dead=false;won=false;keep=false;[].forEach.call(bd.querySelectorAll('.t,.ov'),function(e){e.remove()});add();add();paint()}
    $('#gn',box).onclick=fresh;
    $('#gu',box).onclick=function(){if(!prev||dead)return;T=prev.t.map(function(x){return {id:++id,v:x.v,r:x.r,c:x.c}});score=prev.s;prev=null;paint()};
    var sx=0,sy=0;
    bd.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
    bd.addEventListener('touchmove',function(e){e.preventDefault()},{passive:false});
    bd.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx<0?0:2):(dy<0?1:3))},{passive:true});
    var mx=0,my=0,down=false;
    bd.addEventListener('mousedown',function(e){down=true;mx=e.clientX;my=e.clientY});
    window.addEventListener('mouseup',function(e){if(!down)return;down=false;var dx=e.clientX-mx,dy=e.clientY-my;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx<0?0:2):(dy<0?1:3))});
    document.addEventListener('keydown',function(e){if(!box.isConnected||!bd.offsetParent)return;var d={ArrowLeft:0,ArrowUp:1,ArrowRight:2,ArrowDown:3}[e.key];if(d==null||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName))return;e.preventDefault();move(d)});
    window.__g48=function(d){move(d)};
    fresh()}
  window.Games={
    mount:function(el){
      el.innerHTML='<div class="gm"><h4>2048</h4><p class="sub">A calm puzzle while you wait. Your best score is kept on this phone.</p><div id="gb2"></div><div class="soon"><div><b>Sudoku</b><em>Coming soon</em></div><div><b>Chess vs computer</b><em>Coming soon</em></div><div><b>Word guess</b><em>Coming soon</em></div><div><b>Brick breaker</b><em>Coming soon</em></div></div></div>';
      g2048($('#gb2',el))}
  };
})();
