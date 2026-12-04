/* Team: attendance (clock in by QR), jobs and shifts, table assignment, tasks. Also paid-until banner and live status check. */
(function(){
  var UID=null;
  async function uid(){if(UID)return UID;var s=await DB.session();UID=s&&s.user?s.user.id:null;return UID}
  var IST=function(d){return new Date(d).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'})};
  var hm=function(d){return new Date(d).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})};
  var hrs=function(a,b){return b?Math.max(0,(new Date(b)-new Date(a))/36e5):0};
  var hfmt=function(h){var m=Math.round(h*60);return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'};
  var JOBS=[['waiter','Waiter'],['chef','Chef'],['cashier','Cashier'],['manager','Manager']];
  var JL={waiter:'Waiter',chef:'Chef',cashier:'Cashier',manager:'Manager'};
  var KL={absent:'Absent',half:'Half day',leave:'On leave'};
  var month=IST(new Date()).slice(0,7),tmr=null;
  var short=function(e){return String(e||'').split('@')[0]};
  /* ---- clock-in link: the QR opens console.html?clock=CODE ---- */
  var cp=new URLSearchParams(location.search).get('clock');
  if(cp){try{localStorage.setItem('dineos-clock',cp)}catch(e){}try{history.replaceState(null,'',location.pathname)}catch(e){}}
  async function afterShell(){
    var c=null;try{c=localStorage.getItem('dineos-clock');if(c)localStorage.removeItem('dineos-clock')}catch(e){}
    if(!c)return;
    var r=await DB.sb.rpc('clock_in',{p_code:c});
    if(r.error){toast(r.error.message,'bad');return}
    SFX.play('success');toast('Clocked in at '+r.data.restaurant+'. Have a good shift!','ok');tab='team';shell()}
  var ASSIGN={},NAMES={};
  window.tblTag=function(n){var u=ASSIGN[n];if(!u)return '';if(u===UID)return ' <b style="color:var(--gold-hi)">★ yours</b>';return NAMES[u]?' <small style="color:var(--mut)">· '+esc(NAMES[u])+'</small>':''};
  async function loadAssign(){try{await uid();var r=await DB.sb.from('table_assign').select('table_number,user_id').eq('restaurant_id',R.id);ASSIGN={};(r.data||[]).forEach(function(x){ASSIGN[x.table_number]=x.user_id});
    if(role==='owner'){var l=await DB.sb.rpc('list_staff',{p_rid:R.id});NAMES={};(l.data||[]).forEach(function(m){NAMES[m.user_id]=short(m.email)})}
    if(tab==='kitchen'&&!$('#modal').offsetParent)draw()}catch(e){}}
  var _shell=shell;shell=function(){_shell();afterShell();watch();loadAssign()};
  /* ---- live checks: pause or close takes effect within a minute ---- */
  function watch(){clearInterval(tmr);tmr=setInterval(async function(){if(document.hidden||!R)return;var r=await DB.sb.from('restaurants').select('status').eq('id',R.id).maybeSingle();if(r.data&&r.data.status!=='approved')location.reload()},60000)}
  var _banner=banner;banner=function(){var h=_banner();
    if(role==='owner'&&R&&R.paid_until){var d=Math.ceil((new Date(R.paid_until+'T23:59:59+05:30')-Date.now())/864e5),dt=new Date(R.paid_until+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
      if(d<0)h+='<div class="panel card" style="border-color:var(--bad);margin-bottom:20px"><h4>Your DINEOS plan ended on '+dt+'</h4><p>Please contact DINEOS to renew. Your account may be paused soon.</p></div>';
      else if(d<=7)h+='<div class="panel card" style="border-color:var(--gold);margin-bottom:20px"><h4>Your DINEOS plan ends in '+d+' day'+(d===1?'':'s')+'</h4><p>Paid until '+dt+'. Please contact DINEOS to renew.</p></div>'}
    return h};
  function qrCanvas(text,size){var q=qrcode(0,'M');q.addData(text);q.make();var n=q.getModuleCount(),m=Math.max(2,Math.floor(size/n)),pad=m*3,c=document.createElement('canvas');c.width=c.height=m*n+pad*2;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(pad+k*m,pad+r*m,m,m);return c}
  var clockUrl=function(code){return location.origin+location.pathname.replace(/[^/]*$/,'')+'console.html?clock='+code};
  window.vTeam=function(){$('#view').innerHTML='<p class="hint">Loading…</p>';(role==='owner'?teamOwner:teamStaff)().catch(function(e){$('#view').innerHTML='<p style="color:var(--bad)">'+esc(e.message)+'</p>'})};
  /* ---- tasks list (shared) ---- */
  function taskRow(t,who,mine,owner){return '<div class="mrow" style="align-items:center"><span style="'+(t.done?'text-decoration:line-through;color:var(--mut)':'')+'">'+esc(t.title)+(who?' <small class="hint">· '+esc(who)+'</small>':'')+'</span><span>'+(mine&&!t.done?'<button class="btn sm" data-td="'+t.id+'">Done</button>':'')+(t.done&&mine?'<button class="linkb" data-tu="'+t.id+'">Undo</button>':'')+(owner?' <button class="linkb" data-tx="'+t.id+'">Delete</button>':'')+'</span></div>'}
  function bindTasks(el,again){
    $$('[data-td]',el).forEach(function(b){b.onclick=function(){run(b,async function(){must(await DB.sb.rpc('done_task',{p_id:b.dataset.td,p_done:true}));SFX.play('success');again()})}});
    $$('[data-tu]',el).forEach(function(b){b.onclick=function(){run(b,async function(){must(await DB.sb.rpc('done_task',{p_id:b.dataset.tu,p_done:false}));again()})}});
    $$('[data-tx]',el).forEach(function(b){b.onclick=function(){run(b,async function(){must(await DB.sb.rpc('delete_task',{p_id:b.dataset.tx}));again()})}})}
  /* ---- staff view ---- */
  async function teamStaff(){
    var u=await uid();
    var res=await Promise.all([DB.sb.rpc('my_attendance',{p_rid:R.id,p_days:31}),DB.sb.from('members').select('job,shift').eq('restaurant_id',R.id).eq('user_id',u).maybeSingle(),DB.sb.from('staff_tasks').select('*').eq('restaurant_id',R.id).order('created_at',{ascending:false}).limit(60),DB.sb.from('table_assign').select('table_number').eq('restaurant_id',R.id).eq('user_id',u).order('table_number')]);
    var A=must(res[0]),me=res[1].data||{},T=(res[2].data||[]).filter(function(t){return t.assigned_to===u||t.assigned_to==null}),tb=(res[3].data||[]).map(function(x){return x.table_number});
    var open=A.open,rows=A.rows||[],mo=rows.filter(function(r){return r.day.slice(0,7)===IST(new Date()).slice(0,7)&&r.kind==='present'}),tot=mo.reduce(function(s,r){return s+hrs(r.clock_in,r.clock_out)},0),days={};mo.forEach(function(r){days[r.day]=1});
    $('#view').innerHTML='<div class="panel card" style="margin-bottom:18px;text-align:center"><p class="eyebrow">'+esc(JL[me.job]||'Team member')+(me.shift?' · '+esc(me.shift):'')+'</p>'+
      (open?'<h3 style="margin:10px 0;color:#7fd28c">Clocked in since '+hm(open.clock_in)+'</h3><p class="hint" id="el">'+hfmt(hrs(open.clock_in,new Date()))+' so far</p><button class="btn" id="co" style="margin-top:12px">Clock out</button>'
        :'<h3 style="margin:10px 0">You are not clocked in</h3><p class="hint">To clock in, scan the DINEOS clock-in QR kept at the restaurant with your phone camera. It opens this page and clocks you in.</p>')+'</div>'+
      '<div class="panel card" style="margin-bottom:18px"><h4>My tables</h4><p>'+(tb.length?tb.map(function(n){return '<span class="pill p-ready" style="margin-right:6px">Table '+n+'</span>'}).join(''):'No tables assigned. Ask the owner.')+'</p></div>'+
      '<div class="panel card" style="margin-bottom:18px"><h4>My tasks</h4><div id="tk">'+(T.filter(function(t){return !t.done}).map(function(t){return taskRow(t,t.assigned_to?'':'for everyone',true,false)}).join('')||'<p class="hint">Nothing to do right now.</p>')+'</div></div>'+
      '<div class="panel card"><h4>My attendance</h4><p class="hint" style="margin-bottom:10px">This month: <b style="color:var(--gold-hi)">'+Object.keys(days).length+' days</b>, <b style="color:var(--gold-hi)">'+hfmt(tot)+'</b> worked.</p>'+(rows.length?rows.slice(0,31).map(function(r){return '<div class="mrow"><span>'+new Date(r.day+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',weekday:'short'})+'</span><span>'+(r.kind==='present'?hm(r.clock_in)+' – '+(r.clock_out?hm(r.clock_out)+' · '+hfmt(hrs(r.clock_in,r.clock_out)):'working'):KL[r.kind]||r.kind)+'</span></div>'}).join(''):'<p class="hint">No records yet.</p>')+'</div>';
    $('#co')&&($('#co').onclick=function(){run($('#co'),async function(){must(await DB.sb.rpc('clock_out',{p_rid:R.id}));SFX.play('success');toast('Clocked out. Thank you!','ok');vTeam()})});
    bindTasks($('#tk'),vTeam)}
  /* ---- owner view ---- */
  async function teamOwner(){
    var today=IST(new Date()),from=month+'-01',tmp=new Date(month+'-01T12:00:00');tmp.setMonth(tmp.getMonth()+1);tmp.setDate(0);var to=IST(tmp);
    var lo=from<today?from:today,hi=to>today?to:today;
    var res=await Promise.all([DB.sb.rpc('list_staff',{p_rid:R.id}),DB.sb.rpc('attendance_report',{p_rid:R.id,p_from:lo,p_to:hi}),DB.sb.from('staff_tasks').select('*').eq('restaurant_id',R.id).order('created_at',{ascending:false}).limit(80),DB.sb.rpc('get_clock_code',{p_rid:R.id})]);
    var S=must(res[0]).filter(function(m){return m.role==='staff'}),ALL=must(res[1]),T=res[2].data||[],code=must(res[3]);
    var em={};S.forEach(function(m){em[m.user_id]=m.email});
    var td=ALL.filter(function(r){return r.day===today}),M=ALL.filter(function(r){return r.day>=from&&r.day<=to});
    var nm=function(id){return id?short(em[id]||'removed'):'Everyone'};
    var h='';
    h+='<div class="panel card" style="margin-bottom:18px"><h4>Today · '+new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',weekday:'long'})+'</h4>'+(S.length?S.map(function(m){
      var rs=td.filter(function(r){return r.user_id===m.user_id}),op=rs.filter(function(r){return r.kind==='present'&&!r.clock_out})[0],mk=rs.filter(function(r){return r.kind!=='present'})[0],w=rs.filter(function(r){return r.kind==='present'}).reduce(function(s,r){return s+hrs(r.clock_in,r.clock_out)},0);
      return '<div class="mrow" style="align-items:center;flex-wrap:wrap;gap:8px"><span><b>'+esc(short(m.email))+'</b> <small class="hint">'+esc(JL[m.job]||'')+'</small><br><small style="color:'+(op?'#7fd28c':'var(--mut)')+'">'+(op?'In since '+hm(op.clock_in):mk?KL[mk.kind]:w?'Worked '+hfmt(w):'Not in yet')+'</small></span><span>'+(op?'<button class="linkb" data-oc="'+op.id+'">Clock out</button> ':'')+'<select data-mk="'+m.user_id+'" aria-label="Mark attendance for '+esc(short(m.email))+'" style="width:auto"><option value="">Mark…</option><option value="absent">Absent</option><option value="half">Half day</option><option value="leave">On leave</option><option value="clear">Clear mark</option></select></span></div>'}).join(''):'<p class="hint">No staff yet. Add staff from Restaurant → Staff.</p>')+'</div>';
    h+='<div class="panel card" style="margin-bottom:18px"><h4>Team: job, shift and tables</h4>'+(S.length?S.map(function(m){return '<div class="mrow" style="flex-direction:column;align-items:stretch;gap:8px"><b>'+esc(m.email)+'</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><select data-j="'+m.user_id+'" aria-label="Job">'+JOBS.map(function(j){return '<option value="'+j[0]+'"'+(m.job===j[0]?' selected':'')+'>'+j[1]+'</option>'}).join('')+'</select><input data-s="'+m.user_id+'" maxlength="80" placeholder="Shift, e.g. 10am to 6pm" value="'+esc(m.shift||'')+'"></div><div style="display:grid;grid-template-columns:1fr auto;gap:8px"><input data-t="'+m.user_id+'" placeholder="Tables, e.g. 1,2,3" value="'+esc((m.tables||[]).join(','))+'"><button class="btn sm" data-sv="'+m.user_id+'">Save</button></div></div>'}).join(''):'<p class="hint">No staff yet.</p>')+'<p class="hint" style="margin-top:8px">A table can belong to one person. Saving gives the table to that person.</p></div>';
    var open=T.filter(function(t){return !t.done}),dn=T.filter(function(t){return t.done}).slice(0,6);
    h+='<div class="panel card" style="margin-bottom:18px"><h4>Tasks</h4><form id="tf" style="display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:10px"><input id="tt" maxlength="120" placeholder="e.g. Clean tables 1 to 5" required><div style="display:grid;grid-template-columns:1fr auto;gap:8px"><select id="ta" aria-label="Assign to"><option value="">Everyone</option>'+S.map(function(m){return '<option value="'+m.user_id+'">'+esc(short(m.email))+'</option>'}).join('')+'</select><button class="btn sm">Add task</button></div></form><div id="tl">'+(open.map(function(t){return taskRow(t,nm(t.assigned_to),true,true)}).join('')||'<p class="hint">No open tasks.</p>')+(dn.length?'<p class="eyebrow" style="margin:12px 0 4px">Recently done</p>'+dn.map(function(t){return taskRow(t,'by '+nm(t.done_by),true,true)}).join(''):'')+'</div></div>';
    var sum=S.map(function(m){var rs=M.filter(function(r){return r.user_id===m.user_id}),pr=rs.filter(function(r){return r.kind==='present'}),d={};pr.forEach(function(r){d[r.day]=1});return{m:m,days:Object.keys(d).length,h:pr.reduce(function(s,r){return s+hrs(r.clock_in,r.clock_out)},0),half:rs.filter(function(r){return r.kind==='half'}).length,ab:rs.filter(function(r){return r.kind==='absent'}).length,lv:rs.filter(function(r){return r.kind==='leave'}).length}});
    h+='<div class="panel card" style="margin-bottom:18px"><h4 style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>Attendance sheet</span><input id="mo" type="month" value="'+month+'" style="width:auto"></h4><div style="overflow-x:auto"><table style="width:100%;min-width:420px;border-collapse:collapse;font-size:.88rem;text-align:left"><thead><tr style="color:var(--mut);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase"><th style="padding:6px 4px">Staff</th><th>Days</th><th>Hours</th><th>Half</th><th>Absent</th><th>Leave</th></tr></thead><tbody>'+(sum.map(function(x){return '<tr style="border-top:1px solid var(--line)"><td style="padding:8px 4px">'+esc(short(x.m.email))+'</td><td>'+x.days+'</td><td>'+hfmt(x.h)+'</td><td>'+x.half+'</td><td>'+x.ab+'</td><td>'+x.lv+'</td></tr>'}).join('')||'<tr><td colspan="6" class="hint">No staff.</td></tr>')+'</tbody></table></div><button class="btn ghost sm" id="csv" style="margin-top:12px">Download CSV</button><p class="hint" style="margin-top:8px">Hours are only counted after clock-out. These records help you track attendance. Check pay and leave rules with your accountant.</p></div>';
    h+='<div class="panel card"><h4>Clock-in QR</h4><p class="hint" style="margin-bottom:10px">Print this and keep it at the restaurant, for example near the kitchen door. Staff scan it with their phone camera to clock in. Change the code if the QR is shared outside.</p><div style="text-align:center"><canvas id="qc" style="max-width:240px;width:100%;height:auto"></canvas></div><div class="acts2" style="justify-content:center;margin-top:12px"><button class="btn sm" id="qp">Print QR</button><button class="btn ghost sm" id="qn">Change code</button></div></div>';
    $('#view').innerHTML=h;
    var cv=qrCanvas(clockUrl(code),420),qc=$('#qc');qc.width=cv.width;qc.height=cv.height;qc.getContext('2d').drawImage(cv,0,0);
    $('#qp').onclick=function(){var p=$('#printArea');if(!p){p=document.createElement('div');p.id='printArea';document.body.appendChild(p)}p.innerHTML='<div style="text-align:center;padding:40px;font-family:sans-serif"><h1 style="margin:0 0 6px">'+esc(R.name)+'</h1><h2 style="margin:0 0 24px;font-weight:400">Staff clock-in</h2><img src="'+qc.toDataURL('image/png')+'" style="width:70%;max-width:480px"><p style="margin-top:20px;font-size:18px">Scan with your phone camera to clock in.<br>Clock out from the Team tab.</p><p style="color:#888;font-size:12px">Powered by DINEOS</p></div>';window.print()};
    var qn=$('#qn');qn.onclick=function(){if(qn.dataset.s!=='1'){qn.dataset.s='1';qn.textContent='Tap again to confirm';setTimeout(function(){qn.dataset.s='';qn.textContent='Change code'},4000);return}run(qn,async function(){must(await DB.sb.rpc('rotate_clock_code',{p_rid:R.id}));toast('New code made. Print the new QR.','ok');vTeam()})};
    $$('[data-mk]').forEach(function(s){s.onchange=function(){if(!s.value)return;run(s,async function(){must(await DB.sb.rpc('mark_attendance',{p_rid:R.id,p_user:s.dataset.mk,p_day:today,p_kind:s.value}));toast('Saved','ok');vTeam()})}});
    $$('[data-oc]').forEach(function(b){b.onclick=function(){run(b,async function(){must(await DB.sb.rpc('owner_clock_out',{p_id:b.dataset.oc,p_when:new Date().toISOString()}));toast('Clocked out','ok');vTeam()})}});
    $$('[data-sv]').forEach(function(b){b.onclick=function(){var id=b.dataset.sv,tbl=($('[data-t="'+id+'"]').value.match(/\d+/g)||[]).map(Number);run(b,async function(){must(await DB.sb.rpc('set_staff_job',{p_rid:R.id,p_user:id,p_job:$('[data-j="'+id+'"]').value,p_shift:$('[data-s="'+id+'"]').value,p_tables:tbl}));SFX.play('success');toast('Saved','ok');loadAssign();vTeam()})}});
    $('#tf').onsubmit=function(e){e.preventDefault();run($('#tf button'),async function(){must(await DB.sb.rpc('add_task',{p_rid:R.id,p_title:$('#tt').value,p_user:$('#ta').value||null}));SFX.play('on');vTeam()})};
    bindTasks($('#tl'),vTeam);
    $('#mo').onchange=function(){if($('#mo').value){month=$('#mo').value;vTeam()}};
    $('#csv').onclick=function(){var q=function(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'},L=[['Date','Staff','Job','Status','Clock in','Clock out','Hours'].join(',')];
      M.slice().sort(function(a,b){return a.day<b.day?-1:a.day>b.day?1:a.email<b.email?-1:1}).forEach(function(r){L.push([r.day,r.email,JL[r.job]||'',r.kind==='present'?'Present':KL[r.kind],r.clock_in?hm(r.clock_in):'',r.clock_out?hm(r.clock_out):'',r.kind==='present'&&r.clock_out?hrs(r.clock_in,r.clock_out).toFixed(2):''].map(q).join(','))});
      var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+L.join('\n')],{type:'text/csv'}));a.download=R.slug+'-attendance-'+month+'.csv';document.body.appendChild(a);a.click();a.remove()}}
})();
