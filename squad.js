/* Play with friends: Ludo, Snakes & Ladders, Chess, Tic-Tac-Toe, Connect Four, Quiz Race.
   Rooms use Supabase Realtime broadcast. Nothing is stored. Rules live in engines.js. */
(function(){
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const COL=['#ef4444','#22c55e','#f5b400','#3b82f6'],PN=['Red','Green','Yellow','Blue'],EMO=['😂','🔥','👏','😎','😱','❤️'],PH=['Your turn!','Good game','Nice move','Well played','Hurry up 😄','One more game?','Oops!','Thank you'];
  const GAMES={
    ludo:{name:'Ludo',min:2,max:4,icon:'🎲',blurb:'Roll a 6 to start. Bring all 4 tokens home.',grp:'b'},
    snl:{name:'Snakes & Ladders',min:2,max:4,icon:'🐍',blurb:'Race to 100. Ladders up, snakes down.',grp:'b'},
    chess:{name:'Chess',min:2,max:2,icon:'♞',blurb:'Two players. Full chess rules.',grp:'b'},
    ttt:{name:'Tic-Tac-Toe',min:2,max:2,icon:'❌',blurb:'Three in a row wins. One minute.',grp:'b'},
    c4:{name:'Connect Four',min:2,max:2,icon:'🔴',blurb:'Drop discs. Connect four to win.',grp:'b'},
    tyc:{name:'City Tycoon',min:2,max:4,icon:'🏙️',blurb:'Buy Indian cities, collect rent, build up. 14 rounds. Richest player wins.',grp:'b'},
    quiz:{name:'Quiz Battle',min:2,max:8,icon:'🧠',blurb:'Pick a topic. 440+ questions, fresh every time. Right and fast scores most.',grp:'g'}};
  const st=document.createElement('style');st.textContent=`
.sq .gcard{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:12px;border:1px solid var(--line);background:none;color:var(--tx);margin-bottom:8px}.sq .gcard.on{border-color:var(--gold);background:rgba(217,180,106,.1)}.sq .gcard i{font-style:normal;font-size:1.7rem;width:2.2rem;text-align:center}.sq .gcard b{display:block;font-weight:600}.sq .gcard small{color:var(--mut)}
.sq .grp{font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;color:var(--gold);margin:14px 0 8px}
.sq .code{font:400 2.4rem var(--fd);letter-spacing:.35em;text-align:center;color:var(--gold-hi);margin:6px 0 14px;padding-left:.35em}.sq .pl{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);font-size:.92rem}
.sq .dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:8px;vertical-align:-1px}
.sq .pbar{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.sq .pchip{padding:.35em .7em;border:1px solid var(--line);font-size:.8rem;display:flex;align-items:center;border-radius:99px}.sq .pchip.turn{border-color:var(--gold);box-shadow:0 0 14px rgba(217,180,106,.45);background:rgba(217,180,106,.08)}
.sq .msg{text-align:center;color:var(--gold-hi);margin:10px 0;min-height:1.4em}
.sq .emo{display:flex;justify-content:center;gap:6px;margin-top:12px}.sq .emo button{background:none;border:1px solid var(--line);border-radius:99px;font-size:1.15rem;padding:.2em .55em}
.sq .ggrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.sq .ggrid .gcard{flex-direction:column;align-items:flex-start;gap:4px;margin:0;padding:14px;border-radius:14px;transition:transform .15s,border-color .15s}.sq .ggrid .gcard:active{transform:scale(.97)}.sq .ggrid .gcard i{font-size:2rem;width:auto;text-align:left}.sq .gbl{margin:10px 0}
.sq .joinr{display:flex;gap:8px;margin:12px 0}.sq .joinr input{flex:1;min-width:0;text-transform:uppercase;letter-spacing:.3em;text-align:center}
.sq .invb{border:1px solid var(--gold);background:rgba(217,180,106,.1);border-radius:14px;padding:12px 14px;margin-bottom:12px}.sq .invb b{display:block}.sq .invb em{font-style:normal;color:var(--gold-hi);letter-spacing:.2em}
.sq .invr{display:flex;gap:8px;justify-content:center;margin-bottom:14px}
.sq .phr{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:10px}.sq .phr button{background:none;border:1px solid var(--line);color:var(--mut);border-radius:99px;font-size:.76rem;padding:.35em .8em}
.fl.sp{font-size:1rem;font-weight:600;background:var(--sheet,#1b1710);color:var(--gold-hi);border:1px solid var(--gold);border-radius:99px;padding:.4em .9em;white-space:nowrap}.fl.sp small{display:inline;margin-left:6px;color:var(--mut)}
.fl{position:fixed;left:50%;bottom:90px;z-index:60;pointer-events:none;text-align:center;animation:flo 2.2s ease-out forwards;font-size:2.6rem}.fl small{display:block;font-size:.7rem;color:var(--gold-hi)}@keyframes flo{from{transform:translate(-50%,0) scale(.6);opacity:0}15%{opacity:1;transform:translate(-50%,-30px) scale(1.15)}to{transform:translate(-50%,-220px) scale(1);opacity:0}}
.sq .dice{width:64px;height:64px;margin:10px auto;border-radius:14px;background:linear-gradient(145deg,#fff,#e8dcc0);color:#1a1409;display:flex;align-items:center;justify-content:center;font-size:2.6rem;box-shadow:0 6px 16px rgba(0,0,0,.5),inset 0 -3px 0 rgba(0,0,0,.12)}.sq .dice.roll{animation:dr .5s linear infinite}@keyframes dr{0%{transform:rotate(0) scale(1)}50%{transform:rotate(180deg) scale(1.12)}100%{transform:rotate(360deg) scale(1)}}
.sq .lg{display:grid;grid-template-columns:repeat(14,1fr);gap:1px;background:#3a2a10;border:3px solid #d9b46a;border-radius:8px;padding:1px;aspect-ratio:1;box-shadow:0 8px 24px rgba(0,0,0,.55)}
.sq .lc{aspect-ratio:1;position:relative;display:flex;align-items:center;justify-content:center;background:#241c10}.sq .lc.r{background:#f6ecd2}.sq .lc.sf{background:#f6ecd2}.sq .lc.sf::after{content:"★";color:#c8901a;font-size:.8rem;position:absolute}
.sq .lc.st0{background:#ef4444}.sq .lc.st1{background:#22c55e}.sq .lc.st2{background:#f5b400}.sq .lc.st3{background:#3b82f6}
.sq .lc.l0{background:#fca5a5}.sq .lc.l1{background:#86efac}.sq .lc.l2{background:#fde68a}.sq .lc.l3{background:#93c5fd}
.sq .lc.y0{background:#b91c1c}.sq .lc.y1{background:#15803d}.sq .lc.y2{background:#b88400}.sq .lc.y3{background:#1d4ed8}
.sq .lc.ys{background:radial-gradient(circle,#ffffff55 55%,transparent 58%)}
.sq .lc.cc0{background:#ef4444}.sq .lc.cc1{background:#22c55e}.sq .lc.cc2{background:#f5b400}.sq .lc.cc3{background:#3b82f6}
.sq .tk{width:86%;height:86%;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:.6rem;font-weight:800;color:#fff;padding:0;cursor:default;box-shadow:0 2px 5px rgba(0,0,0,.6),inset 0 -3px 4px rgba(0,0,0,.25),inset 0 3px 4px rgba(255,255,255,.4);transition:transform .12s}
.sq .tk.go{cursor:pointer;animation:pulseT .8s infinite;z-index:2}@keyframes pulseT{0%,100%{transform:scale(1);box-shadow:0 0 0 0 #fff}50%{transform:scale(1.22);box-shadow:0 0 0 5px rgba(255,255,255,.55)}}
.sq .yard{display:flex;gap:3px;margin-left:8px}.sq .yard i{width:11px;height:11px;border-radius:50%;display:inline-block;border:1px solid #fff8}
.sq .sw{position:relative}.sq .sb{display:grid;grid-template-columns:repeat(10,1fr);gap:1px;background:#3a2a10;border:3px solid #d9b46a;border-radius:8px;padding:1px;aspect-ratio:1;box-shadow:0 8px 24px rgba(0,0,0,.55)}
.sq .sc{position:relative;background:#fff1c9;font-size:.55rem;font-weight:700;color:#7a5a1a;display:flex;align-items:flex-start;padding:1px 3px}.sq .sc.a{background:#fde3a1}.sq .sc.end{background:#fbbf24;font-size:.8rem}
.sq .sc .pw{position:absolute;inset:auto 0 2px 0;display:flex;justify-content:center;gap:2px;flex-wrap:wrap}.sq .sc .pw i{width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.6);background-image:radial-gradient(circle at 35% 30%,rgba(255,255,255,.7),transparent 55%)}
.sq .ov{position:absolute;inset:3px;width:calc(100% - 6px);height:calc(100% - 6px);pointer-events:none}
.sq .tt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:340px;margin:10px auto}.sq .tt button{aspect-ratio:1;border:2px solid var(--line2);background:#17140f;font-size:3.4rem;font-weight:800;padding:0;border-radius:12px;color:var(--tx)}.sq .tt button.w{border-color:var(--gold);background:rgba(217,180,106,.18)}.sq .tt .X{color:#f5b400}.sq .tt .O{color:#60a5fa}
.sq .c4{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;background:#1d4ed8;padding:8px;border-radius:12px;max-width:380px;margin:10px auto;box-shadow:0 8px 24px rgba(0,0,0,.55)}.sq .c4 button{aspect-ratio:1;border-radius:50%;border:0;padding:0;background:#0b1e55;box-shadow:inset 0 3px 6px rgba(0,0,0,.6)}.sq .c4 button.p0{background:radial-gradient(circle at 35% 30%,#fca5a5,#ef4444 60%,#991b1b)}.sq .c4 button.p1{background:radial-gradient(circle at 35% 30%,#fef08a,#f5b400 60%,#a16207)}.sq .c4 button.w{outline:3px solid #fff;animation:pulseT .8s infinite}.sq .c4 button.n{animation:drop .35s ease-in}@keyframes drop{from{transform:translateY(-260px)}to{transform:none}}
.sq .cb{display:grid;grid-template-columns:repeat(8,1fr);border:3px solid #d9b46a;border-radius:6px;aspect-ratio:1;overflow:hidden}.sq .cs{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:clamp(1.3rem,8vw,2.4rem);padding:0;border:0;position:relative;line-height:1}.sq .cs.l{background:#f0d9a8}.sq .cs.d{background:#b58863}.sq .cs.sel{outline:3px solid #2563eb;outline-offset:-3px}.sq .cs.mv::after{content:"";position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(37,99,235,.55)}.sq .cs.lm{box-shadow:inset 0 0 0 100px rgba(250,204,21,.3)}.sq .cs .w{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000,0 0 3px #000}.sq .cs .b{color:#111;text-shadow:0 0 1px #fff8}
.sq .qb{height:6px;background:var(--line);border-radius:3px;overflow:hidden;margin:6px 0 14px}.sq .qb i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),var(--gold-hi));animation:qbar 15s linear forwards}@keyframes qbar{from{width:100%}to{width:0}}
.sq .qq{font:400 1.15rem/1.4 var(--fd);margin-bottom:14px}.sq .qo{display:block;width:100%;text-align:left;padding:13px;border:1px solid var(--line2);background:#17140f;color:var(--tx);margin-bottom:8px;border-radius:10px;font-size:.98rem}.sq .qo.ok{border-color:#22c55e;background:rgba(34,197,94,.18)}.sq .qo.no{border-color:#ef4444;background:rgba(239,68,68,.18)}.sq .qo.me{border-color:var(--gold)}
.sq .lb{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line);font-size:.92rem}.sq .lb b{color:var(--gold-hi)}
.sq .nums{display:grid;grid-template-columns:repeat(10,1fr);gap:2px;margin:10px 0}.sq .nums span{font-size:.62rem;text-align:center;padding:3px 0;background:#17140f;color:#6b6252;border-radius:3px}.sq .nums span.c{background:#3a2d14;color:var(--gold-hi);font-weight:700}.sq .nums span.n{background:var(--gold);color:#000}
.sq .big{width:92px;height:92px;border-radius:50%;margin:8px auto;display:flex;align-items:center;justify-content:center;font:400 2.6rem var(--fd);color:#1a1409;background:radial-gradient(circle at 35% 30%,#fff3c4,#d9b46a 70%);box-shadow:0 8px 20px rgba(0,0,0,.5)}.sq .big.p{animation:pop .5s}@keyframes pop{from{transform:scale(.3);opacity:0}to{transform:none;opacity:1}}
.sq .tk3{display:grid;grid-template-columns:repeat(9,1fr);gap:2px;background:#3a2d14;padding:2px;border-radius:6px}.sq .tk3 button{aspect-ratio:1;border:0;padding:0;background:#fff1c9;color:#7a5a1a;font-weight:800;font-size:clamp(.8rem,4vw,1.15rem);border-radius:3px}.sq .tk3 button.e{background:#2a2112;pointer-events:none}.sq .tk3 button.m{background:#d9b46a;color:#000;box-shadow:inset 0 0 0 2px #fff}.sq .tk3 button.d{outline:2px dashed #fff;outline-offset:-3px}
.sq .pz{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:12px}.sq .pz button{padding:.6em;font-size:.8rem}.sq .pz button.got{border-color:#22c55e;color:#7fd28c;pointer-events:none}`;
  document.head.appendChild(st);{const s2=document.createElement('style');s2.textContent=`
.sq .btn{font:600 .95rem Inter,sans-serif;letter-spacing:0;text-transform:none;border-radius:12px;padding:.8em 1em}.sq .btn.sm{padding:.55em 1em;font-size:.85rem}.sq .btn:disabled{opacity:.55}
.sq .acts2{gap:8px}
.sq .pchip{background:rgba(255,255,255,.03);transition:box-shadow .2s,border-color .2s}.sq .pchip.turn{animation:pcb 1.6s ease-in-out infinite}@keyframes pcb{50%{box-shadow:0 0 22px rgba(217,180,106,.7)}}
.sq .dice{display:grid;width:72px;height:72px;padding:11px;box-sizing:border-box;border-radius:18px;background:linear-gradient(145deg,#fffdf6,#e6d8b4);box-shadow:0 10px 22px rgba(0,0,0,.55),inset 0 -4px 0 rgba(0,0,0,.14),inset 0 2px 0 #fff;font-size:2.4rem;place-items:center}
.sq .dice .pp{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);width:100%;height:100%}.sq .dice .pp i{place-self:center;width:11px;height:11px;border-radius:50%}.sq .dice .pp i.o{background:radial-gradient(circle at 35% 30%,#5a4a2a,#1a1409)}.sq .dice .pp i.o.r{background:radial-gradient(circle at 35% 30%,#f87171,#991b1b)}
.sq .dice.roll{animation:dr2 .45s ease-in-out infinite}@keyframes dr2{0%{transform:rotate(0) translateY(0)}25%{transform:rotate(-14deg) translateY(-10px)}50%{transform:rotate(10deg) translateY(0)}75%{transform:rotate(-8deg) translateY(-6px)}100%{transform:rotate(0)}}
.sq #sqd{margin-top:4px;box-shadow:0 6px 18px rgba(217,180,106,.25)}
.sq .tk{border-width:2px;background-image:radial-gradient(circle at 35% 28%,rgba(255,255,255,.75),rgba(255,255,255,0) 52%);box-shadow:0 4px 7px rgba(0,0,0,.6),inset 0 -4px 5px rgba(0,0,0,.3)}
.sq .sw,.sq .sb{width:100%;box-sizing:border-box}.sq .lg,.sq .sb{border-radius:16px}.sq{padding-bottom:64px}.sq .lg{border-width:4px}
.sq .sc .pw i{width:18px;height:18px;border-width:2px;box-shadow:0 3px 6px rgba(0,0,0,.7)}
.sq .tt{gap:10px;max-width:320px}.sq .tt button{background:linear-gradient(160deg,#1c1710,#120f0a);border:1px solid var(--line2);border-radius:16px;font-size:3.2rem;transition:transform .12s}.sq .tt button:active{transform:scale(.95)}
.sq .tt .X{color:#f5b400;text-shadow:0 0 16px rgba(245,180,0,.55)}.sq .tt .O{color:#60a5fa;text-shadow:0 0 16px rgba(96,165,250,.55)}.sq .tt button.nw{animation:ttp .22s cubic-bezier(.3,1.6,.5,1)}@keyframes ttp{from{transform:scale(.2);opacity:0}}
.sq .tt button.w{box-shadow:0 0 0 2px var(--gold),0 0 24px rgba(217,180,106,.5);animation:pcb 1.2s infinite}
.sq .wcard{text-align:center;margin:12px 0;padding:14px;border:1px solid var(--gold);border-radius:16px;background:linear-gradient(160deg,rgba(217,180,106,.18),rgba(217,180,106,.04));animation:wc .35s ease-out}.sq .wcard b{display:block;font:600 1.5rem "Cormorant Garamond",serif;color:var(--gold-hi)}.sq .wcard small{display:block;margin-top:4px;color:var(--mut)}@keyframes wc{from{transform:scale(.9);opacity:0}}
.sq .ser{text-align:center;font-size:.8rem;color:var(--mut);margin:4px 0}.sq .ser b{color:var(--gold-hi)}

.sq .ty{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);gap:2px;aspect-ratio:1;background:#2b2210;border:3px solid #d9b46a;border-radius:16px;padding:2px;box-shadow:0 8px 24px rgba(0,0,0,.55)}
.sq .tc{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0;border:0;border-radius:4px;background:#f6ecd2;color:#3b2a0a;overflow:hidden;min-width:0;min-height:0;line-height:1.1}
.sq .tc s{position:absolute;left:0;right:0;top:0;height:22%}.sq .tc.s,.sq .tc.t,.sq .tc.j,.sq .tc.g{background:#e9d9ad}.sq .tc.l{background:#f0e0ff}.sq .tc.x{background:#fde2e2}.sq .tc.r{background:#dbe7f5}
.sq .tc.sel{outline:2px solid var(--gold-hi);z-index:2}
.sq .tc em{font-style:normal;font-size:.8rem;margin-top:5px}.sq .tc span{font-size:.5rem;font-weight:700;max-width:100%;overflow:hidden;white-space:nowrap}.sq .tc small{font-size:.48rem;opacity:.75}.sq .tc u{text-decoration:none;font-size:.4rem;color:#b45309;position:absolute;right:1px;top:23%}
.sq .tc .tks{position:absolute;left:0;right:0;bottom:2px;display:flex;justify-content:center;gap:1px;flex-wrap:wrap}.sq .tc .tks i{width:9px;height:9px;border-radius:50%;border:1.5px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.6)}
.sq .tmid{grid-area:2/2/8/8;background:radial-gradient(circle at 50% 30%,#2a2112,#17120a);border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px;text-align:center}
.sq .tmid .dd{display:flex;gap:10px}.sq .tmid .dice{width:52px;height:52px;padding:8px;margin:4px 0;border-radius:13px}.sq .tmid .dice .pp i{width:8px;height:8px}
.sq .qopt{display:flex;flex-wrap:wrap;gap:6px}.sq .qopt button{border:1px solid var(--line);border-radius:99px;background:none;color:var(--mut);padding:.35em .85em;font-size:.78rem}.sq .qopt button.on{border-color:var(--gold);color:var(--gold-hi);background:rgba(217,180,106,.1)}
.sq .tn{font-size:.82rem;min-height:2.6em;color:var(--tx);margin:6px 0 0}.sq .tn b{color:var(--gold-hi)}
.sq .tinf{margin-top:10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;font-size:.82rem}.sq .tinf b{display:block;margin-bottom:2px}.sq .tinf i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}.sq .tinf span{color:var(--mut)}
.sq .tbuy{text-align:center;margin-bottom:8px}.sq .tbuy b{display:block;font:600 1.3rem "Cormorant Garamond",serif;color:var(--gold-hi)}.sq .tbuy span{color:var(--mut);font-size:.85rem}
.sq .ups{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.sq .cb{border-radius:14px;border-width:4px}.sq .cs[data-chk]{background:radial-gradient(circle,#ef4444 0,#ef444488 55%,transparent 75%),var(--b,#b58863)}.sq .cs.l[data-chk]{--b:#f0d9a8}.sq .cs.d[data-chk]{--b:#b58863}
.sq .capd{min-height:1.5rem;font-size:1.05rem;letter-spacing:-.1em;color:var(--mut);padding:2px 4px}
.sq .wcard .ser b{display:inline;font:inherit;color:var(--gold-hi)}.sq .wcard .ser{margin-top:6px}
@media(prefers-reduced-motion:reduce){.sq *{animation:none!important}}
`;document.head.appendChild(s2)}
  const sfx=(n,k)=>{try{window.SFX&&SFX.play(n,k)}catch(e){}};
  const rid=()=>{try{let k=sessionStorage.getItem('dineos-pid');if(!k){k=Math.random().toString(36).slice(2,10);sessionStorage.setItem('dineos-pid',k)}return k}catch(e){return Math.random().toString(36).slice(2,10)}};
  function connect(room,me,h){
    if(window.__netFactory)return window.__netFactory(room,me,h);
    const ch=DB.sb.channel(room,{config:{broadcast:{self:false},presence:{key:me.id}}});
    ch.on('broadcast',{event:'g'},p=>h.msg(p.payload));
    ch.on('presence',{event:'sync'},()=>{const s=ch.presenceState();h.presence([].concat.apply([],Object.keys(s).map(k=>s[k].slice(0,1))))});
    ch.subscribe(s=>{if(s==='SUBSCRIBED')h.ready&&h.ready(meta=>ch.track(meta));else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')h.error&&h.error()});
    return{send:m=>ch.send({type:'broadcast',event:'g',payload:m}),leave:()=>{try{DB.sb.removeChannel(ch)}catch(e){}}}}
  /* snakes and ladders overlay (drawn once) */
  function cellXY(n){const rb=Math.floor((n-1)/10),c=rb%2===0?(n-1)%10:9-(n-1)%10;return[c*10+5,(9-rb)*10+5]}
  const SNAKE_C=['#16a34a','#dc2626','#7c3aed','#0891b2','#db2777','#ea580c','#4d7c0f','#be123c'];
  function snlSvg(){
    let s='<svg class="ov" viewBox="0 0 100 100" preserveAspectRatio="none">';
    Object.keys(Eng.UP).forEach(k=>{const a=cellXY(+k),b=cellXY(Eng.UP[k]),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L*1.5,ny=dx/L*1.5;
      s+=`<line x1="${a[0]+nx}" y1="${a[1]+ny}" x2="${b[0]+nx}" y2="${b[1]+ny}" stroke="#7c4a14" stroke-width="1" stroke-linecap="round"/><line x1="${a[0]-nx}" y1="${a[1]-ny}" x2="${b[0]-nx}" y2="${b[1]-ny}" stroke="#7c4a14" stroke-width="1" stroke-linecap="round"/>`;
      for(let t=3;t<L-1;t+=4){const f=t/L,x=a[0]+dx*f,y=a[1]+dy*f;s+=`<line x1="${x+nx}" y1="${y+ny}" x2="${x-nx}" y2="${y-ny}" stroke="#a8691f" stroke-width=".9" stroke-linecap="round"/>`}});
    Object.keys(Eng.DOWN).forEach((k,i)=>{const a=cellXY(+k),b=cellXY(Eng.DOWN[k]),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,col=SNAKE_C[i%SNAKE_C.length];let pts=[];
      for(let j=0;j<=24;j++){const f=j/24,w=Math.sin(f*Math.PI*4)*2.4*(1-f*.35);pts.push((a[0]+dx*f+nx*w).toFixed(1)+','+(a[1]+dy*f+ny*w).toFixed(1))}
      s+=`<polyline points="${pts.join(' ')}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".7" stroke-dasharray="1.2 2" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="2.3" fill="${col}" stroke="#000" stroke-opacity=".4" stroke-width=".4"/><circle cx="${a[0]-.8}" cy="${a[1]-.6}" r=".55" fill="#fff"/><circle cx="${a[0]+.8}" cy="${a[1]-.6}" r=".55" fill="#fff"/><circle cx="${a[0]-.8}" cy="${a[1]-.6}" r=".25" fill="#000"/><circle cx="${a[0]+.8}" cy="${a[1]-.6}" r=".25" fill="#000"/>`});
    return s+'</svg>'}
  const PIECE={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
  const YARD=[[[4,4],[4,5],[5,4],[5,5]],[[4,8],[4,9],[5,8],[5,9]],[[8,8],[8,9],[9,8],[9,9]],[[8,4],[8,5],[9,4],[9,5]]];
  const YBLK=[[3,6,3,6],[3,6,7,10],[7,10,7,10],[7,10,3,6]];
  window.Squad={mount(el,ctx){
    const me={id:rid(),name:''};let nick='';try{nick=localStorage.getItem('dineos-nick')||''}catch(e){}
    let pick='ludo',net=null,isHost=false,code='',roster=[],G=null,players=[],chess=null,sel=null,leftMsg='',lastSeed=null;
    let qCat='all',qN=10,tsel=null,VP=null,busy=false,dieShow=0,rolling=false,timers=[],marks={},qStart=0,myAns=null;
    el.classList.add('sq');
    const clearT=()=>{timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers=[]};
    const at=(ms,f)=>{const t=setTimeout(f,ms);timers.push(t);return t};
    function home(){leaveRoom();
      const grp=g=>Object.keys(GAMES).filter(k=>GAMES[k].grp===g).map(k=>{const x=GAMES[k];return `<button class="gcard ${pick===k?'on':''}" data-g="${k}"><i>${x.icon}</i><span><b>${x.name}</b><small>${x.blurb} · ${x.min===x.max?x.min:x.min+' to '+x.max} players</small></span></button>`}).join('');
      const inv=ctx.room&&/^[A-Z]{4}$/.test(ctx.room)?ctx.room:'';
      el.innerHTML=(inv?`<div class="invb"><b>You are invited 🎉</b><span>Join room <em>${inv}</em>. Enter your name and tap Join.</span></div>`:'')+`<div class="fld"><label for="sqn">Your name</label><input id="sqn" maxlength="14" value="${esc(nick)}" placeholder="Table ${ctx.table}"></div><div class="joinr"><input id="sqj" maxlength="4" value="${inv}" placeholder="ROOM CODE" aria-label="Room code" autocapitalize="characters"><button class="btn${inv?'':' ghost'}" id="sqg">Join room</button></div><p class="grp">Or start a new game</p><div class="ggrid">${Object.keys(GAMES).map(k=>{const x=GAMES[k];return `<button class="gcard ${pick===k?'on':''}" data-g="${k}"><i>${x.icon}</i><b>${x.name}</b><small>${x.min===x.max?x.min:x.min+' to '+x.max} players</small></button>`}).join('')}</div><p class="hint gbl">${GAMES[pick].blurb}</p>${leftMsg?`<p class="msg">${esc(leftMsg)}</p>`:''}<button class="btn" id="sqc" style="width:100%;margin-top:6px">Create a ${GAMES[pick].name} room</button><p class="hint" style="margin-top:10px;text-align:center">You get a room code and an invite link to send on WhatsApp. Nothing is saved.</p>`;
      $$('[data-g]',el).forEach(b=>b.onclick=()=>{nick=$('#sqn',el).value;pick=b.dataset.g;home()});
      const nm=()=>{nick=$('#sqn',el).value.trim().slice(0,14);try{localStorage.setItem('dineos-nick',nick)}catch(e){}me.name=nick||'Table '+ctx.table};
      $('#sqc',el).onclick=()=>{nm();code=Math.random().toString(36).replace(/[^a-z]/g,'').slice(0,4).toUpperCase();while(code.length<4)code+='K';isHost=true;enter()};
      $('#sqg',el).onclick=()=>{nm();const c=$('#sqj',el).value.trim().toUpperCase();if(c.length!==4){ctx.toast&&ctx.toast('Enter the 4-letter code','bad');return}code=c;isHost=false;enter()}}
    function enter(){leftMsg='';roster=[];G=null;el.innerHTML='<p class="hint">Connecting…</p>';
      net=connect('dineos-'+ctx.slug+'-'+code,me,{ready:track=>track({id:me.id,name:me.name,host:isHost,game:pick}),presence:l=>{roster=l;if(!G)lobby()},msg:onMsg,error:()=>{leftMsg='Could not connect. Check your internet and try again.';home()}})}
    const QC={all:'Everything',I:'India',F:'Food',M:'Movies & music',S:'Sports',N:'Science & nature',H:'History & people',W:'World',B:'Brain teasers'};
    const quizOpts=()=>`<p class="hint" style="margin:10px 0 4px;text-align:left">Topic</p><div class="qopt">${Object.keys(QC).map(k=>`<button data-qc="${k}" class="${qCat===k?'on':''}">${QC[k]}</button>`).join('')}</div><p class="hint" style="margin:10px 0 4px;text-align:left">Questions</p><div class="qopt">${[10,15,20].map(k=>`<button data-qn="${k}" class="${qN===k?'on':''}">${k}</button>`).join('')}</div>`;
    function lobby(){
      const host=roster.find(p=>p.host),game=isHost?pick:(host&&host.game)||'ludo',g=GAMES[game],n=roster.length,ok=n>=g.min&&n<=g.max&&(game!=='quiz'||isHost);
      el.innerHTML=`<p class="eyebrow" style="text-align:center">${g.icon} ${g.name}</p><div class="code">${code}</div><p class="hint" style="text-align:center;margin-bottom:12px">Share the code, or send an invite link.</p><div class="invr"><button class="btn sm" id="sqw">Invite on WhatsApp</button><button class="btn ghost sm" id="sqcp">Copy link</button></div>${roster.map(p=>`<div class="pl"><span>${esc(p.name)}${p.id===me.id?' (you)':''}</span>${p.host?'<span class="hint">room owner</span>':''}</div>`).join('')}${game==='quiz'&&isHost?quizOpts():''}<p class="hint" style="margin:12px 0">${n<g.min?`Waiting for ${g.min-n} more player${g.min-n>1?'s':''}…`:n>g.max?`Too many players for this game (max ${g.max}).`:'Everyone is here. Tap Start game.'}</p><button class="btn" id="sqs" style="width:100%" ${ok?'':'disabled'}>${ok?'Start game':game==='quiz'&&!isHost&&n>=g.min?'Waiting for the room owner to start':`Start game (needs ${g.min} players)`}</button><button class="btn ghost sm" id="sql" style="margin-top:10px">Leave room</button>`;
      if(game==='quiz'){window.DQ&&DQ.loadQB(()=>{});$$('[data-qc]',el).forEach(b=>b.onclick=()=>{qCat=b.dataset.qc;lobby()});$$('[data-qn]',el).forEach(b=>b.onclick=()=>{qN=+b.dataset.qn;lobby()})}
      const link=location.origin+location.pathname+'?r='+encodeURIComponent(ctx.slug)+'&room='+code+'&t='+(ctx.table||1);
      $('#sqw',el).onclick=()=>{window.open('https://wa.me/?text='+encodeURIComponent('Join my '+g.name+' game! Room '+code+'. Tap to play: '+link),'_blank','noopener')};
      $('#sqcp',el).onclick=()=>{const done=()=>ctx.toast&&ctx.toast('Invite link copied');try{navigator.clipboard.writeText(link).then(done,()=>ctx.toast&&ctx.toast(link))}catch(e){ctx.toast&&ctx.toast(link)}};
      $('#sql',el).onclick=home;
      $('#sqs',el).onclick=()=>{const list=roster.slice().sort((a,b)=>(b.host?1:0)-(a.host?1:0)||(a.id<b.id?-1:1)).slice(0,g.max).map(p=>({id:p.id,name:p.name}));const m={t:'start',game,players:list,seed:Math.floor(Math.random()*2147483000)+1};
        if(game==='quiz'){const go=()=>{m.qz={ids:Eng.quizPick(m.seed,qCat,qN,window.DQ?DQ.seenGet():[])};net.send(m);begin(m)};window.DQ?DQ.loadQB(ok=>ok?go():(ctx.toast&&ctx.toast('Could not load questions. Check your internet.'))):go();return}
        net.send(m);begin(m)}}
    const over=()=>!G||G.winner!=null||G.over===true||G.phase==='over'||(G.game==='chess'&&!!G.over)||(G.game==='quiz'&&G.phase==='over');
    function onMsg(m){
      if(!m)return;
      if(m.t==='start'){if(G&&!over())return;if(m.seed===lastSeed)return;if(m.players.some(p=>p.id===me.id))begin(m);return}
      if(!G)return;
      if(m.t==='act')act(m,false);else if(m.t==='ev')ev(m,false);
      else if(m.t==='say'){const t=PH[m.p];t&&float(t,(players.find(p=>p.id===m.from)||{}).name||'',1)}
      else if(m.t==='emo')float(m.e,(players.find(p=>p.id===m.from)||{}).name||'');
      else if(m.t==='bye'){leftMsg=m.name+' left the game.'}}
    function begin(m){
      if(m.game==='quiz'&&!window.QBANK){window.DQ?DQ.loadQB(()=>begin(m)):0;return}
      clearT();players=m.players;lastSeed=m.seed;const n=players.length,g=m.game;marks={};myAns=null;busy=false;rolling=false;dieShow=0;sel=null;chess=null;
      if(g==='ludo')G=Eng.ludoNew(n);else if(g==='snl')G=Eng.snlNew(n);else if(g==='ttt')G=Eng.tttNew();else if(g==='c4')G=Eng.c4New();else if(g==='tyc'){G=Eng.tycNew(n);tsel=null}
      else if(g==='quiz'){G=Eng.quizNew(n,m.seed,(m.qz&&m.qz.ids)||Eng.quizPick(m.seed,'all',10,[]));qStart=Date.now();hostLoop()}
      else{G={game:'chess',n:2,turn:0,winner:null,seq:0,over:''};if(window.Chess)chess=new Chess();else{leftMsg='Chess could not load. Check your internet.';home();return}}
      VP=G.pos?JSON.parse(JSON.stringify(G.pos)):null;sfx('on');draw()}
    const myIdx=()=>players.findIndex(p=>p.id===me.id),iHost=()=>players[0]&&players[0].id===me.id;
    /* ---- sending ---- */
    function send(a){const m={t:'act',seq:G.seq+1,from:me.id,a};if(act(m,true))net.send(m)}
    function sendEv(a){const m={t:'ev',from:me.id,a};ev(m,true);net.send(m)}
    function float(e,who,sp){const d=document.createElement('div');d.className='fl'+(sp?' sp':'');d.style.marginLeft=(Math.random()*120-60)+'px';d.innerHTML=e+'<small>'+esc(who)+'</small>';el.classList.contains('sq')&&document.body.appendChild(d);setTimeout(()=>d.remove(),2300)}
    /* ---- turn based rules ---- */
    function act(m,local){
      if(!G||m.seq!==G.seq+1)return false;const from=players.findIndex(p=>p.id===m.from),a=m.a;if(from<0)return false;
      if(a.k==='skip'){if(G.game==='chess'||G.winner!=null)return false;if(G.game==='tyc'){if(!Eng.tycEnd(G,true))return false;G.seq++;VP=JSON.parse(JSON.stringify(G.pos));finish();return true}G.seq++;if(G.game==='ludo')Eng.nextTurn(G);else G.turn=(G.turn+1)%G.n;finish();return true}
      if(G.game==='chess'){
        if(a.k==='resign'){G.seq++;G.winner=from===0?1:0;G.over='resigned';finish();return true}
        if(from!==(chess.turn()==='w'?0:1)||G.winner!=null)return false;const r=chess.move({from:a.f,to:a.to,promotion:'q'});if(!r)return false;G.seq++;G.lm=[a.f,a.to];sel=null;
        if(chess.game_over()){G.over=chess.in_checkmate()?'checkmate':'draw';G.winner=chess.in_checkmate()?from:-1}
        sfx(r.captured?'status':'tap');finish();return true}
      if(from!==G.turn||G.winner!=null)return false;
      const before=G.pos?JSON.parse(JSON.stringify(G.pos)):null;
      if(G.game==='snl'){if(a.k!=='roll'||!(a.v>=1&&a.v<=6))return false;G.seq++;Eng.snlRoll(G,a.v);finish(before,from,a);return true}
      if(G.game==='ludo'){
        if(a.k==='roll'){if(G.phase!=='roll'||!(a.v>=1&&a.v<=6))return false;G.seq++;Eng.ludoRoll(G,a.v);finish(before,from,a);return true}
        if(a.k==='mv'){if(G.phase!=='move'||G.opts.indexOf(a.tok)<0)return false;G.seq++;Eng.ludoMove(G,a.tok);finish(before,from,a);return true}}
      if(G.game==='tyc'){let ok=false;
        if(a.k==='roll')ok=Eng.tycRoll(G,a.a,a.b,a.c);else if(a.k==='buy')ok=Eng.tycBuy(G);else if(a.k==='pass')ok=Eng.tycPass(G);else if(a.k==='up')ok=Eng.tycUp(G,a.sq);else if(a.k==='end')ok=Eng.tycEnd(G);
        if(!ok)return false;G.seq++;finish(before,from,a);return true}
      if(G.game==='ttt'){if(a.k!=='mv'||!Eng.tttMove(G,a.i))return false;G.seq++;sfx('tap');finish();return true}
      if(G.game==='c4'){if(a.k!=='mv'||!Eng.c4Drop(G,a.c))return false;G.seq++;sfx('tap');finish();return true}
      return false}
    function finish(before,who,a){
      if(G.game==='tyc'){
        if(!before||a.k!=='roll'){VP=JSON.parse(JSON.stringify(G.pos));draw();endFx();return}
        const L=G.last,fr=[];busy=true;VP=JSON.parse(JSON.stringify(before));rolling=true;
        for(let i=0;i<5;i++)fr.push([90,()=>{dieShow=1+Math.floor(Math.random()*6);draw()}]);
        fr.push([160,()=>{rolling=false;dieShow=0;sfx('tap');draw()}]);
        for(let q=1;q<=L.steps;q++)fr.push([120,()=>{VP[who]=(L.from+q)%28;sfx('tap',q%6);draw()}]);
        fr.push([200,()=>{VP=JSON.parse(JSON.stringify(G.pos));busy=false;draw();endFx()}]);
        let d=0;fr.forEach(f=>{d+=f[0];at(d,f[1])});return}
      if(!before||(G.game!=='ludo'&&G.game!=='snl')){draw();endFx();return}
      /* dice tumble, then the token hops square by square */
      const L=G.last,fr=[],isRoll=a.k==='roll';busy=true;VP=JSON.parse(JSON.stringify(before));
      if(isRoll){rolling=true;for(let i=0;i<5;i++)fr.push([90,()=>{dieShow=1+Math.floor(Math.random()*6);draw()}]);fr.push([160,()=>{rolling=false;dieShow=a.v;sfx('tap');draw()}])}
      else fr.push([20,()=>{dieShow=G.last.v;draw()}]);
      if(G.game==='snl'){const land=L.from+L.v>100?L.from:L.from+L.v;for(let q=L.from+1;q<=land;q++)fr.push([150,()=>{VP[who]=q;sfx('tap',q%6);draw()}]);if(L.to!==land)fr.push([420,()=>{VP[who]=L.to;sfx(L.note==='snake'?'error':'success');draw()}])}
      else{const ti=[0,1,2,3].filter(t=>before[who][t]!==G.pos[who][t])[0];
        if(ti!=null){const f=before[who][ti],t=G.pos[who][ti];if(f===-1)fr.push([200,()=>{VP[who][ti]=0;sfx('tap');draw()}]);else for(let q=f+1;q<=t;q++)fr.push([140,()=>{VP[who][ti]=q;sfx('tap',q%6);draw()}]);
          if(L.cap)fr.push([260,()=>{VP=JSON.parse(JSON.stringify(G.pos));sfx('error');draw()}])}}
      fr.push([60,()=>{VP=JSON.parse(JSON.stringify(G.pos));busy=false;draw();endFx()}]);
      let d=0;fr.forEach(f=>{d+=f[0];at(d,f[1])})}
    function endFx(){if(G.winner!=null&&G.winner>=0&&!G.done){G.done=1;sfx('success');window.confetti&&window.confetti()}}
    /* ---- free-order events (quiz, tambola). The room owner runs the clock. ---- */
    function ev(m,local){
      if(!G)return;const from=players.findIndex(p=>p.id===m.from),a=m.a;if(from<0)return;
      if(G.game==='quiz'){
        if(a.k==='ans'){if(Eng.quizAnswer(G,a.q,from,a.o,a.ms)){if(from===myIdx())myAns=a.o;draw()}}
        else if(a.k==='rev'){if(from===0&&Eng.quizReveal(G,a.q)){G.revAt=Date.now();window.DQ&&DQ.seenAdd([G.qs[G.q].id]);sfx(G.qs[G.q].a===myAns?'success':'soft');draw()}}
        else if(a.k==='next'){if(from===0&&Eng.quizNext(G,a.q)){myAns=null;qStart=Date.now();if(G.phase==='over'){sfx('success');window.confetti&&window.confetti()}else sfx('on');draw()}}}
    }
    function hostLoop(){
      if(!iHost())return;
      if(G.game==='quiz')timers.push(setInterval(()=>{if(!G||G.game!=='quiz')return;
        if(G.phase==='ask'&&(Eng.quizAllIn(G)||Date.now()-qStart>15600))sendEv({k:'rev',q:G.q});
        else if(G.phase==='reveal'&&Date.now()-(G.revAt||0)>3800)sendEv({k:'next',q:G.q})},600));}
    /* ---- shared pieces ---- */
    const colOf=i=>G.game==='ludo'?COL[G.seats[i]]:G.game==='chess'?(i?'#222':'#f3dfae'):G.game==='ttt'?(i?'#60a5fa':'#f5b400'):G.game==='c4'?(i?COL[2]:COL[0]):COL[i%4];
    function head(){const cur=G.game==='chess'?(chess.turn()==='w'?0:1):G.turn;
      return '<div class="pbar">'+players.map((p,i)=>`<span class="pchip ${cur===i&&!over()&&G.turn!=null||(G.game==='chess'&&cur===i&&G.winner==null)?'turn':''}"><span class="dot" style="background:${colOf(i)}"></span>${esc(p.name)}${p.id===me.id?' (you)':''}${G.game==='quiz'?` <b style="margin-left:6px;color:var(--gold-hi)">${Eng.quizScore(G,i)}</b>`:''}${G.game==='tyc'?` <b style="margin-left:6px;color:var(--gold-hi)">₹${G.cash[i]}</b>`:''}${G.game==='ludo'?'<span class="yard">'+G.pos[i].map(q=>`<i style="background:${q===-1?COL[G.seats[i]]:q===56?'#fff':'transparent'}"></i>`).join('')+'</span>':''}</span>`).join('')+'</div>'}
    function foot(){const o=over();return `<div class="emo">${EMO.map(e=>`<button data-e="${e}" aria-label="React ${e}">${e}</button>`).join('')}</div><div class="phr">${PH.map((t,i)=>`<button data-ph="${i}">${t}</button>`).join('')}</div><div class="acts2" style="margin-top:14px;justify-content:center">${o?'<button class="btn sm" id="sqp">Play again</button>':''}${!o&&G.game!=='chess'&&G.game!=='quiz'?'<button class="btn ghost sm" id="sqk">Skip turn</button>':''}${!o&&G.game==='chess'?'<button class="btn ghost sm" id="sqr">Resign</button>':''}<button class="btn ghost sm" id="sqx">${o?'Back':'Leave game'}</button></div>`}
    function wire(){
      $$('[data-e]',el).forEach(b=>b.onclick=()=>{float(b.dataset.e,'You');net.send({t:'emo',e:b.dataset.e,from:me.id})});
      $$('[data-ph]',el).forEach(b=>b.onclick=()=>{const i=+b.dataset.ph;float(PH[i],'You',1);net.send({t:'say',p:i,from:me.id})});
      const k=$('#sqk',el),r=$('#sqr',el),x=$('#sqx',el),p=$('#sqp',el);
      k&&(k.onclick=()=>send({k:'skip'}));r&&(r.onclick=()=>send({k:'resign'}));x.onclick=()=>{try{net.send({t:'bye',name:me.name})}catch(e){}home()};
      p&&(p.onclick=()=>{const pl=players.slice(1).concat(players[0]),m={t:'start',game:G.game,players:pl,seed:Math.floor(Math.random()*2147483000)+1};net.send(m);begin(m)})}
    function draw(){
      const mine=myIdx();
      if(over()&&G.winner!=null&&tallyKey!==lastSeed){tallyKey=lastSeed;if(G.winner>=0){const w=players[G.winner];tally[w.id]=(tally[w.id]||0)+1;sfx('success');window.confetti&&window.confetti()}}
      ({ludo:drawLudo,snl:drawSnl,chess:drawChess,ttt:drawTtt,c4:drawC4,quiz:drawQuiz,tyc:drawTyc})[G.game](mine);wire()}
    const dieFace=v=>v?'⚀⚁⚂⚃⚄⚅'[v-1]:'🎲';
    let tally={},tallyKey=null;
    const serLine=()=>{const t=players.reduce((n,p)=>n+(tally[p.id]||0),0);return t?`<p class="ser">Series: ${players.map(p=>esc(p.name)+' <b>'+(tally[p.id]||0)+'</b>').join(' · ')}</p>`:''};
    const winLine=()=>G.winner!=null&&G.winner>=0?`<div class="wcard"><b>👑 ${esc(players[G.winner].name)} wins!</b>${serLine()}</div>`:G.winner===-1?`<div class="wcard"><b>It is a draw</b>${serLine()}</div>`:'';
    function rollBtn(mine){const t=G.turn,can=mine===t&&!busy&&G.winner==null&&(G.game==='snl'||G.phase==='roll');return `<button class="btn" id="sqd" style="width:100%" ${can?'':'disabled'}>${G.winner!=null?'Game over':busy?'Rolling…':mine===t?(G.game==='ludo'&&G.phase==='move'?'Choose a token':'Roll the dice 🎲'):'Waiting for '+esc(players[t].name)}</button>`}
    const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
    const diceHtml=v=>`<div class="dice ${rolling?'roll':''}">${v&&PIPS[v]?'<div class="pp">'+[0,1,2,3,4,5,6,7,8].map(i=>`<i class="${PIPS[v].indexOf(i)>=0?'o'+(v===1?' r':''):''}"></i>`).join('')+'</div>':'🎲'}</div>`;
    /* ---- ludo ---- */
    function drawLudo(mine){
      const cls={},tk={};let i,j,k;
      for(k=0;k<4;k++){const b=YBLK[k];for(i=b[0];i<=b[1];i++)for(j=b[2];j<=b[3];j++)cls[i+','+j]='y'+k;YARD[k].forEach(c=>cls[c[0]+','+c[1]]='ys');for(j=0;j<5;j++){const hc=Eng.homeCell(k,j);cls[hc[0]+','+hc[1]]='l'+k}}
      Eng.RING.forEach((c,ix)=>{cls[c[0]+','+c[1]]=ix%13===0&&ix%52===ix?'r st'+(ix/13):Eng.SAFE[ix]?'r sf':'r'});
      cls['6,6']='cc0';cls['6,7']='cc1';cls['7,7']='cc2';cls['7,6']='cc3';
      VP.forEach((P,pi)=>P.forEach((p,ti)=>{let c=p===-1?YARD[G.seats[pi]][ti]:Eng.cellOf(G.seats[pi],p);if(c){const key=c[0]+','+c[1];(tk[key]=tk[key]||[]).push({pi,ti})}}));
      const canTok=(pi,ti)=>!busy&&pi===G.turn&&G.phase==='move'&&mine===G.turn&&G.opts.indexOf(ti)>=0;
      let h='<div class="lg">';
      for(i=0;i<14;i++)for(j=0;j<14;j++){const key=i+','+j,t=tk[key]||[];
        h+=`<div class="lc ${cls[key]||''}">${t.length?(()=>{const x=t.find(y=>canTok(y.pi,y.ti))||t[t.length-1],can=canTok(x.pi,x.ti);return `<button class="tk ${can?'go':''}" ${can?`data-tok="${x.ti}"`:''} style="background:${COL[G.seats[x.pi]]}" aria-label="${can?'Move this token':'Token'}">${t.length>1?t.length:''}</button>`})():''}</div>`}
      h+='</div>';
      const hint=!busy&&G.phase==='move'&&mine===G.turn?`Tap a glowing token to move it ${G.v}.`:G.last&&G.last.none&&!busy?'No move possible.':'';
      el.innerHTML=head()+h+diceHtml(dieShow||G.v||(G.last&&G.last.v)||0)+winLine()+`<p class="msg">${hint}${G.last&&G.last.cap&&!busy?' Captured! 💥':''}</p>`+rollBtn(mine)+foot();
      const d=$('#sqd',el);d&&(d.onclick=()=>send({k:'roll',v:1+Math.floor(Math.random()*6)}));
      $$('[data-tok]',el).forEach(b=>b.onclick=()=>send({k:'mv',tok:+b.dataset.tok}))}
    /* ---- snakes and ladders ---- */
    function drawSnl(mine){
      let h='<div class="sw"><div class="sb">';
      for(let r=0;r<10;r++)for(let c=0;c<10;c++){const n=r%2===0?100-r*10-c:100-r*10-(9-c),who=[];VP.forEach((p,pi)=>{if(p===n)who.push(`<i style="background-color:${COL[pi]}"></i>`)});
        h+=`<div class="sc ${(r+c)%2?'a':''} ${n===100?'end':''}">${n===100?'🏆':n}<span class="pw">${who.join('')}</span></div>`}
      h+='</div>'+snlSvg()+'</div>';
      const L=G.last,off=VP.map((p,pi)=>p===0?`<i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${COL[pi]};border:2px solid #fff;margin-right:3px"></i>`:'').join('');
      const note=L&&!busy?`${esc(players[L.who].name)} rolled ${L.v}${L.note==='ladder'?' and climbed a ladder! 🪜':L.note==='snake'?' and a snake got them! 🐍':L.to===L.from?' (needs the exact number).':''}`:'';
      el.innerHTML=head()+h+`<p class="hint" style="margin-top:6px;text-align:center">At the start: ${off||'nobody'}</p>`+diceHtml(dieShow||(L?L.v:0))+winLine()+`<p class="msg">${note}</p>`+rollBtn(mine)+foot();
      const d=$('#sqd',el);d&&(d.onclick=()=>send({k:'roll',v:1+Math.floor(Math.random()*6)}))}
    /* ---- chess ---- */
    function drawChess(mine){
      const flip=mine===1,files='abcdefgh',moves=sel?chess.moves({square:sel,verbose:true}).map(m=>m.to):[];let h='<div class="cb">';
      for(let ri=0;ri<8;ri++)for(let ci=0;ci<8;ci++){const r=flip?7-ri:ri,c=flip?7-ci:ci,sq=files[c]+(8-r),p=chess.get(sq),light=(r+c)%2===0;
        h+=`<button class="cs ${light?'l':'d'}${sel===sq?' sel':''}${moves.indexOf(sq)>=0?' mv':''}${G.lm&&(G.lm[0]===sq||G.lm[1]===sq)?' lm':''}" data-sq="${sq}" aria-label="${sq}">${p?`<span class="${p.color}">${PIECE[p.type]}</span>`:''}</button>`}
      h+='</div>';const cnt={w:{p:8,n:2,b:2,r:2,q:1},b:{p:8,n:2,b:2,r:2,q:1}};let kc=null;files.split('').forEach((f,ci)=>{for(let r=1;r<=8;r++){const p=chess.get(f+r);if(p&&p.type!=='k')cnt[p.color][p.type]--;if(p&&p.type==='k'&&p.color===chess.turn()&&chess.in_check())kc=f+r}});
      const capd=col=>['q','r','b','n','p'].map(t=>PIECE[t].repeat(Math.max(0,cnt[col][t]))).join('');
      if(kc)h=h.replace('data-sq="'+kc+'"','data-sq="'+kc+'" data-chk="1"');
      h=`<div class="capd">${capd(flip?'b':'w')||'&nbsp;'}</div>`+h+`<div class="capd">${capd(flip?'w':'b')||'&nbsp;'}</div>`;
      const turn=chess.turn()==='w'?0:1,msg=G.over==='checkmate'?`Checkmate! ${esc(players[G.winner].name)} wins. 🏆`:G.over==='resigned'?`${esc(players[G.winner].name)} wins, opponent resigned.`:G.over==='draw'?'Draw.':(mine===turn?'Your move.':'Waiting for '+esc(players[turn].name)+'.')+(chess.in_check()?' Check!':'');
      el.innerHTML=head()+h+(G.winner!=null?winLine():'')+`<p class="msg">${msg}</p><p class="hint" style="text-align:center">${mine===0?'You are White':mine===1?'You are Black':'Watching'}</p>`+foot();
      $$('[data-sq]',el).forEach(b=>b.onclick=()=>{if(G.winner!=null||mine!==turn)return;const s=b.dataset.sq,p=chess.get(s);if(sel&&moves.indexOf(s)>=0){send({k:'mv',f:sel,to:s});return}sel=p&&p.color===chess.turn()?s:null;draw()})}
    /* ---- tic-tac-toe ---- */
    /* ---- city tycoon ---- */
    const tycXY=i=>i<=7?[7,7-i]:i<=14?[7-(i-7),0]:i<=21?[0,i-14]:[i-21,7];
    const GC={A:'#92400e',B:'#38bdf8',C:'#ec4899',D:'#f97316',E:'#ef4444',F:'#eab308',G:'#2563eb'};
    const TI={s:'🏁',t:'☕',j:'🚦',g:'🚓',l:'🎴',x:'🧾',r:'🚆'};
    const inr=n=>'₹'+Number(n).toLocaleString('en-IN');
    function tycText(n){if(!n)return 'Roll the dice to start.';const T=Eng.TYC,w=n.who!=null?'<b>'+esc(players[n.who].name)+'</b>':'',sq=n.sq!=null?T[n.sq][1]:'',lap=n.lap?' Passed START, +₹2,000.':'';
      const m={offer:`${w} landed on ${sq}.`,poor:`${w} landed on ${sq} but cannot afford it.`,own:`${w} landed on their own ${sq}.`,rent:`${w} paid ${inr(n.amt)} rent to <b>${n.to!=null?esc(players[n.to].name):''}</b>.`,tax:`${w} paid ${inr(n.amt)} tax.`,
        bk:`${w} cannot pay and is out of cash. Game over.`,jam:`${w} is stuck in a traffic jam and misses the next turn.`,jam3:`${w} rolled three doubles and is stuck in traffic.`,luck:`${w} drew Luck: ${n.txt||''}${n.sub&&n.sub.ev==='rent'?' Paid rent.':''}`,tea:`${w} stops for tea.`,visit:`${w} is just visiting the traffic jam.`,start:`${w} is on START.`,
        bought:`${w} bought ${sq} for ${n.sq!=null?inr(T[n.sq].price):''}.`,pass:`${w} skipped buying ${sq}.`,up:`${w} upgraded ${sq} to level ${n.amt}.`,again:`${w} rolled doubles and plays again.`,skip:`${w} missed a turn in the traffic jam.`,turn:`${w} to play.`,time:'Time is up.'}[n.ev]||'';
      return m+(n.ev==='offer'||n.ev==='again'||n.ev==='turn'||n.ev==='skip'||!n.lap?'':lap)+(n.lap&&(n.ev==='offer'||n.ev==='turn')?lap:'')}
    function drawTyc(mine){
      const T=Eng.TYC,my=G.turn===mine&&!busy&&G.winner==null,pt={};
      VP.forEach((q,i)=>{if(!G.out[i]||true)(pt[q]=pt[q]||[]).push(i)});
      let h='<div class="ty">';
      T.forEach((t,i)=>{const[r,c]=tycXY(i),ow=G.own[i],lv=G.lvl[i]||0,corner=i%7===0;
        h+=`<button class="tc ${t[0]} ${tsel===i?'sel':''}" data-ts="${i}" style="grid-row:${r+1};grid-column:${c+1};${ow!=null?`border-bottom:4px solid ${COL[ow%4]}`:''}" aria-label="${esc(t[1])}">${t.grp?`<s style="background:${GC[t.grp]}"></s>`:''}<em>${TI[t[0]]&&t[0]!=='r'?TI[t[0]]:t[0]==='r'?'🚆':''}</em><span>${esc(t[2])}</span>${t.price&&t[0]!=='x'?`<small>${t.price>=1000?(t.price/1000)+'k':t.price}</small>`:''}${lv?`<u>${'★'.repeat(lv)}</u>`:''}<span class="tks">${(pt[i]||[]).map(p=>`<i style="background:${COL[p%4]}"></i>`).join('')}</span></button>`});
      const dc=G.d[0]?G.d:[0,0];
      h+=`<div class="tmid"><div class="dd">${diceHtml(dieShow||dc[0])}${diceHtml(dieShow||dc[1])}</div><p class="tn">${busy?'':tycText(G.note)}</p><p class="hint" style="margin:4px 0 0">Round ${Math.min(G.max,Math.floor(G.t/G.n)+1)} of ${G.max}</p></div></div>`;
      let act='';const cur=players[G.turn];
      if(G.phase==='over'){act=`<div class="wcard"><b>👑 ${G.winner!=null&&G.winner>=0?esc(players[G.winner].name)+' wins!':'Game over'}</b><small>${players.map((p,i)=>esc(p.name)+' '+inr(Eng.tycWorth(G,i))+(G.out[i]?' (out of cash)':'')).join(' · ')}</small><small>Net worth = cash + cities + upgrades.</small>${serLine()}</div>`}
      else if(!my)act=`<button class="btn" disabled style="width:100%">${busy?'Moving…':'Waiting for '+esc(cur.name)}</button>`;
      else if(G.phase==='roll')act='<button class="btn" id="sqd" style="width:100%">Roll the dice 🎲</button>';
      else if(G.phase==='buy'){const q=G.pend;act=`<div class="tbuy"><b>${esc(T[q][1])}</b><span>${inr(T[q].price)} · rent ${inr(Eng.tycRent({own:{[q]:mine},lvl:{},cash:[],TYC:T},q)||0)}</span></div><div class="acts2" style="justify-content:center"><button class="btn" data-buy>Buy for ${inr(T[q].price)}</button><button class="btn ghost" data-pass>Not now</button></div>`}
      else{const ups=Object.keys(G.own).filter(k=>G.own[k]===mine&&T[k][0]==='p'&&Eng.tycGroup(G,+k,mine)&&(G.lvl[k]||0)<3&&G.cash[mine]>=T[k].price/2);
        act=(ups.length?`<p class="hint" style="text-align:center;margin-bottom:6px">You own a full colour set. Upgrade to raise the rent.</p><div class="ups">${ups.map(k=>`<button class="btn ghost sm" data-up="${k}">${esc(T[k][1])} · ${inr(T[k].price/2)}</button>`).join('')}</div>`:'')+'<button class="btn" data-end style="width:100%;margin-top:8px">End turn</button>'}
      let info='';if(tsel!=null){const t=T[tsel],ow=G.own[tsel];info=`<div class="tinf"><b>${t.grp?`<i style="background:${GC[t.grp]}"></i>`:''}${esc(t[1])}</b><span>${t.price&&t[0]!=='x'?'Price '+inr(t.price):t[0]==='x'?'Pay '+inr(t.price):t[0]==='l'?'Draw a Luck card':t[0]==='g'?'Go to the traffic jam and miss a turn':t[0]==='s'?'Collect ₹2,000 each time you pass':t[0]==='t'?'Free stop':'Just visiting'}${t[0]==='p'?` · Rent ${inr(Math.round(t.price*.12/10)*10)}, double with the full set, up to ${inr(Math.round(t.price*.12/10)*10*8)} upgraded`:t[0]==='r'?' · Rent ₹250, ₹600 with both stations':''}${ow!=null?` · Owner: ${esc(players[ow].name)}${G.lvl[tsel]?' (level '+G.lvl[tsel]+')':''}`:t.price&&t[0]!=='x'?' · For sale':''}</span></div>`}
      el.innerHTML=head()+h+info+`<div style="margin-top:12px">${act}</div>`+foot();
      $$('[data-ts]',el).forEach(b=>b.onclick=()=>{tsel=tsel===+b.dataset.ts?null:+b.dataset.ts;draw()});
      const rd=$('#sqd',el);rd&&(rd.onclick=()=>send({k:'roll',a:1+Math.floor(Math.random()*6),b:1+Math.floor(Math.random()*6),c:Math.floor(Math.random()*8)}));
      const by=$('[data-buy]',el),ps=$('[data-pass]',el),en=$('[data-end]',el);
      by&&(by.onclick=()=>{send({k:'buy'});sfx('success')});ps&&(ps.onclick=()=>send({k:'pass'}));en&&(en.onclick=()=>send({k:'end'}));
      $$('[data-up]',el).forEach(b=>b.onclick=()=>{send({k:'up',sq:+b.dataset.up});sfx('success')})}
    function drawTtt(mine){
      const h='<div class="tt">'+G.board.map((v,i)=>`<button data-i="${i}" class="${v===0?'X':v===1?'O':''} ${G.line&&G.line.indexOf(i)>=0?'w':''} ${G.last===i&&G.winner==null?'nw':''}" aria-label="Square ${i+1}">${v===0?'✕':v===1?'◯':''}</button>`).join('')+'</div>';
      el.innerHTML=head()+h+winLine()+`<p class="msg">${G.winner==null?(mine===G.turn?'Your turn. You are '+(mine?'◯':'✕')+'.':'Waiting for '+esc(players[G.turn].name)+'.'):''}</p>`+foot();
      $$('[data-i]',el).forEach(b=>b.onclick=()=>{if(G.winner==null&&mine===G.turn)send({k:'mv',i:+b.dataset.i})})}
    /* ---- connect four ---- */
    function drawC4(mine){
      let h='<div class="c4">';const win={};(G.line||[]).forEach(c=>win[c[0]+','+c[1]]=1);
      for(let r=0;r<6;r++)for(let c=0;c<7;c++){const v=G.board[r][c],nw=G.last&&G.last[0]===r&&G.last[1]===c;h+=`<button data-c="${c}" class="${v>=0?'p'+v:''} ${win[r+','+c]?'w':''} ${nw?'n':''}" aria-label="Column ${c+1}"></button>`}
      h+='</div>';
      el.innerHTML=head()+h+winLine()+`<p class="msg">${G.winner==null?(mine===G.turn?'Your turn. Tap a column. You are '+(mine?'yellow':'red')+'.':'Waiting for '+esc(players[G.turn].name)+'.'):''}</p>`+foot();
      $$('[data-c]',el).forEach(b=>b.onclick=()=>{if(G.winner==null&&mine===G.turn)send({k:'mv',c:+b.dataset.c})})}
    /* ---- quiz race ---- */
    function drawQuiz(mine){
      const Q=G.qs[G.q];
      if(G.phase==='over'){const order=players.map((p,i)=>({p,i,s:G.scores[i]})).sort((a,b)=>b.s-a.s);
        el.innerHTML=`<p class="eyebrow" style="text-align:center">Quiz Battle results</p><h3 style="text-align:center;margin:8px 0 14px;font:400 1.2rem var(--fd)">${esc(players[G.winner].name)} wins! 🏆</h3>`+order.map((x,k)=>`<div class="lb"><span>${k+1}. ${esc(x.p.name)}${x.p.id===me.id?' (you)':''}</span><b>${x.s}</b></div>`).join('')+foot();return}
      const el0=Math.min(15,(Date.now()-qStart)/1000),rev=G.phase==='reveal',mineA=G.ans[G.q][mine];
      el.innerHTML=head()+`<p class="hint" style="text-align:center">Question ${G.q+1} of ${G.qs.length} · ${QC[Q.c]||''}</p>${rev?'':`<div class="qb"><i style="animation-delay:-${el0}s"></i></div>`}<p class="qq">${esc(Q.q)}</p>`+Q.o.map((o,i)=>`<button class="qo ${rev?(i===Q.a?'ok':mineA&&mineA.o===i?'no':''):mineA&&mineA.o===i?'me':''}" data-o="${i}" ${rev||mineA?'disabled':''}>${esc(o)}</button>`).join('')+`<p class="msg">${rev?(mineA&&mineA.o===Q.a?'Correct! 🎉':mineA?'Not this time.':'Too slow.'):mineA?'Locked in. Waiting for the others… ('+Object.keys(G.ans[G.q]).length+'/'+G.n+')':'Be quick. Faster answers score more.'}</p>`+foot();
      $$('[data-o]',el).forEach(b=>b.onclick=()=>sendEv({k:'ans',q:G.q,o:+b.dataset.o,ms:Date.now()-qStart}))}
    home();
    function leaveRoom(){tally={};tallyKey=null;clearT();if(net){try{net.leave()}catch(e){}net=null}G=null;chess=null;sel=null;VP=null}
    return{destroy:leaveRoom}
  }}
})();
