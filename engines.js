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


  /* ---- city tycoon (original game, Indian cities) ---- */
  var TYC=[['s','START','🏁'],
   ['p','Surat','Surat','A',600],['l','Luck','Luck'],['p','Vadodara','Vado','A',600],['x','Income tax','Tax',1000],['r','Howrah Rail','Howrah',null,2000],['p','Indore','Indore','B',1000],
   ['t','Tea break','Tea'],
   ['p','Jaipur','Jaipur','B',1000],['p','Lucknow','Lckn','B',1200],['l','Luck','Luck'],['p','Ahmedabad','Ahmd','C',1400],['p','Pune','Pune','C',1400],['p','Nagpur','Nagpur','C',1600],
   ['j','Traffic jam','Jam'],
   ['p','Kolkata','Kolk','D',1800],['p','Hyderabad','Hyd','D',1800],['l','Luck','Luck'],['p','Chennai','Chen','D',2000],['p','Chandigarh','Chand','E',2200],['p','Bhopal','Bhopal','E',2400],
   ['g','Go to jam','Go jam'],
   ['p','Bengaluru','Blr','F',2600],['p','Kochi','Kochi','F',2800],['r','Central Rail','Central',null,2000],['p','Delhi','Delhi','G',3400],['x','Luxury tax','Lux tax',1500],['p','Mumbai','Mumbai','G',4000]];
  /* normalise: props are [t,name,short,group,price]; rail/tax keep price in last slot */
  TYC.forEach(function(t){t.price=t[0]==='p'||t[0]==='r'?t[4]:t[0]==='x'?t[3]:0;t.grp=t[0]==='p'?t[3]:null});
  var LUCK=[['Business grant. Collect ₹800.',800],['Festival bonus. Collect ₹400.',400],['Tax refund. Collect ₹300.',300],['Car repair. Pay ₹400.',-400],['Dinner with friends. Pay ₹300.',-300],['Shop renovation. Pay ₹600.',-600],['Advance to START. Collect ₹2000.','start'],['Go back 3 squares.','back']];
  var MULT=[1,3,5,8];
  function tycNew(n){var o={game:'tyc',n:n,turn:0,phase:'roll',pos:[],cash:[],own:{},lvl:{},skip:[],out:[],t:0,max:14,dbl:0,again:false,d:[0,0],pend:null,note:null,last:null,winner:null,seq:0},i;for(i=0;i<n;i++){o.pos.push(0);o.cash.push(15000);o.skip.push(0);o.out.push(false)}return o}
  function tycGroup(s,sq,p){var g=TYC[sq].grp,i;if(!g)return false;for(i=0;i<TYC.length;i++)if(TYC[i].grp===g&&s.own[i]!==p)return false;return true}
  function tycRent(s,sq){var t=TYC[sq],o=s.own[sq],i,c=0;
    if(t[0]==='r'){for(i=0;i<TYC.length;i++)if(TYC[i][0]==='r'&&s.own[i]===o)c++;return c>1?600:250}
    var base=Math.round(t.price*0.12/10)*10,l=s.lvl[sq]||0;return l?base*MULT[l]:(tycGroup(s,sq,o)?base*2:base)}
  function tycWorth(s,p){var w=s.cash[p],k;for(k in s.own)if(s.own[k]===p){w+=TYC[k].price+(s.lvl[k]||0)*TYC[k].price/2}return w}
  function tycEndGame(s,why){var best=-1,bw=-1,i;s.phase='over';for(i=0;i<s.n;i++){if(s.out[i])continue;var w=tycWorth(s,i);if(w>bw){bw=w;best=i}}s.winner=best;s.why=why}
  function tycPay(s,from,to,amt){if(s.cash[from]>=amt){s.cash[from]-=amt;if(to>=0)s.cash[to]+=amt;return true}
    if(to>=0)s.cash[to]+=s.cash[from];s.cash[from]=0;s.out[from]=true;return false}
  function tycLand(s,card,noCard){var p=s.turn,q=s.pos[p],t=TYC[q],n;
    if(t[0]==='p'||t[0]==='r'){var ow=s.own[q];
      if(ow==null){if(s.cash[p]>=t.price){s.pend=q;s.phase='buy';n={ev:'offer'}}else n={ev:'poor'}}
      else if(ow===p)n={ev:'own'};
      else{var r=tycRent(s,q),ok=tycPay(s,p,ow,r);n={ev:ok?'rent':'bk',amt:r,to:ow}}}
    else if(t[0]==='x'){var ok2=tycPay(s,p,-1,t.price);n={ev:ok2?'tax':'bk',amt:t.price}}
    else if(t[0]==='g'){s.pos[p]=14;s.skip[p]=1;s.again=false;n={ev:'jam'}}
    else if(t[0]==='l'&&!noCard){var c=LUCK[card%LUCK.length],v=c[1];n={ev:'luck',txt:c[0]};
      if(v==='start'){s.pos[p]=0;s.cash[p]+=2000}
      else if(v==='back'){s.pos[p]=(q+25)%28;var m2=tycLand(s,0,true);n.sub=m2}
      else if(v>0)s.cash[p]+=v;else if(!tycPay(s,p,-1,-v))n.ev='bk'}
    else n={ev:t[0]==='t'?'tea':t[0]==='j'?'visit':'start'};
    return n}
  function tycRoll(s,a,b,c){if(s.winner!=null||s.phase!=='roll'||!(a>=1&&a<=6&&b>=1&&b<=6)||a%1||b%1)return false;
    var p=s.turn,from=s.pos[p],steps=a+b,lap=false,note;s.d=[a,b];s.dbl=a===b?s.dbl+1:0;s.again=a===b;
    if(s.dbl>=3){s.pos[p]=14;s.skip[p]=1;s.again=false;steps=0;note={ev:'jam3'}}
    else{var raw=from+steps;if(raw>=28){lap=true;s.cash[p]+=2000}s.pos[p]=raw%28;note=tycLand(s,(c|0)&7,false)}
    note.who=p;note.lap=lap;note.sq=s.pos[p];s.note=note;s.last={who:p,from:from,steps:steps,d:[a,b]};
    if(note.ev==='bk'){tycEndGame(s,'bk')}else if(s.phase!=='buy')s.phase='act';
    return true}
  function tycBuy(s){if(s.phase!=='buy'||s.pend==null)return false;var q=s.pend,p=s.turn;if(s.cash[p]<TYC[q].price)return false;s.cash[p]-=TYC[q].price;s.own[q]=p;s.pend=null;s.phase='act';s.note={who:p,ev:'bought',sq:q};return true}
  function tycPass(s){if(s.phase!=='buy')return false;s.pend=null;s.phase='act';s.note={who:s.turn,ev:'pass',sq:s.pos[s.turn]};return true}
  function tycUp(s,sq){var p=s.turn;if(s.phase!=='act'||TYC[sq]==null||TYC[sq][0]!=='p'||s.own[sq]!==p||!tycGroup(s,sq,p))return false;var l=s.lvl[sq]||0,cost=TYC[sq].price/2;if(l>=3||s.cash[p]<cost)return false;s.cash[p]-=cost;s.lvl[sq]=l+1;s.note={who:p,ev:'up',sq:sq,amt:l+1};return true}
  function tycEnd(s,force){if(s.winner!=null||s.phase==='over')return false;if(s.phase==='roll'&&!force)return false;if(s.phase==='buy'&&!force)return false;
    if(!force&&s.again&&s.dbl>0&&s.dbl<3&&!s.out[s.turn]){s.phase='roll';s.again=false;s.pend=null;s.note={who:s.turn,ev:'again'};return true}
    s.dbl=0;s.again=false;s.pend=null;s.t++;if(s.t>=s.n*s.max){tycEndGame(s,'time');s.note={who:s.turn,ev:'time'};return true}var g=0,sk=null;
    do{s.turn=(s.turn+1)%s.n;if(s.out[s.turn])continue;if(s.skip[s.turn]){s.skip[s.turn]=0;sk=s.turn;continue}break}while(++g<20);
    s.phase='roll';s.note=sk!=null?{who:sk,ev:'skip'}:{who:s.turn,ev:'turn'};return true}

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

  g.Eng={TYC:TYC,tycNew:tycNew,tycRoll:tycRoll,tycBuy:tycBuy,tycPass:tycPass,tycUp:tycUp,tycEnd:tycEnd,tycWorth:tycWorth,tycRent:tycRent,tycGroup:tycGroup,RING:RING,cellOf:cellOf,homeCell:homeCell,SAFE:SAFE,UP:UP,DOWN:DOWN,snlNew:snlNew,snlRoll:snlRoll,ludoNew:ludoNew,ludoRoll:ludoRoll,ludoMove:ludoMove,legal:legal,nextTurn:nextTurn,tttNew:tttNew,tttMove:tttMove,c4New:c4New,c4Drop:c4Drop,rng:rng,quizNew:quizNew,quizAnswer:quizAnswer,quizAllIn:quizAllIn,quizReveal:quizReveal,quizNext:quizNext,quizScore:quizScore,tamNew:tamNew,tamCall:tamCall,tamCalled:tamCalled,tamClaim:tamClaim,ticket:ticket};
  if(typeof module!=='undefined')module.exports=g.Eng;
})(typeof window!=='undefined'?window:globalThis);
