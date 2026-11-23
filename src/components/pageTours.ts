// Step-by-step page tours for every menu item. Each step highlights a real part of the page
// (`actions` = the buttons at the top right, `page` = the main content) and explains it in 3 languages.
import { t, type PageStepText } from "./walkthroughContent";

type P = PageStepText["points"];
const act = (title: PageStepText["title"], summary: PageStepText["summary"], points: P, tip?: PageStepText["tip"]): PageStepText => ({ target: "actions", title, summary, points, tip });
const pg = (title: PageStepText["title"], summary: PageStepText["summary"], points: P, tip?: PageStepText["tip"]): PageStepText => ({ target: "page", title, summary, points, tip });
const refresh = t("Refresh reloads the page with the latest data.", "Refresh తాజా డేటాతో పేజీని మళ్ళీ లోడ్ చేస్తుంది.", "Refresh ताज़ा डेटा के साथ पेज दोबारा लोड करता है।");

export const STAFF_PAGES: Record<string, PageStepText[]> = {
  dashboard: [
    act(t("Dashboard buttons", "డాష్‌బోర్డ్ బటన్లు", "डैशबोर्ड के बटन"), t("Buttons for this page are at the top right.", "ఈ పేజీ బటన్లు పైన కుడివైపు ఉంటాయి.", "इस पेज के बटन ऊपर दाईं ओर हैं।"), [refresh]),
    pg(t("Your numbers", "మీ సంఖ్యలు", "आपके आंकड़े"), t("The cards show how things stand right now.", "కార్డులు ప్రస్తుత పరిస్థితిని చూపిస్తాయి.", "कार्ड बताते हैं कि अभी स्थिति क्या है।"), [
      t("Each card is for one area, such as leads, partners, orders or warranty.", "ప్రతి కార్డ్ ఒక విభాగానికి సంబంధించినది: లీడ్స్, పార్ట్నర్లు, ఆర్డర్లు, వారంటీ మొదలైనవి.", "हर कार्ड एक क्षेत्र का है, जैसे लीड्स, पार्टनर, ऑर्डर या वारंटी।"),
      t("Tap a number or card to open that page already filtered.", "ఒక సంఖ్య లేదా కార్డ్ నొక్కితే ఆ పేజీ ఫిల్టర్ అయి తెరుచుకుంటుంది.", "किसी संख्या या कार्ड पर दबाएँ, वह पेज फ़िल्टर होकर खुलेगा।"),
      t("Telecallers: the reminder cards list calls due today and later. Tap one to see those leads.", "టెలికాలర్లు: రిమైండర్ కార్డులు ఈ రోజు, తర్వాత చేయాల్సిన కాల్స్ చూపిస్తాయి. నొక్కితే ఆ లీడ్స్ కనిపిస్తాయి.", "टेलीकॉलर: रिमाइंडर कार्ड आज और बाद के कॉल दिखाते हैं। दबाने पर वे लीड्स खुलती हैं।"),
    ]),
  ],
  timesheet: [
    act(t("Timesheet buttons", "టైమ్‌షీట్ బటన్లు", "टाइमशीट के बटन"), t("Move between days and reload the sheet from here.", "ఇక్కడినుండి రోజుల మధ్య మారవచ్చు, షీట్‌ను రిఫ్రెష్ చేయవచ్చు.", "यहाँ से दिन बदल सकते हैं और शीट रिफ्रेश कर सकते हैं।"), [
      t("The arrows go to the previous or next day. Tap the date to pick any day.", "బాణాలు ముందు లేదా తర్వాతి రోజుకు తీసుకెళ్తాయి. తేదీని నొక్కి ఏ రోజైనా ఎంచుకోండి.", "तीर पिछले या अगले दिन पर ले जाते हैं। तारीख दबाकर कोई भी दिन चुनें।"),
      t("Back to today returns to the current day.", "Back to today ఈ రోజుకు తిరిగి తీసుకెళ్తుంది.", "Back to today आज के दिन पर लौटाता है।"),
    ]),
    pg(t("Your day", "మీ రోజు", "आपका दिन"), t("Everything you did on the chosen day.", "ఎంచుకున్న రోజున మీరు చేసినదంతా.", "चुने हुए दिन आपने जो कुछ किया।"), [
      t("Calls made is filled in by itself from the calls you logged on Leads.", "Calls made అనేది మీరు Leads లో నమోదు చేసిన కాల్స్ నుండి ఆటోమేటిక్‌గా నిండుతుంది.", "Calls made अपने आप भर जाता है, Leads में दर्ज आपके कॉल से।"),
      t("Other work: tap Add other work, write what you did (for example team meeting) and the time it took. Tap the X on an entry to remove it.", "Other work: Add other work నొక్కి, ఏం చేశారో (ఉదా. టీమ్ మీటింగ్), ఎంత సమయం పట్టిందో రాయండి. ఎంట్రీని తొలగించడానికి దానిపై X నొక్కండి.", "Other work: Add other work दबाकर लिखें कि क्या किया (जैसे टीम मीटिंग) और कितना समय लगा। एंट्री हटाने के लिए उस पर X दबाएँ।"),
      t("Admins can use the team member box to look at one person or All team members.", "అడ్మిన్లు టీమ్ మెంబర్ బాక్స్‌తో ఒక వ్యక్తిని లేదా All team members ను చూడవచ్చు.", "एडमिन टीम मेंबर बॉक्स से एक व्यक्ति या All team members देख सकते हैं।"),
    ], t("Fill it in before you leave for the day.", "రోజు ముగించే ముందు దీన్ని నింపండి.", "दिन खत्म करने से पहले इसे भर दें।")),
  ],
  "field-work": [
    act(t("Field Work buttons", "ఫీల్డ్ వర్క్ బటన్లు", "फ़ील्ड वर्क के बटन"), t("Add a new place to visit, or reload.", "సందర్శించాల్సిన కొత్త ప్రదేశాన్ని చేర్చండి, లేదా రిఫ్రెష్ చేయండి.", "घूमने की नई जगह जोड़ें, या रिफ्रेश करें।"), [
      t("New prospect: a shop, garage or business you found. Fill in its name, place and mobile, then save.", "New prospect: మీరు కనుగొన్న షాపు, గ్యారేజీ లేదా వ్యాపారం. పేరు, ప్రదేశం, మొబైల్ నింపి సేవ్ చేయండి.", "New prospect: आपको मिली कोई दुकान, गैराज या व्यवसाय। नाम, जगह और मोबाइल भरकर सेव करें।"),
    ]),
    pg(t("Your prospects and visits", "మీ ప్రాస్పెక్ట్స్, సందర్శనలు", "आपके प्रॉस्पेक्ट और विज़िट"), t("The page is split into three lists.", "పేజీ మూడు జాబితాలుగా విభజించబడింది.", "पेज तीन सूचियों में बँटा है।"), [
      t("Follow up today: places you planned to visit again today. Start here.", "Follow up today: ఈ రోజు మళ్ళీ సందర్శించాలనుకున్న ప్రదేశాలు. ఇక్కడ మొదలుపెట్టండి.", "Follow up today: जहाँ आज दोबारा जाना तय है। यहीं से शुरू करें।"),
      t("My prospects: everyone you are working with. Use the search box for name, city or mobile, and the Map button to see them on a map.", "My prospects: మీరు పనిచేస్తున్న అందరూ. పేరు, నగరం, మొబైల్ కోసం సెర్చ్ బాక్స్, మ్యాప్‌లో చూడటానికి Map బటన్ వాడండి.", "My prospects: जिनके साथ आप काम कर रहे हैं। नाम, शहर, मोबाइल के लिए खोज बॉक्स और नक्शे के लिए Map बटन इस्तेमाल करें।"),
      t("Tap Visit when you reach a place. Add notes and photos, choose the result and set the next follow-up date.", "ఒక ప్రదేశానికి చేరగానే Visit నొక్కండి. నోట్లు, ఫోటోలు చేర్చి, ఫలితం ఎంచుకుని, తదుపరి ఫాలో-అప్ తేదీ పెట్టండి.", "किसी जगह पहुँचकर Visit दबाएँ। नोट और फ़ोटो जोड़ें, नतीजा चुनें और अगली फ़ॉलो-अप तारीख तय करें।"),
      t("Recent visits: your latest visits and whether the admin approved them.", "Recent visits: మీ తాజా సందర్శనలు, అడ్మిన్ ఆమోదించారో లేదో.", "Recent visits: आपकी हाल की विज़िट और क्या एडमिन ने उन्हें मंज़ूर किया।"),
    ]),
  ],
  field: [
    act(t("Field Sales buttons", "ఫీల్డ్ సేల్స్ బటన్లు", "फ़ील्ड सेल्स के बटन"), t("Choose the time period and download the visits.", "కాల వ్యవధిని ఎంచుకుని, సందర్శనలను డౌన్‌లోడ్ చేయండి.", "समय अवधि चुनें और विज़िट डाउनलोड करें।"), [
      t("Period changes the dates for every chart and list below.", "Period కింద ఉన్న ప్రతి చార్ట్, జాబితా తేదీలను మారుస్తుంది.", "Period नीचे के हर चार्ट और सूची की तारीखें बदलता है।"),
      t("The download icon exports the visits as a CSV file.", "డౌన్‌లోడ్ ఐకాన్ సందర్శనలను CSV ఫైల్‌గా ఎక్స్‌పోర్ట్ చేస్తుంది.", "डाउनलोड आइकन विज़िट को CSV फ़ाइल में एक्सपोर्ट करता है।"),
    ]),
    pg(t("Team performance", "టీమ్ పనితీరు", "टीम का प्रदर्शन"), t("Four parts, from the big picture to single visits.", "పెద్ద చిత్రం నుండి ఒక్కొక్క సందర్శన వరకు నాలుగు భాగాలు.", "बड़ी तस्वीर से लेकर एक-एक विज़िट तक चार हिस्से।"), [
      t("Dealer acquisition funnel: how many prospects reached each stage.", "Dealer acquisition funnel: ప్రతి దశకు ఎన్ని ప్రాస్పెక్ట్స్ చేరాయి.", "Dealer acquisition funnel: कितने प्रॉस्पेक्ट हर चरण तक पहुँचे।"),
      t("Executive performance: visits and results of each field executive.", "Executive performance: ప్రతి ఫీల్డ్ ఎగ్జిక్యూటివ్ సందర్శనలు, ఫలితాలు.", "Executive performance: हर फ़ील्ड एग्ज़िक्यूटिव की विज़िट और नतीजे।"),
      t("Location-wise outreach: which areas are being covered.", "Location-wise outreach: ఏ ప్రాంతాలు కవర్ అవుతున్నాయి.", "Location-wise outreach: कौन से इलाके कवर हो रहे हैं।"),
      t("Visit proof to review: open each visit, then tap Approve if genuine or Reject and write why.", "Visit proof to review: ప్రతి సందర్శనను తెరిచి, నిజమైతే Approve నొక్కండి, లేదంటే Reject చేసి కారణం రాయండి.", "Visit proof to review: हर विज़िट खोलें, सही हो तो Approve दबाएँ, वरना Reject करके कारण लिखें।"),
    ]),
  ],
  prospects: [
    act(t("Prospects buttons", "ప్రాస్పెక్ట్స్ బటన్లు", "प्रॉस्पेक्ट्स के बटन"), t("Add a prospect yourself or reload the list.", "ప్రాస్పెక్ట్‌ను మీరే చేర్చండి లేదా జాబితాను రిఫ్రెష్ చేయండి.", "प्रॉस्पेक्ट खुद जोड़ें या सूची रिफ्रेश करें।"), [
      t("Add prospect opens a form for the business name, place, mobile and the executive who looks after it.", "Add prospect వ్యాపారం పేరు, ప్రదేశం, మొబైల్, బాధ్యత వహించే ఎగ్జిక్యూటివ్ కోసం ఫారం తెరుస్తుంది.", "Add prospect व्यवसाय का नाम, जगह, मोबाइल और ज़िम्मेदार एग्ज़िक्यूटिव का फ़ॉर्म खोलता है।"),
    ]),
    pg(t("Find and manage prospects", "ప్రాస్పెక్ట్స్‌ను కనుగొనండి, నిర్వహించండి", "प्रॉस्पेक्ट खोजें और संभालें"), t("Search and filter, then open a prospect.", "వెతికి, ఫిల్టర్ చేసి, ప్రాస్పెక్ట్‌ను తెరవండి.", "खोजें, फ़िल्टर करें, फिर प्रॉस्पेक्ट खोलें।"), [
      t("Use the search box and the filters: All executives, All stages, All states, All types. Map shows them on a map.", "సెర్చ్ బాక్స్, ఫిల్టర్లు వాడండి: All executives, All stages, All states, All types. Map వాటిని మ్యాప్‌లో చూపిస్తుంది.", "खोज बॉक्स और फ़िल्टर इस्तेमाल करें: All executives, All stages, All states, All types। Map उन्हें नक्शे पर दिखाता है।"),
      t("Open a prospect to read every visit (Visits list). You can delete a wrong visit.", "ప్రాస్పెక్ట్‌ను తెరిచి ప్రతి సందర్శనను (Visits జాబితా) చదవండి. తప్పు సందర్శనను తొలగించవచ్చు.", "प्रॉस्पेक्ट खोलकर हर विज़िट (Visits सूची) पढ़ें। गलत विज़िट हटा सकते हैं।"),
      t("Convert to dealer / partner turns an agreed prospect into a real partner with a login.", "Convert to dealer / partner ఒప్పుకున్న ప్రాస్పెక్ట్‌ను లాగిన్‌తో నిజమైన పార్ట్నర్‌గా మారుస్తుంది.", "Convert to dealer / partner राज़ी हुए प्रॉस्पेक्ट को लॉगिन वाले असली पार्टनर में बदल देता है।"),
      t("Delete prospect removes one that is no longer relevant.", "Delete prospect అవసరం లేని దాన్ని తొలగిస్తుంది.", "Delete prospect जो काम का नहीं उसे हटाता है।"),
    ]),
  ],
  network: [
    act(t("Network buttons", "నెట్‌వర్క్ బటన్లు", "नेटवर्क के बटन"), t("Download the report from here.", "రిపోర్ట్‌ను ఇక్కడినుండి డౌన్‌లోడ్ చేయండి.", "रिपोर्ट यहाँ से डाउनलोड करें।"), [
      t("Export report saves this month's network numbers as a file.", "Export report ఈ నెల నెట్‌వర్క్ సంఖ్యలను ఫైల్‌గా సేవ్ చేస్తుంది.", "Export report इस महीने के नेटवर्क आंकड़े फ़ाइल में सेव करता है।"),
    ]),
    pg(t("How the network is doing", "నెట్‌వర్క్ ఎలా ఉంది", "नेटवर्क कैसा चल रहा है"), t("Four boxes for the current month.", "ప్రస్తుత నెలకు నాలుగు బాక్స్‌లు.", "मौजूदा महीने के लिए चार बॉक्स।"), [
      t("Monthly MOQ achievement: how much of the minimum order each partner has completed.", "Monthly MOQ achievement: ప్రతి పార్ట్నర్ కనీస ఆర్డర్‌లో ఎంత పూర్తి చేశారు.", "Monthly MOQ achievement: हर पार्टनर ने न्यूनतम ऑर्डर का कितना पूरा किया।"),
      t("Sales by partner and Sales by product: who and what is selling.", "Sales by partner, Sales by product: ఎవరు, ఏది అమ్ముడవుతోంది.", "Sales by partner और Sales by product: कौन और क्या बिक रहा है।"),
      t("Low stock: partners who are running out and may need to order.", "Low stock: స్టాక్ అయిపోతున్న, ఆర్డర్ చేయాల్సిన పార్ట్నర్లు.", "Low stock: वे पार्टनर जिनका स्टॉक खत्म हो रहा है और ऑर्डर करना पड़ सकता है।"),
    ]),
  ],
  partners: [
    act(t("Partners buttons", "పార్ట్నర్స్ బటన్లు", "पार्टनर्स के बटन"), t("Add a partner, download the list or reload it.", "పార్ట్నర్‌ను చేర్చండి, జాబితాను డౌన్‌లోడ్ చేయండి లేదా రిఫ్రెష్ చేయండి.", "पार्टनर जोड़ें, सूची डाउनलोड करें या रिफ्रेश करें।"), [
      t("Add partner: choose the type, fill in the business details and a unique seller code, then save.", "Add partner: రకం ఎంచుకుని, వ్యాపార వివరాలు, ప్రత్యేకమైన సెల్లర్ కోడ్ నింపి సేవ్ చేయండి.", "Add partner: प्रकार चुनें, व्यवसाय का विवरण और अलग सेलर कोड भरकर सेव करें।"),
      t("The download icon saves the list as a CSV file.", "డౌన్‌లోడ్ ఐకాన్ జాబితాను CSV ఫైల్‌గా సేవ్ చేస్తుంది.", "डाउनलोड आइकन सूची CSV फ़ाइल में सेव करता है।"),
    ]),
    pg(t("The partner list", "పార్ట్నర్ జాబితా", "पार्टनर की सूची"), t("Search, filter and open a partner.", "వెతకండి, ఫిల్టర్ చేయండి, పార్ట్నర్‌ను తెరవండి.", "खोजें, फ़िल्टर करें और पार्टनर खोलें।"), [
      t("Search by name, mobile, city or seller code. Filter by state and by Active or Inactive.", "పేరు, మొబైల్, నగరం లేదా సెల్లర్ కోడ్‌తో వెతకండి. రాష్ట్రం, Active లేదా Inactive ప్రకారం ఫిల్టర్ చేయండి.", "नाम, मोबाइल, शहर या सेलर कोड से खोजें। राज्य और Active या Inactive से फ़िल्टर करें।"),
      t("Open a partner to edit their details, create or reset their portal login, and choose what they are allowed to see (Allow or Deny).", "పార్ట్నర్‌ను తెరిచి వివరాలు సవరించండి, పోర్టల్ లాగిన్ సృష్టించండి లేదా రీసెట్ చేయండి, వారు ఏం చూడవచ్చో (Allow లేదా Deny) ఎంచుకోండి.", "पार्टनर खोलकर विवरण बदलें, पोर्टल लॉगिन बनाएँ या रीसेट करें, और तय करें कि वे क्या देख सकते हैं (Allow या Deny)।"),
      t("A temporary password is shown once after creating a login. Copy it and share it safely.", "లాగిన్ సృష్టించిన తర్వాత తాత్కాలిక పాస్‌వర్డ్ ఒక్కసారి చూపబడుతుంది. దాన్ని కాపీ చేసి సురక్షితంగా పంచుకోండి.", "लॉगिन बनाने के बाद अस्थायी पासवर्ड सिर्फ़ एक बार दिखता है। उसे कॉपी करके सुरक्षित तरीके से दें।"),
    ]),
  ],
  sales: [
    act(t("Sales buttons", "అమ్మకాల బటన్లు", "बिक्री के बटन"), t("Reload the sales.", "అమ్మకాలను రిఫ్రెష్ చేయండి.", "बिक्री रिफ्रेश करें।"), [refresh]),
    pg(t("All partner sales", "అన్ని పార్ట్నర్ అమ్మకాలు", "सभी पार्टनर की बिक्री"), t("Every kit sold, newest first.", "అమ్మిన ప్రతి కిట్, కొత్తవి ముందు.", "बिका हर किट, नया सबसे ऊपर।"), [
      t("The box at the top picks All partners or one partner.", "పైన ఉన్న బాక్స్ All partners లేదా ఒక పార్ట్నర్‌ను ఎంచుకుంటుంది.", "ऊपर का बॉक्स All partners या एक पार्टनर चुनता है।"),
      t("CSV downloads the list. Warranty card opens the customer's warranty for that sale.", "CSV జాబితాను డౌన్‌లోడ్ చేస్తుంది. Warranty card ఆ అమ్మకానికి కస్టమర్ వారంటీని తెరుస్తుంది.", "CSV सूची डाउनलोड करता है। Warranty card उस बिक्री की ग्राहक वारंटी खोलता है।"),
    ]),
  ],
  orders: [
    act(t("Orders buttons", "ఆర్డర్ల బటన్లు", "ऑर्डर के बटन"), t("Pick a partner and create an order for them.", "పార్ట్నర్‌ను ఎంచుకుని వారి తరపున ఆర్డర్ సృష్టించండి.", "पार्टनर चुनें और उनके लिए ऑर्डर बनाएँ।"), [
      t("Create opens New purchase order: pick a kit, type the quantity, tap Add another kit for more, then save.", "Create New purchase order తెరుస్తుంది: కిట్ ఎంచుకోండి, సంఖ్య టైప్ చేయండి, మరిన్ని కోసం Add another kit నొక్కండి, సేవ్ చేయండి.", "Create से New purchase order खुलता है: किट चुनें, मात्रा लिखें, और के लिए Add another kit दबाएँ, फिर सेव करें।"),
    ]),
    pg(t("Handle orders", "ఆర్డర్లను నిర్వహించండి", "ऑर्डर संभालें"), t("Every order is a card with its items and status.", "ప్రతి ఆర్డర్ ఒక కార్డ్, దాని వస్తువులు, స్టేటస్‌తో.", "हर ऑर्डर एक कार्ड है, उसके आइटम और स्टेटस के साथ।"), [
      t("All statuses filters the cards by stage.", "All statuses దశ ప్రకారం కార్డులను ఫిల్టర్ చేస్తుంది.", "All statuses चरण के हिसाब से कार्ड फ़िल्टर करता है।"),
      t("On a card choose the next status, write a note (optional) and tap Update. The partner sees it in their portal.", "కార్డ్‌లో తదుపరి స్టేటస్ ఎంచుకుని, నోట్ (ఐచ్ఛికం) రాసి Update నొక్కండి. పార్ట్నర్ తమ పోర్టల్‌లో చూస్తారు.", "कार्ड पर अगला स्टेटस चुनें, नोट (वैकल्पिक) लिखें और Update दबाएँ। पार्टनर अपने पोर्टल में देखेगा।"),
      t("Delete order removes a wrong order.", "Delete order తప్పు ఆర్డర్‌ను తొలగిస్తుంది.", "Delete order गलत ऑर्डर हटाता है।"),
    ]),
  ],
  "partner-settings": [
    act(t("Settings buttons", "సెట్టింగ్స్ బటన్లు", "सेटिंग्स के बटन"), t("Reload the settings.", "సెట్టింగ్స్‌ను రిఫ్రెష్ చేయండి.", "सेटिंग्स रिफ्रेश करें।"), [refresh]),
    pg(t("Rules for partners", "పార్ట్నర్ల నియమాలు", "पार्टनर के नियम"), t("Three parts, each changes how partners work.", "మూడు భాగాలు, ప్రతిదీ పార్ట్నర్ల పనిని మారుస్తుంది.", "तीन हिस्से, हर एक पार्टनर के काम का तरीका बदलता है।"), [
      t("Default permissions by category: for dealers, distributors and franchises choose Allow or Deny for each section.", "Default permissions by category: డీలర్లు, డిస్ట్రిబ్యూటర్లు, ఫ్రాంచైజీలకు ప్రతి విభాగానికి Allow లేదా Deny ఎంచుకోండి.", "Default permissions by category: डीलर, डिस्ट्रीब्यूटर और फ़्रैंचाइज़ी के लिए हर सेक्शन में Allow या Deny चुनें।"),
      t("Monthly MOQ and low-stock level: the smallest monthly order and the stock number at which a warning shows. Leave MOQ empty (No minimum) for none.", "Monthly MOQ and low-stock level: కనీస నెలవారీ ఆర్డర్, హెచ్చరిక చూపే స్టాక్ సంఖ్య. కనీసం వద్దనుకుంటే MOQ ఖాళీగా ఉంచండి (No minimum).", "Monthly MOQ and low-stock level: न्यूनतम मासिक ऑर्डर और वह स्टॉक संख्या जिस पर चेतावनी दिखे। न्यूनतम न चाहिए तो MOQ खाली रखें (No minimum)।"),
      t("Products: type a new product name and tap Add, or Delete one you no longer sell.", "Products: కొత్త ఉత్పత్తి పేరు టైప్ చేసి Add నొక్కండి, లేదా అమ్మని దాన్ని Delete చేయండి.", "Products: नया प्रोडक्ट नाम लिखकर Add दबाएँ, या जो नहीं बेचते उसे Delete करें।"),
    ], t("A partner's own permissions override these defaults.", "పార్ట్నర్ సొంత అనుమతులు ఈ డిఫాల్ట్‌లను మించి పనిచేస్తాయి.", "पार्टनर की अपनी अनुमतियाँ इन डिफ़ॉल्ट पर भारी पड़ती हैं।")),
  ],
  warranty: [
    pg(t("Find a warranty", "వారంటీని కనుగొనండి", "वारंटी खोजें"), t("Look up any customer's warranty and its claims.", "ఏ కస్టమర్ వారంటీనైనా, దాని క్లెయిమ్‌లనైనా వెతకండి.", "किसी भी ग्राहक की वारंटी और उसके क्लेम खोजें।"), [
      t("Type a warranty UID, customer name, phone or vehicle number in the search box.", "సెర్చ్ బాక్స్‌లో వారంటీ UID, కస్టమర్ పేరు, ఫోన్ లేదా వాహనం నంబర్ టైప్ చేయండి.", "खोज बॉक्स में वारंटी UID, ग्राहक का नाम, फ़ोन या वाहन नंबर लिखें।"),
      t("Open a result to see the valid-till date and any claims, and update a claim's status when you handle it.", "ఫలితాన్ని తెరిచి చెల్లుబాటు తేదీ, క్లెయిమ్‌లను చూసి, క్లెయిమ్ పరిష్కరించినప్పుడు దాని స్టేటస్ మార్చండి.", "नतीजा खोलकर वैधता की तारीख और क्लेम देखें, और क्लेम निपटाने पर उसका स्टेटस बदलें।"),
    ]),
  ],
  team: [
    pg(t("Manage your team", "మీ టీమ్‌ను నిర్వహించండి", "अपनी टीम संभालें"), t("Only the master account sees this page.", "ఈ పేజీ మాస్టర్ ఖాతాకు మాత్రమే కనిపిస్తుంది.", "यह पेज सिर्फ़ मास्टर अकाउंट को दिखता है।"), [
      t("Add a person with their email and choose a role: admin, telecaller or field executive.", "ఈమెయిల్‌తో వ్యక్తిని చేర్చి రోల్ ఎంచుకోండి: అడ్మిన్, టెలికాలర్ లేదా ఫీల్డ్ ఎగ్జిక్యూటివ్.", "ईमेल से व्यक्ति जोड़ें और रोल चुनें: एडमिन, टेलीकॉलर या फ़ील्ड एग्ज़िक्यूटिव।"),
      t("The role decides which menu items that person sees.", "రోల్ ఆ వ్యక్తికి ఏ మెనూ అంశాలు కనిపిస్తాయో నిర్ణయిస్తుంది.", "रोल तय करता है कि उस व्यक्ति को कौन से मेन्यू आइटम दिखेंगे।"),
      t("Remove a person to cut their access straight away.", "వారి యాక్సెస్‌ను వెంటనే ఆపడానికి వ్యక్తిని తొలగించండి.", "उनका एक्सेस तुरंत रोकने के लिए व्यक्ति को हटाएँ।"),
    ]),
  ],
};

