/* Play with friends: Ludo, Snakes & Ladders, Chess. Rooms use Supabase Realtime broadcast. No game data is stored. */
(function(){
  var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var COL=['#e5484d','#3fb950','#e8b931','#4c8dff'],PN=['Red','Green','Yellow','Blue'];
  var GAMES={ludo:{name:'Ludo',min:2,max:4,icon:'🎲',blurb:'Roll a 6 to start. Bring all 4 tokens home.'},snl:{name:'Snakes & Ladders',min:2,max:4,icon:'🐍',blurb:'Race to 100. Ladders up, snakes down.'},chess:{name:'Chess',min:2,max:2,icon:'♞',blurb:'Two players. Full chess rules.'}};
  var st=document.createElement('style');st.textContent=
   '.sq .gcard{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:12px;border:1px solid var(--line);background:none;color:var(--tx);margin-bottom:8px}.sq .gcard.on{border-color:var(--gold);background:rgba(217,180,106,.08)}.sq .gcard i{font-style:normal;font-size:1.8rem}.sq .gcard b{display:block;font-weight:600}.sq .gcard small{color:var(--mut)}'+
   '.sq .code{font:400 2.4rem var(--fd);letter-spacing:.35em;text-align:center;color:var(--gold-hi);margin:6px 0 14px;padding-left:.35em}.sq .pl{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);font-size:.92rem}.sq .dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:8px;vertical-align:-1px}'+
   '.sq .pbar{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.sq .pchip{padding:.35em .7em;border:1px solid var(--line);font-size:.8rem;display:flex;align-items:center}.sq .pchip.turn{border-color:var(--gold);box-shadow:0 0 14px rgba(217,180,106,.35)}'+
   '.sq .lg{display:grid;grid-template-columns:repeat(14,1fr);gap:1px;background:#0b0a08;border:1px solid var(--line2);padding:2px;aspect-ratio:1}.sq .lc{aspect-ratio:1;position:relative;display:flex;align-items:center;justify-content:center;background:#17140f}.sq .lc.t{background:#2a2418}.sq .lc.sf{background:#3a2d14}.sq .lc.c0{background:#5b2022}.sq .lc.c1{background:#1f4a27}.sq .lc.c2{background:#5a4a12}.sq .lc.c3{background:#1f3a66}.sq .lc.ctr{background:radial-gradient(circle,#d9b46a,#3a2d14)}'+
   '.sq .tk{width:82%;height:82%;border-radius:50%;border:2px solid #fff8;display:flex;align-items:center;justify-content:center;font-size:.55rem;font-weight:700;color:#000;padding:0;cursor:default}.sq .tk.go{cursor:pointer;animation:pulseR 1s infinite;border-color:#fff}'+
   '.sq .yard{display:flex;gap:4px;margin-left:8px}.sq .yard i{width:12px;height:12px;border-radius:50%;display:inline-block;border:1px solid #fff6}'+
   '.sq .dice{font-size:2.2rem;text-align:center;margin:8px 0}.sq .sb{display:grid;grid-template-columns:repeat(10,1fr);gap:1px;background:#0b0a08;border:1px solid var(--line2);padding:2px;aspect-ratio:1}.sq .sc{position:relative;background:#17140f;font-size:.5rem;color:#8d8472;display:flex;align-items:flex-start;padding:1px 2px}.sq .sc.up{background:#16301c;color:#7fd28c}.sq .sc.dn{background:#3a1a1a;color:#f08a8a}.sq .sc .pw{position:absolute;inset:auto 0 1px 0;display:flex;justify-content:center;gap:1px;flex-wrap:wrap}.sq .sc .pw i{width:9px;height:9px;border-radius:50%;border:1px solid #fff}'+
   '.sq .cb{display:grid;grid-template-columns:repeat(8,1fr);border:1px solid var(--line2);aspect-ratio:1}.sq .cs{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:clamp(1.3rem,8vw,2.4rem);padding:0;border:0;position:relative;line-height:1}.sq .cs.l{background:#8a6c3a}.sq .cs.d{background:#3a2d14}.sq .cs.sel{outline:3px solid #f3dfae;outline-offset:-3px}.sq .cs.mv::after{content:"";position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(243,223,174,.75)}.sq .cs.lm{box-shadow:inset 0 0 0 100px rgba(243,223,174,.18)}.sq .cs .w{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000}.sq .cs .b{color:#0a0a0a;text-shadow:0 0 1px #f3dfae}'+
   '.sq .msg{text-align:center;color:var(--gold-hi);margin:10px 0;min-height:1.4em}';
  document.head.appendChild(st);
  function sfx(n,k){try{window.SFX&&SFX.play(n,k)}catch(e){}}
  function rid(){try{var k=sessionStorage.getItem('dineos-pid');if(!k){k=Math.random().toString(36).slice(2,10);sessionStorage.setItem('dineos-pid',k)}return k}catch(e){return Math.random().toString(36).slice(2,10)}}
  function connect(room,me,h){
    if(window.__netFactory)return window.__netFactory(room,me,h);
    var ch=DB.sb.channel(room,{config:{broadcast:{self:false},presence:{key:me.id}}});
    ch.on('broadcast',{event:'g'},function(p){h.msg(p.payload)});
    ch.on('presence',{event:'sync'},function(){h.presence([].concat.apply([],Object.keys(ch.presenceState()).map(function(k){return ch.presenceState()[k].slice(0,1)})))});
    ch.subscribe(function(s){if(s==='SUBSCRIBED'){h.ready&&h.ready(function(meta){return ch.track(meta)})}else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'){h.error&&h.error()}});
    return{send:function(m){return ch.send({type:'broadcast',event:'g',payload:m})},leave:function(){try{DB.sb.removeChannel(ch)}catch(e){}}}}
  window.Squad={mount:function(el,ctx){
    var me={id:rid(),name:''},nick='';try{nick=localStorage.getItem('dineos-nick')||''}catch(e){}
    var pick='ludo',net=null,isHost=false,code='',roster=[],G=null,players=[],chess=null,sel=null,leftMsg='';
    el.classList.add('sq');
    function home(){leaveRoom();
      el.innerHTML='<p class="hint" style="margin-bottom:12px">Play with friends on your own phones. One person creates a room and shares the 4-letter code. Friends at other tables can join too.</p>'+
      '<div class="fld"><label for="sqn">Your name</label><input id="sqn" maxlength="14" value="'+esc(nick)+'" placeholder="Table '+ctx.table+'"></div>'+
      Object.keys(GAMES).map(function(k){var g=GAMES[k];return '<button class="gcard '+(pick===k?'on':'')+'" data-g="'+k+'"><i>'+g.icon+'</i><span><b>'+g.name+'</b><small>'+g.blurb+'</small></span></button>'}).join('')+
      (leftMsg?'<p class="msg">'+esc(leftMsg)+'</p>':'')+
      '<button class="btn" id="sqc" style="width:100%;margin-top:6px">Create a room</button><div style="display:flex;gap:8px;margin-top:10px"><input id="sqj" maxlength="4" placeholder="Room code" style="text-transform:uppercase;letter-spacing:.3em;text-align:center"><button class="btn ghost" id="sqg">Join</button></div>';
      $$('[data-g]',el).forEach(function(b){b.onclick=function(){pick=b.dataset.g;home()}});
      function nm(){nick=$('#sqn',el).value.trim().slice(0,14);try{localStorage.setItem('dineos-nick',nick)}catch(e){}me.name=nick||'Table '+ctx.table}
      $('#sqc',el).onclick=function(){nm();code=Math.random().toString(36).replace(/[^a-z]/g,'').slice(0,4).toUpperCase();while(code.length<4)code+='K';isHost=true;enter()};
      $('#sqg',el).onclick=function(){nm();var c=$('#sqj',el).value.trim().toUpperCase();if(c.length!==4){ctx.toast&&ctx.toast('Enter the 4-letter code','bad');return}code=c;isHost=false;enter()}}
    function enter(){
      leftMsg='';roster=[];G=null;el.innerHTML='<p class="hint">Connecting…</p>';
      net=connect('dineos-'+ctx.slug+'-'+code,me,{
        ready:function(track){roomMeta=function(){return{id:me.id,name:me.name,host:isHost,game:pick}};track(roomMeta())},
        presence:function(l){roster=l;if(!G)lobby()},
        msg:onMsg,error:function(){leftMsg='Could not connect. Check your internet and try again.';home()}})}
    var roomMeta=null;
    function lobby(){
      var host=roster.filter(function(p){return p.host})[0],game=isHost?pick:(host&&host.game)||'ludo',g=GAMES[game],n=roster.length;
      var ok=n>=g.min&&n<=g.max;
      el.innerHTML='<p class="eyebrow" style="text-align:center">'+g.icon+' '+g.name+'</p><div class="code">'+code+'</div><p class="hint" style="text-align:center;margin-bottom:12px">Tell your friends this code.</p>'+
      roster.map(function(p){return '<div class="pl"><span>'+esc(p.name)+(p.id===me.id?' (you)':'')+'</span>'+(p.host?'<span class="hint">host</span>':'')+'</div>'}).join('')+
      '<p class="hint" style="margin:12px 0">'+(n<g.min?'Waiting for '+(g.min-n)+' more player'+(g.min-n>1?'s':'')+'…':n>g.max?'Too many players for this game (max '+g.max+').':'Everyone is here. Tap Start game.')+'</p>'+
      '<button class="btn" id="sqs" style="width:100%" '+(ok?'':'disabled')+'>'+(ok?'Start game':'Start game (needs '+g.min+' players)')+'</button>'+'<button class="btn ghost sm" id="sql" style="margin-top:10px">Leave room</button>';
      $('#sql',el).onclick=home;
      $('#sqs',el).onclick=function(){var list=roster.slice().sort(function(a,b){return(b.host?1:0)-(a.host?1:0)||(a.id<b.id?-1:1)}).slice(0,g.max).map(function(p){return{id:p.id,name:p.name}});var m={t:'start',game:game,players:list};net.send(m);begin(m)}}
    function onMsg(m){
      if(!m)return;
      if(m.t==='start'&&!G){if(m.players.some(function(p){return p.id===me.id}))begin(m);return}
      if(!G)return;
      if(m.t==='act'){act(m,false)}
      if(m.t==='bye'){leftMsg=m.name+' left the game.';if(G&&!G.winner&&G.winner!==0){sfx('soft')}}}
    function begin(m){players=m.players;var n=players.length;
      if(m.game==='ludo')G=Eng.ludoNew(n);else if(m.game==='snl')G=Eng.snlNew(n);else{G={game:'chess',n:2,turn:0,winner:null,seq:0,over:''};if(window.Chess){chess=new Chess()}else{leftMsg='Chess could not load. Check your internet.';home();return}sel=null}
      sfx('on');draw()}
    function myIdx(){for(var i=0;i<players.length;i++)if(players[i].id===me.id)return i;return-1}
    /* send an action: applies locally then broadcasts */
    function send(a){var m={t:'act',seq:G.seq+1,from:me.id,a:a};if(act(m,true))net.send(m)}
    function act(m,local){
      if(!G||m.seq!==G.seq+1)return false;var from=-1,i,a=m.a;for(i=0;i<players.length;i++)if(players[i].id===m.from)from=i;if(from<0)return false;
      if(a.k==='skip'){if(G.game==='chess')return false;G.seq++;if(G.game==='snl')G.turn=(G.turn+1)%G.n;else Eng.nextTurn(G);draw();return true}
      if(G.game==='chess'){
        if(a.k==='resign'){G.seq++;G.winner=from===0?1:0;G.over='resigned';draw();return true}
        if(from!==(chess.turn()==='w'?0:1))return false;var r=chess.move({from:a.f,to:a.to,promotion:'q'});if(!r)return false;G.seq++;G.lm=[a.f,a.to];sel=null;
        if(chess.game_over()){G.over=chess.in_checkmate()?'checkmate':'draw';G.winner=chess.in_checkmate()?from:-1}
        sfx(r.captured?'status':'tap');draw();return true}
      if(from!==G.turn||G.winner!=null)return false;
      if(G.game==='snl'){if(a.k!=='roll'||!(a.v>=1&&a.v<=6))return false;G.seq++;Eng.snlRoll(G,a.v);sfx(G.last.note==='snake'?'error':G.last.note==='ladder'?'success':'tap');draw();return true}
      if(G.game==='ludo'){
        if(a.k==='roll'){if(G.phase!=='roll'||!(a.v>=1&&a.v<=6))return false;G.seq++;Eng.ludoRoll(G,a.v);sfx('tap');draw();return true}
        if(a.k==='mv'){if(G.phase!=='move'||G.opts.indexOf(a.tok)<0)return false;G.seq++;Eng.ludoMove(G,a.tok);sfx(G.last.cap?'error':'tap');draw();return true}}
      return false}
    function head(){var cur=G.game==='chess'?(chess.turn()==='w'?0:1):G.turn;
      return '<div class="pbar">'+players.map(function(p,i){var c=G.game==='chess'?(i?'#222':'#f3dfae'):COL[G.game==='ludo'?G.seats[i]:i];return '<span class="pchip '+(i===cur&&G.winner==null?'turn':'')+'"><span class="dot" style="background:'+c+'"></span>'+esc(p.name)+(p.id===me.id?' (you)':'')+(G.game==='ludo'?'<span class="yard">'+G.pos[i].map(function(q){return '<i style="background:'+(q===-1?COL[G.seats[i]]:q===56?'#fff':'transparent')+'"></i>'}).join('')+'</span>':'')+'</span>'}).join('')+'</div>'}
    function foot(){return '<div class="acts2" style="margin-top:14px;justify-content:center">'+(G.winner==null&&G.game!=='chess'?'<button class="btn ghost sm" id="sqk">Skip turn</button>':'')+(G.winner==null&&G.game==='chess'?'<button class="btn ghost sm" id="sqr">Resign</button>':'')+'<button class="btn ghost sm" id="sqx">'+(G.winner!=null?'Back':'Leave game')+'</button></div>'}
    function wire(){var k=$('#sqk',el),r=$('#sqr',el),x=$('#sqx',el);k&&(k.onclick=function(){send({k:'skip'})});r&&(r.onclick=function(){send({k:'resign'})});x.onclick=function(){try{net.send({t:'bye',name:me.name})}catch(e){}home()}}
    function draw(){
      var mine=myIdx(),msg='';
      if(G.game==='ludo')drawLudo(mine);else if(G.game==='snl')drawSnl(mine);else drawChess(mine);
      wire();
      if(G.winner!=null&&G.winner>=0&&!G.done){G.done=1;sfx('success');if(window.confetti)window.confetti()}}
    function dieFace(v){return v?'⚀⚁⚂⚃⚄⚅'[v-1]:'🎲'}
    function rollBtn(mine,turn,phaseOk){return '<button class="btn" id="sqd" style="width:100%" '+(mine===turn&&phaseOk&&G.winner==null?'':'disabled')+'>'+(G.winner!=null?'Game over':mine===turn?'Roll the dice':'Waiting for '+esc(players[turn].name))+'</button>'}
    function winLine(){return G.winner!=null?'<p class="msg"><b>'+esc(players[G.winner].name)+' wins!</b></p>':''}
    /* ---- ludo ---- */
    function drawLudo(mine){
      var cells={},k,i,j,tk={};
      for(k=0;k<4;k++)for(j=0;j<5;j++){var hc=Eng.homeCell(k,j);cells[hc[0]+','+hc[1]]='c'+k}
      Eng.RING.forEach(function(c,ix){cells[c[0]+','+c[1]]=Eng.SAFE[ix]?'sf':'t'});
      cells['6,6']=cells['6,7']=cells['7,6']=cells['7,7']='ctr';
      G.pos.forEach(function(P,pi){P.forEach(function(p,ti){var c=Eng.cellOf(G.seats[pi],p);if(c){var key=c[0]+','+c[1];(tk[key]=tk[key]||[]).push({pi:pi,ti:ti})}})});
      var html='<div class="lg">';
      for(i=0;i<14;i++)for(j=0;j<14;j++){var key=i+','+j,t=tk[key]||[];
        html+='<div class="lc '+(cells[key]||'')+'">'+(t.length?(function(){var x=t[t.length-1],can=x.pi===G.turn&&G.phase==='move'&&G.opts.indexOf(x.ti)>=0&&mine===G.turn;return '<button class="tk '+(can?'go':'')+'" '+(can?'data-tok="'+x.ti+'"':'')+' style="background:'+COL[G.seats[x.pi]]+'">'+(t.length>1?t.length:'')+'</button>'})():'')+'</div>'}
      html+='</div>';
      var hint=G.phase==='move'&&mine===G.turn?'Tap a glowing token to move it '+G.v+'.':G.last&&G.last.none?'No move possible.':'';
      var yardGo=G.phase==='move'&&mine===G.turn&&G.opts.some(function(o){return G.pos[G.turn][o]===-1});
      el.innerHTML=head()+html+'<div class="dice">'+dieFace(G.v||(G.last&&G.last.v)||0)+'</div>'+winLine()+'<p class="msg">'+hint+(G.last&&G.last.cap?' Captured!':'')+'</p>'+(yardGo?'<button class="btn ghost sm" id="sqy" style="width:100%;margin-bottom:8px">Bring a token out</button>':'')+rollBtn(mine,G.turn,G.phase==='roll')+foot();
      var d=$('#sqd',el);d&&(d.onclick=function(){send({k:'roll',v:1+Math.floor(Math.random()*6)})});
      $$('[data-tok]',el).forEach(function(b){b.onclick=function(){send({k:'mv',tok:+b.dataset.tok})}});
      var y=$('#sqy',el);y&&(y.onclick=function(){var o=G.opts.filter(function(t){return G.pos[G.turn][t]===-1})[0];send({k:'mv',tok:o})})}
    /* ---- snakes and ladders ---- */
    function drawSnl(mine){
      var h='<div class="sb">',r,c,n,i;
      for(r=0;r<10;r++)for(c=0;c<10;c++){n=r%2===0?100-r*10-c:100-r*10-(9-c);
        var cls=Eng.UP[n]?'up':Eng.DOWN[n]?'dn':'',who=[];G.pos.forEach(function(p,pi){if(p===n)who.push('<i style="background:'+COL[pi]+'"></i>')});
        h+='<div class="sc '+cls+'">'+n+(Eng.UP[n]?'↑'+Eng.UP[n]:Eng.DOWN[n]?'↓'+Eng.DOWN[n]:'')+'<span class="pw">'+who.join('')+'</span></div>'}
      h+='</div>';var off=G.pos.map(function(p,pi){return p===0?'<i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:'+COL[pi]+'"></i>':''}).join('');
      var L=G.last,note=L?esc(players[L.who].name)+' rolled '+L.v+(L.note==='ladder'?' and climbed a ladder to '+L.to+'!':L.note==='snake'?' and a snake dropped them to '+L.to+'.':L.to===L.from?' (needs exact roll).':' → '+L.to):'';
      el.innerHTML=head()+h+'<p class="hint" style="margin-top:6px;text-align:center">At the start: '+(off||'nobody')+'</p><div class="dice">'+dieFace(L?L.v:0)+'</div>'+winLine()+'<p class="msg">'+note+'</p>'+rollBtn(mine,G.turn,true)+foot();
      var d=$('#sqd',el);d&&(d.onclick=function(){send({k:'roll',v:1+Math.floor(Math.random()*6)})})}
    /* ---- chess ---- */
    var PIECE={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
    function drawChess(mine){
      var flip=mine===1,rows=[],r,c,files='abcdefgh',moves=sel?chess.moves({square:sel,verbose:true}).map(function(m){return m.to}):[];
      var h='<div class="cb">';
      for(var ri=0;ri<8;ri++)for(var ci=0;ci<8;ci++){r=flip?7-ri:ri;c=flip?7-ci:ci;var sq=files[c]+(8-r),p=chess.get(sq),light=(r+c)%2===0;
        h+='<button class="cs '+(light?'l':'d')+(sel===sq?' sel':'')+(moves.indexOf(sq)>=0?' mv':'')+(G.lm&&(G.lm[0]===sq||G.lm[1]===sq)?' lm':'')+'" data-sq="'+sq+'" aria-label="'+sq+'">'+(p?'<span class="'+p.color+'">'+PIECE[p.type]+'</span>':'')+'</button>'}
      h+='</div>';
      var turn=chess.turn()==='w'?0:1,msg=G.over==='checkmate'?'Checkmate! '+esc(players[G.winner].name)+' wins.':G.over==='resigned'?esc(players[G.winner].name)+' wins, opponent resigned.':G.over==='draw'?'Draw.':(mine===turn?'Your move.':'Waiting for '+esc(players[turn].name)+'.')+(chess.in_check()?' Check!':'');
      el.innerHTML=head()+h+'<p class="msg">'+msg+'</p><p class="hint" style="text-align:center">'+(mine===0?'You are White':mine===1?'You are Black':'Watching')+'</p>'+foot();
      $$('[data-sq]',el).forEach(function(b){b.onclick=function(){if(G.winner!=null||mine!==turn)return;var s=b.dataset.sq,p=chess.get(s);
        if(sel&&moves.indexOf(s)>=0){send({k:'mv',f:sel,to:s});return}
        sel=p&&p.color===chess.turn()?s:null;draw()}})}
    home();
    return{destroy:leaveRoom}
    function leaveRoom(){if(net){try{net.leave()}catch(e){}net=null}G=null;chess=null;sel=null}
  }}
})();
