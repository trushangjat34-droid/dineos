/* v47 owner console: mood playlists + Watch section controls (Settings tab) */
(function(){
var st=document.createElement('style');st.textContent='.v47r{display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-bottom:8px}@media(max-width:420px){.v47r{grid-template-columns:1fr}}';document.head.appendChild(st);
function row(l,u,ph,k){return '<div class="v47r" data-k="'+k+'"><input class="v47l" maxlength="24" placeholder="Name (e.g. Chill)" value="'+esc(l||'')+'"><input class="v47u" inputmode="url" autocapitalize="none" placeholder="'+ph+'" value="'+esc(u||'')+'"></div>'}
function add(){if(typeof R==='undefined'||!R||typeof role==='undefined'||role!=='owner')return;var v=document.querySelector('#view'),b=document.querySelector('#v16box');if(!v||!b||document.querySelector('#v47box'))return;
  var mo=Array.isArray(R.music_moods)?R.music_moods:[],wl=Array.isArray(R.watch_list)?R.watch_list:[],mr='',wr='',i;
  for(i=0;i<5;i++)mr+=row((mo[i]||{}).label,(mo[i]||{}).url,'https://open.spotify.com/playlist/…',i);
  for(i=0;i<6;i++)wr+=row((wl[i]||{}).label,(wl[i]||{}).url,'https://www.youtube.com/shorts/… or watch?v=…',i);
  var d=document.createElement('div');d.id='v47box';
  d.innerHTML='<div class="panel" style="padding:20px;margin-top:20px"><p class="eyebrow">Mood playlists</p><p class="hint" style="margin:8px 0 12px">Add up to 5 playlists with a mood name, such as Chill, Bollywood, Retro or Instrumental. Guests pick the mood they like. Your main playlist above stays as "Cafe mix". Spotify and YouTube links only.</p><div id="v47m">'+mr+'</div><button class="btn sm" id="v47ms" style="margin-top:10px">Save moods</button></div>'
   +'<div class="panel" style="padding:20px;margin-top:20px"><p class="eyebrow">Watch section</p><p class="hint" style="margin:8px 0 12px">Guests get a Watch button with the YouTube videos you add: your own cafe reels, official trailers or match highlights from official channels. YouTube Shorts links work too and play tall like Shorts. Videos play on the guest phone, start muted and have a full screen button. It is off until you switch it on.</p><label class="chk"><input id="v47on" type="checkbox" '+(R.watch_on?'checked':'')+'>Show the Watch section to guests</label><div id="v47w" style="margin-top:10px">'+wr+'</div><p class="hint" style="margin-top:8px">Only use videos you own or that the owner lets others embed. Do not add pirated movies. Showing TV or films to the public in a cafe can need a licence, so check that for your own screens.</p><button class="btn sm" id="v47ws" style="margin-top:10px">Save Watch</button></div>';
  b.parentNode.insertBefore(d,b.nextSibling);
  function read(sel){var out=[];document.querySelectorAll(sel+' .v47r').forEach(function(r){var l=r.querySelector('.v47l').value.trim(),u=r.querySelector('.v47u').value.trim();if(!u)return;if(!/^https:\/\//.test(u))throw new Error('Every link must start with https://');out.push({label:l||'Mix',url:u})});return out}
  document.querySelector('#v47ms').onclick=function(){run(document.querySelector('#v47ms'),async function(){var a=read('#v47m');
    a.forEach(function(x){if(!(window.DineosEmbed&&window.DineosEmbed(x.url)))throw new Error('Use a Spotify playlist or a YouTube video or playlist link: '+x.label)});
    must(await DB.sb.from('restaurants').update({music_moods:a}).eq('id',R.id));R.music_moods=a;toast('Saved','ok')})};
  document.querySelector('#v47ws').onclick=function(){run(document.querySelector('#v47ws'),async function(){var a=read('#v47w');
    a.forEach(function(x){var e=window.DineosEmbed&&window.DineosEmbed(x.url);if(!e||e.k!=='yt')throw new Error('Watch accepts YouTube video or playlist links only: '+(x.label||x.url))});
    var on=document.querySelector('#v47on').checked;if(on&&!a.length)throw new Error('Add at least one YouTube link first, or switch Watch off');
    a.forEach(function(x,k){if(!x.label||x.label==='Mix')x.label='Video '+(k+1)});
    must(await DB.sb.from('restaurants').update({watch_on:on,watch_list:a}).eq('id',R.id));R.watch_on=on;R.watch_list=a;toast(on?'Saved. Guests now see Watch.':'Saved. Watch is off.','ok')})}}
new MutationObserver(function(){Promise.resolve().then(add)}).observe(document.body,{childList:true,subtree:true});
})();
