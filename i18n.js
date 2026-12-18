/* DINEOS language switch: English, Hindi, Gujarati. Dish names, restaurant names and anything typed by people stay as they are. */
(function(){
  var KEY='dineos-lang',LANGS=[['en','English'],['hi','हिन्दी'],['gu','ગુજરાતી']];
  /* [English, Hindi, Gujarati] */
  var T=[
  /* v23 */
  ['Add something to go with it?','इसके साथ कुछ और जोड़ें?','તેની સાથે કંઈક ઉમેરશો?'],['+ Add','+ जोड़ें','+ ઉમેરો'],['Order these again','यही फिर से ऑर्डर करें','આ ફરી ઓર્ડર કરો'],['Appearance','दिखावट','દેખાવ'],['Dark','डार्क','ડાર્ક'],['Light','लाइट','લાઇટ'],['Auto','ऑटो','ઓટો'],
  ['Jain','जैन','જૈન'],['Contains nuts','मेवे/नट्स हैं','નટ્સ છે'],['Spicy','तीखा','તીખું'],['Tap sounds (order alerts, clicks)','टैप की आवाज़ (ऑर्डर अलर्ट, क्लिक)','ટેપ અવાજ (ઓર્ડર એલર્ટ, ક્લિક)'],
  ['Filters','फ़िल्टर','ફિલ્ટર'],['Stickers','स्टिकर','સ્ટિકર'],['Frame','फ़्रेम','ફ્રેમ'],['Photo','फ़ोटो','ફોટો'],
  /* customer page */
  ['Need something?','कुछ चाहिए?','કંઈ જોઈએ છે?'],['Call waiter','वेटर बुलाएँ','વેઇટરને બોલાવો'],['Water','पानी','પાણી'],['Bill','बिल','બિલ'],
  ['Staff have been told. They are coming.','स्टाफ़ को बता दिया गया है। वे आ रहे हैं।','સ્ટાફને જાણ કરી દીધી છે. તેઓ આવી રહ્યા છે.'],
  ['Add','जोड़ें','ઉમેરો'],['All','सभी','બધા'],['Close','बंद करें','બંધ કરો'],['Save','सहेजें','સાચવો'],['Cancel','रद्द करें','રદ કરો'],['Back','वापस','પાછા'],['Done','हो गया','પૂર્ણ'],
  ['YOUR CART','आपकी टोकरी','તમારી કાર્ટ'],['Your cart','आपकी टोकरी','તમારી કાર્ટ'],['Items total','वस्तुओं का योग','વસ્તુઓનો કુલ'],['Total','कुल','કુલ'],['Place order','ऑर्डर दें','ઓર્ડર આપો'],['Order more','और ऑर्डर करें','વધુ ઓર્ડર કરો'],
  ['Track ›','ट्रैक करें ›','ટ્રેક કરો ›'],['Live status','लाइव स्थिति','લાઇવ સ્થિતિ'],['New','नया','નવું'],['Preparing','तैयार हो रहा है','તૈયાર થઈ રહ્યું છે'],['Ready','तैयार','તૈયાર'],['Completed','पूर्ण','પૂર્ણ'],
  ['This order was cancelled','यह ऑर्डर रद्द कर दिया गया','આ ઓર્ડર રદ કરવામાં આવ્યો છે'],
  ['Pay at the counter after you order. The staff will mark it paid.','ऑर्डर के बाद काउंटर पर भुगतान करें। स्टाफ़ इसे चुकाया हुआ दर्ज करेगा।','ઓર્ડર પછી કાઉન્ટર પર ચૂકવણી કરો. સ્ટાફ તેને ચૂકવેલ તરીકે નોંધશે.'],
  ['Print or save bill','बिल प्रिंट करें या सहेजें','બિલ પ્રિન્ટ કરો અથવા સાચવો'],['Menu','मेन्यू','મેનુ'],['My account','मेरा खाता','મારું ખાતું'],
  ['Pickup details','पिकअप की जानकारी','પિકઅપની વિગતો'],['Your name','आपका नाम','તમારું નામ'],['Mobile number','मोबाइल नंबर','મોબાઇલ નંબર'],['Pickup order','पिकअप ऑर्डर','પિકઅપ ઓર્ડર'],['Pickup','पिकअप','પિકઅપ'],
  ['The restaurant will call or show your name when your order is ready. Pay at the counter when you collect.','ऑर्डर तैयार होने पर रेस्तरां आपको फ़ोन करेगा या आपका नाम दिखाएगा। लेते समय काउंटर पर भुगतान करें।','ઓર્ડર તૈયાર થાય ત્યારે રેસ્ટોરન્ટ તમને ફોન કરશે અથવા તમારું નામ બતાવશે. લેતી વખતે કાઉન્ટર પર ચૂકવણી કરો.'],
  ['Please enter your name','कृपया अपना नाम लिखें','કૃપા કરીને તમારું નામ લખો'],['Please enter your 10-digit mobile number','कृपया अपना 10 अंकों का मोबाइल नंबर लिखें','કૃપા કરીને તમારો 10 આંકડાનો મોબાઇલ નંબર લખો'],
  ['Rewards and past bills','रिवॉर्ड और पुराने बिल','રિવોર્ડ અને જૂના બિલ'],['Sign in with your mobile number and PIN','मोबाइल नंबर और PIN से साइन इन करें','મોબાઇલ નંબર અને PIN થી સાઇન ઇન કરો'],['Check my points','मेरे पॉइंट देखें','મારા પોઇન્ટ જુઓ'],
  ['Your points','आपके पॉइंट','તમારા પોઇન્ટ'],['Use points','पॉइंट इस्तेमाल करें','પોઇન્ટ વાપરો'],['Use max','अधिकतम उपयोग','મહત્તમ વાપરો'],['Rewards discount','रिवॉर्ड छूट','રિવોર્ડ ડિસ્કાઉન્ટ'],['How rewards work','रिवॉर्ड कैसे काम करते हैं','રિવોર્ડ કેવી રીતે કામ કરે છે'],
  ['Past bills','पुराने बिल','જૂના બિલ'],['Sign out','साइन आउट','સાઇન આઉટ'],['Change my PIN','मेरा PIN बदलें','મારો PIN બદલો'],['PIN changed','PIN बदल गया','PIN બદલાઈ ગયો'],['Old PIN','पुराना PIN','જૂનો PIN'],['New PIN','नया PIN','નવો PIN'],['4-digit PIN','4 अंकों का PIN','4 આંકડાનો PIN'],
  ['Delete my rewards data','मेरा रिवॉर्ड डेटा हटाएँ','મારો રિવોર્ડ ડેટા કાઢી નાખો'],['Forgot your PIN? Ask the staff to reset it for you.','PIN भूल गए? स्टाफ़ से रीसेट करने को कहें।','PIN ભૂલી ગયા? સ્ટાફને રીસેટ કરવા કહો.'],
  ['No dishes available right now.','अभी कोई व्यंजन उपलब्ध नहीं है।','હાલમાં કોઈ વાનગી ઉપલબ્ધ નથી.'],['No orders yet.','अभी तक कोई ऑर्डर नहीं।','હજી સુધી કોઈ ઓર્ડર નથી.'],['Not open for orders yet','ऑर्डर के लिए अभी खुला नहीं है','ઓર્ડર માટે હજી ખુલ્લું નથી'],
  ['Order not found.','ऑर्डर नहीं मिला।','ઓર્ડર મળ્યો નથી.'],['Restaurant not found.','रेस्तरां नहीं मिला।','રેસ્ટોરન્ટ મળ્યું નથી.'],['Privacy Policy','गोपनीयता नीति','ગોપનીયતા નીતિ'],['Play alone','अकेले खेलें','એકલા રમો'],['With friends','दोस्तों के साथ','મિત્રો સાથે'],
  ['Veg','शाकाहारी','શાકાહારી'],['Non-veg','मांसाहारी','માંસાહારી'],['Vegetarian','शाकाहारी','શાકાહારી'],['Sold out','खत्म','પૂરું થયું'],['Search','खोजें','શોધો'],
  /* owner console */
  ['Select dishes','डिश चुनें','વાનગી પસંદ કરો'],['Done selecting','चयन पूरा','પસંદગી પૂરી'],['Select all','सभी चुनें','બધી પસંદ કરો'],['Clear','साफ़ करें','સાફ કરો'],
  ['Capture your moment','अपना पल कैद करें','તમારી પળ કેદ કરો'],['Snap your table, pick a filter and a frame, then share it on Instagram.','अपनी टेबल की फोटो लें, फ़िल्टर और फ्रेम चुनें, फिर Instagram पर शेयर करें।','તમારા ટેબલનો ફોટો લો, ફિલ્ટર અને ફ્રેમ પસંદ કરો, પછી Instagram પર શેર કરો.'],['Open camera','कैमरा खोलें','કેમેરા ખોલો'],['Choose from gallery','गैलरी से चुनें','ગેલેરીમાંથી પસંદ કરો'],
  ['Photo moments (Instagram)','फोटो मोमेंट्स (Instagram)','ફોટો મોમેન્ટ્સ (Instagram)'],['Let guests capture moments','मेहमानों को फोटो लेने दें','મહેમાનોને ફોટો લેવા દો'],['Your Instagram name','आपका Instagram नाम','તમારું Instagram નામ'],['Hashtags (optional)','हैशटैग (वैकल्पिक)','હેશટેગ (વૈકલ્પિક)'],
  ['Hindi playlist','हिंदी प्लेलिस्ट','હિન્દી પ્લેલિસ્ટ'],['Tap play to start. The music keeps playing while you browse the menu.','चलाने के लिए प्ले दबाएँ। मेन्यू देखते समय संगीत चलता रहेगा।','ચલાવવા માટે પ્લે દબાવો. મેનુ જોતી વખતે સંગીત ચાલુ રહેશે.'],['Guest music (Hindi playlist)','मेहमानों का संगीत (हिंदी प्लेलिस्ट)','મહેમાનો માટે સંગીત (હિન્દી પ્લેલિસ્ટ)'],['Playlist link','प्लेलिस्ट लिंक','પ્લેલિસ્ટ લિંક'],['Save music','संगीत सेव करें','સંગીત સેવ કરો'],
  ['Offer code','ऑफ़र कोड','ઑફર કોડ'],['Apply','लगाएँ','લાગુ કરો'],['Remove','हटाएँ','કાઢો'],['Enter code','कोड डालें','કોડ લખો'],['Choose','चुनें','પસંદ કરો'],['Add to cart','कार्ट में डालें','કાર્ટમાં ઉમેરો'],['Close','बंद करें','બંધ કરો'],
  ['How was your meal?','खाना कैसा लगा?','ભોજન કેવું લાગ્યું?'],['Send feedback','फ़ीडबैक भेजें','ફીડબેક મોકલો'],['Thank you for your feedback','आपके फ़ीडबैक के लिए धन्यवाद','તમારા ફીડબેક બદલ આભાર'],['Rate us on Google','Google पर रेट करें','Google પર રેટ કરો'],
  ['Tell the restaurant (optional)','रेस्टोरेंट को बताएँ (वैकल्पिक)','રેસ્ટોરન્ટને જણાવો (વૈકલ્પિક)'],['Free','मुफ़्त','મફત'],
  ['Upload menu (CSV)','मेन्यू अपलोड करें (CSV)','મેનુ અપલોડ કરો (CSV)'],['Offers and coupons','ऑफ़र और कूपन','ઑફર અને કૂપન'],['Guest feedback','मेहमानों का फ़ीडबैक','મહેમાનોનો ફીડબેક'],['Google review link','Google रिव्यू लिंक','Google રિવ્યૂ લિંક'],['New offer','नया ऑफ़र','નવી ઑફર'],
  ['Ambience','माहौल','વાતાવરણ'],['Cafe lounge','कैफ़े लाउंज','કાફે લાઉન્જ'],['Indian classical','भारतीय शास्त्रीय','ભારતીય શાસ્ત્રીય'],['Cafe buzz','कैफ़े की चहल-पहल','કાફેનો માહોલ'],['Volume','आवाज़','વોલ્યુમ'],['Turn off','बंद करें','બંધ કરો'],
  ['Soft background music made by DINEOS. Best with low volume or headphones.','DINEOS द्वारा बनाया गया हल्का बैकग्राउंड संगीत। कम आवाज़ या हेडफ़ोन के साथ सबसे अच्छा।','DINEOS દ્વારા બનાવેલું હળવું બેકગ્રાઉન્ડ સંગીત. ઓછા વોલ્યુમ અથવા હેડફોન સાથે શ્રેષ્ઠ.'],
  ['Website','वेबसाइट','વેબસાઇટ'],['Log out','लॉग आउट','લૉગ આઉટ'],['Owner console','मालिक कंसोल','માલિક કન્સોલ'],['Staff console','स्टाफ़ कंसोल','સ્ટાફ કન્સોલ'],
  ['Kitchen','किचन','કિચન'],['Tables & QR','टेबल और QR','ટેબલ અને QR'],['Dashboard','डैशबोर्ड','ડેશબોર્ડ'],['Sales','बिक्री','વેચાણ'],['Customers','ग्राहक','ગ્રાહકો'],['Bills','बिल','બિલ'],['Team','टीम','ટીમ'],['Restaurant','रेस्तरां','રેસ્ટોરન્ટ'],
  ['Start preparing','तैयारी शुरू करें','તૈયારી શરૂ કરો'],['Mark ready','तैयार चिह्नित करें','તૈયાર તરીકે ચિહ્નિત કરો'],['Complete','पूर्ण करें','પૂર્ણ કરો'],['View bill','बिल देखें','બિલ જુઓ'],['Print bill','बिल प्रिंट करें','બિલ પ્રિન્ટ કરો'],['Ticket','टिकट','ટિકિટ'],
  ['Collect','वसूलें','વસૂલ કરો'],['Cash','नकद','રોકડ'],['UPI','UPI','UPI'],['Card','कार्ड','કાર્ડ'],['To collect','वसूल करना है','વસૂલ કરવાનું'],['Collected today','आज वसूला गया','આજે વસૂલ થયું'],['Orders today','आज के ऑर्डर','આજના ઓર્ડર'],['Revenue today','आज की कमाई','આજની કમાણી'],['Active tables','सक्रिय टेबल','સક્રિય ટેબલ'],
  ['No orders here','यहाँ कोई ऑर्डर नहीं','અહીં કોઈ ઓર્ડર નથી'],['Add dish','व्यंजन जोड़ें','વાનગી ઉમેરો'],['Add category','श्रेणी जोड़ें','શ્રેણી ઉમેરો'],['Save dish','व्यंजन सहेजें','વાનગી સાચવો'],['Download menu (CSV)','मेन्यू डाउनलोड करें (CSV)','મેનુ ડાઉનલોડ કરો (CSV)'],
  ['Edit','बदलें','ફેરફાર'],['Delete','हटाएँ','કાઢી નાખો'],['Rename','नाम बदलें','નામ બદલો'],['Remove','हटाएँ','દૂર કરો'],['Save changes','बदलाव सहेजें','ફેરફારો સાચવો'],['Add table','टेबल जोड़ें','ટેબલ ઉમેરો'],['Print all cards','सभी कार्ड प्रिंट करें','બધા કાર્ડ પ્રિન્ટ કરો'],['Download image','इमेज डाउनलोड करें','ઇમેજ ડાઉનલોડ કરો'],
  ['Pickup orders','पिकअप ऑर्डर','પિકઅપ ઓર્ડર'],['Accept pickup (takeaway) orders','पिकअप (टेकअवे) ऑर्डर स्वीकार करें','પિકઅપ (ટેકઅવે) ઓર્ડર સ્વીકારો'],['Download pickup QR card','पिकअप QR कार्ड डाउनलोड करें','પિકઅપ QR કાર્ડ ડાઉનલોડ કરો'],['Open pickup link','पिकअप लिंक खोलें','પિકઅપ લિંક ખોલો'],
  ['Phone alerts','फ़ोन अलर्ट','ફોન એલર્ટ'],['Turn on phone alerts','फ़ोन अलर्ट चालू करें','ફોન એલર્ટ ચાલુ કરો'],['Turn off','बंद करें','બંધ કરો'],
  ['Get a notification on this phone for every new order and service call, even when DINEOS is closed. Free.','हर नए ऑर्डर और सर्विस कॉल पर इस फ़ोन में नोटिफ़िकेशन पाएँ, DINEOS बंद होने पर भी। मुफ़्त।','દરેક નવા ઓર્ડર અને સર્વિસ કૉલ પર આ ફોનમાં નોટિફિકેશન મેળવો, DINEOS બંધ હોય ત્યારે પણ. મફત.'],
  ['Alerts are ON for this phone: you will get a notification for every new order and when a guest calls for service, even when this screen is closed.','इस फ़ोन पर अलर्ट चालू हैं: हर नए ऑर्डर और ग्राहक की सर्विस कॉल पर आपको नोटिफ़िकेशन मिलेगा, यह स्क्रीन बंद होने पर भी।','આ ફોન પર એલર્ટ ચાલુ છે: દરેક નવા ઓર્ડર અને ગ્રાહકના સર્વિસ કૉલ પર તમને નોટિફિકેશન મળશે, આ સ્ક્રીન બંધ હોય ત્યારે પણ.'],
  ['Activity: who changed what','गतिविधि: किसने क्या बदला','પ્રવૃત્તિ: કોણે શું બદલ્યું'],['Nothing yet. Changes to the menu, prices, staff, tables and settings will appear here.','अभी कुछ नहीं। मेन्यू, कीमतों, स्टाफ़, टेबल और सेटिंग्स के बदलाव यहाँ दिखेंगे।','હજી કંઈ નથી. મેનુ, ભાવ, સ્ટાફ, ટેબલ અને સેટિંગ્સના ફેરફારો અહીં દેખાશે.'],
  ['Print a ticket automatically for every new order on this device','इस डिवाइस पर हर नए ऑर्डर का टिकट अपने आप प्रिंट करें','આ ડિવાઇસ પર દરેક નવા ઓર્ડરની ટિકિટ આપમેળે પ્રિન્ટ કરો'],
  ['Revenue','कमाई','આવક'],['Orders','ऑर्डर','ઓર્ડર'],['Average order','औसत ऑर्डर','સરેરાશ ઓર્ડર'],['Top dishes','सबसे ज़्यादा बिकने वाले व्यंजन','સૌથી વધુ વેચાતી વાનગીઓ'],['Busiest hours','सबसे व्यस्त समय','સૌથી વ્યસ્ત સમય'],['Daily revenue','दैनिक कमाई','દૈનિક આવક'],['Download CSV','CSV डाउनलोड करें','CSV ડાઉનલોડ કરો'],
  ['Log in','लॉग इन','લૉગ ઇન'],['Please log in','कृपया लॉग इन करें','કૃપા કરીને લૉગ ઇન કરો'],['Staff email','स्टाफ़ ईमेल','સ્ટાફ ઇમેઇલ'],['Add staff','स्टाफ़ जोड़ें','સ્ટાફ ઉમેરો'],['Status','स्थिति','સ્થિતિ'],['Name','नाम','નામ'],['Phone','फ़ोन','ફોન'],['Description','विवरण','વર્ણન'],['Category','श्रेणी','શ્રેણી'],['Price','कीमत','કિંમત'],
  ['Preview guest menu','ग्राहक मेन्यू देखें','ગ્રાહક મેનુ જુઓ'],['Your menu is empty','आपका मेन्यू खाली है','તમારું મેનુ ખાલી છે'],['Rewards for customers','ग्राहकों के लिए रिवॉर्ड','ગ્રાહકો માટે રિવોર્ડ'],['Turn on rewards','रिवॉर्ड चालू करें','રિવોર્ડ ચાલુ કરો'],['Save rewards','रिवॉर्ड सहेजें','રિવોર્ડ સાચવો']
  ];
  var D={hi:{},gu:{}};T.forEach(function(r){var k=r[0].toLowerCase();D.hi[k]=r[1];D.gu[k]=r[2]});
  /* patterns that carry a number or a name */
  var P=[
   [/^Table (\d+)$/i,{hi:'टेबल $1',gu:'ટેબલ $1'}],[/^Order #(\d+)$/i,{hi:'ऑर्डर #$1',gu:'ઓર્ડર #$1'}],[/^Items? \((\d+)\)$/i,{hi:'वस्तुएँ ($1)',gu:'વસ્તુઓ ($1)'}],
   [/^Pickup order · (.+)$/i,{hi:'पिकअप ऑर्डर · $1',gu:'પિકઅપ ઓર્ડર · $1'}],[/^Table (\d+) · (.+)$/i,{hi:'टेबल $1 · $2',gu:'ટેબલ $1 · $2'}],
   [/^Your DINEOS plan ends in (\d+) days?$/i,{hi:'आपका DINEOS प्लान $1 दिन में खत्म होगा',gu:'તમારો DINEOS પ્લાન $1 દિવસમાં પૂરો થશે'}],[/^Paid until (.+)\. Please contact DINEOS to renew\.$/i,{hi:'$1 तक भुगतान किया हुआ। नवीनीकरण के लिए DINEOS से संपर्क करें।',gu:'$1 સુધી ચૂકવેલ. નવીકરણ માટે DINEOS નો સંપર્ક કરો.'}],
   [/^Welcome, (.+)$/i,{hi:'स्वागत है, $1',gu:'સ્વાગત છે, $1'}],[/^(\d+) points?$/i,{hi:'$1 पॉइंट',gu:'$1 પોઇન્ટ'}]
  ];
  var lang='en';try{lang=localStorage.getItem(KEY)||'en'}catch(e){}if(!D[lang])lang='en';
  var orig=new WeakMap(),busy=false;
  var MM={},GL={hi:{},gu:{}},GM=0;
  function gloss(t){var L=GL[lang];if(!L)return null;var w=t.toLowerCase().replace(/[()&,\/+·-]/g,function(c){return ' '+c+' '}).split(/\s+/).filter(Boolean),o=[],i=0;
    while(i<w.length){var done=false;for(var n=Math.min(GM,w.length-i);n>=1;n--){var ph=w.slice(i,i+n).join(' ');if(L[ph]){o.push(L[ph]);i+=n;done=true;break}}
      if(done)continue;var x=w[i];if(/^[\d.:%₹]+$/.test(x)||/^[()&,\/+·-]$/.test(x)){o.push(x);i++;continue}return null}
    return o.join(' ').replace(/ ([,)\/·-]) ?/g,function(m,c){return c===','||c===')'?c+' ':c==='·'||c==='-'?' '+c+' ':c}).replace(/\( /g,'(').replace(/ \)/g,')').replace(/\s+/g,' ').trim()}
  function mtr(t){var k=t.toLowerCase(),m=MM[k];if(m){if(m[lang])return m[lang];var g=gloss(t);return g}
    var q=/^(.*?) \((.+)\)$/.exec(t);if(q){var a=MM[q[1].toLowerCase()],h1=a&&(a[lang]||gloss(q[1]));if(h1){var parts=q[2].split(', ').map(function(x){return (MM[x.toLowerCase()]&&MM[x.toLowerCase()][lang])||gloss(x)||x});return h1+' ('+parts.join(', ')+')'}}
    return null}
  function tr(s){if(lang==='en')return null;var t=s.trim();if(!t)return null;var mm=mtr(t);if(mm)return s.replace(t,mm);var h=D[lang][t.toLowerCase()];
    if(!h)for(var i=0;i<P.length;i++){var m=P[i][0].exec(t);if(m){h=P[i][1][lang].replace(/\$(\d)/g,function(_,n){var g=m[+n];if(g===undefined)return '';var gt=g.trim(),r=mtr(gt)||D[lang][gt.toLowerCase()];return r||g});break}}
    return h?s.replace(t,h):null}
  function node(n){
    if(n.nodeType===3){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)||p.closest&&p.closest('[data-notr],.rname'))return;
      var o=orig.get(n);if(o===undefined||(n.nodeValue!==o.out&&n.nodeValue!==o.src)){o={src:n.nodeValue,out:null};orig.set(n,o)}
      var r=lang==='en'?o.src:tr(o.src);if(r===null)r=o.src;o.out=r;if(n.nodeValue!==r)n.nodeValue=r;return}
    if(n.nodeType!==1)return;if(/^(SCRIPT|STYLE)$/.test(n.nodeName))return;
    ['placeholder','title','aria-label'].forEach(function(a){if(!n.hasAttribute(a))return;var k='__o'+a,v=n.getAttribute(a);if(n[k]===undefined||(v!==n[k].out&&v!==n[k].src))n[k]={src:v,out:v};var r=lang==='en'?n[k].src:tr(n[k].src);if(r===null)r=n[k].src;n[k].out=r;if(v!==r)n.setAttribute(a,r)});
    for(var c=n.firstChild;c;c=c.nextSibling)node(c)}
  function run(root){busy=true;try{node(root||document.body)}finally{busy=false}}
  var q=null;function sched(){if(q)return;q=setTimeout(function(){q=null;run()},60)}
  function start(){run();new MutationObserver(function(){if(!busy)sched()}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']})}
  function setLang(l){if(!D[l]&&l!=='en')return;lang=l;try{localStorage.setItem(KEY,l)}catch(e){}document.documentElement.lang=l;run();var s=document.querySelector('#lgsel');if(s)s.value=l}
  function widget(){var ex=document.querySelector('#lgsel');if(ex){var h=document.querySelector('.hd-r');if(h&&ex.parentNode!==h){ex.style.position='';ex.style.top=ex.style.right=ex.style.zIndex='';h.insertBefore(ex,h.firstChild)}return}var s=document.createElement('select');s.id='lgsel';s.setAttribute('aria-label','Language');s.setAttribute('data-notr','1');
    s.style.cssText='height:34px;border-radius:999px;border:1px solid var(--line2);background:var(--char);color:var(--tx);padding:0 10px;font:inherit;font-size:.8rem;flex:none;width:auto';
    LANGS.forEach(function(x){var o=document.createElement('option');o.value=x[0];o.textContent=x[1];s.appendChild(o)});s.value=lang;s.onchange=function(){setLang(s.value)};
    var host=document.querySelector('.hd-r'),th=document.querySelector('.thm');if(host)host.insertBefore(s,host.firstChild);else if(th&&th.classList.contains('fx')){s.style.cssText+=';position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:calc(max(10px,env(safe-area-inset-right,0px)) + 112px);z-index:60';document.body.appendChild(s)}else{s.style.cssText+=';position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:120px;z-index:60';document.body.appendChild(s)}}
  function init(){widget();start();setTimeout(widget,1300);setTimeout(widget,3500)}
  document.documentElement.lang=lang;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  function add(T2,P2,G2){(T2||[]).forEach(function(r){var k=r[0].toLowerCase();D.hi[k]=r[1];D.gu[k]=r[2]});(P2||[]).forEach(function(p){P.push(p)});
    (G2||[]).forEach(function(r){var k=r[0].toLowerCase();GL.hi[k]=r[1];GL.gu[k]=r[2];GM=Math.max(GM,k.split(' ').length)});if(document.body)sched()}
  function menu(list){MM={};(list||[]).forEach(function(x){if(!x||!x.n)return;var k=String(x.n).toLowerCase();MM[k]={hi:x.hi||'',gu:x.gu||''};if(x.d){var kd=String(x.d).toLowerCase();MM[kd]={hi:x.dhi||'',gu:x.dgu||''}}});sched()}
  window.DineosLang={set:setLang,get:function(){return lang},t:function(s){return tr(s)||s},add:add,menu:menu};
})();
