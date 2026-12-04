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

  /* ---- tic-tac-toe ---- */
  var TL=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function tttNew(){return{game:'ttt',n:2,board:[-1,-1,-1,-1,-1,-1,-1,-1,-1],turn:0,winner:null,line:null,seq:0,last:null}}
  function tttMove(s,i){if(s.winner!=null||i<0||i>8||s.board[i]!==-1)return false;s.board[i]=s.turn;s.last=i;
    for(var k=0;k<8;k++){var l=TL[k];if(s.board[l[0]]===s.turn&&s.board[l[1]]===s.turn&&s.board[l[2]]===s.turn){s.winner=s.turn;s.line=l;return true}}
    if(s.board.every(function(x){return x!==-1}))s.winner=-1;else s.turn=1-s.turn;return true}
  /* ---- connect four (7 columns, 6 rows, row 0 is the top) ---- */
  function c4New(){var b=[];for(var r=0;r<6;r++)b.push([-1,-1,-1,-1,-1,-1,-1]);return{game:'c4',n:2,board:b,turn:0,winner:null,line:null,seq:0,last:null}}
  function c4Drop(s,col){if(s.winner!=null||col<0||col>6)return false;var r=5;while(r>=0&&s.board[r][col]!==-1)r--;if(r<0)return false;s.board[r][col]=s.turn;s.last=[r,col];
    var D=[[0,1],[1,0],[1,1],[1,-1]],p=s.turn,i;
    for(i=0;i<4;i++){var dr=D[i][0],dc=D[i][1],cells=[[r,col]],k,rr,cc;
      for(k=1;k<4;k++){rr=r+dr*k;cc=col+dc*k;if(rr<0||rr>5||cc<0||cc>6||s.board[rr][cc]!==p)break;cells.push([rr,cc])}
      for(k=1;k<4;k++){rr=r-dr*k;cc=col-dc*k;if(rr<0||rr>5||cc<0||cc>6||s.board[rr][cc]!==p)break;cells.push([rr,cc])}
      if(cells.length>=4){s.winner=p;s.line=cells;return true}}
    if(s.board[0].every(function(x){return x!==-1}))s.winner=-1;else s.turn=1-s.turn;return true}
  /* ---- seeded random ---- */
  function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
  function shuffle(arr,r){var a=arr.slice(),i,j,t;for(i=a.length-1;i>0;i--){j=Math.floor(r()*(i+1));t=a[i];a[i]=a[j];a[j]=t}return a}
  /* ---- quiz race ---- */
  var QB=[["Which Indian city is known as the Pink City?","Jaipur","Jodhpur","Udaipur","Agra"],["Which is the largest Indian state by area?","Rajasthan","Maharashtra","Madhya Pradesh","Uttar Pradesh"],["Udupi, famous for its dosa restaurants, is in which state?","Karnataka","Kerala","Punjab","Gujarat"],["Which spice is the most expensive in the world by weight?","Saffron","Cardamom","Black pepper","Turmeric"],["Which fruit is called the King of Fruits in India?","Mango","Banana","Guava","Apple"],["Pizza comes originally from which Italian city?","Naples","Milan","Venice","Rome"],["Sushi is a traditional dish of which country?","Japan","China","Thailand","Korea"],["How many days are there in a leap year?","366","365","364","367"],["What is the national animal of India?","Tiger","Lion","Elephant","Leopard"],["Which planet is called the Red Planet?","Mars","Venus","Jupiter","Mercury"],["How many players of one team are on the field in cricket?","11","9","10","12"],["Who wrote the Indian national anthem Jana Gana Mana?","Rabindranath Tagore","Bankim Chandra","Mahatma Gandhi","Subhas Bose"],["What is the capital of Australia?","Canberra","Sydney","Melbourne","Perth"],["Which is the largest ocean?","Pacific","Atlantic","Indian","Arctic"],["What is the chemical symbol for gold?","Au","Ag","Go","Gd"],["Biryani is especially famous in which city?","Hyderabad","Shimla","Pune","Patna"],["Which gas do plants take in from the air?","Carbon dioxide","Oxygen","Nitrogen","Helium"],["The Taj Mahal is in which city?","Agra","Delhi","Jaipur","Lucknow"],["Which festival is known as the Festival of Lights?","Diwali","Holi","Eid","Onam"],["Botanically, a tomato is a...","Fruit","Root","Leaf","Nut"],["What is the smallest prime number?","2","1","3","0"],["Which country gifted the Statue of Liberty to the USA?","France","England","Spain","Italy"],["How many continents are there?","7","5","6","8"],["Which is the largest land animal?","African elephant","Giraffe","Rhino","Hippo"],["Gulab jamun is soaked in what?","Sugar syrup","Milk","Honey","Ghee"],["The Great Wall is in which country?","China","Japan","India","Mongolia"],["Who is known as the Missile Man of India?","A. P. J. Abdul Kalam","C. V. Raman","Homi Bhabha","Vikram Sarabhai"],["Which vitamin do we get from sunlight?","Vitamin D","Vitamin C","Vitamin A","Vitamin B12"],["Which river is the holiest in Hinduism?","Ganga","Yamuna","Narmada","Godavari"],["Which drink is made from the leaves of Camellia sinensis?","Tea","Coffee","Cocoa","Lassi"],["How many sides does a hexagon have?","6","5","7","8"],["Which city is called the City of Joy?","Kolkata","Mumbai","Chennai","Varanasi"],["Which is the largest planet in our solar system?","Jupiter","Saturn","Earth","Neptune"],["Which metal is liquid at room temperature?","Mercury","Iron","Copper","Zinc"],["Paneer is made from what?","Milk","Soy","Wheat","Rice"]];
  function quizNew(n,seed){var r=rng(seed),idx=shuffle(QB.map(function(_,i){return i}),r).slice(0,10),qs=idx.map(function(i){var q=QB[i],o=shuffle([0,1,2,3],r);return{q:q[0],o:o.map(function(k){return q[1+k]}),a:o.indexOf(0)}});
    return{game:'quiz',n:n,qs:qs,q:0,phase:'ask',ans:qs.map(function(){return{}}),winner:null,seq:0}}
  function quizAnswer(s,q,pi,opt,ms){if(s.phase!=='ask'||q!==s.q||s.ans[q][pi]!==undefined||!(opt>=0&&opt<4)||!(pi>=0&&pi<s.n))return false;s.ans[q][pi]={o:opt,ms:Math.max(0,Math.min(15000,ms|0))};return true}
  function quizAllIn(s){return Object.keys(s.ans[s.q]).length>=s.n}
  function quizReveal(s,q){if(s.phase!=='ask'||q!==s.q)return false;s.phase='reveal';return true}
  function quizNext(s,q){if(s.phase!=='reveal'||q!==s.q)return false;if(q>=s.qs.length-1){s.phase='over';var sc=s.scores=[],b=-1;for(var i=0;i<s.n;i++)sc.push(quizScore(s,i));sc.forEach(function(v){if(v>b)b=v});s.winner=sc.indexOf(b)}else{s.q++;s.phase='ask'}return true}
  function quizScore(s,pi){var t=0;for(var q=0;q<s.qs.length;q++){if(q>s.q||(q===s.q&&s.phase==='ask'))break;var a=s.ans[q][pi];if(a&&a.o===s.qs[q].a)t+=10+Math.round(5*(1-a.ms/15000))}return t}
  /* ---- tambola (housie) ---- */
  function ticket(r){var rows,cnt,t=0,ok=false,c,k,i;
    while(!ok&&t++<300){rows=[0,1,2].map(function(){return shuffle([0,1,2,3,4,5,6,7,8],r).slice(0,5)});cnt=[0,0,0,0,0,0,0,0,0];rows.forEach(function(x){x.forEach(function(c){cnt[c]++})});ok=cnt.every(function(x){return x>=1})}
    var T=[[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]];
    for(c=0;c<9;c++){var nums=shuffle([1,2,3,4,5,6,7,8,9,10].map(function(x){return c*10+x}),r).filter(function(x){return x>0&&x<=90}).slice(0,cnt[c]).sort(function(a,b){return a-b}),rr=[];
      for(i=0;i<3;i++)if(rows[i].indexOf(c)>=0)rr.push(i);rr.forEach(function(row,j){T[row][c]=nums[j]})}
    return T}
  function tamNew(n,seed){var r=rng(seed),order=shuffle(Array.apply(null,Array(90)).map(function(_,i){return i+1}),r),tk=[];for(var i=0;i<n;i++)tk.push(ticket(rng(seed*31+i*7919+1)));
    return{game:'tam',n:n,order:order,called:0,tickets:tk,prizes:{early5:null,top:null,mid:null,bot:null,full:null},over:false,winner:null,seq:0}}
  function tamCall(s,i){if(s.over||i!==s.called||i>=90)return 0;s.called++;return s.order[i]}
  function tamCalled(s){return s.order.slice(0,s.called)}
  function tamClaim(s,pi,prize,marks){if(s.over||s.prizes[prize]===undefined||s.prizes[prize]!==null)return false;var T=s.tickets[pi],called=tamCalled(s),all=[].concat(T[0],T[1],T[2]).filter(Boolean),m={};
    if(!Array.isArray(marks))return false;marks.forEach(function(x){if(all.indexOf(x)>=0&&called.indexOf(x)>=0)m[x]=1});
    var ok=false;if(prize==='early5')ok=Object.keys(m).length>=5;else if(prize==='full')ok=all.every(function(x){return m[x]});else{var row=T[{top:0,mid:1,bot:2}[prize]].filter(Boolean);ok=row.every(function(x){return m[x]})}
    if(!ok)return false;s.prizes[prize]=pi;if(prize==='full'){s.over=true;s.winner=pi}return true}

  g.Eng={RING:RING,cellOf:cellOf,homeCell:homeCell,SAFE:SAFE,UP:UP,DOWN:DOWN,snlNew:snlNew,snlRoll:snlRoll,ludoNew:ludoNew,ludoRoll:ludoRoll,ludoMove:ludoMove,legal:legal,nextTurn:nextTurn,tttNew:tttNew,tttMove:tttMove,c4New:c4New,c4Drop:c4Drop,rng:rng,quizNew:quizNew,quizAnswer:quizAnswer,quizAllIn:quizAllIn,quizReveal:quizReveal,quizNext:quizNext,quizScore:quizScore,tamNew:tamNew,tamCall:tamCall,tamCalled:tamCalled,tamClaim:tamClaim,ticket:ticket};
  if(typeof module!=='undefined')module.exports=g.Eng;
})(typeof window!=='undefined'?window:globalThis);
