/* v44: owner console shortcut to the designed print menu */
(function(){
function add(){var v=document.getElementById('view');if(!v)return;var a=v.querySelector('.bar .acts2');if(!a||a.querySelector('#v44pm'))return;if(!document.getElementById('addi'))return;
 var s=(typeof R!=='undefined'&&R&&R.slug)||'';if(!s)return;
 var l=document.createElement('a');l.id='v44pm';l.className='btn ghost sm';l.href='menuprint.html?r='+encodeURIComponent(s);l.target='_blank';l.rel='noopener';l.textContent='Print designed menu';a.insertBefore(l,a.firstChild)}
new MutationObserver(function(){Promise.resolve().then(add)}).observe(document.body,{childList:true,subtree:true});add();
})();
