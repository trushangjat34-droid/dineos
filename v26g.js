/* DINEOS v26 guest page: line-icon bottom bar, "Need something?" moved to the header. */
(function(){
  if(typeof render==='undefined'||typeof M==='undefined')return;
  var P={menu:'M5 4h14v16H5zM9 8h6M9 12h6M9 16h4',play:'M7 7h10a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4h-1l-2-2h-4l-2 2H7a4 4 0 0 1-4-4v-2a4 4 0 0 1 4-4zM8 10v4M6 12h4M16 11h.01M18 13h.01',me:'M16 8a4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0'};
  function tick(){
    document.querySelectorAll('.nav button[data-tab]').forEach(function(b){
      if(b.dataset.v26)return;b.dataset.v26='1';var i=b.querySelector('i');
      if(i)i.outerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(P[b.dataset.tab]||P.menu)+'"/></svg>'});
    if(typeof tab==='undefined'||tab!=='menu'||typeof pickup==='undefined'||pickup||!M||!M.active)return;
    var pane=document.getElementById('pane'),top=document.querySelector('.top');
    if(pane){var c=pane.querySelector('[data-call]');if(c){var box=c.parentNode&&c.parentNode.parentNode;if(box&&box!==pane&&box.id!=='list'&&!box.querySelector('.dish'))box.style.display='none'}}
    if(top&&!top.querySelector('#v26help')){
      var b=document.createElement('button');b.id='v26help';b.type='button';b.textContent='Need something?';b.onclick=openHelp;top.appendChild(b)}
  }
  function openHelp(){
    var o=document.createElement('div');o.className='v26ov';
    o.innerHTML='<div class="v26sh" role="dialog" aria-label="Need something?"><div class="grab"></div><b style="font-size:1.1rem">Need something?</b><p>Your waiter at '+(typeof table!=='undefined'?'Table '+esc(String(table)):'your table')+' will be told right away.</p>'
      +[['waiter','Call the waiter'],['water','Bring water'],['bill','I need the bill']].map(function(x){return '<button class="btn ghost" data-call="'+x[0]+'">'+x[1]+'</button>'}).join('')
      +'<button class="btn" data-x="1" type="button">Close</button></div>';
    o.onclick=function(e){if(e.target===o||e.target.closest('[data-x]'))o.remove()};
    document.body.appendChild(o);
    if(typeof bindCalls==='function')bindCalls();
    o.querySelectorAll('[data-call]').forEach(function(b){var f=b.onclick;b.onclick=function(e){var r=f&&f.call(b,e);setTimeout(function(){o.remove()},350);return r}});
  }
  var root=document.getElementById('root');
  if(root)new MutationObserver(tick).observe(root,{childList:true,subtree:true});
  tick();
})();
