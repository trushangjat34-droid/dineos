/* DINEOS brand colours: turns one restaurant colour into safe, readable page colours for dark, light and cream looks. Shared by the guest page and the owner's preview. */
(function(){
  function rgb(h){h=String(h||'').replace('#','');if(h.length!==6)return null;return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
  function hex(c){return '#'+c.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return (v<16?'0':'')+v.toString(16)}).join('')}
  function lum(c){var f=function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])}
  function ratio(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
  function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
  var W=[255,255,255],K=[0,0,0];
  /* make colour c readable as text on background bg: move it towards white or black until the contrast is at least min */
  function readable(c,bg,toward,min){var t=0,x=c;while(ratio(x,bg)<min&&t<1){t+=.05;x=mix(c,toward,t)}return x}
  function on(c){return ratio(c,[26,18,6])>=ratio(c,W)?'#1a1206':'#ffffff'}
  function derive(color,look){
    var A=rgb(color);if(!A)return null;look=look||'dark';
    var dbg=[14,13,11],lbg=look==='cream'?[255,250,240]:[250,246,236];
    var td=readable(A,dbg,W,4.5),tl=readable(A,lbg,K,4.5);
    var fillHi=mix(A,W,.16),fillLo=mix(A,K,.16);
    return {on:on(A),fill:hex(A),fillHi:hex(fillHi),fillLo:hex(fillLo),
      dark:{gold:hex(td),hi:hex(mix(td,W,.35)),lo:hex(mix(td,K,.3))},
      light:{gold:hex(tl),hi:hex(mix(tl,K,.25)),lo:hex(mix(tl,W,.2))},A:A}}
  var CREAM='--ink:#f6edd9;--graph:#eee2c8;--char:#fffaf0;--char2:#efe3c9;--sheet:#fffaf0;--bar:#fffaf0;--field:#fffdf7;--glass:rgba(246,237,217,.94)';
  function css(color,look){
    var d=derive(color,look),o='';
    if(d){var a=d.A.join(',');
      o+=':root{--gold:'+d.dark.gold+';--gold-hi:'+d.dark.hi+';--gold-lo:'+d.dark.lo+';--line:rgba('+a+',.2);--line2:rgba('+a+',.45);--bfill:'+d.fill+';--bon:'+d.on+'}';
      o+='html[data-theme="light"]{--gold:'+d.light.gold+';--gold-hi:'+d.light.hi+';--gold-lo:'+d.light.lo+';--line:rgba('+a+',.24);--line2:rgba('+a+',.5)}';
      o+='body .btn:not(.ghost),body .cbar .btn{background:linear-gradient(135deg,'+d.fillHi+','+d.fill+' 55%,'+d.fillLo+')!important;color:'+d.on+'!important}';
      o+='body .top .chips button.on,body .chips2 button.on,body .tgf button.on{background:'+d.fill+'!important;color:'+d.on+'!important;border-color:'+d.fill+'!important}'}
    if(look==='cream')o+='html.b-cream[data-theme="light"]{'+CREAM+'}';
    return o}
  window.BrandLib={rgb:rgb,hex:hex,ratio:ratio,derive:derive,css:css,CREAM:CREAM,
    presets:['#d9b46a','#c8102e','#e4572e','#2e8b57','#1f6feb','#7b3fa0','#0f766e','#b5651d']};

  /* ---- v35 full themes ---- */
  var THEMES=[
    {id:'classic',name:'Classic Gold',tag:'Black and gold',bg:'#0e0d0b',card:'#1a1815',text:'#efe7d6',accent:'#d9b46a',font:'classic',radius:'rounded'},
    {id:'cafe',name:'Cafe Cream',tag:'Warm and cosy',bg:'#f6edd9',card:'#fffaf0',text:'#2b1d12',accent:'#8a5a2b',font:'elegant',radius:'rounded'},
    {id:'green',name:'Fresh Green',tag:'Pure veg, healthy',bg:'#f2f9f2',card:'#ffffff',text:'#13261a',accent:'#2e7d32',font:'modern',radius:'round'},
    {id:'maroon',name:'Royal Maroon',tag:'Fine dining',bg:'#1c0a0d',card:'#2b1116',text:'#f5e6d3',accent:'#d4a24c',font:'elegant',radius:'rounded'},
    {id:'street',name:'Street Food Bright',tag:'Bold and fun',bg:'#fff6dc',card:'#ffffff',text:'#2a1a00',accent:'#d62828',font:'playful',radius:'round'},
    {id:'ocean',name:'Ocean Blue',tag:'Clean and fresh',bg:'#eff7fc',card:'#ffffff',text:'#0b2540',accent:'#0b6bcb',font:'modern',radius:'rounded'},
    {id:'midnight',name:'Midnight Bar',tag:'Lounge and bar',bg:'#0a0a14',card:'#151527',text:'#e8e8f5',accent:'#22d3ee',font:'modern',radius:'sharp'},
    {id:'minimal',name:'Minimal White',tag:'Plain and modern',bg:'#ffffff',card:'#f4f4f4',text:'#111111',accent:'#111111',font:'modern',radius:'sharp'}];
  var FONTS={
    classic:{fb:"'Inter',system-ui,sans-serif",fd:"'Inter',system-ui,sans-serif",fs:"'Cormorant Garamond',Georgia,serif",link:null,name:'Classic'},
    modern:{fb:"'Inter',system-ui,sans-serif",fd:"'Inter',system-ui,sans-serif",fs:"'Inter',system-ui,sans-serif",link:null,name:'Modern'},
    elegant:{fb:"'Inter',system-ui,sans-serif",fd:"'Inter',system-ui,sans-serif",fs:"'Playfair Display',Georgia,serif",link:'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&display=swap',name:'Elegant'},
    playful:{fb:"'Poppins','Inter',system-ui,sans-serif",fd:"'Poppins','Inter',system-ui,sans-serif",fs:"'Poppins','Inter',system-ui,sans-serif",link:'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',name:'Playful'}};
  var RAD={sharp:{b:4,c:6,p:6},rounded:{b:12,c:16,p:999},round:{b:999,c:24,p:999}};
  function themeById(id){for(var i=0;i<THEMES.length;i++)if(THEMES[i].id===id)return THEMES[i];return null}
  /* turns a theme (4 colours + font + corners) into safe computed values */
  function theme(t){
    var bg=rgb(t.bg),cd=rgb(t.card),tx=rgb(t.text),A=rgb(t.accent);if(!bg||!cd||!tx||!A)return null;
    var light=lum(bg)>.4,to=light?K:W,away=light?W:K;
    var T=readable(tx,bg,to,7);T=readable(T,cd,to,7);
    var M=mix(T,bg,.4);M=readable(M,bg,to,4.5);M=readable(M,cd,to,4.5);
    var G=readable(A,bg,to,4.5);G=readable(G,cd,to,4.5);
    var hi=light?mix(G,K,.25):mix(G,W,.35),lo=light?mix(G,W,.2):mix(G,K,.3);
    var f=FONTS[t.font]||FONTS.classic,r=RAD[t.radius]||RAD.rounded,a=A.join(',');
    return {light:light,bg:hex(bg),card:hex(cd),card2:hex(mix(cd,T,.07)),graph:hex(mix(bg,T,.04)),field:hex(light?mix(cd,W,.5):mix(bg,K,.35)),tx:hex(T),mut:hex(M),
      gold:hex(G),hi:hex(hi),lo:hex(lo),fill:hex(A),fillHi:hex(mix(A,W,.14)),fillLo:hex(mix(A,K,.16)),on:on(A),a:a,bgrgb:bg.join(','),font:f,fontKey:t.font||'classic',rad:r,radKey:t.radius||'rounded'}}
  function themeCss(t){
    var d=theme(t);if(!d)return '';var S=':root:root:root[data-theme]';
    var o=S+'{--ink:'+d.bg+';--graph:'+d.graph+';--char:'+d.card+';--char2:'+d.card2+';--bar:'+d.card+';--sheet:'+d.card+';--field:'+d.field+';--glass:rgba('+d.bgrgb+',.93);--tx:'+d.tx+';--mut:'+d.mut+';--gold:'+d.gold+';--gold-hi:'+d.hi+';--gold-lo:'+d.lo+';--line:rgba('+d.a+',.22);--line2:rgba('+d.a+',.48);--bfill:'+d.fill+';--bon:'+d.on+';--chipfg:'+d.on+';--fb:'+d.font.fb+';--fd:'+d.font.fd+';--fs:'+d.font.fs+';color-scheme:'+(d.light?'light':'dark')+'}';
    o+=S+' body{background:var(--ink);color:var(--tx);font-family:var(--fb)}';
    o+=S+' .gold{background:linear-gradient(100deg,'+d.lo+','+d.gold+' 45%,'+d.hi+' 80%);-webkit-background-clip:text;background-clip:text;color:transparent}';
    o+=S+' input,'+S+' select,'+S+' textarea{background:'+d.field+';color:'+d.tx+'}';
    o+=S+' .btn:not(.ghost),'+S+' .cbar .btn{background:linear-gradient(135deg,'+d.fillHi+','+d.fill+' 55%,'+d.fillLo+')!important;color:'+d.on+'!important}';
    o+=S+' .top .chips button.on,'+S+' .chips2 button.on,'+S+' .tgf button.on{background:'+d.fill+'!important;color:'+d.on+'!important;border-color:'+d.fill+'!important}';
    if(d.radKey!=='rounded'){
      o+=S+' body .btn,'+S+' body #list .dish .btn.sm,'+S+' body input:not([type=checkbox]):not([type=radio]),'+S+' body select,'+S+' body textarea,'+S+' body #sq,'+S+' body .vfb{border-radius:'+d.rad.b+'px!important}';
      o+=S+' .dish,'+S+' .panel,'+S+' .cpbox,'+S+' .ordrow,'+S+' .fbk{border-radius:'+d.rad.c+'px!important}';
      o+=S+' body .top .chips button,'+S+' body .chips2 button,'+S+' body .tgf button{border-radius:'+d.rad.p+'px!important}'}
    return o}
  window.BrandLib.themes=THEMES;window.BrandLib.fonts=FONTS;window.BrandLib.theme=theme;window.BrandLib.themeCss=themeCss;window.BrandLib.themeById=themeById;
})();
