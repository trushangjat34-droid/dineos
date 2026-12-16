/* DINEOS v24 owner console: grouped sidebar (PC), bottom bar + More sheet (phone), page headings, new-order glow.
   Loaded last in console.html. It only restyles and re-arranges existing tabs; no data or feature changes. */
(function(){
  if(typeof shell==='undefined'||typeof draw==='undefined')return;
  var ic=function(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'};
  var M={
    kitchen:['Kitchen','Orders from your guests appear here live. Tap the gold button to move an order along.','M4 11h16M5 11a7 7 0 0 1 14 0M3 19h18'],
    menu:['Menu','Your dishes. Guests see exactly this when they scan your QR.','M5 4h14v16H5zM9 8h6M9 12h6M9 16h4'],
    tables:['Tables & Pickup QR','Print a QR for each table. Guests scan it and order. Pickup is for takeaway orders.','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM17 14v3M14 17h3M20 14v7'],
    dash:['Today & Sales','How your restaurant is doing right now, and how it did this week.','M4 19V9M10 19V5M16 19v-7M22 19H2'],
    cust:['Customers','Your regulars, their visits and their reward points.','M16 8a4 4 0 1 0-8 0 4 4 0 0 0 8 0M4 21a8 8 0 0 1 16 0'],
    hist:['Bills','Past bills and invoices. Open one to print or share it.','M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],
    mkt:['Marketing','Everything that brings guests back: rewards, offers, Google reviews, photo moments, music and feedback.','M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 9a4 4 0 0 1 0 6'],
    share:['Share & Posters','Share your menu link, make a menu card and festival posters with your logo.','M12 3v12M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6'],
    team:['Team','Your staff, their shifts and attendance.','M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M17 8a3 3 0 0 1 0 6M21 20a5 5 0 0 0-4-5'],
    rest:['Settings','Your restaurant details, GST and legal details.','M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4']
  };
  var G=[['DAILY',['kitchen','menu','tables']],['BUSINESS',['dash','cust','hist']],['GROW',['mkt','share']],['MANAGE',['team','rest']]];
  var PRIMARY=['kitchen','menu','tables','dash'];
  var obs=null,seen=null;

  function decorate(){
    var tb=document.querySelector('.tabs');if(!tb||tb.dataset.v24)return;tb.dataset.v24='1';
    var B={};tb.querySelectorAll('button[data-t]').forEach(function(b){B[b.dataset.t]=b});
    var done={};
    G.forEach(function(g){
      var have=g[1].filter(function(k){return B[k]});if(!have.length)return;
      var l=document.createElement('div');l.className='grp';l.textContent=g[0];tb.appendChild(l);
      have.forEach(function(k){tb.appendChild(B[k]);done[k]=1});
    });
    Object.keys(B).forEach(function(k){if(!done[k])tb.appendChild(B[k])});
    Object.keys(B).forEach(function(k){var b=B[k],lab=b.textContent,sh={tables:'Tables',dash:'Today'}[k]||lab;b.innerHTML=ic((M[k]||[])[2]||'M5 12h14')+'<span data-short="'+sh+'">'+lab+'</span>'});
    var keys=Object.keys(B);
    if(keys.length>5){
      keys.forEach(function(k){if(PRIMARY.indexOf(k)<0)B[k].classList.add('inmore')});
      var m=document.createElement('button');m.type='button';m.id='v24mb';m.className='mbtn';
      m.innerHTML=ic('M5 12h.01M12 12h.01M19 12h.01')+'<span>More</span>';
      m.onclick=function(){openMore(B)};tb.appendChild(m);
    }
    markMore();
    var v=document.getElementById('view');
    if(v){if(obs)obs.disconnect();obs=new MutationObserver(heading);obs.observe(v,{childList:true});heading()}
  }
  function markMore(){
    var m=document.getElementById('v24mb');if(!m)return;
    var b=document.querySelector('.tabs button[data-t="'+tab+'"]');
    m.classList.toggle('on',!!(b&&b.classList.contains('inmore')));
  }
  function heading(){
    var v=document.getElementById('view');if(!v||!M[tab])return;
    if(v.firstElementChild&&v.firstElementChild.classList.contains('pgh'))return;
    v.insertAdjacentHTML('afterbegin','<div class="pgh"><h2>'+M[tab][0]+'</h2><p>'+M[tab][1]+'</p></div>');
  }
  function openMore(B){
    var o=document.createElement('div');o.className='v24ov';
    var rows='';
    G.forEach(function(g){g[1].forEach(function(k){if(B[k]&&B[k].classList.contains('inmore'))rows+='<button class="v24r" data-go="'+k+'">'+ic(M[k][2])+'<div><span>'+M[k][0]+'</span><small>'+M[k][1].split('.')[0]+'</small></div></button>'})});
    o.innerHTML='<div class="v24sh" role="dialog" aria-label="More"><div class="grab"></div><div class="hd2"><b>More</b><button class="btn ghost sm" data-x="1" type="button">Close</button></div>'+rows+'</div>';
    o.onclick=function(e){
      if(e.target===o||e.target.closest('[data-x]')){o.remove();return}
      var g=e.target.closest('[data-go]');if(g){o.remove();B[g.dataset.go].click()}
    };
    document.body.appendChild(o);
  }

  /* hooks: run after every shell / draw */
  var _s=shell;shell=function(){_s.apply(this,arguments);decorate()};
  var _d=draw;draw=function(){var r=_d.apply(this,arguments);markMore();return r};
  /* new orders glow for a moment on the Kitchen board */
  var _k=vKitchen;
  vKitchen=function(){
    _k.apply(this,arguments);
    var v=document.getElementById('view');if(!v)return;
    var ids={};v.querySelectorAll('.ko [data-id]').forEach(function(b){ids[b.dataset.id]=b.closest('.ko')});
    if(seen){Object.keys(ids).forEach(function(id){if(!seen[id]&&ids[id])ids[id].classList.add('fresh')})}
    seen=seen||{};Object.keys(ids).forEach(function(id){seen[id]=1});
  };
  decorate();
})();
