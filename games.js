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

  /* ---- quiz bank loader and per-phone memory (shared with Table battle in squad.js) ---- */
  function loadQB(cb){if(window.QBANK)return cb(true);var x=document.createElement('script');x.src='qbank.js';x.onload=function(){cb(!!window.QBANK)};x.onerror=function(){cb(false)};document.head.appendChild(x)}
  function seenGet(){try{return JSON.parse(localStorage.getItem('dineos-qseen')||'[]')}catch(e){return []}}
  function seenAdd(ids){try{var a=seenGet().concat(ids).filter(function(v,i,r){return r.lastIndexOf(v)===i});localStorage.setItem('dineos-qseen',JSON.stringify(a.slice(-300)))}catch(e){}}
  function lsGet(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
  function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  window.DQ={loadQB:loadQB,seenGet:seenGet,seenAdd:seenAdd};
  function mulberry(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
  function shuf(arr,r){var a=arr.slice(),i,j,t;for(i=a.length-1;i>0;i--){j=Math.floor(r()*(i+1));t=a[i];a[i]=a[j];a[j]=t}return a}
  function today(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var zs=document.createElement('style');zs.textContent=
   '.zq .mode{display:flex;gap:12px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:10px;background:rgba(255,255,255,.02);color:var(--tx)}.zq .mode i{font-style:normal;font-size:1.6rem}.zq .mode b{display:block}.zq .mode small{color:var(--mut)}.zq .mode:active{transform:scale(.98)}'+
   '.zq .cats{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 14px}.zq .cats button{border:1px solid var(--line);border-radius:99px;background:none;color:var(--mut);padding:.4em .9em;font-size:.8rem}.zq .cats button.on{border-color:var(--gold);color:var(--gold-hi);background:rgba(217,180,106,.1)}'+
   '.zq .top{display:flex;justify-content:space-between;align-items:center;font-size:.82rem;color:var(--mut);margin-bottom:8px}.zq .top b{color:var(--gold-hi)}'+
   '.zq .tm{height:5px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden;margin-bottom:14px}.zq .tm i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),var(--gold-hi));width:100%}'+
   '.zq .q{font:600 1.2rem/1.35 Inter,sans-serif;margin:6px 0 14px}.zq .o{display:block;width:100%;text-align:left;border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.03);color:var(--tx);padding:.85em 1em;margin-bottom:8px;font:500 .95rem Inter,sans-serif;transition:background .15s,border-color .15s}'+
   '.zq .o.ok{border-color:#22c55e;background:rgba(34,197,94,.18)}.zq .o.no{border-color:#ef4444;background:rgba(239,68,68,.16);animation:zsh .3s}.zq .o.gone{opacity:.25}@keyframes zsh{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}'+
   '.zq .ll{display:flex;gap:8px;margin-top:10px}.zq .ll button{flex:1;border:1px solid var(--line);border-radius:12px;background:none;color:var(--tx);padding:.6em;font-size:.82rem}.zq .ll button:disabled{opacity:.35}'+
   '.zq .res{text-align:center;padding:10px 0}.zq .res h4{font:600 2rem "Cormorant Garamond",serif;color:var(--gold-hi)}.zq .res .big{font:700 2.6rem Inter,sans-serif;margin:6px 0}.zq .res p{color:var(--mut);margin:4px 0}'+
   '.zq .sub{color:var(--mut);font-size:.84rem;margin-bottom:12px}.zq .hint{color:var(--mut);font-size:.8rem}.zq .back{background:none;border:0;color:var(--gold);padding:0 0 10px;font-size:.85rem}.zq .fb{min-height:1.4em;text-align:center;margin:8px 0;font-size:.9rem}'+
   '@media(prefers-reduced-motion:reduce){.zq *{animation:none!important}}';
  document.head.appendChild(zs);
  var CATN={all:'Everything'};
  function quizSolo(box,back){
    var Z=document.createElement('div');Z.className='zq';box.innerHTML='';box.appendChild(Z);
    var timer=null;function stop(){if(timer){clearInterval(timer);timer=null}}
    function backBtn(){return '<button class="back" id="zb">← All games</button>'}
    function menu(){stop();
      var dd=lsGet('dineos-qdaily',null),done=dd&&dd.d===today();
      Z.innerHTML=backBtn()+'<h4 style="font:600 1.3rem \'Cormorant Garamond\',serif;margin-bottom:2px">Quiz</h4><p class="sub">Fresh questions every time. Questions you have already seen are skipped until you have played them all.</p>'+
       '<button class="mode" data-m="quick"><i>⚡</i><span><b>Quick quiz</b><small>10 questions, pick a topic. Best: '+lsGet('dineos-qbest-quick',0)+'</small></span></button>'+
       '<button class="mode" data-m="endless"><i>♾️</i><span><b>Endless</b><small>3 lives, questions get harder. Best streak: '+lsGet('dineos-qbest-endless',0)+'</small></span></button>'+
       '<button class="mode" data-m="daily"><i>📅</i><span><b>Daily quiz</b><small>'+(done?'Done today: '+dd.s+' points. Back tomorrow!':'Same 10 questions for everyone today')+(lsGet('dineos-qstreak',{n:0}).n?' · '+lsGet('dineos-qstreak',{n:0}).n+' day streak':'')+'</small></span></button>'+
       '<p class="hint" style="margin-top:6px">Want to beat friends? Open With friends and start a Quiz Battle.</p>';
      Z.querySelector('#zb').onclick=back;
      [].forEach.call(Z.querySelectorAll('[data-m]'),function(b){b.onclick=function(){var m=b.dataset.m;if(m==='quick')topic();else go(m,'all')}})}
    function topic(){
      loadQB(function(ok){if(!ok){Z.innerHTML=backBtn()+'<p class="msg">Could not load questions. Check your internet.</p>';Z.querySelector('#zb').onclick=menu;return}
        var cs=window.QBANK.cats,sel='all';
        function draw(){Z.innerHTML=backBtn()+'<h4 style="font:600 1.3rem \'Cormorant Garamond\',serif">Choose a topic</h4><div class="cats">'+['all'].concat(Object.keys(cs)).map(function(k){return '<button data-c="'+k+'" class="'+(sel===k?'on':'')+'">'+(k==='all'?'Everything':cs[k])+'</button>'}).join('')+'</div><button class="btn" id="zgo" style="width:100%">Start quiz</button>';
          Z.querySelector('#zb').onclick=menu;Z.querySelector('#zgo').onclick=function(){go('quick',sel)};
          [].forEach.call(Z.querySelectorAll('[data-c]'),function(b){b.onclick=function(){sel=b.dataset.c;draw()}})}
        draw()})}
    function go(mode,cat){stop();
      loadQB(function(ok){if(!ok){Z.innerHTML=backBtn()+'<p class="msg">Could not load questions. Check your internet.</p>';Z.querySelector('#zb').onclick=menu;return}
        var B=window.QBANK.q,seen=seenGet(),used={},r=mode==='daily'?mulberry(today()):mulberry(Math.floor(Math.random()*2e9)),
            score=0,right=0,lives=3,streak=0,qn=0,N=mode==='endless'?9999:10,ll={f:mode==='endless'?2:1,s:1},q=null,t0=0,locked=false,best5=0;
        var queue=[];
        if(mode!=='endless'){var pool=[];B.forEach(function(x,i){if(cat==='all'||x[0]===cat)pool.push(i)});
          var fresh=mode==='daily'?pool:pool.filter(function(i){return seen.indexOf(i)<0}),old=pool.filter(function(i){return fresh.indexOf(i)<0});
          var ids=shuf(fresh,r).concat(shuf(old,r)).slice(0,10);queue=ids.map(function(i){return [i,B[i][6]+r()*.9]}).sort(function(a,b){return a[1]-b[1]}).map(function(x){return x[0]})}
        function nextId(){if(mode!=='endless')return queue[qn];
          var d=streak<4?1:streak<9?(r()<.5?1:2):(r()<.4?2:3),c=[],i;
          for(i=0;i<B.length;i++)if(!used[i]&&B[i][6]===d)c.push(i);if(!c.length)for(i=0;i<B.length;i++)if(!used[i])c.push(i);
          if(!c.length){used={};return nextId()}
          var f=c.filter(function(i){return seen.indexOf(i)<0});c=f.length?f:c;return c[Math.floor(r()*c.length)]}
        function ask(){stop();if(mode!=='endless'&&qn>=queue.length)return finish();
          var id=nextId();used[id]=1;var row=B[id],o=shuf([0,1,2,3],r);q={id:id,c:row[0],q:row[1],o:o.map(function(k){return row[2+k]}),a:o.indexOf(0),hide:{}};locked=false;t0=Date.now();
          Z.innerHTML='<div class="top"><span>'+(mode==='endless'?'Streak <b>'+streak+'</b> · '+'❤️'.repeat(lives)+'🖤'.repeat(3-lives):'Question <b>'+(qn+1)+'</b> of '+queue.length)+'</span><span>Score <b>'+score+'</b></span></div><div class="tm"><i id="zt"></i></div><p class="hint" style="margin:0">'+esc(window.QBANK.cats[q.c])+'</p><p class="q">'+esc(q.q)+'</p><div id="zo">'+q.o.map(function(t,i){return '<button class="o" data-o="'+i+'">'+esc(t)+'</button>'}).join('')+'</div><div class="fb" id="zf"></div><div class="ll"><button id="zl5" '+(ll.f?'':'disabled')+'>50/50 ('+ll.f+')</button><button id="zls" '+(ll.s?'':'disabled')+'>Skip ('+ll.s+')</button></div>';
          [].forEach.call(Z.querySelectorAll('[data-o]'),function(b){b.onclick=function(){pick(+b.dataset.o)}});
          Z.querySelector('#zl5').onclick=function(){if(locked||!ll.f)return;ll.f--;var w=[0,1,2,3].filter(function(i){return i!==q.a}),h=shuf(w,Math.random).slice(0,2);h.forEach(function(i){q.hide[i]=1;var b=Z.querySelector('[data-o="'+i+'"]');b.disabled=true;b.classList.add('gone')});this.disabled=true;this.textContent='50/50 ('+ll.f+')'};
          Z.querySelector('#zls').onclick=function(){if(locked||!ll.s)return;ll.s--;seenAdd([id]);if(mode!=='endless'){/* swap in a spare question */var sp=B.map(function(_,i){return i}).filter(function(i){return !used[i]&&queue.indexOf(i)<0&&(cat==='all'||B[i][0]===cat)});if(sp.length){queue[qn]=sp[Math.floor(r()*sp.length)]}}ask()};
          timer=setInterval(function(){if(!Z.isConnected){stop();return}var e=(Date.now()-t0)/1000,bar=Z.querySelector('#zt');if(bar)bar.style.width=Math.max(0,100-e/15*100)+'%';if(e>=15)pick(-1)},100)}
        function pick(i){if(locked)return;locked=true;stop();var left=Math.max(0,15-(Date.now()-t0)/1000),okk=i===q.a;seenAdd([q.id]);
          if(okk){streak++;right++;var pts=10+Math.round(5*left/15)+(mode==='endless'?Math.min(10,streak):0);score+=pts;sfx('success');best5=Math.max(best5,streak)}else{streak=0;if(mode==='endless')lives--;sfx('soft')}
          [].forEach.call(Z.querySelectorAll('[data-o]'),function(b){var k=+b.dataset.o;b.disabled=true;if(k===q.a)b.classList.add('ok');else if(k===i)b.classList.add('no')});
          Z.querySelector('#zf').innerHTML=okk?'<b style="color:#22c55e">Correct! +'+(score-(0))+'</b>':(i<0?'Too slow.':'Not this time.');
          if(okk)Z.querySelector('#zf').innerHTML='<b style="color:#22c55e">Correct!</b>';
          setTimeout(function(){qn++;if(mode==='endless'&&lives<=0)finish();else ask()},okk?900:1500)}
        function finish(){stop();var key=mode==='endless'?'dineos-qbest-endless':'dineos-qbest-quick',val=mode==='endless'?best5:score,prev=lsGet(key,0),nb=mode!=='daily'&&val>prev;
          if(mode==='daily'){lsSet('dineos-qdaily',{d:today(),s:score});var st=lsGet('dineos-qstreak',{n:0,d:0}),y=new Date();y.setDate(y.getDate()-1);var yd=y.getFullYear()*10000+(y.getMonth()+1)*100+y.getDate();lsSet('dineos-qstreak',{n:st.d===yd?st.n+1:(st.d===today()?st.n:1),d:today()})}
          else if(nb)lsSet(key,val);
          if(nb){sfx('success');window.confetti&&window.confetti()}
          Z.innerHTML='<div class="res"><h4>'+(mode==='endless'?'Game over':right>=8?'Brilliant!':right>=5?'Well played':'Good try')+'</h4><div class="big">'+score+'</div><p>'+right+' correct'+(mode==='endless'?' · best streak '+best5:' of '+queue.length)+'</p>'+(nb?'<p style="color:var(--gold-hi)">New personal best! 🎉</p>':'')+'</div><button class="btn" id="zr" style="width:100%">'+(mode==='daily'?'Back':'Play again')+'</button><button class="btn ghost" id="zm" style="width:100%;margin-top:8px">All quiz modes</button>';
          Z.querySelector('#zr').onclick=function(){mode==='daily'?menu():go(mode,cat)};Z.querySelector('#zm').onclick=menu}
        var dd=lsGet('dineos-qdaily',null);
        if(mode==='daily'&&dd&&dd.d===today()){menu();return}
        ask()})}
    menu()}
  window.Games={
    mount:function(el){
      var hub=function(){
        el.innerHTML='<div class="gm"><h4>Play alone</h4><p class="sub">Calm games for while you wait. Nothing is uploaded; scores stay on this phone.</p><div id="gh"><button class="zq" style="all:unset;display:block;width:100%"></button></div></div>';
        var gh=$('#gh',el);gh.innerHTML='<div class="zq"><button class="mode" data-g="quiz"><i>🧠</i><span><b>Quiz</b><small>Quick, Endless and Daily. 440+ questions</small></span></button><button class="mode" data-g="2048"><i>🔢</i><span><b>2048</b><small>Slide and join the numbers</small></span></button><button class="mode" data-g="sudoku"><i>🔲</i><span><b>Sudoku</b><small>Easy, Medium, Hard and a Daily puzzle</small></span></button><button class="mode" data-g="chess"><i>♞</i><span><b>Chess vs computer</b><small>Three levels. Play White or Black</small></span></button><button class="mode" data-g="word"><i>🔤</i><span><b>Word guess</b><small>Daily word, everyday words and food words</small></span></button><button class="mode" data-g="brick"><i>🧱</i><span><b>Brick breaker</b><small>Bounce, break and catch the gifts</small></span></button></div>';
        [].forEach.call(gh.querySelectorAll('[data-g]'),function(b){b.onclick=function(){open(b.dataset.g)}})};
      var open=function(g){
        if(g==='quiz'){quizSolo(el,hub);return}
        if(window.Solo&&window.Solo[g]){el.innerHTML='<div class="gm zq"><button class="back" id="zb">← All games</button><div id="gb2" style="margin-top:6px"></div></div>';$('#zb',el).onclick=hub;var bx=$('#gb2',el);bx.classList.add('sgw');window.Solo[g](bx);return}
        if(g!=='2048'){el.innerHTML='<div class="gm zq"><button class="back" id="zb">← All games</button><p class="sub">This game could not load. Check your internet and try again.</p></div>';$('#zb',el).onclick=hub;return}
        el.innerHTML='<div class="gm zq"><button class="back" id="zb">← All games</button><h4>2048</h4><p class="sub">Your best score is kept on this phone.</p><div id="gb2"></div></div>';$('#zb',el).onclick=hub;g2048($('#gb2',el))};
      hub()}
  };
})();
