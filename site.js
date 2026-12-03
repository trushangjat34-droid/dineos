const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2;
const ICONS={menu:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v6h-4v-2h2z"/>',order:'<path d="M5 8h14l-1 12H6zM9 8a3 3 0 016 0"/>',manage:'<path d="M4 20V6l8-3 8 3v14M9 20v-6h6v6"/>',kitchen:'<path d="M3 17h18M5 17a7 7 0 0114 0M12 8V6"/>',rewards:'<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-3 0-4-3-2-3s2 3 2 3zM12 7c3 0 4-3 2-3s-2 3-2 3z"/>',play:'<path d="M7 9h10a4 4 0 014 4v2a3 3 0 01-5 2l-1-1H9l-1 1a3 3 0 01-5-2v-2a4 4 0 014-4zM8 11v4M6 13h4"/>',insights:'<path d="M5 20V12M12 20V5M19 20v-9"/>'};
const PRODUCTS=[['menu','MENU','Digital QR menus. Update a price once and every table sees it.'],['order','ORDER','Smart ordering. Guests build a cart and send it straight to the kitchen.'],['manage','MANAGE','Restaurant management. Your menu, tables and staff in one place.'],['kitchen','KITCHEN','Kitchen order display. Move every order from new to ready.'],['rewards','REWARDS','Loyalty and points that bring guests back.'],['play','PLAY','Customer entertainment between courses.'],['insights','INSIGHTS','Analytics and reports from your real orders.']];
$('#pgrid').innerHTML=PRODUCTS.map(p=>`<div class="pc rv"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[p[0]]}</svg><h3>DINEOS ${p[1]}</h3><p>${p[2]}</p></div>`).join('')+'<a class="pc rv" href="#register" style="background:var(--char2)"><h3>Start now</h3><p>Create your account and register your restaurant in minutes.</p><span class="eyebrow">Get started →</span></a>';
/* toast + modal */
function toast(m,k=''){const t=document.createElement('div');t.className='toast '+k;t.textContent=m;$('#toasts').appendChild(t);window.SFX&&SFX.play(k==='bad'?'error':k==='ok'?'success':'tick');setTimeout(()=>{t.style.opacity=0;setTimeout(()=>t.remove(),400)},3800)}
function openModal(h){$('#mc').innerHTML=h;$('#modal').hidden=false;document.body.classList.add('lock');window.SFX&&SFX.play('open');const f=$('#mc input,#mc select,#mc textarea,#mc .btn');f&&f.focus()}
function closeModal(){$('#modal').hidden=true;document.body.classList.remove('lock')}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)closeModal()});
/* forms */
const F=(id,l,t='text',o={})=>`<div class="fld"><label for="${id}">${l}</label>${t==='select'?`<select id="${id}">${o.opts.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select>`:t==='textarea'?`<textarea id="${id}" rows="4" ${o.req?'required':''} maxlength="2000"></textarea>`:`<input id="${id}" type="${t}" ${o.req?'required':''} autocomplete="${o.ac||'off'}" ${o.min?`data-min="${o.min}"`:''} maxlength="200">`}<small class="err"></small></div>`;
const VENUES=[['','Venue type (optional)'],['Fine dining','Fine dining'],['Cafe or QSR','Cafe or QSR'],['Hotel or resort','Hotel or resort'],['Cloud kitchen','Cloud kitchen'],['Restaurant group','Restaurant group']];
$('#f-contact').innerHTML=F('c-n','Name','text',{req:1,ac:'name'})+F('c-e','Email','email',{req:1,ac:'email'})+F('c-v','Venue type','select',{opts:VENUES})+F('c-m','Message','textarea',{req:1})+'<button class="btn" type="submit" style="width:100%">Send message</button>';
$('#f-login').innerHTML=F('l-e','Email','email',{req:1,ac:'email'})+`<div class="fld"><label for="l-p">Password</label><div class="pwr"><input id="l-p" type="password" required autocomplete="current-password"><button type="button" data-act="pw" aria-label="Show password">Show</button></div><small class="err"></small></div><button class="btn" type="submit" style="width:100%;margin-top:6px">Log in</button><p class="fine" style="text-align:center;margin-top:18px"><button type="button" class="linkb" data-act="forgot">Forgot password?</button> · <a class="linkb" href="#register">Create account</a></p>`;
$('#f-register').innerHTML=F('r-n','Your name','text',{req:1,ac:'name'})+F('r-v','Restaurant name (leave empty if you are joining as staff)','text',{})+F('r-e','Email','email',{req:1,ac:'email'})+F('r-p','Password (8+ characters)','password',{req:1,min:8,ac:'new-password'})+'<label class="chk" style="margin:4px 0 12px"><input id="r-t" type="checkbox" required>I agree to the <a href="terms.html" target="_blank" rel="noopener">Terms</a> and <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a></label><button class="btn" type="submit" style="width:100%">Create account</button><p class="fine" style="text-align:center;margin-top:18px">Already registered? <a class="linkb" href="#login">Log in</a></p>';
function validate(f){let ok=true;$$('.fld',f).forEach(w=>{const i=$('input,select,textarea',w),e=$('.err',w),v=i.value.trim();let m='';if(i.required&&!v)m='This field is required.';else if(i.type==='email'&&v&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))m='Enter a valid email address.';else if(i.dataset.min&&v.length<+i.dataset.min)m='Use at least '+i.dataset.min+' characters.';e.textContent=m;i.setAttribute('aria-invalid',m?'true':'false');if(m)ok=false});if(!ok){SFX.play('error');const b=$('[aria-invalid="true"]',f);b&&b.focus()}return ok}
const v=(f,id)=>$('#'+id,f).value.trim();
const needDB=()=>{if(!window.DB)throw new Error('The service is not connected yet. Please try again later.')};
async function saveLead(kind,f,p){const r=await DB.sb.from('leads').insert({kind,name:v(f,p+'-n'),email:v(f,p+'-e'),venue:$('#'+p+'-v',f)?v(f,p+'-v')||null:null,message:$('#'+p+'-m',f)?v(f,p+'-m')||null:null});if(r.error)throw new Error('Could not send. Please try again.')}
const doneHtml=(t,p)=>`<p class="eyebrow">Done</p><h3 id="mt">${t}</h3><p style="margin-bottom:22px">${p}</p><button class="btn" data-act="close">Close</button>`;
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-form]');if(!f)return;e.preventDefault();if(!validate(f))return;
const kind=f.dataset.form,b=$('button[type=submit]',f),old=b.innerHTML;b.disabled=true;b.innerHTML='<span class="spin"></span> Please wait';
try{needDB();
if(kind==='login'){await DB.login(v(f,'l-e').toLowerCase(),$('#l-p',f).value);SFX.play('success');location.href='console.html'}
else if(kind==='register'){if(!$('#r-t',f).checked)throw new Error('Please agree to the Terms and Privacy Policy.');const d=await DB.register(v(f,'r-e').toLowerCase(),$('#r-p',f).value,{name:v(f,'r-n'),venue:v(f,'r-v')});if(d.session){SFX.play('success');location.href='console.html?new=1&venue='+encodeURIComponent(v(f,'r-v'))}else openModal(doneHtml('Confirm your email','We sent a link to '+esc(v(f,'r-e'))+'. Open it, then log in.'))}
else if(kind==='forgot'){await DB.reset(v(f,'f-e').toLowerCase());openModal(doneHtml('Check your inbox','If that email has an account, a reset link is on its way.'))}
else if(kind==='contact'){await saveLead('contact',f,'c');f.reset();openModal(doneHtml('Message sent','Thank you. We will reply to your email soon.'))}
else if(kind==='demo'){await saveLead('demo',f,'d');openModal(doneHtml('Demo requested','Thank you. We will contact you to arrange a time.'))}
}catch(err){toast(err.message,'bad')}
b.disabled=false;b.innerHTML=old});
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act;
if(a==='close')closeModal();
if(a==='pw'){const i=t.previousElementSibling,s=i.type==='password';i.type=s?'text':'password';t.textContent=s?'Hide':'Show'}
if(a==='forgot')openModal(`<p class="eyebrow">Reset</p><h3 id="mt">Reset your password</h3><form data-form="forgot" novalidate>${F('f-e','Email','email',{req:1,ac:'email'})}<button class="btn" type="submit" style="width:100%">Send reset link</button></form>`);
if(a==='demo')openModal(`<p class="eyebrow">Request a demo</p><h3 id="mt">See DINEOS for your venue</h3><form data-form="demo" novalidate>${F('d-n','Your name','text',{req:1,ac:'name'})}${F('d-e','Email','email',{req:1,ac:'email'})}${F('d-v','Venue type','select',{opts:VENUES})}${F('d-m','Anything we should know? (optional)','textarea')}<button class="btn" type="submit" style="width:100%">Request demo</button></form>`)});
/* routing */
const PAGES=['home','contact','login','register'];let pendingTo=null;
function route(){const n0=(location.hash||'#home').slice(1);let n=PAGES.includes(n0)?n0:'home';const to=['products','how'].includes(n0)?n0:null;if(to)n='home';
$$('.page').forEach(p=>p.hidden=p.id!=='p-'+n);$$('#nav a').forEach(a=>{const on=a.dataset.to?a.dataset.to===to:(a.dataset.nav===n&&!to);a.classList.toggle('cur',on)});
const pg=$('#p-'+n);pg.classList.remove('on');void pg.offsetWidth;pg.classList.add('on');closeNav();observe();
if(to){setTimeout(()=>{const el=document.getElementById(to);el&&el.scrollIntoView({behavior:RM?'auto':'smooth'})},50)}else scrollTo(0,0)}
function closeNav(){$('#nav').classList.remove('open');$('#burger').setAttribute('aria-expanded','false')}
$('#burger').onclick=()=>{const o=$('#nav').classList.toggle('open');$('#burger').setAttribute('aria-expanded',o)};
addEventListener('hashchange',route);
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.12});
function observe(){$$('.rv:not(.in)').forEach(el=>io.observe(el))}
addEventListener('scroll',()=>{const h=document.documentElement,m=h.scrollHeight-innerHeight;$('#prog').style.width=(m>0?scrollY/m*100:0)+'%'},{passive:true});
/* intro */
let stopIntro=()=>{};
function introCanvas(){const cv=$('#introCv'),x=cv.getContext('2d');let w,h,P=[];const rs=()=>{const d=Math.min(devicePixelRatio||1,2);w=cv.width=innerWidth*d;h=cv.height=innerHeight*d};rs();addEventListener('resize',rs);
for(let i=0;i<160;i++)P.push({a:Math.random()*TAU,r:.3+Math.random()*.9,s:.002+Math.random()*.004,z:.6+Math.random()*1.6,o:.3+Math.random()*.7});
let run=true;(function f(){if(!run)return;x.fillStyle=RM?'#000':'rgba(0,0,0,.13)';x.fillRect(0,0,w,h);const cx=w/2,cy=h*.46,m=Math.max(w,h)*.7;
P.forEach(p=>{p.a+=p.s*(1.6-p.r*.8);p.r-=.0016;if(p.r<.12){p.r=1.1;p.a=Math.random()*TAU}x.beginPath();x.arc(cx+Math.cos(p.a)*p.r*m,cy+Math.sin(p.a)*p.r*m*.55,p.z*(w/1400+.6),0,TAU);x.fillStyle=`rgba(${230+25*p.o|0},${190+30*p.o|0},${110+20*p.o|0},${p.o*Math.min(1,p.r*1.4)})`;x.fill()});if(!RM)requestAnimationFrame(f)})();return()=>run=false}
function enter(){const i=$('#intro');if(!i||i.classList.contains('bye'))return;SFX.unlock();SFX.play('enter');i.classList.add('bye');stopIntro();document.body.classList.remove('lock');setTimeout(()=>{i.remove();observe()},1000)}
document.addEventListener('click',e=>{if(e.target.closest('[data-enter]'))enter()});
/* signed-in header */
(async()=>{if(!window.DB)return;const s=await DB.session();if(!s)return;const l=$('#hLogin'),r=$('#hReg'),ml=$('#mLogin'),mr=$('#mReg');
l.textContent='Console';l.href='console.html';ml.textContent='Console';ml.href='console.html';
const out=async ev=>{ev.preventDefault();await DB.logout();location.hash='#home';location.reload()};r.textContent='Log out';r.href='#home';r.onclick=out;mr.textContent='Log out';mr.href='#home';mr.onclick=out})();
route();document.body.classList.add('lock');$('#intro').classList.add('go');stopIntro=introCanvas();
if(RM)$('#intro').classList.add('go');
