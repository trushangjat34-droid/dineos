/* Plans: demo, setup, monthly and annual. Pay by UPI, status banner, renewal, locked screen when a plan has ended.
   Everything stays off until the admin turns plans on. Restaurants without a plan are never affected. */
(function(){
  var PLAN=null,offset=0,CH='',QUOTES={};
  var rs=function(n){return '₹'+(Math.round(n*100)/100).toLocaleString('en-IN')};
  var dfmt=function(t){return new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})};
  function nowMs(){return Date.now()+offset}
  function leftText(ends){var ms=new Date(ends)-nowMs();if(ms<=0)return 'ended';var d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return d>0?d+' day'+(d===1?'':'s')+' '+h+' h left':h>0?h+' h '+m+' min left':m+' min left'}
  function name(p){return p==='demo'?'7-day demo':p==='monthly'?'Monthly plan':p==='annual'?'Annual plan':'No plan'}
  async function loadPlan(){try{var r=await DB.sb.rpc('get_plan',{p_rid:R.id});PLAN=r.data||null;if(PLAN)offset=new Date(PLAN.now)-Date.now()}catch(e){PLAN=null}return PLAN}
  window.__plan=function(){return PLAN};

  /* ---- the choose-and-pay form (used in the registration step, the plan window and the locked screen) ---- */
  function pendingPay(){return (typeof PAYS!=='undefined'?PAYS:[]).filter(function(p){return p.status==='submitted'})}
  function lastRejected(){var l=(typeof PAYS!=='undefined'?PAYS:[])[0];return l&&l.status==='rejected'?l:null}
  async function planForm(el,onDone){
    var f=FEE,p=PLAN||{},pend=pendingPay();
    if(pend.length){var tot=pend.reduce(function(a,x){return a+x.amount},0);
      el.innerHTML='<div class="panel card" style="text-align:left"><h4>Payment received. We are checking it.</h4><p>'+rs(tot)+' · transaction ID <b>'+esc(pend[0].utr)+'</b>. Your plan starts after DINEOS confirms the payment'+(R.status==='approved'?'.':' and approves your restaurant.')+'</p></div>';return}
    var opts=[];
    if(!p.demo_used&&!p.setup_paid&&!p.plan)opts.push('demo');
    opts.push('monthly','annual');
    if(opts.indexOf(CH)<0)CH=opts[0];
    for(var i=0;i<opts.length;i++){if(!QUOTES[opts[i]]){try{QUOTES[opts[i]]=(await DB.sb.rpc('plan_quote',{p_rid:R.id,p_kind:opts[i]})).data}catch(e){}}}
    var rj=lastRejected();
    var card=function(k){var q=QUOTES[k]||{},on=CH===k;
      var title=k==='demo'?'7-day demo':k==='monthly'?'Monthly':'Annual';
      var sub=k==='demo'?'One-time '+rs(f.demo)+'. Exactly 7 days. 1 outlet, up to 3 tables, 20 dishes, 2 staff.'
        :k==='monthly'?rs(f.monthly)+' per month'+(q.setup>0?' + one-time setup '+rs(q.setup)+(q.credit>0?' (after your '+rs(q.credit)+' demo credit)':''):' (setup already paid)')
        :rs(f.annual)+' per year ('+'₹'+(f.annual/12).toFixed(2)+' per month)'+(q.setup>0?' + one-time setup '+rs(q.setup)+(q.credit>0?' (after your '+rs(q.credit)+' demo credit)':''):' (setup already paid)');
      return '<label class="panel card" style="display:block;cursor:pointer;margin-bottom:10px;text-align:left;'+(on?'border-color:var(--gold)':'')+'"><input type="radio" name="pk" value="'+k+'" '+(on?'checked':'')+' style="margin-right:8px"><b>'+title+'</b>'+(on?' <span class="pill ok">selected</span>':'')+'<br><small class="hint">'+sub+'</small></label>'};
    var q=QUOTES[CH]||{total:0};
    var lines=CH==='demo'?'<div class="mrow"><span>7-day demo</span><b>'+rs(q.demo)+'</b></div>'
      :(q.setup_full>0?'<div class="mrow"><span>One-time setup</span><b>'+rs(q.setup_full)+'</b></div>':'')+(q.credit>0?'<div class="mrow"><span>Demo credit (used once)</span><b>−'+rs(q.credit)+'</b></div>':'')+'<div class="mrow"><span>'+(CH==='monthly'?'Monthly plan (1 month)':'Annual plan (12 months)')+'</span><b>'+rs(q.sub)+'</b></div>';
    var link='upi://pay?pa='+encodeURIComponent(f.upi||'')+'&pn='+encodeURIComponent(f.payee||'DINEOS')+'&am='+q.total+'&cu=INR&tn='+encodeURIComponent('DINEOS '+R.slug);
    el.innerHTML=(rj?'<div class="panel card" style="border-color:var(--bad);text-align:left;margin-bottom:12px"><h4>Payment not verified</h4><p>'+esc(rj.note||'Please check the transaction ID and send it again.')+'</p></div>':'')
      +opts.map(card).join('')
      +'<div class="panel" style="text-align:left;margin:12px 0">'+lines+'<div class="mrow"><span><b>You pay now</b></span><b class="gold" style="font-size:1.2rem">'+rs(q.total)+'</b></div></div>'
      +'<canvas id="plq" width="220" height="220" style="background:#fff;padding:8px;max-width:100%"></canvas>'
      +'<p style="margin:10px 0 2px"><b>'+esc(f.upi||'')+'</b></p><p class="hint">'+esc(f.payee||'')+'</p>'
      +'<div class="acts2" style="justify-content:center;margin:10px 0"><a class="btn sm" href="'+esc(link)+'">Open my UPI app</a><button class="btn ghost sm" type="button" id="plc">Copy UPI ID</button></div>'
      +(f.instructions?'<p class="hint" style="margin-bottom:12px">'+esc(f.instructions)+'</p>':'')
      +'<form id="plf" style="text-align:left"><div class="fld"><label for="plu">After paying '+rs(q.total)+', enter the UPI transaction ID (UTR)</label><input id="plu" required maxlength="30" autocomplete="off" placeholder="e.g. 412345678901"></div>'
      +'<label style="display:flex;gap:8px;align-items:flex-start;font-size:.86rem;margin:10px 0"><input type="checkbox" id="plt" style="margin-top:3px"><span>I accept the <a href="terms.html#plans" target="_blank" rel="noopener">DINEOS Terms (plans, pricing and refunds)</a> and <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a>. Terms version '+esc(f.terms_version||'')+'.</span></label>'
      +'<p id="ple" style="color:var(--bad);font-size:.86rem;min-height:1.2em"></p><button class="btn" type="submit" style="width:100%">I have paid '+rs(q.total)+'</button></form>';
    try{var qr=qrcode(0,'M');qr.addData(link);qr.make();var n=qr.getModuleCount(),cv=el.querySelector('#plq'),x=cv.getContext('2d'),m=Math.floor(220/n),o=(220-m*n)/2;x.fillStyle='#fff';x.fillRect(0,0,220,220);x.fillStyle='#000';for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(qr.isDark(r,k))x.fillRect(o+k*m,o+r*m,m,m)}catch(e){}
    el.querySelectorAll('input[name=pk]').forEach(function(i){i.onchange=function(){CH=i.value;planForm(el,onDone)}});
    el.querySelector('#plc').onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(f.upi||'').then(function(){toast('UPI ID copied','ok')},function(){toast(f.upi||'')})};
    el.querySelector('#plf').onsubmit=function(e){e.preventDefault();if(!el.querySelector('#plt').checked){el.querySelector('#ple').textContent='Please accept the terms first';SFX.play('error');return}var b=el.querySelector('#plf button');run(b,async function(){
      try{var r=await DB.sb.rpc('submit_plan_payment',{p_rid:R.id,p_kind:CH,p_utr:el.querySelector('#plu').value.trim(),p_terms:el.querySelector('#plt').checked});if(r.error)throw new Error(r.error.message)}
      catch(x){el.querySelector('#ple').textContent=x.message;SFX.play('error');return}
      QUOTES={};await loadFee();await loadPlan();SFX.play('success');onDone()})}}

  /* ---- registration step: replaces the single-fee screen only when plans are on ---- */
  var _pay=payScreen;
  payScreen=function(){
    if(!(FEE&&FEE.plans_enabled))return _pay();
    loadPlan().then(function(){
      app.innerHTML='<div class="gx">'+stepper(2)+'<div class="panel formw gate" style="max-width:560px;margin:20px auto;text-align:center"><p class="eyebrow">Choose your plan</p><h2 class="t gold" style="font-size:1.5rem;margin:10px 0">'+esc(R.name)+'</h2><p class="hint" style="margin-bottom:16px">Pick a plan and pay by UPI. After DINEOS confirms your payment and approves your restaurant, your plan starts. The demo clock starts only then.</p><div id="plw"></div></div></div>';
      planForm(app.querySelector('#plw'),function(){waitScreen()})})};

  /* ---- plan window for restaurants that are already live ---- */
  async function planModal(){
    await loadFee();await loadPlan();QUOTES={};
    var p=PLAN||{},h='<p class="eyebrow">Your plan</p><h3 style="margin:6px 0 4px">'+esc(name(p.plan))+'</h3>';
    if(p.plan)h+='<p class="hint" style="margin-bottom:12px">'+(p.active?'Active until <b>'+dfmt(p.ends)+'</b> ('+leftText(p.ends)+')':'<b style="color:var(--bad)">Ended on '+dfmt(p.ends)+'</b>')+'</p>';
    else h+='<p class="hint" style="margin-bottom:12px">Your restaurant is on the original DINEOS access. You can choose a plan below.</p>';
    if((p.events||[]).length)h+='<p class="eyebrow" style="margin:10px 0 6px">History</p>'+p.events.slice(0,6).map(function(e){return '<div class="mrow"><span>'+({demo_started:'Demo started',setup_paid:'Setup paid',subscription:'Plan paid',extended:'Extended by DINEOS'}[e.kind]||e.kind)+(e.ends?' · until '+dfmt(e.ends):'')+'</span><b>'+(e.amount?rs(e.amount):'')+'</b></div>'}).join('');
    h+='<p class="eyebrow" style="margin:14px 0 8px">'+(p.plan?'Renew or upgrade':'Choose a plan')+'</p><div id="plw"></div>';
    modal(h);planForm(document.querySelector('#plw'),function(){close();toast('Payment sent. We will confirm it soon.','ok');setTimeout(function(){location.reload()},900)})}
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-plan]'))planModal()});

  /* ---- ended plan: nothing but a renew screen. Data is kept. ---- */
  function lockScreen(){
    app.innerHTML='<div class="gx"><div class="panel formw gate" style="max-width:560px;margin:20px auto;text-align:center"><div class="orb"><img src="emblem.webp" alt=""></div><p class="eyebrow">Plan ended</p><h2 class="t" style="font-size:1.4rem;margin:10px 0">'+esc(R.name)+'</h2>'
      +'<p class="hint" style="margin-bottom:16px">Your '+esc(name(PLAN.plan).toLowerCase())+' ended on '+dfmt(PLAN.ends)+'. Customers cannot place new orders. '+(role==='owner'?'Your menu, orders, bills and staff are all safe. Renew to carry on exactly where you stopped.':'Please ask the owner to renew the plan.')+'</p><div id="plw"></div></div></div>';
    if(role==='owner'){loadFee().then(function(){planForm(app.querySelector('#plw'),function(){toast('Payment sent. We will confirm it soon.','ok');setTimeout(function(){location.reload()},900)})})}}
  var _gate=gateFlow;
  gateFlow=async function(){
    try{await loadFee();if(FEE&&FEE.plans_enabled&&R.status==='approved'){await loadPlan();if(PLAN&&PLAN.plan&&!PLAN.active){lockScreen();return true}}}catch(e){}
    return _gate()};

  /* ---- banner: status, remaining time, renewal reminder ---- */
  var _b=banner;
  banner=function(){var h=_b();
    if(role!=='owner'||!PLAN||!FEE||!FEE.plans_enabled)return h;
    var pend=pendingPay();
    if(pend.length)h+='<div class="panel card" style="border-color:var(--gold);margin-bottom:20px"><h4>Payment received</h4><p>We are checking your payment of '+rs(pend.reduce(function(a,x){return a+x.amount},0))+'. Your plan will update once it is confirmed.</p></div>';
    if(PLAN.plan){var ms=new Date(PLAN.ends)-nowMs(),d=ms/864e5;
      if(PLAN.plan==='demo')h+='<div class="panel card" style="border-color:var(--gold);margin-bottom:20px"><h4>7-day demo · '+leftText(PLAN.ends)+'</h4><p>Ends '+dfmt(PLAN.ends)+'. Upgrade before it ends and your '+rs(FEE.demo)+' demo fee is credited once against the setup fee. Nothing renews or charges automatically.</p><div class="acts2" style="margin-top:8px"><button class="btn sm" data-plan="1">Choose a plan</button></div></div>';
      else if(d<=7)h+='<div class="panel card" style="border-color:var(--gold);margin-bottom:20px"><h4>Your '+esc(name(PLAN.plan).toLowerCase())+' ends in '+Math.max(1,Math.ceil(d))+' day'+(Math.ceil(d)===1?'':'s')+'</h4><p>Active until '+dfmt(PLAN.ends)+'. Renew to keep taking orders. Nothing renews automatically.</p><div class="acts2" style="margin-top:8px"><button class="btn sm" data-plan="1">Renew now</button></div></div>';
      else h+='<p class="hint" style="margin:0 0 14px;font-size:.8rem">'+esc(name(PLAN.plan))+' · active until '+dfmt(PLAN.ends)+' · <button class="linkb" data-plan="1">Manage plan</button></p>'}
    else h+='<p class="hint" style="margin:0 0 14px;font-size:.8rem"><button class="linkb" data-plan="1">Choose a plan</button></p>';
    return h};
  /* load the plan before the first screen so the banner is ready */
  var _la=typeof loadAll==='function'?loadAll:null;
  if(_la)loadAll=async function(){var r=await _la.apply(this,arguments);try{if(FEE&&FEE.plans_enabled&&R&&R.status==='approved')await loadPlan()}catch(e){}return r};
})();
