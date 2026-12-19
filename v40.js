/* DINEOS v40 owner console: Terms acceptance gate, Help and support sheet, first-run setup guide. Loaded after v37.js. */
(function(){
  var TV='2026-12-19';                         /* bump this date when the Terms change: every owner is asked again once */
  var SUP=window.DINEOS_SUPPORT||{};
  function q(s,r){return(r||document).querySelector(s)}
  function e(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]})}
  function tt(s){return window.DineosLang?DineosLang.t(s):s}

  /* ---------- Hindi / Gujarati for the new text ---------- */
  if(window.DineosLang&&DineosLang.add)DineosLang.add([
    ['Before you continue','आगे बढ़ने से पहले','આગળ વધતા પહેલાં'],['Terms and Privacy Policy','नियम और गोपनीयता नीति','નિયમો અને ગોપનીયતા નીતિ'],
    ['Please read and accept to use DINEOS. We keep a record of the day you accepted.','DINEOS इस्तेमाल करने के लिए कृपया पढ़ें और स्वीकार करें। आपने किस दिन स्वीकार किया, इसका रिकॉर्ड हम रखते हैं।','DINEOS વાપરવા માટે કૃપા કરીને વાંચો અને સ્વીકારો. તમે કયા દિવસે સ્વીકાર્યું તેનો રેકોર્ડ અમે રાખીએ છીએ.'],
    ['I have read and agree to the Terms and the Privacy Policy','मैंने नियम और गोपनीयता नीति पढ़ ली है और मैं सहमत हूँ','મેં નિયમો અને ગોપનીયતા નીતિ વાંચી છે અને હું સંમત છું'],
    ['I agree and continue','मैं सहमत हूँ, आगे बढ़ें','હું સંમત છું, આગળ વધો'],['Read the Terms','नियम पढ़ें','નિયમો વાંચો'],['Read the Privacy Policy','गोपनीयता नीति पढ़ें','ગોપનીયતા નીતિ વાંચો'],['Could not save. Check your internet and try again.','सहेजा नहीं जा सका। इंटरनेट जाँचें और फिर कोशिश करें।','સાચવી શકાયું નથી. ઇન્ટરનેટ તપાસો અને ફરી પ્રયાસ કરો.'],
    ['Help','मदद','મદદ'],['Help and support','मदद और सहायता','મદદ અને સપોર્ટ'],['Contact us','हमसे संपर्क करें','અમારો સંપર્ક કરો'],['WhatsApp us','WhatsApp पर संपर्क करें','WhatsApp પર સંપર્ક કરો'],['Email us','ईमेल करें','ઇમેઇલ કરો'],['Support hours:','सहायता का समय:','સપોર્ટનો સમય:'],
    ['Quick answers','जल्दी जवाब','ઝડપી જવાબો'],['Report a problem','समस्या बताएँ','સમસ્યા જણાવો'],['Describe the problem or your question','समस्या या अपना सवाल लिखें','સમસ્યા અથવા તમારો પ્રશ્ન લખો'],['Your email','आपका ईमेल','તમારો ઇમેઇલ'],['Send to DINEOS','DINEOS को भेजें','DINEOS ને મોકલો'],['Please write a few words about the problem.','कृपया समस्या के बारे में कुछ शब्द लिखें।','કૃપા કરીને સમસ્યા વિશે થોડા શબ્દો લખો.'],['Please enter your email so we can reply.','कृपया अपना ईमेल लिखें ताकि हम जवाब दे सकें।','કૃપા કરીને તમારો ઇમેઇલ લખો જેથી અમે જવાબ આપી શકીએ.'],
    ['Sent. We will reply by email.','भेज दिया। हम ईमेल से जवाब देंगे।','મોકલી દીધું. અમે ઇમેઇલથી જવાબ આપીશું.'],['Could not send. Please try again.','भेजा नहीं जा सका। कृपया फिर कोशिश करें।','મોકલી શકાયું નથી. કૃપા કરીને ફરી પ્રયાસ કરો.'],['Open the setup guide','सेटअप गाइड खोलें','સેટઅપ ગાઇડ ખોલો'],['Terms','नियम','નિયમો'],['Privacy Policy','गोपनीयता नीति','ગોપનીયતા નીતિ'],
    ['How do guests order?','मेहमान ऑर्डर कैसे करते हैं?','મહેમાન ઓર્ડર કેવી રીતે કરે?'],['Print the table QR cards from Tables & QR and place one on each table. Guests scan with their phone camera. No app is needed.','Tables & QR से टेबल के QR कार्ड प्रिंट करें और हर टेबल पर रखें। मेहमान फ़ोन कैमरे से स्कैन करते हैं। किसी ऐप की ज़रूरत नहीं।','Tables & QR માંથી ટેબલના QR કાર્ડ પ્રિન્ટ કરો અને દરેક ટેબલ પર મૂકો. મહેમાન ફોન કેમેરાથી સ્કેન કરે છે. કોઈ એપ જોઈતી નથી.'],
    ['A dish is finished. How do I hide it?','कोई व्यंजन ख़त्म हो गया। उसे कैसे छिपाऊँ?','કોઈ વાનગી પૂરી થઈ ગઈ. તેને કેવી રીતે છુપાવું?'],['Open the Kitchen tab and use Sold-out dishes. Guests will not be able to order it until you switch it back on.','Kitchen टैब खोलें और Sold-out dishes इस्तेमाल करें। जब तक आप इसे वापस चालू न करें, मेहमान इसे ऑर्डर नहीं कर पाएँगे।','Kitchen ટૅબ ખોલો અને Sold-out dishes વાપરો. જ્યાં સુધી તમે તેને ફરી ચાલુ ન કરો ત્યાં સુધી મહેમાન તેને ઓર્ડર કરી શકશે નહીં.'],
    ['How do I get paid?','मुझे भुगतान कैसे मिलता है?','મને ચુકવણી કેવી રીતે મળે?'],['Guests pay by UPI or at the counter. Staff mark the bill as paid in the Bills tab. DINEOS does not hold your money.','मेहमान UPI से या काउंटर पर भुगतान करते हैं। स्टाफ़ Bills टैब में बिल को चुकाया हुआ दर्ज करता है। DINEOS आपका पैसा अपने पास नहीं रखता।','મહેમાન UPI થી અથવા કાઉન્ટર પર ચૂકવણી કરે છે. સ્ટાફ Bills ટૅબમાં બિલને ચૂકવેલ તરીકે નોંધે છે. DINEOS તમારા પૈસા પોતાની પાસે રાખતું નથી.'],
    ['I changed a dish but guests still see the old one','मैंने व्यंजन बदला पर मेहमानों को पुराना दिख रहा है','મેં વાનગી બદલી પણ મહેમાનોને જૂની દેખાય છે'],['Guests see changes the next time they open or refresh the menu. Check that the dish is not marked sold out.','मेहमान अगली बार मेन्यू खोलने या रिफ़्रेश करने पर बदलाव देखते हैं। जाँचें कि व्यंजन sold out तो नहीं है।','મહેમાન આગલી વખતે મેનુ ખોલે કે રિફ્રેશ કરે ત્યારે ફેરફાર જુએ છે. તપાસો કે વાનગી sold out તો નથી.'],
    ['How do I add Hindi or Gujarati names?','हिंदी या गुजराती नाम कैसे जोड़ूँ?','હિન્દી કે ગુજરાતી નામ કેવી રીતે ઉમેરું?'],['Open Menu, tap a dish and fill Hindi and Gujarati names. Common dishes are translated automatically.','Menu खोलें, किसी व्यंजन पर दबाएँ और हिंदी व गुजराती नाम भरें। आम व्यंजन अपने आप अनुवादित हो जाते हैं।','Menu ખોલો, કોઈ વાનગી પર દબાવો અને હિન્દી અને ગુજરાતી નામ ભરો. સામાન્ય વાનગીઓનો અનુવાદ આપમેળે થાય છે.'],
    ['A guest forgot their rewards PIN','मेहमान अपना रिवॉर्ड PIN भूल गया','મહેમાન પોતાનો રિવોર્ડ PIN ભૂલી ગયા'],['Open the Customers tab, find the guest by mobile number and reset the PIN.','Customers टैब खोलें, मोबाइल नंबर से मेहमान को खोजें और PIN रीसेट करें।','Customers ટૅબ ખોલો, મોબાઇલ નંબરથી મહેમાનને શોધો અને PIN રીસેટ કરો.'],
    ['Get started','शुरू करें','શરૂ કરો'],['Hide this guide','यह गाइड छिपाएँ','આ ગાઇડ છુપાવો'],['All set. You are ready for guests.','सब तैयार है। आप मेहमानों के लिए तैयार हैं।','બધું તૈયાર છે. તમે મહેમાનો માટે તૈયાર છો.'],
    ['Add your dishes','अपने व्यंजन जोड़ें','તમારી વાનગીઓ ઉમેરો'],['Add your logo and colours (optional)','अपना लोगो और रंग जोड़ें (वैकल्पिक)','તમારો લોગો અને રંગ ઉમેરો (વૈકલ્પિક)'],['Print the table QR cards','टेबल के QR कार्ड प्रिंट करें','ટેબલના QR કાર્ડ પ્રિન્ટ કરો'],['Place a test order from your own phone','अपने फ़ोन से एक टेस्ट ऑर्डर दें','તમારા ફોનથી એક ટેસ્ટ ઓર્ડર આપો'],['Move the test order through the Kitchen board','टेस्ट ऑर्डर को Kitchen बोर्ड पर आगे बढ़ाएँ','ટેસ્ટ ઓર્ડરને Kitchen બોર્ડ પર આગળ વધારો'],['Share your menu link with guests','अपना मेन्यू लिंक मेहमानों को भेजें','તમારી મેનુ લિંક મહેમાનોને મોકલો'],
    ['Open Menu','Menu खोलें','Menu ખોલો'],['Open Restaurant','Restaurant खोलें','Restaurant ખોલો'],['Open Tables & QR','Tables & QR खोलें','Tables & QR ખોલો'],['Open guest menu','मेहमान का मेन्यू खोलें','મહેમાનનું મેનુ ખોલો'],['Open Share & Posters','Share & Posters खोलें','Share & Posters ખોલો'],['Mark done','पूरा करें','પૂર્ણ કરો'],['Done','हो गया','થઈ ગયું']
  ],[
    [/^(\d+) of (\d+) done$/i,{hi:'$2 में से $1 पूरे',gu:'$2 માંથી $1 પૂર્ણ'}]
  ]);

  /* ---------- styles ---------- */
  var st=document.createElement('style');st.textContent=
   '#v40g{margin:14px 0 0}.v40c{border:1px solid var(--gold,#c9a24a);padding:16px 18px;background:var(--card,rgba(255,255,255,.03))}'+
   '.v40c h3{margin:2px 0 4px;font-size:1.05rem}.v40c .sub{font-size:.84rem;opacity:.75;margin:0 0 12px}'+
   '.v40bar{height:6px;background:rgba(128,128,128,.25);margin:0 0 12px;overflow:hidden}.v40bar i{display:block;height:100%;background:var(--gold,#c9a24a)}'+
   '.v40s{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid rgba(128,128,128,.22)}.v40s .ck{flex:none;width:20px;height:20px;border:1.5px solid var(--gold,#c9a24a);display:grid;place-items:center;font-size:.8rem;margin-top:2px}'+
   '.v40s.on .ck{background:var(--gold,#c9a24a);color:#1a1206}.v40s.on .tx{opacity:.55;text-decoration:line-through}.v40s .tx{flex:1;min-width:0}.v40s .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}'+
   '.v40h details{border-top:1px solid rgba(128,128,128,.22);padding:8px 0}.v40h summary{cursor:pointer;font-weight:500}.v40h details p{margin:6px 0 2px;font-size:.88rem;opacity:.85}'+
   '.v40h textarea{width:100%;min-height:90px;resize:vertical}.v40row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}';
  document.head.appendChild(st);

  /* ---------- 1. Terms gate (called from boot in console.js) ---------- */
  async function terms(user){
    try{
      var r=await DB.sb.from('terms_acceptances').select('version').eq('user_id',user.id).eq('version',TV).limit(1);
      if(r.error||(r.data||[]).length)return false;         /* already accepted, or table not reachable: never lock people out */
    }catch(x){return false}
    var app=q('#app');
    app.innerHTML='<div class="panel formw gate"><p class="eyebrow">'+e(tt('Before you continue'))+'</p><h2 class="t" style="font-size:1.2rem;margin:10px 0">'+e(tt('Terms and Privacy Policy'))+'</h2>'+
      '<p class="hint" style="margin-bottom:14px">'+e(tt('Please read and accept to use DINEOS. We keep a record of the day you accepted.'))+'</p>'+
      '<div class="v40row"><a class="btn ghost sm" href="terms.html" target="_blank" rel="noopener">'+e(tt('Read the Terms'))+'</a><a class="btn ghost sm" href="privacy.html" target="_blank" rel="noopener">'+e(tt('Read the Privacy Policy'))+'</a></div>'+
      '<label class="chk" style="margin:14px 0"><input id="v40t" type="checkbox"> '+e(tt('I have read and agree to the Terms and the Privacy Policy'))+'</label>'+
      '<button class="btn" id="v40go" type="button" style="width:100%" disabled>'+e(tt('I agree and continue'))+'</button><p id="v40er" style="color:var(--bad);font-size:.84rem;min-height:1.2em;margin-top:8px"></p></div>';
    q('#v40t').onchange=function(){q('#v40go').disabled=!q('#v40t').checked};
    q('#v40go').onclick=async function(){var b=this;b.disabled=true;
      var r=await DB.sb.from('terms_acceptances').insert({user_id:user.id,version:TV});
      if(r.error&&!/duplicate|unique/i.test(r.error.message||'')){q('#v40er').textContent=tt('Could not save. Check your internet and try again.');b.disabled=false;return}
      location.reload()};
    return true;
  }

  /* ---------- 2. Help sheet ---------- */
  var FAQ=[['How do guests order?','Print the table QR cards from Tables & QR and place one on each table. Guests scan with their phone camera. No app is needed.'],
    ['A dish is finished. How do I hide it?','Open the Kitchen tab and use Sold-out dishes. Guests will not be able to order it until you switch it back on.'],
    ['How do I get paid?','Guests pay by UPI or at the counter. Staff mark the bill as paid in the Bills tab. DINEOS does not hold your money.'],
    ['I changed a dish but guests still see the old one','Guests see changes the next time they open or refresh the menu. Check that the dish is not marked sold out.'],
    ['How do I add Hindi or Gujarati names?','Open Menu, tap a dish and fill Hindi and Gujarati names. Common dishes are translated automatically.'],
    ['A guest forgot their rewards PIN','Open the Customers tab, find the guest by mobile number and reset the PIN.']];
  function help(){
    var wa=(SUP.whatsapp||'').replace(/\D/g,''),mail=SUP.email||'',em=window._em||'';
    var contact='';
    if(wa||mail){contact='<p class="eyebrow" style="margin:6px 0 8px">'+e(tt('Contact us'))+'</p><div class="v40row">'+(wa?'<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/'+wa+'">'+e(tt('WhatsApp us'))+'</a>':'')+(mail?'<a class="btn ghost sm" href="mailto:'+e(mail)+'">'+e(tt('Email us'))+'</a>':'')+'</div>'+
      (SUP.hours?'<p class="hint" style="margin:0 0 12px">'+e(tt('Support hours:'))+' '+e(SUP.hours)+'</p>':'')}
    var guide=(typeof role!=='undefined'&&role==='owner'&&gR())?'<div class="v40row"><button class="btn ghost sm" id="v40og" type="button">'+e(tt('Open the setup guide'))+'</button></div>':'';
    modal('<p class="eyebrow">'+e(tt('Help'))+'</p><h3>'+e(tt('Help and support'))+'</h3><div class="v40h">'+contact+guide+
      '<p class="eyebrow" style="margin:14px 0 4px">'+e(tt('Quick answers'))+'</p>'+FAQ.map(function(f){return'<details><summary>'+e(tt(f[0]))+'</summary><p>'+e(tt(f[1]))+'</p></details>'}).join('')+
      '<p class="eyebrow" style="margin:18px 0 8px">'+e(tt('Report a problem'))+'</p><form id="v40f"><div class="fld"><label for="v40m">'+e(tt('Describe the problem or your question'))+'</label><textarea id="v40m" maxlength="1000" required></textarea></div>'+
      (em?'':'<div class="fld"><label for="v40e">'+e(tt('Your email'))+'</label><input id="v40e" type="email" autocomplete="email" required></div>')+
      '<button class="btn" type="submit" style="width:100%">'+e(tt('Send to DINEOS'))+'</button></form>'+
      '<p class="hint" style="margin-top:14px"><a href="terms.html" target="_blank" rel="noopener">'+e(tt('Terms'))+'</a> · <a href="privacy.html" target="_blank" rel="noopener">'+e(tt('Privacy Policy'))+'</a></p></div>');
    var og=q('#v40og');if(og)og.onclick=function(){close();try{localStorage.removeItem('dineos-setup-hide-'+R.id)}catch(x){}tab='kitchen';draw();guideRender()};
    q('#v40f').onsubmit=async function(ev){ev.preventDefault();
      var msg=q('#v40m').value.trim(),mail2=(em||(q('#v40e')?q('#v40e').value.trim():''));
      if(!msg){toast(tt('Please write a few words about the problem.'),'bad');return}
      if(!mail2){toast(tt('Please enter your email so we can reply.'),'bad');return}
      var b=q('#v40f button');b.disabled=true;
      var r=await DB.sb.from('leads').insert({kind:'support',name:(((gR()&&R.name))||mail2.split('@')[0]).slice(0,80),email:mail2.slice(0,120),venue:((gR()&&R.name))||null,message:msg.slice(0,1000)});
      if(r.error){toast(tt('Could not send. Please try again.'),'bad');b.disabled=false;return}
      close();toast(tt('Sent. We will reply by email.'),'ok')};
  }

  /* ---------- 3. First-run setup guide (owner, Kitchen tab) ---------- */
  function gR(){return typeof R!=='undefined'?R:null}
  function store(){try{return JSON.parse(localStorage.getItem('dineos-setup-'+R.id)||'{}')}catch(x){return{}}}
  function put(o){try{localStorage.setItem('dineos-setup-'+R.id,JSON.stringify(o))}catch(x){}}
  function steps(){var m=store();return[
    {k:'menu',t:'Add your dishes',on:(typeof items!=='undefined'?items:[]).length>0,btn:['Open Menu',function(){go('menu')}]},
    {k:'brand',t:'Add your logo and colours (optional)',on:!!R.logo_url||!!m.brand,btn:['Open Restaurant',function(){go('rest')}],manual:true},
    {k:'qr',t:'Print the table QR cards',on:!!m.qr,btn:['Open Tables & QR',function(){go('tables')}],manual:true},
    {k:'test',t:'Place a test order from your own phone',on:!!m.test,btn:['Open guest menu',function(){window.open('order.html?r='+encodeURIComponent(R.slug)+'&t=1','_blank','noopener')}],manual:true},
    {k:'board',t:'Move the test order through the Kitchen board',on:!!m.board,manual:true},
    {k:'share',t:'Share your menu link with guests',on:!!m.share,btn:['Open Share & Posters',function(){go('share')}],manual:true}]}
  function go(t){tab=t;draw()}
  function guideRender(){
    var box=q('#v40g');if(!box)return;
    if(typeof role==='undefined'||role!=='owner'||tab!=='kitchen'||!gR()){box.innerHTML='';return}
    var hide=false;try{hide=localStorage.getItem('dineos-setup-hide-'+R.id)==='1'}catch(x){}
    var S=steps(),n=S.filter(function(s){return s.on}).length;
    if(hide||n===S.length&&!store().seen){box.innerHTML='';return}
    var all=n===S.length;
    box.innerHTML='<div class="v40c"><p class="eyebrow">'+e(tt('Get started'))+'</p><h3>'+(all?e(tt('All set. You are ready for guests.')):e(n+' of '+S.length+' done').replace(/^(.*)$/,function(x){return tt(x)}))+'</h3>'+
      '<div class="v40bar"><i style="width:'+Math.round(n/S.length*100)+'%"></i></div>'+
      S.map(function(s,i){return'<div class="v40s'+(s.on?' on':'')+'"><span class="ck" aria-hidden="true">'+(s.on?'✓':'')+'</span><div class="tx">'+e(tt(s.t))+'</div>'+
        '<div class="ac">'+(s.btn&&!s.on?'<button class="btn ghost sm" type="button" data-b="'+i+'">'+e(tt(s.btn[0]))+'</button>':'')+(s.manual&&!s.on?'<button class="btn sm" type="button" data-d="'+s.k+'">'+e(tt('Mark done'))+'</button>':'')+'</div></div>'}).join('')+
      '<div class="v40row" style="margin-top:10px"><button class="btn ghost sm" type="button" id="v40hide">'+e(tt('Hide this guide'))+'</button></div></div>';
    box.querySelectorAll('[data-b]').forEach(function(b){b.onclick=function(){S[+b.dataset.b].btn[1]()}});
    box.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){var m=store();m[b.dataset.d]=1;m.seen=1;put(m);guideRender()}});
    q('#v40hide').onclick=function(){try{localStorage.setItem('dineos-setup-hide-'+R.id,'1')}catch(x){}guideRender()};
    if(all){var m=store();m.seen=1;put(m)}
  }

  /* ---------- wiring ---------- */
  window.V40={terms:terms,help:help,guide:guideRender,version:TV};
  var hb=q('#hlp');if(hb){hb.hidden=false;hb.onclick=help}
  if(typeof shell!=='undefined'&&typeof draw!=='undefined'){
    var _s=shell;shell=function(){_s.apply(this,arguments);var v=q('#view');if(v&&!q('#v40g')){var d=document.createElement('div');d.id='v40g';v.parentNode.insertBefore(d,v)}guideRender()};
    var _d=draw;draw=function(){var r=_d.apply(this,arguments);guideRender();return r};
  }
})();
