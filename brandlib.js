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
})();
