/* Pure game rules for the multiplayer waiting-area games. Same code runs on every player's phone. */
(function(g){
  var RING=[],c,r;for(c=0;c<14;c++)RING.push([0,c]);for(r=1;r<14;r++)RING.push([r,13]);for(c=12;c>=0;c--)RING.push([13,c]);for(r=12;r>=1;r--)RING.push([r,0]);
  function homeCell(seat,h){var p=[2,1+h],i,t;for(i=0;i<seat;i++){t=[p[1],13-p[0]];p=t}return p}
  function cellOf(seat,p){if(p<0||p>=56)return null;return p<=50?RING[(13*seat+p)%52]:homeCell(seat,p-51)}
  var SAFE={0:1,8:1,13:1,21:1,26:1,34:1,39:1,47:1};
  /* ---- snakes and ladders ---- */
  var UP={4:14,9:31,20:38,28:84,40:59,51:67,63:81,71:91},DOWN={17:7,54:34,62:19,64:60,87:24,93:73,95:75,99:78};
  function snlNew(n){return{game:'snl',n:n,pos:Array.apply(null,Array(n)).map(function(){return 0}),turn:0,winner:null,seq:0,last:null}}
  function snlRoll(s,v){var p=s.pos[s.turn],q=p+v,note='';
    if(q>100)q=p;else if(UP[q]){note='ladder';q=UP[q]}else if(DOWN[q]){note='snake';q=DOWN[q]}
    s.pos[s.turn]=q;s.last={who:s.turn,v:v,from:p,to:q,note:note};
    if(q===100){s.winner=s.turn;return s}
    if(v!==6)s.turn=(s.turn+1)%s.n;return s}
  /* ---- ludo ---- */
  function ludoNew(n){var seats=n===2?[0,2]:[0,1,2,3].slice(0,n);return{game:'ludo',n:n,seats:seats,pos:seats.map(function(){return[-1,-1,-1,-1]}),turn:0,phase:'roll',v:0,opts:[],winner:null,seq:0,last:null}}
  function legal(s){var P=s.pos[s.turn],v=s.v,o=[],yard=false;P.forEach(function(p,i){if(p===-1){if(v===6&&!yard){yard=true;o.push(i)}}else if(p!==56&&p+v<=56)o.push(i)});return o}
  function nextTurn(s){s.turn=(s.turn+1)%s.n;s.phase='roll';s.v=0;s.opts=[]}
  function ludoMove(s,tok){var P=s.pos[s.turn],v=s.v,seat=s.seats[s.turn],extra=v===6,idx,cap=0;
    if(P[tok]===-1)P[tok]=0;else P[tok]+=v;
    if(P[tok]<=50){idx=(13*seat+P[tok])%52;
      if(!SAFE[idx])s.pos.forEach(function(Q,pi){if(pi===s.turn)return;var sq=s.seats[pi];Q.forEach(function(q,qi){if(q>=0&&q<=50&&(13*sq+q)%52===idx){Q[qi]=-1;cap++}})})}
    if(cap)extra=true;if(P[tok]===56)extra=true;
    s.last={who:s.turn,v:v,tok:tok,cap:cap};
    if(P.every(function(p){return p===56})){s.winner=s.turn;s.phase='over';return s}
    if(extra){s.phase='roll';s.v=0;s.opts=[]}else nextTurn(s);return s}
  function ludoRoll(s,v){s.v=v;var o=legal(s);
    if(!o.length){s.last={who:s.turn,v:v,none:1};nextTurn(s)}else if(o.length===1)ludoMove(s,o[0]);else{s.phase='move';s.opts=o}return s}
  g.Eng={RING:RING,cellOf:cellOf,homeCell:homeCell,SAFE:SAFE,UP:UP,DOWN:DOWN,snlNew:snlNew,snlRoll:snlRoll,ludoNew:ludoNew,ludoRoll:ludoRoll,ludoMove:ludoMove,legal:legal,nextTurn:nextTurn};
  if(typeof module!=='undefined')module.exports=g.Eng;
})(typeof window!=='undefined'?window:globalThis);