export const PARTNER_PAGES: Record<string, PageStepText[]> = {
  dashboard: [
    pg(t("Your month at a glance", "మీ నెల ఒక్క చూపులో", "आपका महीना एक नज़र में"), t("All the main numbers in one place.", "ముఖ్యమైన సంఖ్యలన్నీ ఒకేచోట.", "सारे मुख्य आंकड़े एक जगह।"), [
      t("Tiles: kits sold, open orders, warranty registrations and stock in hand.", "టైల్స్: అమ్మిన కిట్లు, తెరిచి ఉన్న ఆర్డర్లు, వారంటీ నమోదులు, చేతిలో ఉన్న స్టాక్.", "टाइल: बिके किट, खुले ऑर्डर, वारंटी रजिस्ट्रेशन और हाथ में स्टॉक।"),
      t("The progress bar shows how much of your monthly minimum order is done. Use its button to place an order.", "ప్రోగ్రెస్ బార్ మీ నెలవారీ కనీస ఆర్డర్‌లో ఎంత పూర్తయిందో చూపిస్తుంది. ఆర్డర్ పెట్టడానికి దాని బటన్ వాడండి.", "प्रोग्रेस बार दिखाता है कि मासिक न्यूनतम ऑर्डर का कितना हो चुका। ऑर्डर देने के लिए उसका बटन इस्तेमाल करें।"),
      t("Low-stock warnings and recent orders are listed below.", "తక్కువ స్టాక్ హెచ్చరికలు, తాజా ఆర్డర్లు కింద జాబితాగా ఉంటాయి.", "कम स्टॉक की चेतावनी और हाल के ऑर्डर नीचे सूची में हैं।"),
    ]),
  ],
  sales: [
    pg(t("Record and see sales", "అమ్మకాలను నమోదు చేయండి, చూడండి", "बिक्री दर्ज करें और देखें"), t("Every kit you sold is listed here.", "మీరు అమ్మిన ప్రతి కిట్ ఇక్కడ ఉంటుంది.", "आपका बेचा हर किट यहाँ सूचीबद्ध है।"), [
      t("Record sale: pick the kit, fill in the customer name, mobile, vehicle number and invoice date, then save.", "Record sale: కిట్ ఎంచుకుని, కస్టమర్ పేరు, మొబైల్, వాహనం నంబర్, ఇన్వాయిస్ తేదీ నింపి సేవ్ చేయండి.", "Record sale: किट चुनें, ग्राहक का नाम, मोबाइल, वाहन नंबर और इन्वॉइस की तारीख भरकर सेव करें।"),
      t("Warranty card shows the customer's warranty for that sale. CSV downloads the list.", "Warranty card ఆ అమ్మకానికి కస్టమర్ వారంటీని చూపిస్తుంది. CSV జాబితాను డౌన్‌లోడ్ చేస్తుంది.", "Warranty card उस बिक्री की ग्राहक वारंटी दिखाता है। CSV सूची डाउनलोड करता है।"),
      t("Delete removes a sale entered by mistake.", "Delete పొరపాటున నమోదైన అమ్మకాన్ని తొలగిస్తుంది.", "Delete गलती से दर्ज बिक्री हटाता है।"),
    ]),
  ],
  stock: [
    pg(t("Your stock", "మీ స్టాక్", "आपका स्टॉक"), t("How many kits you hold, and every change.", "మీ దగ్గర ఎన్ని కిట్లు ఉన్నాయి, ప్రతి మార్పు.", "आपके पास कितने किट हैं और हर बदलाव।"), [
      t("The table shows the number of each kit in hand. Low ones are highlighted.", "పట్టిక ప్రతి కిట్ ఎన్ని ఉన్నాయో చూపిస్తుంది. తక్కువగా ఉన్నవి హైలైట్ అవుతాయి.", "तालिका हर किट की संख्या दिखाती है। कम वाले हाइलाइट होते हैं।"),
      t("Add opening stock or adjust: pick the Kit, choose Opening stock, Adjustment, Return or Remove, type Qty and a Note, then tap Add.", "Add opening stock or adjust: Kit ఎంచుకుని, Opening stock, Adjustment, Return లేదా Remove ఎంచుకుని, Qty, Note టైప్ చేసి Add నొక్కండి.", "Add opening stock or adjust: Kit चुनें, Opening stock, Adjustment, Return या Remove चुनें, Qty और Note लिखकर Add दबाएँ।"),
      t("Stock movement lists every addition and removal, so you can see where each kit went.", "Stock movement ప్రతి చేర్పు, తగ్గింపును చూపిస్తుంది, ప్రతి కిట్ ఎక్కడికి వెళ్ళిందో తెలుస్తుంది.", "Stock movement हर जोड़ और घटाव दिखाता है, ताकि पता चले हर किट कहाँ गया।"),
    ]),
  ],
  orders: [
    pg(t("Place and follow orders", "ఆర్డర్లు పెట్టండి, అనుసరించండి", "ऑर्डर दें और ट्रैक करें"), t("Your monthly minimum and every order in one page.", "మీ నెలవారీ కనీసం, ప్రతి ఆర్డర్ ఒకే పేజీలో.", "आपका मासिक न्यूनतम और हर ऑर्डर एक पेज पर।"), [
      t("The bar at the top shows how much of your monthly minimum order you have placed.", "పైన ఉన్న బార్ మీ నెలవారీ కనీస ఆర్డర్‌లో ఎంత పెట్టారో చూపిస్తుంది.", "ऊपर का बार दिखाता है कि मासिक न्यूनतम ऑर्डर का कितना आपने दिया है।"),
      t("New order: pick a kit, type Qty, tap Add another kit for more, then submit.", "New order: కిట్ ఎంచుకుని, Qty టైప్ చేసి, మరిన్నింటికి Add another kit నొక్కి, సమర్పించండి.", "New order: किट चुनें, Qty लिखें, और के लिए Add another kit दबाएँ, फिर सबमिट करें।"),
      t("All statuses filters your orders. Open an order to read the notes from Neoplatron.", "All statuses మీ ఆర్డర్లను ఫిల్టర్ చేస్తుంది. Neoplatron నోట్లు చదవడానికి ఆర్డర్‌ను తెరవండి.", "All statuses आपके ऑर्डर फ़िल्टर करता है। Neoplatron के नोट पढ़ने के लिए ऑर्डर खोलें।"),
    ]),
  ],
  warranty: [
    pg(t("Check and list warranties", "వారంటీలను తనిఖీ చేయండి, జాబితా చూడండి", "वारंटी जाँचें और सूची देखें"), t("Two tools on this page.", "ఈ పేజీలో రెండు సాధనాలు.", "इस पेज पर दो टूल हैं।"), [
      t("Check warranty: type a warranty UID or vehicle number. You see Active or Expired and the Valid till date.", "Check warranty: వారంటీ UID లేదా వాహనం నంబర్ టైప్ చేయండి. Active లేదా Expired, Valid till తేదీ కనిపిస్తాయి.", "Check warranty: वारंटी UID या वाहन नंबर लिखें। Active या Expired और Valid till तारीख दिखती है।"),
      t("The list below holds warranties made with your seller code. Search by customer, UID, vehicle or invoice.", "కింది జాబితాలో మీ సెల్లర్ కోడ్‌తో జరిగిన వారంటీలు ఉంటాయి. కస్టమర్, UID, వాహనం లేదా ఇన్వాయిస్‌తో వెతకండి.", "नीचे की सूची में आपके सेलर कोड से बनी वारंटी हैं। ग्राहक, UID, वाहन या इन्वॉइस से खोजें।"),
    ]),
  ],
  network: [
    pg(t("Your linked dealers", "మీకు అనుసంధానమైన డీలర్లు", "आपसे जुड़े डीलर"), t("See how each dealer or franchise under you is doing.", "మీ కింద ఉన్న ప్రతి డీలర్ లేదా ఫ్రాంచైజీ ఎలా ఉందో చూడండి.", "देखें कि आपके अंतर्गत हर डीलर या फ़्रैंचाइज़ी कैसा कर रहा है।"), [
      t("Each row shows their sales, orders and activity this month.", "ప్రతి వరుస ఈ నెల వారి అమ్మకాలు, ఆర్డర్లు, కార్యకలాపాలను చూపిస్తుంది.", "हर पंक्ति इस महीने की उनकी बिक्री, ऑर्डर और गतिविधि दिखाती है।"),
      t("Their warranty registrations also show in your own Warranty list.", "వారి వారంటీ నమోదులు మీ Warranty జాబితాలో కూడా కనిపిస్తాయి.", "उनकी वारंटी रजिस्ट्रेशन आपकी Warranty सूची में भी दिखती हैं।"),
    ]),
  ],
  profile: [
    pg(t("Your details", "మీ వివరాలు", "आपका विवरण"), t("Keep your business information correct.", "మీ వ్యాపార సమాచారాన్ని సరిగ్గా ఉంచండి.", "अपने व्यवसाय की जानकारी सही रखें।"), [
      t("Edit the contact person, phone and address, then save.", "సంప్రదింపు వ్యక్తి, ఫోన్, చిరునామా సవరించి సేవ్ చేయండి.", "संपर्क व्यक्ति, फ़ोन और पता बदलकर सेव करें।"),
      t("Your seller code is shown here. Tell customers to type it when they register a warranty.", "మీ సెల్లర్ కోడ్ ఇక్కడ ఉంది. వారంటీ నమోదు చేసేటప్పుడు దాన్ని టైప్ చేయమని కస్టమర్లకు చెప్పండి.", "आपका सेलर कोड यहाँ है। ग्राहकों से कहें कि वारंटी रजिस्टर करते समय इसे डालें।"),
    ]),
  ],
};
