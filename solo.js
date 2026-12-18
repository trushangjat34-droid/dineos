/* DINEOS solo games: Sudoku, Chess vs computer, Word guess, Brick breaker.
   Play-alone only. No rewards, no money. Only best scores and in-progress boards are stored on this phone. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  function sfx(n){try{window.SFX&&SFX.play(n)}catch(e){}}
  function ls(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
  function lw(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function lr(k){try{localStorage.removeItem(k)}catch(e){}}
  function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function today(){var d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
  function shuf(a,r){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function fmt(s){var m=Math.floor(s/60);s=s%60;return m+':'+(s<10?'0':'')+s}
  var st=document.createElement('style');st.textContent=
   '.sg .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}.sg .row .btn{min-width:84px}'+
   '.sg .hd{display:flex;justify-content:space-between;align-items:center;gap:8px;color:var(--mut);font-size:.84rem;margin-bottom:8px;min-height:2.4em}.sg .hd span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sg .hd b{color:var(--gold-hi);font-weight:600}'+
   '.sg .ov{position:absolute;inset:0;background:rgba(15,12,6,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:16px;z-index:5;border-radius:inherit}.sg .ov b{font:600 1.6rem "Cormorant Garamond",serif;color:var(--gold-hi)}.sg .ov p{color:var(--tx);margin:0}'+
   '.sdk{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));grid-template-rows:repeat(9,minmax(0,1fr));width:100%;max-width:420px;margin:0 auto;border:2px solid var(--gold);border-radius:10px;overflow:hidden;background:var(--line);gap:1px;aspect-ratio:1;user-select:none;touch-action:manipulation}'+
   '.sdk .c{position:relative;background:var(--char,#1a1713);display:flex;align-items:center;justify-content:center;font:500 clamp(1rem,5.4vw,1.5rem) Inter,sans-serif;color:var(--gold-hi);cursor:pointer}'+
   '.sdk .c.g{color:var(--tx);font-weight:700}.sdk .c.r{background:var(--char2,#221e18)}.sdk .c.s{background:rgba(217,180,106,.35)}.sdk .c.h{background:rgba(217,180,106,.16)}.sdk .c.e{color:#ef4444}.sdk .c.b3{border-right:2px solid var(--gold)}.sdk .c.b6{border-bottom:2px solid var(--gold)}'+
   '.sdk .c .nt{position:absolute;inset:1px;display:grid;grid-template-columns:repeat(3,1fr);font-size:.52rem;color:var(--mut);line-height:1;text-align:center;align-items:center}'+
   '.pad{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:5px;max-width:420px;margin:12px auto 0}.pad button{border:1px solid var(--line);background:rgba(255,255,255,.03);color:var(--tx);border-radius:10px;padding:.55em 0;font:600 1.1rem Inter,sans-serif;position:relative}.pad button small{display:block;font-size:.55rem;color:var(--mut);font-weight:400}.pad button:disabled{opacity:.25}'+
   '.tg.on{border-color:var(--gold)!important;color:var(--gold-hi)!important;background:rgba(217,180,106,.12)!important}'+
   '.chbw{width:100%;max-width:420px;margin:0 auto;aspect-ratio:1;position:relative;overflow:hidden;border:2px solid var(--gold);border-radius:8px;box-sizing:border-box;contain:layout paint}.chb{position:absolute;inset:0;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;container-type:size;-webkit-tap-highlight-color:transparent}'+
   '.chb .q{position:relative;display:flex;align-items:center;justify-content:center;font-size:min(9.5cqw,2.6rem);line-height:1;cursor:pointer;min-width:0;min-height:0;overflow:hidden}.chb .p{position:relative;z-index:1;display:block;line-height:1}.chb .q.l{background:#e9d9b0}.chb .q.d{background:#a37f3f}.chb .q.lm::after{content:"";position:absolute;inset:0;background:rgba(255,230,80,.38)}.chb .q.sel::after{content:"";position:absolute;inset:0;background:rgba(80,200,120,.5)}.chb .q.ck::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,40,40,.85),rgba(255,40,40,0) 75%)}'+
   '.chb .q.mv::before{content:"";position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(40,120,70,.55);z-index:2}.chb .q.cp::before{width:88%;height:88%;background:none;border:4px solid rgba(40,120,70,.7)}'+
   '.chb .p{position:relative;z-index:1}.chb .pw{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000,0 1px 3px #000}.chb .pb{color:#1b130a;text-shadow:0 0 2px rgba(255,255,255,.6)}'+
   '.chb .cr{position:absolute;font:600 .6rem Inter,sans-serif;opacity:.7;z-index:1;pointer-events:none}.chb .q.l .cr{color:#a37f3f}.chb .q.d .cr{color:#e9d9b0}'+
   '.cap{height:1.9em;overflow:hidden;font-size:1.2rem;letter-spacing:.05em;color:var(--tx);text-align:center;margin:6px 0;word-break:break-all}'+
   '.wg{display:grid;grid-template-rows:repeat(6,1fr);gap:6px;max-width:330px;margin:0 auto}.wg .w{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.wg .t{aspect-ratio:1;border:2px solid var(--line);border-radius:8px;display:flex;align-items:center;justify-content:center;font:700 1.7rem Inter,sans-serif;color:var(--tx);text-transform:uppercase}'+
   '.wg .t.f{border-color:var(--mut)}.wg .t.ok{background:#2f8f4e;border-color:#2f8f4e;color:#fff}.wg .t.in{background:#b8932f;border-color:#b8932f;color:#fff}.wg .t.no{background:#3a3631;border-color:#3a3631;color:#bbb}.wg .t.pop{animation:wgp .12s}@keyframes wgp{50%{transform:scale(1.12)}}.wg .w.sh{animation:wgs .3s}@keyframes wgs{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'+
   '.kb{max-width:420px;margin:14px auto 0}.kb div{display:flex;gap:5px;justify-content:center;margin-bottom:6px}.kb button{flex:1;max-width:40px;border:0;border-radius:8px;background:#4a443b;color:#fff;font:600 .95rem Inter,sans-serif;padding:.85em 0;text-transform:uppercase}.kb button.wide{max-width:62px;font-size:.7rem}.kb button.ok{background:#2f8f4e}.kb button.in{background:#b8932f}.kb button.no{background:#26231f;color:#777}'+
   '.bk{position:relative;max-width:360px;margin:0 auto;border:2px solid var(--gold);border-radius:14px;overflow:hidden;background:#0d0b08;touch-action:none}.bk canvas{display:block;width:100%;height:auto}'+
   '.lvb{display:flex;gap:6px;margin:8px 0 12px;flex-wrap:wrap}.lvb button{flex:1;min-width:70px;border:1px solid var(--line);border-radius:12px;background:none;color:var(--tx);padding:.7em .4em;font:500 .88rem Inter,sans-serif}.lvb button small{display:block;color:var(--mut);font-size:.66rem;margin-top:2px}.lvb button.on{border-color:var(--gold);background:rgba(217,180,106,.12)}';
  document.head.appendChild(st);

  /* ============ SUDOKU ============ */
  var BOX=function(r,c){return Math.floor(r/3)*3+Math.floor(c/3)};
  function sdkCount(g,limit){/* g: array of 81 digits (0 empty). returns number of solutions up to limit */
    var R=new Array(9).fill(0),C=new Array(9).fill(0),B=new Array(9).fill(0),i,n=0;
    for(i=0;i<81;i++)if(g[i]){var b=1<<g[i],r=Math.floor(i/9),c=i%9,x=BOX(r,c);if((R[r]&b)||(C[c]&b)||(B[x]&b))return 0;R[r]|=b;C[c]|=b;B[x]|=b}
    function go(){var best=-1,bm=0,bc=10;
      for(var k=0;k<81;k++)if(!g[k]){var r=Math.floor(k/9),c=k%9,m=~(R[r]|C[c]|B[BOX(r,c)])&0x3FE,cnt=0,t=m;while(t){t&=t-1;cnt++}if(cnt<bc){bc=cnt;best=k;bm=m;if(cnt<=1)break}}
      if(best<0){n++;return n>=limit}
      if(bc===0)return false;
      var r2=Math.floor(best/9),c2=best%9,x2=BOX(r2,c2);
      for(var d=1;d<=9;d++){var bit=1<<d;if(!(bm&bit))continue;g[best]=d;R[r2]|=bit;C[c2]|=bit;B[x2]|=bit;var stop=go();g[best]=0;R[r2]&=~bit;C[c2]&=~bit;B[x2]&=~bit;if(stop)return true}
      return false}
    go();return n}
  function sdkSolution(r){var g=new Array(81).fill(0),R=new Array(9).fill(0),C=new Array(9).fill(0),B=new Array(9).fill(0);
    function go(){var best=-1,bm=0,bc=10;for(var k=0;k<81;k++)if(!g[k]){var rr=Math.floor(k/9),cc=k%9,m=~(R[rr]|C[cc]|B[BOX(rr,cc)])&0x3FE,cnt=0,t=m;while(t){t&=t-1;cnt++}if(cnt<bc){bc=cnt;best=k;bm=m;if(cnt<=1)break}}
      if(best<0)return true;if(bc===0)return false;var r2=Math.floor(best/9),c2=best%9,x2=BOX(r2,c2);
      var ds=shuf([1,2,3,4,5,6,7,8,9],r);for(var q=0;q<9;q++){var d=ds[q],bit=1<<d;if(!(bm&bit))continue;g[best]=d;R[r2]|=bit;C[c2]|=bit;B[x2]|=bit;if(go())return true;g[best]=0;R[r2]&=~bit;C[c2]&=~bit;B[x2]&=~bit}return false}
    go();return g}
  function sdkMake(givens,seed){var r=mul(seed),sol=sdkSolution(r),p=sol.slice(),order=shuf(Array.apply(null,Array(81)).map(function(_,i){return i}),r),left=81;
    for(var k=0;k<81&&left>givens;k++){var i=order[k],v=p[i];p[i]=0;if(sdkCount(p.slice(),2)!==1)p[i]=v;else left--}
    return {p:p,s:sol}}
  var LV={easy:['Easy',40],medium:['Medium',32],hard:['Hard',26],daily:['Daily',32]};
  function sudoku(box){
    var S=null,timer=null;
    function key(l){return 'dineos-sdk-'+l+(l==='daily'?'-'+today():'')}
    function menu(){stop();
      box.innerHTML='<div class="sg"><h4 style="font:600 1.3rem \'Cormorant Garamond\',serif">Sudoku</h4><p class="sub">Fill every row, column and box with 1 to 9. Pick a level.</p><div class="lvb" style="flex-direction:column">'+Object.keys(LV).map(function(l){var sv=ls(key(l),null),b=ls('dineos-sdkbest-'+l,0);return '<button data-l="'+l+'" style="text-align:left;display:flex;justify-content:space-between;align-items:center"><span><b style="font-size:1rem">'+LV[l][0]+'</b><small>'+(l==='daily'?'Same puzzle for everyone today':LV[l][1]+' clues')+'</small></span><span style="color:var(--gold-hi);font-size:.8rem">'+(sv&&!sv.done?'Continue':b?'Best '+fmt(b):'New')+'</span></button>'}).join('')+'</div></div>';
      $$('[data-l]',box).forEach(function(b){b.onclick=function(){start(b.dataset.l)}})}
    function stop(){if(timer){clearInterval(timer);timer=null}}
    function start(l){var sv=ls(key(l),null);
      if(sv&&!sv.done){S=sv;S.l=l;draw();return}
      box.innerHTML='<p class="sub" style="text-align:center;margin:30px 0">Making a puzzle…</p>';
      setTimeout(function(){var pz=sdkMake(LV[l][1],l==='daily'?today()*7+3:Math.floor(Math.random()*2e9));
        S={l:l,p:pz.p,s:pz.s,v:pz.p.slice(),n:Array.apply(null,Array(81)).map(function(){return 0}),t:0,h:3,sel:-1,pen:false,hist:[],done:false,err:0};save();draw()},30)}
    function save(){lw(key(S.l),{l:S.l,p:S.p,s:S.s,v:S.v,n:S.n,t:S.t,h:S.h,pen:false,hist:[],done:S.done,err:S.err,sel:-1})}
    function conflicts(){var bad={},i,j;for(i=0;i<81;i++){if(!S.v[i])continue;for(j=0;j<81;j++){if(i===j||S.v[j]!==S.v[i])continue;var r1=Math.floor(i/9),r2=Math.floor(j/9),c1=i%9,c2=j%9;if(r1===r2||c1===c2||BOX(r1,c1)===BOX(r2,c2)){bad[i]=1;break}}}return bad}
    function draw(){stop();
      box.innerHTML='<div class="sg"><button class="back" id="sb" style="all:unset;color:var(--mut);font-size:.84rem;cursor:pointer;display:block;margin-bottom:8px">← Levels</button><div class="hd"><span>'+LV[S.l][0]+' · Mistakes <b id="se">'+S.err+'</b></span><span>Time <b id="st">'+fmt(S.t)+'</b></span></div><div style="position:relative"><div class="sdk" id="sg"></div></div>'
        +'<div class="row" style="margin-top:10px"><button class="btn ghost sm tg" id="sp">Pencil</button><button class="btn ghost sm" id="sx">Erase</button><button class="btn ghost sm" id="su">Undo</button><button class="btn ghost sm" id="sh">Hint ('+S.h+')</button></div><div class="pad" id="spad"></div></div>';
      var g=$('#sg',box),i;for(i=0;i<81;i++){var d=document.createElement('div');d.className='c';d.dataset.i=i;g.appendChild(d)}
      $('#spad',box).innerHTML=[1,2,3,4,5,6,7,8,9].map(function(n){return '<button data-n="'+n+'">'+n+'<small></small></button>'}).join('');
      g.onclick=function(e){var c=e.target.closest('.c');if(!c||S.done)return;S.sel=+c.dataset.i;paint()};
      $$('[data-n]',box).forEach(function(b){b.onclick=function(){put(+b.dataset.n)}});
      $('#sp',box).onclick=function(){S.pen=!S.pen;paint()};$('#sx',box).onclick=function(){put(0)};$('#su',box).onclick=undo;$('#sh',box).onclick=hint;$('#sb',box).onclick=function(){save();menu()};
      paint();timer=setInterval(function(){if(!box.isConnected){stop();save();return}if(S.done||document.hidden)return;S.t++;var e=$('#st',box);if(e)e.textContent=fmt(S.t);if(S.t%10===0)save()},1000)}
    function put(n){if(S.done||S.sel<0||S.p[S.sel])return;var i=S.sel;S.hist.push({i:i,v:S.v[i],n:S.n[i]});if(S.hist.length>200)S.hist.shift();
      if(S.pen&&n){if(S.v[i])return S.hist.pop(),void 0;S.n[i]^=1<<n}
      else{S.n[i]=0;S.v[i]=n;if(n&&n!==S.s[i]){S.err++;sfx('soft')}else if(n)sfx('tap');
        if(n){var r=Math.floor(i/9),c=i%9;for(var j=0;j<81;j++){var rr=Math.floor(j/9),cc=j%9;if(S.v[j]===0&&(rr===r||cc===c||BOX(rr,cc)===BOX(r,c)))S.n[j]&=~(1<<n)}}}
      paint();check()}
    function undo(){var h=S.hist.pop();if(!h||S.done)return;S.v[h.i]=h.v;S.n[h.i]=h.n;S.sel=h.i;paint()}
    function hint(){if(S.done||S.h<=0)return;var i=S.sel;if(i<0||S.p[i]||S.v[i]===S.s[i]){var e=[];for(var k=0;k<81;k++)if(!S.p[k]&&S.v[k]!==S.s[k])e.push(k);if(!e.length)return;i=e[Math.floor(Math.random()*e.length)];S.sel=i}
      S.h--;S.hist.push({i:i,v:S.v[i],n:S.n[i]});S.v[i]=S.s[i];S.n[i]=0;S.p[i]=S.s[i];/* hint cells become fixed */sfx('success');paint();check()}
    function check(){for(var i=0;i<81;i++)if(S.v[i]!==S.s[i])return;
      S.done=true;stop();var key2='dineos-sdkbest-'+S.l,b=ls(key2,0),nb=S.l!=='daily'&&(!b||S.t<b);if(nb)lw(key2,S.t);save();sfx('success');window.confetti&&window.confetti();
      var o=document.createElement('div');o.className='ov';o.innerHTML='<b>Solved!</b><p>Time '+fmt(S.t)+' · '+S.err+' mistake'+(S.err===1?'':'s')+'</p>'+(nb?'<p style="color:var(--gold-hi)">New best time!</p>':'')+'<button class="btn" id="sn">Play again</button><button class="btn ghost" id="sm">Levels</button>';
      $('#sg',box).parentNode.appendChild(o);$('#sn',box).onclick=function(){lr(key(S.l));if(S.l==='daily')menu();else start(S.l)};$('#sm',box).onclick=menu}
    function paint(){var cs=$$('#sg .c',box),bad=conflicts(),sv=S.sel>=0?S.v[S.sel]:0,sr=Math.floor(S.sel/9),sc=S.sel%9;
      cs.forEach(function(c,i){var r=Math.floor(i/9),cl=i%9,v=S.v[i],cls='c';if(S.p[i])cls+=' g';if(cl===2||cl===5)cls+=' b3';if(r===2||r===5)cls+=' b6';
        if(i===S.sel)cls+=' s';else if(S.sel>=0&&(r===sr||cl===sc||BOX(r,cl)===BOX(sr,sc)))cls+=' h';else if(sv&&v===sv)cls+=' s';
        if(bad[i]||(v&&v!==S.s[i]&&!S.p[i]))cls+=' e';c.className=cls;
        if(v)c.textContent=v;else if(S.n[i]){var h='';for(var k=1;k<=9;k++)h+='<span>'+((S.n[i]>>k)&1?k:'')+'</span>';c.innerHTML='<div class="nt">'+h+'</div>'}else c.textContent=''});
      var cnt=new Array(10).fill(0);S.v.forEach(function(v){if(v)cnt[v]++});$$('#spad [data-n]',box).forEach(function(b){var n=+b.dataset.n;b.disabled=cnt[n]>=9;b.querySelector('small').textContent=9-cnt[n]>0?9-cnt[n]:''});
      var se=$('#se',box);if(se)se.textContent=S.err;$('#sp',box).classList.toggle('on',S.pen);$('#sh',box).textContent='Hint ('+S.h+')'}
    menu()}

  /* ============ CHESS vs COMPUTER ============ */
  var PV={p:100,n:320,b:330,r:500,q:900,k:0},GL={k:'♚︎',q:'♛︎',r:'♜︎',b:'♝︎',n:'♞︎',p:'♟︎'};
  function evalPos(ch){var b=ch.board(),s=0;for(var r=0;r<8;r++)for(var c=0;c<8;c++){var q=b[r][c];if(!q)continue;var v=PV[q.type],cen=3.5-Math.max(Math.abs(c-3.5),Math.abs(r-3.5))*.5;
      if(q.type==='p')v+=(q.color==='w'?(6-r):(r-1))*6+cen*2;else if(q.type==='n'||q.type==='b')v+=cen*8;else if(q.type==='q')v+=cen*2;else if(q.type==='k')v+=0;
      s+=q.color==='w'?v:-v}return s}
  function order(ms){return ms.sort(function(a,b){return (b.captured?10*PV[b.captured]-PV[b.piece]/10:0)+(b.promotion?800:0)-((a.captured?10*PV[a.captured]-PV[a.piece]/10:0)+(a.promotion?800:0))})}
  var DL=0,NC=0;
  function search(ch,d,al,be,ply){var ms=ch.moves({verbose:true});
    if(!ms.length)return ch.in_check()?(ch.turn()==='w'?-99999+ply:99999-ply):0;
    if(d===0)return evalPos(ch);
    if((++NC&127)===0&&Date.now()>DL)throw 'tm';
    ms=order(ms);var w=ch.turn()==='w',best=w?-1e9:1e9;
    for(var i=0;i<ms.length;i++){ch.move(ms[i]);var v;try{v=search(ch,d-1,al,be,ply+1)}catch(e){ch.undo();throw e}ch.undo();if(w){if(v>best)best=v;if(best>al)al=best}else{if(v<best)best=v;if(best<be)be=best}if(al>=be)break}return best}
  function pickMove(ch,level){var ms=ch.moves({verbose:true});if(!ms.length)return null;
    if(level==='easy'){var caps=ms.filter(function(m){return m.captured});if(caps.length&&Math.random()<.5)return caps[Math.floor(Math.random()*caps.length)];return ms[Math.floor(Math.random()*ms.length)]}
    var maxD=level==='medium'?2:4,w=ch.turn()==='w',best=null,t0=Date.now();DL=t0+(level==='medium'?700:1600);ms=order(shuf(ms,Math.random));
    for(var d=1;d<=maxD;d++){var bm=null,bv=w?-1e9:1e9,ok=true;
      try{for(var i=0;i<ms.length;i++){ch.move(ms[i]);var v;try{v=search(ch,d-1,-1e9,1e9,1)}catch(e){ch.undo();throw e}ch.undo();v+=Math.random()*(level==='medium'?10:2);if(w?v>bv:v<bv){bv=v;bm=ms[i]}}}catch(e){if(e!=='tm')throw e;ok=false}
      if(ok&&bm){best=bm;ms=ms.filter(function(m){return m!==bm});ms.unshift(bm)}else break;if(Date.now()>DL)break}
    return best||ms[0]}
  function chessGame(box){
    if(typeof Chess==='undefined'){box.innerHTML='<p class="sub">Chess could not load. Check your internet and try again.</p>';return}
    var built=false,ch,me='w',level=ls('dineos-chess-level','medium'),sel=null,hint=[],last=null,busy=false,over='',cap={w:[],b:[]};
    function menu(){built=false;box.innerHTML='<div class="sg"><h4 style="font:600 1.3rem \'Cormorant Garamond\',serif">Chess vs computer</h4><p class="sub">Choose the computer level and your colour.</p><div class="lvb" id="cl"><button data-l="easy">Easy<small>Relaxed</small></button><button data-l="medium">Medium<small>Thinks 2 moves ahead</small></button><button data-l="hard">Hard<small>Thinks 3 moves ahead</small></button></div><div class="lvb" id="cc"><button data-c="w">Play White<small>You move first</small></button><button data-c="b">Play Black<small>Computer moves first</small></button></div><button class="btn" id="cg" style="width:100%">Start game</button></div>';
      function mark(){$$('#cl button',box).forEach(function(b){b.classList.toggle('on',b.dataset.l===level)});$$('#cc button',box).forEach(function(b){b.classList.toggle('on',b.dataset.c===me)})}
      mark();$('#cl',box).onclick=function(e){var b=e.target.closest('[data-l]');if(b){level=b.dataset.l;lw('dineos-chess-level',level);mark()}};$('#cc',box).onclick=function(e){var b=e.target.closest('[data-c]');if(b){me=b.dataset.c;mark()}};$('#cg',box).onclick=newGame}
    function newGame(){built=false;ch=new Chess();sel=null;hint=[];last=null;busy=false;over='';cap={w:[],b:[]};draw();if(ch.turn()!==me)comp()}
    function status(){if(over)return over;if(ch.in_checkmate())return ch.turn()===me?'Checkmate. You lost.':'Checkmate! You win!';if(ch.in_stalemate())return 'Draw by stalemate.';if(ch.in_threefold_repetition())return 'Draw by repetition.';if(ch.insufficient_material&&ch.insufficient_material())return 'Draw. Not enough pieces.';if(ch.in_draw())return 'Draw.';return ''}
    function draw(){var s=status(),flip=me==='b',bd=ch.board(),h='';
      var chk=ch.in_check()?kingSq(ch.turn()):'';
      for(var vr=0;vr<8;vr++)for(var vc=0;vc<8;vc++){var r=flip?7-vr:vr,c=flip?7-vc:vc,sq='abcdefgh'[c]+(8-r),p=bd[r][c],cls='q '+((r+c)%2?'d':'l');
        if(last&&(last.from===sq||last.to===sq))cls+=' lm';if(sel===sq)cls+=' sel';if(chk===sq)cls+=' ck';var hm=hint.filter(function(m){return m.to===sq})[0];if(hm)cls+=' mv'+(p?' cp':'');
        h+='<div class="'+cls+'" data-q="'+sq+'">'+(vc===0?'<span class="cr" style="left:2px;top:1px">'+(8-r)+'</span>':'')+(vr===7?'<span class="cr" style="right:2px;bottom:1px">'+'abcdefgh'[c]+'</span>':'')+(p?'<span class="p '+(p.color==='w'?'pw':'pb')+'">'+GL[p.type]+'</span>':'')+'</div>'}
      var st1=s||(busy?'Computer is thinking…':ch.turn()===me?'Your move'+(ch.in_check()?' (check!)':''):'');
      if(!built||!$('#cbd',box)){built=true;
        box.innerHTML='<div class="sg"><button class="back" id="cb" style="all:unset;color:var(--mut);font-size:.84rem;cursor:pointer;display:block;margin-bottom:8px">← Back</button><div class="hd"><span>You: '+(me==='w'?'White':'Black')+' · '+({easy:'Easy',medium:'Medium',hard:'Hard'}[level])+'</span><span id="cs" style="white-space:nowrap"></span></div><div class="chbw"><div class="chb" id="cbd"></div></div>'
          +'<div class="cap" id="cp1"></div><div class="row" style="margin-top:0"><button class="btn ghost sm" id="cu">Undo</button><button class="btn ghost sm" id="cn">New game</button></div></div>';
        $('#cbd',box).onclick=tap;$('#cb',box).onclick=menu;$('#cn',box).onclick=menu;$('#cu',box).onclick=undo}
      $('#cbd',box).innerHTML=h;$('#cs',box).textContent=st1;$('#cp1',box).textContent=cap[me].map(function(t){return GL[t]}).join('')||'\u00a0';
      if(s&&!over){over=s;sfx(s.indexOf('win')>0?'success':'soft');if(s.indexOf('win')>0)window.confetti&&window.confetti()}}
    function kingSq(color){var b=ch.board();for(var r=0;r<8;r++)for(var c=0;c<8;c++)if(b[r][c]&&b[r][c].type==='k'&&b[r][c].color===color)return 'abcdefgh'[c]+(8-r);return ''}
    function tap(e){var q=e.target.closest('[data-q]');if(!q||busy||status()||ch.turn()!==me)return;var sq=q.dataset.q;
      var mv=hint.filter(function(m){return m.to===sq})[0];
      if(mv){do1(mv);return}
      var p=ch.get(sq);if(p&&p.color===me){sel=sq;hint=ch.moves({square:sq,verbose:true})}else{sel=null;hint=[]}draw()}
    function do1(m){var r=ch.move({from:m.from,to:m.to,promotion:'q'});if(r&&r.captured)cap[r.color].push(r.captured);last=r;sel=null;hint=[];sfx(r&&r.captured?'soft':'tap');draw();if(!status())comp()}
    function comp(){busy=true;draw();setTimeout(function(){var m=pickMove(ch,level);busy=false;if(!m||!box.isConnected){draw();return}var r=ch.move(m);if(r&&r.captured)cap[r.color].push(r.captured);last=r;sfx(r&&r.captured?'soft':'tap');draw()},350)}
    function undo(){if(busy)return;var n=0;while(ch.history().length&&n<2){var u=ch.undo();if(u&&u.captured)cap[u.color].pop();n++;if(ch.turn()===me)break}over='';sel=null;hint=[];var h=ch.history({verbose:true});last=h.length?h[h.length-1]:null;draw();if(ch.turn()!==me&&!status())comp()}
    menu()}

  /* ============ WORD GUESS ============ */
  var COMMON=('about above actor adapt admit adult after again agree ahead alarm album alert alive allow alone along alter among angel anger angry apart apple apply arena argue arise armor aside asset avoid awake award aware badly baker basic beach began begin being below bench birth black blame blank blind block blood board boost booth bound brain brand brave bread break brick bride brief bring broad brown brush build bunch buyer cable candy carry catch cause chain chair chalk charm chart chase cheap check cheek chess chest chief child chill choir chose civil claim class clean clear clerk click cliff climb clock close cloth cloud coach coast coral couch could count court cover crack craft crane crash crazy cream crime cross crowd crown cruel crush curve cycle daily dance dealt death debut delay depth dirty doubt dozen draft drama dream dress drift drink drive eager early earth eight elect elite empty enemy enjoy enter entry equal error event every exact exist extra faith false fancy fault feast fence fever fiber field fifth fifty fight final first flame flash fleet float floor flour focus force forth forty forum found frame fresh front fruit fully funny giant given glass globe glory grace grade grain grand grant grape graph grass great green greet grief group guard guess guest guide habit happy harsh heart heavy hello honey honor horse hotel house human humor ideal image imply index inner input issue ivory japan jewel joint judge juice knife knock known label labor large laser later laugh layer learn lease least leave legal lemon level light limit local logic loose lover lower loyal lucky lunch magic major maker march match maybe mayor meant medal media melon mercy merge merit metal meter might minor minus mixed model money month moral motor mount mouse mouth movie music naive nerve never newly night noble noise north novel nurse ocean offer often olive onion opera orbit order other ought outer owner paint panel paper party pasta patch pause peace pearl phase phone photo piano piece pilot pitch pizza place plain plane plant plate plaza point polar pound power press price pride prime print prior prize proof proud prove pulse punch queen quick quiet quite quote radio raise range rapid ratio reach react ready realm rebel refer relax reply rider ridge right rival river roast robot rocky round route royal rural salad sauce scale scare scene scope score sense serve seven shade shake shall shape share sharp sheep sheet shelf shell shift shine shirt shock shoot shore short shown sight silly since sixth skill sleep slice slide small smart smell smile smoke snack solid solve sorry sound south space spare speak speed spell spend spice spicy split spoon sport staff stage stair stamp stand start state steak steam steel stick still stock stone store storm story stove strip study stuff style sugar suite sunny super sweet swing table taste teach thank theme thick thing think third those three throw thumb tiger tight tired title toast today token tooth topic total touch tough tower trace track trade trail train treat trend trial tribe trick truck truly trust truth twice uncle under union unity until upper upset urban usage usual valid value video visit vital vivid voice waste watch water wheat wheel where which while white whole whose woman world worry worth would wound write wrong yield young youth zebra').split(' ');
  var FOODW=('apple bacon bagel baked basil beans berry bhaji bhel bland bowls bread broth brown bun s brunt burnt candy cakes chaat chana chard cheek chili chips chive choco cider cocoa combo cream crisp crust cumin curds curry dahi dairy dates dosai dough feast fiery flour fresh fried fruit fudge garam ghee glaze grain grape gravy grill honey icing jelly juice kebab khoya lassi lemon lunch mango maple masal meals melon mince mocha mousse naans olive onion pasta pesto pizza plate prawn puffs pulao pulse punch puree rajma raita rasam resto rolls roast salad salsa samosa sauce savor shake slice snack soup spice spicy steak sugar sushi sweet syrup tacos tangy tasty thali toast tofu treat tikka upma vadas wafer wheat yeast yummy zesty paneer').split(' ').filter(function(w){return w.length===5});
  function word(box){
    var mode=ls('dineos-wg-mode','common'),W,answer,rows,cur,over,kb,daily=false,seedDay=today();
    function stats(){return ls('dineos-wg-stats',{p:0,w:0,s:0,b:0})}
    function menu(){var s=stats(),dd=ls('dineos-wg-daily',null),doneD=dd&&dd.d===today();
      box.innerHTML='<div class="sg"><h4 style="font:600 1.3rem \'Cormorant Garamond\',serif">Word guess</h4><p class="sub">Guess the 5-letter word in 6 tries. Green is the right spot, gold is the wrong spot, grey is not in the word.</p><div class="lvb" style="flex-direction:column"><button data-m="daily" style="text-align:left"><b style="font-size:1rem">Daily word</b><small>'+(doneD?'Done today: '+(dd.w?'solved':'missed')+'. Come back tomorrow':'One word for everyone each day')+'</small></button><button data-m="common" style="text-align:left"><b style="font-size:1rem">Everyday words</b><small>A new random word each game</small></button><button data-m="food" style="text-align:left"><b style="font-size:1rem">Food words</b><small>Dishes, spices and ingredients</small></button></div><p class="hint" style="text-align:center">Played '+s.p+' · Won '+s.w+' · Streak '+s.s+' · Best streak '+s.b+'</p></div>';
      $$('[data-m]',box).forEach(function(b){b.onclick=function(){start(b.dataset.m)}})}
    function start(m){daily=m==='daily';if(!daily){mode=m;lw('dineos-wg-mode',m)}
      var dd=ls('dineos-wg-daily',null);if(daily&&dd&&dd.d===today()){menu();return}
      var L=(daily?COMMON:(m==='food'?FOODW:COMMON)).filter(function(w){return w.length===5});answer=daily?L[Math.floor(mul(today())()*L.length)]:L[Math.floor(Math.random()*L.length)];
      rows=[];cur='';over=false;kb={};draw()}
    function score(g){var res=['no','no','no','no','no'],a=answer.split(''),i;for(i=0;i<5;i++)if(g[i]===a[i]){res[i]='ok';a[i]=null}for(i=0;i<5;i++)if(res[i]!=='ok'){var k=a.indexOf(g[i]);if(k>=0){res[i]='in';a[k]=null}}return res}
    function draw(){var h='';for(var r=0;r<6;r++){var g=rows[r]?rows[r].g:(r===rows.length?cur:''),sc=rows[r]?rows[r].s:null;h+='<div class="w" id="wr'+r+'">';for(var c=0;c<5;c++)h+='<div class="t'+(sc?' '+sc[c]:(g[c]?' f':''))+'">'+(g[c]||'')+'</div>';h+='</div>'}
      var kr=['qwertyuiop','asdfghjkl','zxcvbnm'];
      box.innerHTML='<div class="sg"><button class="back" id="wb" style="all:unset;color:var(--mut);font-size:.84rem;cursor:pointer;display:block;margin-bottom:8px">← Back</button><div style="position:relative"><div class="wg" id="wg">'+h+'</div></div><p class="hint" id="wm" style="text-align:center;min-height:1.4em;margin:10px 0 0"></p><div class="kb">'+kr.map(function(r,i){return '<div>'+(i===2?'<button class="wide" data-k="enter">Enter</button>':'')+r.split('').map(function(k){return '<button data-k="'+k+'"'+(kb[k]?' class="'+kb[k]+'"':'')+'>'+k+'</button>'}).join('')+(i===2?'<button class="wide" data-k="del">Del</button>':'')+'</div>'}).join('')+'</div></div>';
      $('#wb',box).onclick=menu;$$('[data-k]',box).forEach(function(b){b.onclick=function(){key(b.dataset.k)}})}
    function msg(t){var e=$('#wm',box);if(e)e.textContent=t}
    function key(k){if(over||typeof cur!=='string')return;
      if(k==='del'){cur=cur.slice(0,-1);return draw()}
      if(k==='enter'){if(cur.length<5){msg('Not enough letters');var w=$('#wr'+rows.length,box);if(w){w.classList.remove('sh');void w.offsetWidth;w.classList.add('sh')}return}
        var sc=score(cur);rows.push({g:cur,s:sc});var rank={no:1,in:2,ok:3};cur.split('').forEach(function(ch,i){if(!kb[ch]||rank[sc[i]]>rank[kb[ch]])kb[ch]=sc[i]});
        var win=cur===answer,end=win||rows.length===6;cur='';draw();
        if(end){over=true;var s=stats();s.p++;if(win){s.w++;s.s++;s.b=Math.max(s.b,s.s);sfx('success');window.confetti&&window.confetti()}else{s.s=0;sfx('soft')}lw('dineos-wg-stats',s);if(daily)lw('dineos-wg-daily',{d:today(),w:win});
          msg(win?'Well done! You got it in '+rows.length+(rows.length===1?' try':' tries')+'.':'The word was '+answer.toUpperCase()+'.');var b=document.createElement('div');b.className='row';b.innerHTML='<button class="btn" id="wn">'+(daily?'Back':'Play again')+'</button>';$('.sg',box).appendChild(b);$('#wn',box).onclick=function(){daily?menu():start(mode)}}
        return}
      if(/^[a-z]$/.test(k)&&cur.length<5){cur+=k;draw();var ts=$$('#wr'+rows.length+' .t',box);if(ts[cur.length-1])ts[cur.length-1].classList.add('pop')}}
    var onKey=function(e){if(!box.isConnected){document.removeEventListener('keydown',onKey);return}if(e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key;if(k==='Enter')key('enter');else if(k==='Backspace')key('del');else if(/^[a-zA-Z]$/.test(k))key(k.toLowerCase())};
    document.addEventListener('keydown',onKey);menu()}

  /* ============ BRICK BREAKER ============ */
  function bricks(box){
    var W=360,H=540,cv,x,raf=0,S,best=ls('dineos-brick-best',0),paused=true,msgT='';
    var COLS=['#e4573d','#f0883e','#f2c14e','#7bc47f','#4fa3d1','#9a6fd1'];
    function level(n){var rows=Math.min(7,3+n),b=[],cols=8,bw=(W-20)/cols;for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){if(n%3===2&&(c+r)%4===3)continue;if(n%3===0&&r%2&&(c===0||c===cols-1))continue;var hp=(r<Math.floor(n/2)&&n>1)?2:1;b.push({x:10+c*bw,y:60+r*22,w:bw-3,h:19,hp:hp,col:COLS[r%6]})}return b}
    function reset(full){if(full){S={lv:1,sc:0,lives:3,pw:80,pu:{},caps:[]};}
      S.br=level(S.lv);S.px=W/2;S.stuck=true;S.bx=W/2;S.by=490;S.vx=0;S.vy=0;S.caps=[];S.over=false;S.win=false}
    function speed(){return 300+(S.lv-1)*22}
    function launch(){if(!S.stuck||S.over)return;var a=-Math.PI/2+(Math.random()*.6-.3),sp=speed()*(S.pu.slow>0?.7:1);S.vx=Math.cos(a)*sp;S.vy=Math.sin(a)*sp;S.stuck=false;sfx('tap')}
    function menu(){stopLoop();box.innerHTML='<div class="sg"><h4 style="font:600 1.3rem \'Cormorant Garamond\',serif">Brick breaker</h4><p class="sub">Drag to move the paddle, tap to launch the ball. Catch the falling gifts. Best score: '+best+'</p><button class="btn" id="bgo" style="width:100%">Play</button></div>';$('#bgo',box).onclick=function(){reset(true);paused=false;build()}}
    function build(){box.innerHTML='<div class="sg"><button class="back" id="bb" style="all:unset;color:var(--mut);font-size:.84rem;cursor:pointer;display:block;margin-bottom:8px">← Back</button><div class="hd"><span>Level <b id="bl">'+S.lv+'</b> · Lives <b id="bv">'+S.lives+'</b></span><span>Score <b id="bs">'+S.sc+'</b></span></div><div class="bk" id="bk"><canvas id="bc" width="'+W*2+'" height="'+H*2+'"></canvas></div><div class="row"><button class="btn ghost sm" id="bp">Pause</button></div></div>';
      cv=$('#bc',box);x=cv.getContext('2d');x.scale(2,2);
      function mv(e){var r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W;S.px=Math.max(S.pw/2,Math.min(W-S.pw/2,px))}
      cv.addEventListener('pointermove',function(e){mv(e)});cv.addEventListener('pointerdown',function(e){mv(e);if(paused){paused=false;last=performance.now()}else launch()});
      $('#bb',box).onclick=menu;$('#bp',box).onclick=function(){paused=!paused;this.textContent=paused?'Resume':'Pause';if(!paused)last=performance.now()};
      var kd=function(e){if(!box.isConnected){document.removeEventListener('keydown',kd);return}if(e.key==='ArrowLeft')S.px=Math.max(S.pw/2,S.px-24);else if(e.key==='ArrowRight')S.px=Math.min(W-S.pw/2,S.px+24);else if(e.key===' '){e.preventDefault();launch()}};document.addEventListener('keydown',kd);
      last=performance.now();stopLoop();raf=requestAnimationFrame(loop)}
    var last=0;function stopLoop(){if(raf)cancelAnimationFrame(raf);raf=0}
    function hud(){var a=$('#bl',box),b=$('#bv',box),c=$('#bs',box);if(a)a.textContent=S.lv;if(b)b.textContent=S.lives;if(c)c.textContent=S.sc}
    function loop(t){if(!box.isConnected||!cv||!cv.isConnected){raf=0;return}raf=requestAnimationFrame(loop);var dt=Math.min(.033,(t-last)/1000);last=t;if(document.hidden)paused=true;if(!paused&&!S.over)step(dt);render()}
    function hurt(){S.lives--;S.pu={};S.pw=80;S.caps=[];sfx('soft');if(S.lives<=0){S.over=true;if(S.sc>best){best=S.sc;lw('dineos-brick-best',best)}}else{S.stuck=true;S.bx=S.px;S.by=490;S.vx=S.vy=0}hud()}
    function step(dt){
      ['wide','slow'].forEach(function(k){if(S.pu[k]>0){S.pu[k]-=dt;if(S.pu[k]<=0){delete S.pu[k];if(k==='wide')S.pw=80}}});if(S.pu.wide>0)S.pw=130;
      S.px=Math.max(S.pw/2,Math.min(W-S.pw/2,S.px));
      if(S.stuck){S.bx=S.px;S.by=490;return}
      var n=Math.ceil(Math.hypot(S.vx,S.vy)*dt/4),i;for(i=0;i<n;i++){var f=dt/n;S.bx+=S.vx*f;S.by+=S.vy*f;
        if(S.bx<7){S.bx=7;S.vx=Math.abs(S.vx)}if(S.bx>W-7){S.bx=W-7;S.vx=-Math.abs(S.vx)}if(S.by<7){S.by=7;S.vy=Math.abs(S.vy)}
        if(S.vy>0&&S.by>=494&&S.by<=508&&Math.abs(S.bx-S.px)<=S.pw/2+6){var k=(S.bx-S.px)/(S.pw/2),a=-Math.PI/2+k*1.05,sp=Math.min(560,Math.hypot(S.vx,S.vy)*1.01);S.vx=Math.cos(a)*sp;S.vy=Math.sin(a)*sp;S.by=494;sfx('tap')}
        for(var j=0;j<S.br.length;j++){var b=S.br[j];if(S.bx+6>b.x&&S.bx-6<b.x+b.w&&S.by+6>b.y&&S.by-6<b.y+b.h){var ox=Math.min(S.bx+6-b.x,b.x+b.w-(S.bx-6)),oy=Math.min(S.by+6-b.y,b.y+b.h-(S.by-6));if(ox<oy){S.vx=-S.vx;S.bx+=S.vx>0?ox:-ox}else{S.vy=-S.vy;S.by+=S.vy>0?oy:-oy}
          b.hp--;if(b.hp<=0){S.br.splice(j,1);S.sc+=10*S.lv;if(Math.random()<.14)S.caps.push({x:b.x+b.w/2,y:b.y,t:['wide','slow','life'][Math.floor(Math.random()*3)]});sfx('tap')}else S.sc+=3;hud();break}}
        if(S.by>H+10){hurt();return}}
      S.caps.forEach(function(c){c.y+=130*dt});
      S.caps=S.caps.filter(function(c){if(c.y>=490&&c.y<=514&&Math.abs(c.x-S.px)<=S.pw/2+10){if(c.t==='life')S.lives=Math.min(5,S.lives+1);else S.pu[c.t]=c.t==='wide'?12:9;sfx('success');hud();return false}return c.y<H+20});
      if(!S.br.length){S.lv++;S.sc+=50;reset(false);hud();msgT='Level '+S.lv}}
    function render(){x.fillStyle='#0d0b08';x.fillRect(0,0,W,H);
      S.br.forEach(function(b){x.fillStyle=b.col;x.globalAlpha=b.hp>1?1:.82;x.fillRect(b.x,b.y,b.w,b.h);if(b.hp>1){x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2)}});x.globalAlpha=1;
      x.fillStyle='#d9b46a';var pw=S.pw;x.beginPath();x.roundRect?x.roundRect(S.px-pw/2,498,pw,12,6):x.rect(S.px-pw/2,498,pw,12);x.fill();
      x.fillStyle='#fff';x.beginPath();x.arc(S.bx,S.by,6,0,Math.PI*2);x.fill();
      S.caps.forEach(function(c){x.fillStyle={wide:'#4fa3d1',slow:'#7bc47f',life:'#e4573d'}[c.t];x.beginPath();x.arc(c.x,c.y,10,0,Math.PI*2);x.fill();x.fillStyle='#fff';x.font='700 10px Inter,sans-serif';x.textAlign='center';x.fillText({wide:'W',slow:'S',life:'+1'}[c.t],c.x,c.y+4)});
      x.textAlign='center';x.fillStyle='rgba(255,255,255,.8)';x.font='600 14px Inter,sans-serif';
      if(S.stuck&&!S.over&&!paused)x.fillText('Tap to launch',W/2,440);
      if(paused&&!S.over){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,0,W,H);x.fillStyle='#e9c887';x.font='600 22px Inter,sans-serif';x.fillText('Tap to play',W/2,H/2)}
      if(S.over){x.fillStyle='rgba(10,8,4,.85)';x.fillRect(0,0,W,H);x.fillStyle='#e9c887';x.font='600 28px "Cormorant Garamond",serif';x.fillText('Game over',W/2,230);x.fillStyle='#fff';x.font='500 16px Inter,sans-serif';x.fillText('Score '+S.sc+' · Best '+best,W/2,265);x.fillText('Tap to play again',W/2,305)}
      if(S.over&&!S.sw){S.sw=1;var cvv=cv;cvv.onclick=function(){if(S.over){reset(true);S.sw=0;paused=false;last=performance.now();hud()}}}}
    menu()}

  window.Solo={sudoku:sudoku,chess:chessGame,word:word,brick:bricks,_t:{sdkMake:sdkMake,sdkCount:sdkCount,pickMove:pickMove}};
})();
