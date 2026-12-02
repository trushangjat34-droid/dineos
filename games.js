/* Waiting-time games for the order tracking page. Spin wheel prizes are decided by the database. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)};
  var SL=[0,5,0,10,0,15,5,25],N=SL.length,COL=['#1b1710','#3a2d14'];
  var st=document.createElement('style');st.textContent=
   '.gm{margin-top:26px;border:1px solid var(--line2);background:linear-gradient(180deg,rgba(217,180,106,.05),transparent);padding:18px}.gm h4{font:400 .8rem var(--fd);letter-spacing:.16em;text-transform:uppercase;color:var(--gold-hi);margin-bottom:12px}'+
   '.gt{display:flex;gap:6px;margin-bottom:16px}.gt button{flex:1;background:none;border:1px solid var(--line);color:var(--mut);padding:.6em .3em;font-size:.78rem}.gt button.on{border-color:var(--gold);color:var(--gold-hi)}'+
   '.wh{position:relative;width:min(280px,80vw);aspect-ratio:1;margin:8px auto 18px}.wh canvas{width:100%;height:100%;border-radius:50%;transition:transform 4.2s cubic-bezier(.12,.7,.1,1);box-shadow:0 0 40px rgba(217,180,106,.25)}.wh i{position:absolute;left:50%;top:-8px;transform:translateX(-50%);border:10px solid transparent;border-top:20px solid #f3dfae;z-index:2;filter:drop-shadow(0 2px 4px #000)}'+
   '.mm{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px}.mm button{aspect-ratio:1;font-size:1.7rem;background:#14120f;border:1px solid var(--line2);color:var(--gold);padding:0;transition:transform .25s,background .25s}.mm button.up{background:#2a2112;transform:rotateY(0)}.mm button.ok{border-color:var(--gold);background:#3a2d14}'+
   '.tp{position:relative;height:240px;border:1px dashed var(--line2);overflow:hidden;touch-action:manipulation}.tp button{position:absolute;width:58px;height:58px;border-radius:50%;padding:0;font-size:1.4rem;background:radial-gradient(circle at 35% 30%,#f7e7bd,#a87a32);border:0;color:#1a1308;animation:pop .2s}'+
   '@keyframes pop{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}.gs{display:flex;justify-content:space-between;font-size:.84rem;color:var(--mut);margin:8px 0}.gs b{color:var(--gold-hi)}';
  document.head.appendChild(st);
  function sfx(n,k){try{window.SFX&&SFX.play(n,k)}catch(e){}}
  function best(k,v,low){try{var o=+localStorage.getItem('dineos-best-'+k)||0;if(v!=null&&(!o||(low?v<o:v>o))){localStorage.setItem('dineos-best-'+k,v);o=v}return o}catch(e){return v||0}}
  window.Games={
    mount:function(el,ctx){
      var mode='spin';
      function head(){el.innerHTML='<div class="gm"><h4>While you wait</h4><div class="gt">'+[['spin','Spin &amp; win'],['mem','Memory'],['tap','Tap game']].map(function(t){return '<button data-m="'+t[0]+'" class="'+(mode===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div><div id="gb"></div></div>';
        [].forEach.call(el.querySelectorAll('[data-m]'),function(b){b.onclick=function(){stop();mode=b.dataset.m;head()}});
        ({spin:spin,mem:mem,tap:tap})[mode]($('#gb',el))}
      var timers=[];function stop(){timers.forEach(clearInterval);timers.forEach(clearTimeout);timers=[]}
      /* ---- spin wheel ---- */
      function spin(b){
        var spun=ctx.state().spun,has=ctx.state().has_rewards,rewards=ctx.state().rewards_on;
        if(!has){b.innerHTML='<p class="hint">'+(rewards?'Order with your mobile number and PIN next time to spin the wheel and win bonus points.':'The spin wheel is available at restaurants that run a rewards programme.')+'</p>';return}
        b.innerHTML='<div class="wh"><i></i><canvas id="wc" width="560" height="560"></canvas></div><p class="hint" id="wm" style="text-align:center;margin-bottom:12px">'+(spun?'You have already spun for this order.':'One free spin for every order. Win up to 25 bonus points.')+'</p><button class="btn" id="ws" style="width:100%" '+(spun?'disabled':'')+'>Spin the wheel</button>';
        var c=$('#wc',b),x=c.getContext('2d'),R=280,a=2*Math.PI/N;
        for(var i=0;i<N;i++){x.beginPath();x.moveTo(R,R);x.arc(R,R,R-6,-Math.PI/2+i*a,-Math.PI/2+(i+1)*a);x.closePath();x.fillStyle=COL[i%2];x.fill();x.strokeStyle='#d9b46a';x.lineWidth=2;x.stroke();
          x.save();x.translate(R,R);x.rotate(-Math.PI/2+(i+.5)*a);x.fillStyle=SL[i]?'#f3dfae':'#7d7566';x.font='700 38px Manrope,sans-serif';x.textAlign='right';x.textBaseline='middle';x.fillText(SL[i]?'+'+SL[i]:'–',R-34,0);x.restore()}
        x.beginPath();x.arc(R,R,34,0,7);x.fillStyle='#d9b46a';x.fill();
        $('#ws',b).onclick=async function(){var btn=this;btn.disabled=true;var r=await ctx.spin();
          if(!r||r.error){$('#wm',b).textContent=(r&&r.error)||'Could not spin. Try again.';sfx('error');return}
          var opts=[];SL.forEach(function(v,i){if(v===r.pts)opts.push(i)});var idx=opts[Math.floor(Math.random()*opts.length)],
          deg=360*6-((idx+.5)*360/N)+(Math.random()*20-10);c.style.transform='rotate('+deg+'deg)';
          var t=setInterval(function(){sfx('tick')},170);timers.push(t);
          setTimeout(function(){clearInterval(t);$('#wm',b).innerHTML=r.pts?'<b style="color:var(--gold-hi)">You won '+r.pts+' bonus points!</b> They are added when your order is served.':'No prize this time. Better luck next order!';sfx(r.pts?'success':'soft');if(r.pts&&window.confetti)window.confetti();ctx.refresh()},4300)}}
      /* ---- memory ---- */
      function mem(b){
        var E=['🍕','🍔','🍩','🍜','☕','🍰'],D=E.concat(E).sort(function(){return Math.random()-.5}),open=[],done=0,moves=0,lock=false;
        b.innerHTML='<div class="gs"><span>Moves: <b id="mv">0</b></span><span>Best: <b>'+(best('mem')||'–')+'</b></span></div><div class="mm">'+D.map(function(e,i){return '<button data-i="'+i+'" aria-label="Card">?</button>'}).join('')+'</div><p class="hint" id="mt" style="text-align:center">Find all 6 pairs in as few moves as you can.</p>';
        [].forEach.call(b.querySelectorAll('.mm button'),function(bt){bt.onclick=function(){
          if(lock||bt.classList.contains('up')||bt.classList.contains('ok'))return;
          bt.textContent=D[bt.dataset.i];bt.classList.add('up');sfx('tap',open.length);open.push(bt);
          if(open.length===2){moves++;$('#mv',b).textContent=moves;var p=open;open=[];
            if(D[p[0].dataset.i]===D[p[1].dataset.i]){p.forEach(function(q){q.classList.remove('up');q.classList.add('ok')});sfx('on');if(++done===6){var bs=best('mem',moves,true);$('#mt',b).innerHTML='<b style="color:var(--gold-hi)">Done in '+moves+' moves!</b> Best: '+bs;sfx('success')}}
            else{lock=true;timers.push(setTimeout(function(){p.forEach(function(q){q.classList.remove('up');q.textContent='?'});lock=false},700))}}}})}
      /* ---- tap game ---- */
      function tap(b){
        b.innerHTML='<div class="gs"><span>Score: <b id="sc">0</b></span><span>Time: <b id="tl">10</b>s</span><span>Best: <b>'+(best('tap')||'–')+'</b></span></div><div class="tp" id="ar"></div><button class="btn" id="go" style="width:100%;margin-top:12px">Start</button>';
        var ar=$('#ar',b),sc=0,tl=10,on=false;
        function put(){ar.innerHTML='';if(!on)return;var t=document.createElement('button');t.textContent='★';t.style.left=Math.random()*(ar.clientWidth-58)+'px';t.style.top=Math.random()*(ar.clientHeight-58)+'px';
          t.onclick=function(e){e.stopPropagation();sc++;$('#sc',b).textContent=sc;sfx('tap',sc);put()};ar.appendChild(t)}
        $('#go',b).onclick=function(){stop();sc=0;tl=10;on=true;$('#sc',b).textContent=0;$('#tl',b).textContent=10;this.disabled=true;put();
          var t=setInterval(function(){tl--;$('#tl',b).textContent=tl;if(tl<=0){clearInterval(t);on=false;ar.innerHTML='<p class="hint" style="padding:90px 0;text-align:center"><b style="color:var(--gold-hi);font-size:1.2rem">'+sc+' taps!</b><br>Best: '+best('tap',sc)+'</p>';$('#go',b).disabled=false;$('#go',b).textContent='Play again';sfx('success')}},1000);timers.push(t)}}
      head()
    }
  };
})();
