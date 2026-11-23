// All guided-tour text, in English, Telugu and Hindi.
// `summary` says what a section is for, `points` explain what you can do there, `tip` is one hint.
export type Lang = "en" | "te" | "hi";
export type TL = Record<Lang, string>;
export const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
];
export const t = (en: string, te: string, hi: string): TL => ({ en, te, hi });
export const pick = (v: string | TL | undefined, lang: Lang): string => (v === undefined ? "" : typeof v === "string" ? v : v[lang] || v.en);

export type Guide = { title?: TL; summary: TL; points: TL[]; tip?: TL };

// Words used by the tour window itself.
export const UI = {
  of: t("of", "లో", "का"),
  skip: t("Skip", "దాటవేయి", "छोड़ें"),
  back: t("Back", "వెనుకకు", "पीछे"),
  next: t("Next", "తదుపరి", "आगे"),
  finish: t("Finish", "ముగించు", "समाप्त"),
  never: t("Don't show this again", "దీన్ని మళ్ళీ చూపించవద్దు", "इसे दोबारा न दिखाएँ"),
  tip: t("Tip: ", "సూచన: ", "सुझाव: "),
  language: t("Language", "భాష", "भाषा"),
  inMenu: t("On your phone, {t} is inside the menu.", "ఫోన్‌లో {t} మెనూ లోపల ఉంటుంది.", "फ़ोन पर {t} मेन्यू के अंदर होता है।"),
  thisPage: t("This page", "ఈ పేజీ", "यह पेज"),
  overview: t("Everything on this page", "ఈ పేజీలోని అన్నీ", "इस पेज पर सब कुछ"),
  overviewHint: t("Here is everything you can do on this page. Read it all at once, or go through it one step at a time.", "ఈ పేజీలో మీరు చేయగలిగినవన్నీ ఇక్కడ ఉన్నాయి. అన్నీ ఒకేసారి చదవండి, లేదా ఒక్కొక్కటిగా చూడండి.", "इस पेज पर आप जो कुछ कर सकते हैं वह सब यहाँ है। एक साथ पढ़ें, या एक-एक करके देखें।"),
  allItems: t("All menu items and their content", "అన్ని మెనూ అంశాలు, వాటి విషయాలు", "सभी मेन्यू आइटम और उनकी सामग्री"),
  allHint: t("Every menu item with everything inside it, in menu order.", "మెనూ క్రమంలో ప్రతి అంశం, దానిలోని అన్నీ.", "मेन्यू के क्रम में हर आइटम और उसके अंदर की सारी जानकारी।"),
  backToPage: t("Back", "వెనుకకు", "वापस"),
  okay: t("Okay", "సరే", "ठीक है"),
  byeTitle: t("Open the guided tour anytime", "గైడెడ్ టూర్‌ను ఎప్పుడైనా తెరవండి", "गाइडेड टूर कभी भी खोलें"),
  byeSummary: t(
    "Okay! You can open the guided tour whenever you find any difficulty in the menu. The menu bar and the Guided tour button are highlighted here.",
    "సరే! మెనూలో మీకు ఎప్పుడైనా ఇబ్బంది అనిపిస్తే గైడెడ్ టూర్‌ను తెరవవచ్చు. మెనూ బార్, గైడెడ్ టూర్ బటన్ ఇక్కడ హైలైట్ చేయబడ్డాయి.",
    "ठीक है! मेन्यू में जब भी कोई कठिनाई हो, आप गाइडेड टूर खोल सकते हैं। मेन्यू बार और गाइडेड टूर बटन यहाँ हाइलाइट किए गए हैं।",
  ),
  byePoint1: t("On a computer, the Guided tour button is in the left menu bar.", "కంప్యూటర్‌లో గైడెడ్ టూర్ బటన్ ఎడమవైపు మెనూ బార్‌లో ఉంటుంది.", "कंप्यूटर पर गाइडेड टूर बटन बाईं ओर मेन्यू बार में है।"),
  byePoint2: t("On a phone, tap the menu button (three lines) at the top right, then Guided tour.", "ఫోన్‌లో పైన కుడివైపు మెనూ బటన్ (మూడు గీతలు) నొక్కి, ఆపై Guided tour నొక్కండి.", "फ़ोन पर ऊपर दाईं ओर मेन्यू बटन (तीन लाइन) दबाएँ, फिर Guided tour।"),
  stepByStep: t("Step by step", "ఒక్కొక్కటిగా", "एक-एक करके"),
  wholeMenu: t("Tour the whole menu", "మొత్తం మెనూ టూర్", "पूरे मेन्यू का टूर"),
};

export const CONTROL_TEXT: Record<"welcome" | "actions" | "more" | "account" | "tour" | "signout" | "done", Guide> = {
  welcome: {
    title: t("Welcome to your {p} portal", "మీ {p} పోర్టల్‌కు స్వాగతం", "आपके {p} पोर्टल में आपका स्वागत है"),
    summary: t(
      "This short tour goes through every section and button you will use, one at a time. Each one is highlighted on the screen while it is explained.",
      "ఈ చిన్న పర్యటన మీరు వాడే ప్రతి విభాగాన్ని, ప్రతి బటన్‌ను ఒక్కొక్కటిగా వివరిస్తుంది. వివరిస్తున్నప్పుడు అది స్క్రీన్‌పై వెలుగుతో చూపబడుతుంది.",
      "यह छोटा टूर आपके इस्तेमाल के हर सेक्शन और बटन को एक-एक करके समझाता है। समझाते समय वह स्क्रीन पर हाइलाइट होता है।",
    ),
    points: [
      t("Tap Next and Back to move through it, or use the arrow keys on a keyboard.", "ముందుకు వెళ్ళడానికి Next, వెనక్కి రావడానికి Back నొక్కండి. కీబోర్డ్‌లో బాణం కీలు కూడా వాడవచ్చు.", "आगे-पीछे जाने के लिए Next और Back दबाएँ, या कीबोर्ड के ऐरो कीज़ इस्तेमाल करें।"),
      t("You can change the language (English, Telugu, Hindi) at the top of this box at any time.", "ఈ బాక్స్ పైభాగంలో ఎప్పుడైనా భాష (ఇంగ్లీష్, తెలుగు, హిందీ) మార్చవచ్చు.", "इस बॉक्स के ऊपर से कभी भी भाषा (अंग्रेज़ी, तेलुगु, हिन्दी) बदल सकते हैं।"),
      t("Tap Skip at any time to leave. Nothing in your account changes.", "ఎప్పుడైనా Skip నొక్కి బయటకు రావచ్చు. మీ ఖాతాలో ఏమీ మారదు.", "कभी भी Skip दबाकर बाहर आ सकते हैं। आपके अकाउंट में कुछ नहीं बदलता।"),
    ],
  },
  actions: {
    title: t("Page buttons", "పేజీ బటన్లు", "पेज के बटन"),
    summary: t("Buttons for the page you are on sit at the top right, next to the page title.", "మీరు ఉన్న పేజీకి సంబంధించిన బటన్లు పేజీ శీర్షిక పక్కన పైన కుడివైపు ఉంటాయి.", "जिस पेज पर आप हैं उसके बटन पेज के शीर्षक के पास ऊपर दाईं ओर होते हैं।"),
    points: [
      t("They change from page to page: refresh, export, add new, filters and so on.", "అవి పేజీని బట్టి మారతాయి: రిఫ్రెష్, ఎక్స్‌పోర్ట్, కొత్తది చేర్చడం, ఫిల్టర్లు మొదలైనవి.", "ये पेज के हिसाब से बदलते हैं: रिफ्रेश, एक्सपोर्ट, नया जोड़ना, फ़िल्टर आदि।"),
      t("On a computer, hover over a button to see what it does.", "కంప్యూటర్‌లో బటన్ మీద మౌస్ ఉంచితే అది ఏం చేస్తుందో కనిపిస్తుంది.", "कंप्यूटर पर बटन पर माउस रखें, पता चल जाएगा कि वह क्या करता है।"),
    ],
  },
  more: {
    title: t("Menu", "మెనూ", "मेन्यू"),
    summary: t("On a phone, the menu button (three lines) at the top right opens every section of the portal.", "ఫోన్‌లో పైన కుడివైపు ఉన్న మెనూ బటన్ (మూడు గీతలు) పోర్టల్‌లోని అన్ని విభాగాలను తెరుస్తుంది.", "फ़ोन पर ऊपर दाईं ओर का मेन्यू बटन (तीन लाइन) पोर्टल के सभी सेक्शन खोलता है।"),
    points: [
      t("Tap it to see all sections, plus Guided tour and Sign out.", "దీన్ని నొక్కితే అన్ని విభాగాలు, గైడెడ్ టూర్, సైన్ అవుట్ కనిపిస్తాయి.", "इसे दबाने पर सभी सेक्शन, गाइडेड टूर और साइन आउट दिखते हैं।"),
      t("Tap a section to go there. The menu closes by itself.", "ఒక విభాగాన్ని నొక్కితే అక్కడికి వెళ్తారు. మెనూ దానంతటే మూసుకుంటుంది.", "किसी सेक्शन पर दबाएँ, वहाँ पहुँच जाएँगे। मेन्यू अपने आप बंद हो जाता है।"),
    ],
    tip: t("On a computer the same sections are always visible in the sidebar on the left.", "కంప్యూటర్‌లో ఇవే విభాగాలు ఎడమవైపు సైడ్‌బార్‌లో ఎప్పుడూ కనిపిస్తాయి.", "कंप्यूटर पर यही सेक्शन हमेशा बाईं ओर साइडबार में दिखते हैं।"),
  },
  account: {
    title: t("Your account", "మీ ఖాతా", "आपका अकाउंट"),
    summary: t("Shows who is signed in: your email, and your role or business name.", "ఎవరు సైన్ ఇన్ అయ్యారో చూపిస్తుంది: మీ ఈమెయిల్, మీ పాత్ర లేదా వ్యాపారం పేరు.", "दिखाता है कि कौन साइन इन है: आपका ईमेल और आपकी भूमिका या व्यवसाय का नाम।"),
    points: [
      t("Your role decides which sections you see in the menu.", "మీ పాత్ర (రోల్) ఆధారంగా మెనూలో మీకు ఏ విభాగాలు కనిపిస్తాయో నిర్ణయమవుతుంది.", "आपकी भूमिका (रोल) तय करती है कि मेन्यू में आपको कौन से सेक्शन दिखेंगे।"),
      t("If a section you expect is missing, ask an admin to check your role or permissions.", "మీకు కావలసిన విభాగం కనిపించకపోతే, అడ్మిన్‌ను మీ రోల్ లేదా అనుమతులు చూడమని అడగండి.", "अगर कोई सेक्शन नहीं दिख रहा, तो एडमिन से अपना रोल या अनुमतियाँ जाँचने को कहें।"),
    ],
  },
  tour: {
    title: t("Guided tour", "గైడెడ్ టూర్", "गाइडेड टूर"),
    summary: t("Opens this tour again whenever you need a refresher.", "మీకు మళ్ళీ గుర్తు చేసుకోవాలనిపించినప్పుడు ఈ టూర్‌ను మళ్ళీ తెరుస్తుంది.", "जब भी दोबारा देखना हो, यह टूर फिर से खोल देता है।"),
    points: [
      t("It always stays in the menu.", "ఇది ఎల్లప్పుడూ మెనూలో ఉంటుంది.", "यह हमेशा मेन्यू में रहता है।"),
      t("Open it on any page to get that page's own step-by-step tour.", "ఏ పేజీలోనైనా తెరిస్తే ఆ పేజీకి సంబంధించిన దశలవారీ టూర్ వస్తుంది.", "किसी भी पेज पर खोलें तो उस पेज का अपना स्टेप-बाय-स्टेप टूर मिलता है।"),
    ],
  },
  signout: {
    title: t("Sign out", "సైన్ అవుట్", "साइन आउट"),
    summary: t("Signs you out of the portal on this device.", "ఈ పరికరంలో పోర్టల్ నుండి మిమ్మల్ని సైన్ అవుట్ చేస్తుంది.", "इस डिवाइस पर पोर्टल से आपको साइन आउट कर देता है।"),
    points: [
      t("Always sign out on shared or public computers.", "షేర్ చేసిన లేదా పబ్లిక్ కంప్యూటర్లలో ఎల్లప్పుడూ సైన్ అవుట్ చేయండి.", "साझा या सार्वजनिक कंप्यूटर पर हमेशा साइन आउट करें।"),
      t("You will need your email and password to sign in again.", "మళ్ళీ సైన్ ఇన్ చేయడానికి మీ ఈమెయిల్, పాస్‌వర్డ్ కావాలి.", "दोबारा साइन इन करने के लिए ईमेल और पासवर्ड चाहिए होगा।"),
    ],
  },
  done: {
    title: t("You're all set", "అంతా సిద్ధం", "आप तैयार हैं"),
    summary: t(
      "That covers everything in your portal. Pick any section from the menu to get started, and open Guided tour again whenever you want to go through it once more.",
      "మీ పోర్టల్‌లోని అన్నీ ఇక్కడితో పూర్తయ్యాయి. మెనూ నుండి ఏదైనా విభాగాన్ని ఎంచుకుని మొదలుపెట్టండి. మళ్ళీ చూడాలంటే గైడెడ్ టూర్‌ను తెరవండి.",
      "आपके पोर्टल की सारी जानकारी यहीं पूरी होती है। मेन्यू से कोई भी सेक्शन चुनकर शुरू करें, और दोबारा देखना हो तो गाइडेड टूर खोलें।",
    ),
    points: [],
  },
};

// Walkthrough text for each admin / team menu section, keyed by the last part of its URL.
export const STAFF_GUIDE: Record<string, Guide> = {
  dashboard: {
    title: t("Dashboard", "డాష్‌బోర్డ్ (Dashboard)", "डैशबोर्ड (Dashboard)"),
    summary: t(
      "Your home page. It shows the numbers that matter for the sections you have access to, so you can see how things stand without opening each page.",
      "ఇది మీ హోమ్ పేజీ. మీకు అనుమతి ఉన్న విభాగాల ముఖ్యమైన సంఖ్యలు ఇక్కడ కనిపిస్తాయి, ప్రతి పేజీ తెరవకుండానే పరిస్థితి తెలుస్తుంది.",
      "यह आपका होम पेज है। जिन सेक्शन का आपको एक्सेस है उनके ज़रूरी आंकड़े यहाँ दिखते हैं, ताकि हर पेज खोले बिना स्थिति पता चले।",
    ),
    points: [
      t("Admins and masters see a business overview, then a card for each area: leads, field sales, partners, orders, warranty and team.", "అడ్మిన్లకు, మాస్టర్‌కు వ్యాపార అవలోకనం కనిపిస్తుంది, ఆ తర్వాత ప్రతి విభాగానికి ఒక కార్డ్: లీడ్స్, ఫీల్డ్ సేల్స్, పార్ట్నర్లు, ఆర్డర్లు, వారంటీ, టీమ్.", "एडमिन और मास्टर को बिज़नेस का सार दिखता है, फिर हर क्षेत्र का एक कार्ड: लीड्स, फ़ील्ड सेल्स, पार्टनर, ऑर्डर, वारंटी और टीम।"),
      t("Telecallers see today's and upcoming follow-up reminders, and all their leads grouped by status.", "టెలికాలర్లకు ఈ రోజు, రాబోయే ఫాలో-అప్ రిమైండర్లు, వారి లీడ్స్ అన్నీ స్టేటస్ వారీగా కనిపిస్తాయి.", "टेलीकॉलर को आज और आने वाले फ़ॉलो-अप रिमाइंडर, और उनकी सभी लीड्स स्टेटस के अनुसार दिखती हैं।"),
      t("Every tile is clickable. Tap one to open the matching page, already filtered to those records.", "ప్రతి టైల్ నొక్కవచ్చు. నొక్కితే సంబంధిత పేజీ ఆ రికార్డులకే ఫిల్టర్ అయి తెరుచుకుంటుంది.", "हर टाइल दबा सकते हैं। दबाने पर संबंधित पेज उन्हीं रिकॉर्ड के फ़िल्टर के साथ खुलता है।"),
    ],
    tip: t("Start your day here, then open the tile with the biggest number.", "రోజును ఇక్కడ మొదలుపెట్టి, పెద్ద సంఖ్య ఉన్న టైల్‌ను తెరవండి.", "दिन की शुरुआत यहीं से करें, फिर सबसे बड़े नंबर वाला टाइल खोलें।"),
  },
  leads: {
    title: t("Leads", "లీడ్స్ (Leads)", "लीड्स (Leads)"),
    summary: t(
      "Every enquiry that comes in from the website, phone calls and imported lists. This is where follow-ups happen. The next steps of this tour show every control on this page.",
      "వెబ్‌సైట్, ఫోన్ కాల్స్, ఇంపోర్ట్ చేసిన జాబితాల నుండి వచ్చే ప్రతి విచారణ ఇక్కడ ఉంటుంది. ఫాలో-అప్‌లు ఇక్కడే జరుగుతాయి. ఈ టూర్ తదుపరి దశలు ఈ పేజీలోని ప్రతి కంట్రోల్‌ను చూపిస్తాయి.",
      "वेबसाइट, फ़ोन कॉल और इम्पोर्ट की गई सूचियों से आई हर पूछताछ यहाँ है। फ़ॉलो-अप यहीं होते हैं। इस टूर के अगले स्टेप इस पेज का हर कंट्रोल दिखाते हैं।",
    ),
    points: [
      t("Search by name or phone, and filter by status, city or reminder date to find the people you need to call.", "పేరు లేదా ఫోన్ నంబర్‌తో వెతకండి; స్టేటస్, నగరం లేదా రిమైండర్ తేదీతో ఫిల్టర్ చేసి ఎవరికి కాల్ చేయాలో కనుగొనండి.", "नाम या फ़ोन से खोजें, और स्टेटस, शहर या रिमाइंडर तारीख से फ़िल्टर करके देखें किसे कॉल करना है।"),
      t("Open a lead to log a call, write a note, set the next follow-up date and change the status.", "లీడ్‌ను తెరిచి కాల్ నమోదు చేయండి, నోట్ రాయండి, తదుపరి ఫాలో-అప్ తేదీ పెట్టండి, స్టేటస్ మార్చండి.", "लीड खोलकर कॉल दर्ज करें, नोट लिखें, अगली फ़ॉलो-अप तारीख तय करें और स्टेटस बदलें।"),
    ],
    tip: t("Always set a next follow-up date after a call. That is what makes the lead reappear on time.", "కాల్ తర్వాత ఎల్లప్పుడూ తదుపరి ఫాలో-అప్ తేదీ పెట్టండి. అప్పుడే లీడ్ సరైన సమయానికి మళ్ళీ కనిపిస్తుంది.", "कॉल के बाद हमेशा अगली फ़ॉलो-अप तारीख डालें। तभी लीड सही समय पर दोबारा दिखेगी।"),
  },
  timesheet: {
    title: t("Timesheet", "టైమ్‌షీట్ (Timesheet)", "टाइमशीट (Timesheet)"),
    summary: t("A daily log of the work you did, used for tracking hours.", "మీరు చేసిన పని రోజువారీ రికార్డు; పని గంటలను లెక్కించడానికి వాడతారు.", "आपने जो काम किया उसका रोज़ का रिकॉर्ड, जिससे घंटे गिने जाते हैं।"),
    points: [
      t("Add an entry with the date, start and end time and a short description of the work.", "తేదీ, ప్రారంభ-ముగింపు సమయం, పని గురించి చిన్న వివరణతో ఎంట్రీ చేర్చండి.", "तारीख, शुरू और खत्म होने का समय और काम का छोटा विवरण डालकर एंट्री जोड़ें।"),
      t("You can edit or delete your own entries if you made a mistake.", "పొరపాటు జరిగితే మీ ఎంట్రీలను మార్చవచ్చు లేదా తొలగించవచ్చు.", "गलती हो जाए तो अपनी एंट्री बदल या हटा सकते हैं।"),
      t("Admins can see the whole team's hours.", "అడ్మిన్లు మొత్తం టీమ్ గంటలను చూడగలరు.", "एडमिन पूरी टीम के घंटे देख सकते हैं।"),
    ],
    tip: t("Fill it in at the end of each day while you still remember the details.", "వివరాలు గుర్తుండగానే ప్రతి రోజు చివర్లో నింపండి.", "विवरण याद रहते हुए हर दिन के अंत में भर दें।"),
  },
  "field-work": {
    title: t("Field Work", "ఫీల్డ్ వర్క్ (Field Work)", "फ़ील्ड वर्क (Field Work)"),
    summary: t("Your field visits: where you went, what happened and when to go back.", "మీ ఫీల్డ్ సందర్శనలు: ఎక్కడికి వెళ్ళారు, ఏం జరిగింది, మళ్ళీ ఎప్పుడు వెళ్ళాలి.", "आपकी फ़ील्ड विज़िट: कहाँ गए, क्या हुआ और दोबारा कब जाना है।"),
    points: [
      t("Check in when you reach a prospect's location so the visit is recorded with the time and place.", "ప్రాస్పెక్ట్ ఉన్న చోటికి చేరగానే చెక్-ఇన్ చేయండి; సమయం, స్థలంతో సందర్శన నమోదవుతుంది.", "प्रॉस्पेक्ट की जगह पहुँचते ही चेक-इन करें, ताकि विज़िट समय और स्थान के साथ दर्ज हो।"),
      t("Add notes and photos, then record the outcome of the visit.", "నోట్లు, ఫోటోలు చేర్చి, సందర్శన ఫలితాన్ని నమోదు చేయండి.", "नोट और फ़ोटो जोड़ें, फिर विज़िट का नतीजा दर्ज करें।"),
      t("Set a next follow-up date. The visit will appear again when it is due.", "తదుపరి ఫాలో-అప్ తేదీ పెట్టండి. సమయం వచ్చినప్పుడు సందర్శన మళ్ళీ కనిపిస్తుంది.", "अगली फ़ॉलो-अप तारीख तय करें। समय आने पर विज़िट फिर दिखेगी।"),
      t("Visits wait for an admin to verify them. If one is rejected, the admin's note explains why.", "సందర్శనలను అడ్మిన్ ధృవీకరించే వరకు వేచి ఉంటాయి. తిరస్కరిస్తే, కారణం అడ్మిన్ నోట్‌లో ఉంటుంది.", "विज़िट एडमिन के सत्यापन का इंतज़ार करती हैं। अस्वीकार हो तो कारण एडमिन के नोट में होता है।"),
    ],
    tip: t("Add clear notes. They help whoever verifies the visit.", "స్పష్టమైన నోట్లు రాయండి. ధృవీకరించే వారికి సహాయపడతాయి.", "साफ़ नोट लिखें। विज़िट सत्यापित करने वाले को इससे मदद मिलती है।"),
  },
  field: {
    title: t("Field Sales", "ఫీల్డ్ సేల్స్ (Field Sales)", "फ़ील्ड सेल्स (Field Sales)"),
    summary: t("Field sales activity across the whole team, for checking and approving visits.", "మొత్తం టీమ్ ఫీల్డ్ సేల్స్ కార్యకలాపాలు; సందర్శనలను పరిశీలించి ఆమోదించడానికి.", "पूरी टीम की फ़ील्ड सेल्स गतिविधि, विज़िट जाँचने और मंज़ूर करने के लिए।"),
    points: [
      t("Pick a date range to see the visits each field executive made.", "తేదీ పరిధిని ఎంచుకుని ప్రతి ఫీల్డ్ ఎగ్జిక్యూటివ్ చేసిన సందర్శనలను చూడండి.", "तारीख की सीमा चुनकर देखें कि हर फ़ील्ड एग्ज़िक्यूटिव ने कौन सी विज़िट कीं।"),
      t("Open a visit to read its notes and details.", "సందర్శనను తెరిచి దాని నోట్లు, వివరాలు చదవండి.", "विज़िट खोलकर उसके नोट और विवरण पढ़ें।"),
      t("Verify a visit if it is genuine, or reject it with a note so the executive knows what to fix.", "సందర్శన నిజమైతే ధృవీకరించండి, లేదంటే ఏం సరిచేయాలో తెలిసేలా నోట్‌తో తిరస్కరించండి.", "विज़िट सही हो तो सत्यापित करें, वरना नोट के साथ अस्वीकार करें ताकि एग्ज़िक्यूटिव को पता चले क्या सुधारना है।"),
    ],
    tip: t("Clear the 'waiting for approval' visits regularly so the team's numbers stay accurate.", "'ఆమోదం కోసం వేచి ఉన్న' సందర్శనలను తరచూ క్లియర్ చేయండి, అప్పుడే టీమ్ సంఖ్యలు సరిగ్గా ఉంటాయి.", "'मंज़ूरी के इंतज़ार' वाली विज़िट नियमित रूप से निपटाएँ ताकि टीम के आंकड़े सही रहें।"),
  },
  prospects: {
    title: t("Prospects", "ప్రాస్పెక్ట్స్ (Prospects)", "प्रॉस्पेक्ट्स (Prospects)"),
    summary: t("Shops, garages and businesses we are approaching to become partners.", "పార్ట్నర్లుగా చేర్చుకోవడానికి మేం సంప్రదిస్తున్న షాపులు, గ్యారేజీలు, వ్యాపారాలు.", "वे दुकानें, गैराज और व्यवसाय जिन्हें हम पार्टनर बनाने के लिए संपर्क कर रहे हैं।"),
    points: [
      t("Each prospect shows its current status, the number of visits made and the next follow-up date.", "ప్రతి ప్రాస్పెక్ట్ ప్రస్తుత స్టేటస్, చేసిన సందర్శనల సంఖ్య, తదుపరి ఫాలో-అప్ తేదీని చూపిస్తుంది.", "हर प्रॉस्पेक्ट का मौजूदा स्टेटस, की गई विज़िट की संख्या और अगली फ़ॉलो-अप तारीख दिखती है।"),
      t("Open a prospect to read its full visit history, with notes and dates.", "ప్రాస్పెక్ట్‌ను తెరిచి నోట్లు, తేదీలతో పూర్తి సందర్శన చరిత్రను చదవండి.", "प्रॉस्पेक्ट खोलकर नोट और तारीखों के साथ पूरा विज़िट इतिहास पढ़ें।"),
      t("You can remove a prospect that is no longer relevant.", "అవసరం లేని ప్రాస్పెక్ట్‌ను తొలగించవచ్చు.", "जो प्रॉस्पेक्ट अब काम का नहीं उसे हटा सकते हैं।"),
    ],
    tip: t("A prospect that agrees to partner should be added under Dealers & Partners.", "పార్ట్నర్ కావడానికి ఒప్పుకున్న ప్రాస్పెక్ట్‌ను డీలర్స్ & పార్ట్నర్స్‌లో చేర్చండి.", "जो प्रॉस्पेक्ट पार्टनर बनने को राज़ी हो उसे Dealers & Partners में जोड़ें।"),
  },
  network: {
    title: t("Partner Network", "పార్ట్నర్ నెట్‌వర్క్ (Partner Network)", "पार्टनर नेटवर्क (Partner Network)"),
    summary: t("A map of how your dealers, distributors and franchises are connected.", "మీ డీలర్లు, డిస్ట్రిబ్యూటర్లు, ఫ్రాంచైజీలు ఎలా అనుసంధానమై ఉన్నారో చూపే చిత్రం.", "आपके डीलर, डिस्ट्रीब्यूटर और फ़्रैंचाइज़ी आपस में कैसे जुड़े हैं, इसका नक्शा।"),
    points: [
      t("See which dealers and franchises are linked to which distributor.", "ఏ డీలర్లు, ఫ్రాంచైజీలు ఏ డిస్ట్రిబ్యూటర్‌కు అనుసంధానమై ఉన్నాయో చూడండి.", "देखें कि कौन से डीलर और फ़्रैंचाइज़ी किस डिस्ट्रीब्यूटर से जुड़े हैं।"),
      t("Spot partners that are not linked to anyone yet, so they can be assigned.", "ఇంకా ఎవరికీ అనుసంధానం కాని పార్ట్నర్లను గుర్తించి, వారిని కేటాయించండి.", "जो पार्टनर अभी किसी से नहीं जुड़े उन्हें पहचानें, ताकि उन्हें जोड़ा जा सके।"),
    ],
  },
  partners: {
    title: t("Dealers & Partners", "డీలర్స్ & పార్ట్నర్స్ (Dealers & Partners)", "डीलर्स और पार्टनर्स (Dealers & Partners)"),
    summary: t("All dealers, distributors and franchises, with their login and seller code.", "అన్ని డీలర్లు, డిస్ట్రిబ్యూటర్లు, ఫ్రాంచైజీలు, వారి లాగిన్, సెల్లర్ కోడ్‌తో సహా.", "सभी डीलर, डिस्ट्रीब्यूटर और फ़्रैंचाइज़ी, उनके लॉगिन और सेलर कोड के साथ।"),
    points: [
      t("Add a partner: set their type, area and seller code, and give them portal access.", "పార్ట్నర్‌ను చేర్చండి: వారి రకం, ప్రాంతం, సెల్లర్ కోడ్ నిర్ణయించి, పోర్టల్ యాక్సెస్ ఇవ్వండి.", "पार्टनर जोड़ें: उनका प्रकार, क्षेत्र और सेलर कोड तय करें और पोर्टल एक्सेस दें।"),
      t("Open a partner to see their sales, orders, stock and warranty registrations in one place.", "పార్ట్నర్‌ను తెరిచి వారి అమ్మకాలు, ఆర్డర్లు, స్టాక్, వారంటీ నమోదులను ఒకేచోట చూడండి.", "पार्टनर खोलकर उनकी बिक्री, ऑर्डर, स्टॉक और वारंटी रजिस्ट्रेशन एक जगह देखें।"),
      t("Mark a partner inactive to stop their access. Nothing is deleted, and you can turn them back on.", "యాక్సెస్ ఆపడానికి పార్ట్నర్‌ను ఇన్‌యాక్టివ్ చేయండి. ఏదీ తొలగించబడదు, మళ్ళీ ఆన్ చేయవచ్చు.", "एक्सेस रोकने के लिए पार्टनर को इनएक्टिव करें। कुछ हटता नहीं, दोबारा चालू कर सकते हैं।"),
      t("The seller code is what customers type when they register a warranty, so it links the sale to the right partner.", "కస్టమర్లు వారంటీ నమోదు చేసేటప్పుడు సెల్లర్ కోడ్ టైప్ చేస్తారు; దాంతో అమ్మకం సరైన పార్ట్నర్‌కు అనుసంధానమవుతుంది.", "ग्राहक वारंटी रजिस्टर करते समय सेलर कोड डालते हैं, इसी से बिक्री सही पार्टनर से जुड़ती है।"),
    ],
    tip: t("Each seller code must be unique, because customers type it in.", "ప్రతి సెల్లర్ కోడ్ ప్రత్యేకంగా ఉండాలి, ఎందుకంటే కస్టమర్లు దాన్ని టైప్ చేస్తారు.", "हर सेलर कोड अलग होना चाहिए, क्योंकि ग्राहक उसे टाइप करते हैं।"),
  },
  sales: {
    title: t("Sales", "అమ్మకాలు (Sales)", "बिक्री (Sales)"),
    summary: t("Every kit sold through partners, whether entered by hand or created from a customer's warranty registration.", "పార్ట్నర్ల ద్వారా అమ్మిన ప్రతి కిట్: చేత్తో నమోదు చేసినా, కస్టమర్ వారంటీ నమోదు నుండి వచ్చినా.", "पार्टनर के ज़रिए बिका हर किट, चाहे हाथ से दर्ज किया हो या ग्राहक की वारंटी रजिस्ट्रेशन से बना हो।"),
    points: [
      t("Choose one partner, or view all partners together.", "ఒక పార్ట్నర్‌ను ఎంచుకోండి, లేదా అందరినీ కలిపి చూడండి.", "एक पार्टनर चुनें, या सभी को साथ देखें।"),
      t("Use Export to download it as a CSV file for accounts and reports.", "అకౌంట్లు, రిపోర్టుల కోసం Export తో CSV ఫైల్‌గా డౌన్‌లోడ్ చేయండి.", "अकाउंट और रिपोर्ट के लिए Export से CSV फ़ाइल डाउनलोड करें।"),
    ],
  },
  orders: {
    title: t("Purchase Orders", "కొనుగోలు ఆర్డర్లు (Purchase Orders)", "खरीद ऑर्डर (Purchase Orders)"),
    summary: t("Purchase orders that partners place with Neoplatron.", "పార్ట్నర్లు Neoplatron కు పెట్టే కొనుగోలు ఆర్డర్లు.", "पार्टनर द्वारा Neoplatron को दिए गए खरीद ऑर्डर।"),
    points: [
      t("Open an order to see what was requested.", "ఆర్డర్‌ను తెరిచి ఏం అడిగారో చూడండి.", "ऑर्डर खोलकर देखें कि क्या माँगा गया है।"),
      t("Move it forward through submitted, received, processing, dispatched and delivered.", "దాన్ని సమర్పించబడింది, అందింది, ప్రాసెసింగ్, పంపబడింది, డెలివరీ అయింది అనే దశల ద్వారా ముందుకు తీసుకెళ్ళండి.", "इसे submitted, received, processing, dispatched और delivered चरणों से आगे बढ़ाएँ।"),
      t("Add a note with each change. It is logged, and the partner can follow it from their own portal.", "ప్రతి మార్పుతో ఒక నోట్ చేర్చండి. అది నమోదవుతుంది, పార్ట్నర్ తమ పోర్టల్‌లో చూడగలరు.", "हर बदलाव के साथ नोट जोड़ें। वह दर्ज होता है और पार्टनर अपने पोर्टल में देख सकता है।"),
    ],
    tip: t("Update the status as soon as something happens so partners are not left guessing.", "ఏదైనా జరిగిన వెంటనే స్టేటస్ మార్చండి, పార్ట్నర్లు అయోమయంలో ఉండకుండా.", "कुछ होते ही स्टेटस अपडेट करें ताकि पार्टनर को अंदाज़ा न लगाना पड़े।"),
  },
  "partner-settings": {
    title: t("Partner Settings", "పార్ట్నర్ సెట్టింగ్స్ (Partner Settings)", "पार्टनर सेटिंग्स (Partner Settings)"),
    summary: t("The rules that apply to each type of partner.", "ప్రతి రకం పార్ట్నర్‌కు వర్తించే నియమాలు.", "हर प्रकार के पार्टनर पर लागू होने वाले नियम।"),
    points: [
      t("Choose which sections dealers, distributors and franchises can open in their portal.", "డీలర్లు, డిస్ట్రిబ్యూటర్లు, ఫ్రాంచైజీలు తమ పోర్టల్‌లో ఏ విభాగాలు తెరవగలరో ఎంచుకోండి.", "चुनें कि डीलर, डिस्ट्रीब्यूटर और फ़्रैंचाइज़ी अपने पोर्टल में कौन से सेक्शन खोल सकते हैं।"),
      t("Set the default monthly minimum order and the low-stock warning level.", "డిఫాల్ట్ నెలవారీ కనీస ఆర్డర్, తక్కువ స్టాక్ హెచ్చరిక స్థాయిని పెట్టండి.", "डिफ़ॉल्ट मासिक न्यूनतम ऑर्डर और कम स्टॉक की चेतावनी का स्तर तय करें।"),
      t("Individual partners can be given different permissions from their own page. Those override these defaults.", "వ్యక్తిగత పార్ట్నర్లకు వారి పేజీ నుండి వేరే అనుమతులు ఇవ్వవచ్చు. అవి ఈ డిఫాల్ట్‌లను మించి పనిచేస్తాయి.", "अलग-अलग पार्टनर को उनके अपने पेज से अलग अनुमतियाँ दी जा सकती हैं। वे इन डिफ़ॉल्ट पर भारी पड़ती हैं।"),
    ],
  },
  warranty: {
    title: t("Warranty", "వారంటీ (Warranty)", "वारंटी (Warranty)"),
    summary: t("Warranty registrations and claims from customers.", "కస్టమర్ల వారంటీ నమోదులు, క్లెయిమ్‌లు.", "ग्राहकों की वारंटी रजिस्ट्रेशन और क्लेम।"),
    points: [
      t("Search a registration by warranty UID, customer name, phone number or vehicle number.", "వారంటీ UID, కస్టమర్ పేరు, ఫోన్ నంబర్ లేదా వాహనం నంబర్‌తో నమోదును వెతకండి.", "वारंटी UID, ग्राहक का नाम, फ़ोन नंबर या वाहन नंबर से रजिस्ट्रेशन खोजें।"),
      t("Open one to see its details and valid-till date.", "దాన్ని తెరిచి వివరాలు, చెల్లుబాటు తేదీ చూడండి.", "उसे खोलकर विवरण और वैधता की तारीख देखें।"),
      t("Review claims and update their status as they are handled.", "క్లెయిమ్‌లను సమీక్షించి, పరిష్కరిస్తున్న కొద్దీ స్టేటస్ మార్చండి.", "क्लेम की समीक्षा करें और निपटाते समय उनका स्टेटस अपडेट करें।"),
    ],
  },
  team: {
    title: t("Team & Roles", "టీమ్ & రోల్స్ (Team & Roles)", "टीम और रोल (Team & Roles)"),
    summary: t("Who can sign in to the admin and team portals, and what each person can do.", "అడ్మిన్, టీమ్ పోర్టల్‌లకు ఎవరు సైన్ ఇన్ చేయవచ్చు, ప్రతి ఒక్కరు ఏం చేయగలరు.", "एडमिन और टीम पोर्टल में कौन साइन इन कर सकता है और हर व्यक्ति क्या कर सकता है।"),
    points: [
      t("Add a person by email and choose their role: admin, telecaller or field executive.", "ఈమెయిల్‌తో వ్యక్తిని చేర్చి, వారి రోల్ ఎంచుకోండి: అడ్మిన్, టెలికాలర్ లేదా ఫీల్డ్ ఎగ్జిక్యూటివ్.", "ईमेल से व्यक्ति जोड़ें और रोल चुनें: एडमिन, टेलीकॉलर या फ़ील्ड एग्ज़िक्यूटिव।"),
      t("The role decides which sections that person sees in the menu.", "రోల్ ఆధారంగా ఆ వ్యక్తికి మెనూలో ఏ విభాగాలు కనిపిస్తాయో నిర్ణయమవుతుంది.", "रोल तय करता है कि उस व्यक्ति को मेन्यू में कौन से सेक्शन दिखेंगे।"),
      t("Revoke access at any time. Only the master account can open this page.", "ఎప్పుడైనా యాక్సెస్ రద్దు చేయవచ్చు. ఈ పేజీని మాస్టర్ ఖాతా మాత్రమే తెరవగలదు.", "कभी भी एक्सेस रद्द कर सकते हैं। यह पेज सिर्फ़ मास्टर अकाउंट खोल सकता है।"),
    ],
    tip: t("Give people the lowest role that lets them do their job.", "పని చేయడానికి సరిపడే అతి తక్కువ రోల్‌నే ఇవ్వండి.", "लोगों को उतना ही छोटा रोल दें जितने से उनका काम चल जाए।"),
  },
};

// Walkthrough text for each partner portal section.
export const PARTNER_GUIDE: Record<string, Guide> = {
  dashboard: {
    title: t("Dashboard", "డాష్‌బోర్డ్ (Dashboard)", "डैशबोर्ड (Dashboard)"),
    summary: t("Your home page. It shows how your month is going at a glance.", "ఇది మీ హోమ్ పేజీ. మీ నెల ఎలా సాగుతోందో ఒక్క చూపులో తెలుస్తుంది.", "यह आपका होम पेज है। एक नज़र में दिखता है कि आपका महीना कैसा चल रहा है।"),
    points: [
      t("Kits sold this month, open orders, warranty registrations and kits currently in stock.", "ఈ నెల అమ్మిన కిట్లు, తెరిచి ఉన్న ఆర్డర్లు, వారంటీ నమోదులు, ప్రస్తుతం స్టాక్‌లో ఉన్న కిట్లు.", "इस महीने बिके किट, खुले ऑर्डर, वारंटी रजिस्ट्रेशन और अभी स्टॉक में मौजूद किट।"),
      t("Your monthly minimum order and how much of it you have completed, with a shortcut to place an order.", "మీ నెలవారీ కనీస ఆర్డర్, దానిలో ఎంత పూర్తయిందో, ఆర్డర్ పెట్టడానికి షార్ట్‌కట్‌తో.", "आपका मासिक न्यूनतम ऑर्डर और उसमें से कितना पूरा हुआ, साथ में ऑर्डर देने का शॉर्टकट।"),
      t("Low-stock warnings, and your most recent orders with their status.", "తక్కువ స్టాక్ హెచ్చరికలు, తాజా ఆర్డర్లు వాటి స్టేటస్‌తో.", "कम स्टॉक की चेतावनी और आपके हाल के ऑर्डर उनके स्टेटस के साथ।"),
    ],
    tip: t("If a low-stock warning appears, place an order from here before you run out.", "తక్కువ స్టాక్ హెచ్చరిక కనిపిస్తే, అయిపోకముందే ఇక్కడినుండి ఆర్డర్ పెట్టండి.", "कम स्टॉक की चेतावनी दिखे तो खत्म होने से पहले यहीं से ऑर्डर दें।"),
  },
  sales: {
    title: t("Sales", "అమ్మకాలు (Sales)", "बिक्री (Sales)"),
    summary: t("The kits you have sold to customers.", "మీరు కస్టమర్లకు అమ్మిన కిట్లు.", "आपने ग्राहकों को जो किट बेचे।"),
    points: [
      t("Record a sale with the customer, product, quantity and invoice.", "కస్టమర్, ఉత్పత్తి, పరిమాణం, ఇన్వాయిస్‌తో అమ్మకాన్ని నమోదు చేయండి.", "ग्राहक, प्रोडक्ट, मात्रा और इन्वॉइस के साथ बिक्री दर्ज करें।"),
      t("When a customer registers a warranty using your seller code, that sale appears here automatically.", "కస్టమర్ మీ సెల్లర్ కోడ్‌తో వారంటీ నమోదు చేస్తే, ఆ అమ్మకం ఇక్కడ ఆటోమేటిక్‌గా కనిపిస్తుంది.", "जब ग्राहक आपके सेलर कोड से वारंटी रजिस्टर करता है, वह बिक्री यहाँ अपने आप दिखती है।"),
      t("Use Export to download the list as a CSV file.", "Export తో జాబితాను CSV ఫైల్‌గా డౌన్‌లోడ్ చేయండి.", "Export से सूची CSV फ़ाइल में डाउनलोड करें।"),
    ],
    tip: t("Record each sale on the day it happens so your stock count stays correct.", "మీ స్టాక్ లెక్క సరిగ్గా ఉండేలా ప్రతి అమ్మకాన్ని అదే రోజు నమోదు చేయండి.", "हर बिक्री उसी दिन दर्ज करें ताकि आपका स्टॉक सही रहे।"),
  },
  stock: {
    title: t("Stock", "స్టాక్ (Stock)", "स्टॉक (Stock)"),
    summary: t("The kits you currently hold.", "ప్రస్తుతం మీ దగ్గర ఉన్న కిట్లు.", "अभी आपके पास मौजूद किट।"),
    points: [
      t("See the number in hand for each product.", "ప్రతి ఉత్పత్తికి చేతిలో ఎన్ని ఉన్నాయో చూడండి.", "हर प्रोडक्ट के कितने हाथ में हैं, देखें।"),
      t("Products at or below your low-stock level are highlighted so you can reorder in time.", "తక్కువ స్టాక్ స్థాయికి లేదా అంతకంటే తక్కువకు వచ్చిన ఉత్పత్తులు హైలైట్ అవుతాయి, సమయానికి మళ్ళీ ఆర్డర్ చేయవచ్చు.", "कम स्टॉक के स्तर पर या उससे नीचे के प्रोडक्ट हाइलाइट होते हैं ताकि समय पर दोबारा ऑर्डर कर सकें।"),
    ],
  },
  orders: {
    title: t("Orders", "ఆర్డర్లు (Orders)", "ऑर्डर (Orders)"),
    summary: t("Purchase orders you place with Neoplatron.", "మీరు Neoplatron కు పెట్టే కొనుగోలు ఆర్డర్లు.", "आप Neoplatron को जो खरीद ऑर्डर देते हैं।"),
    points: [
      t("Place a new order for the kits you need.", "మీకు కావలసిన కిట్ల కోసం కొత్త ఆర్డర్ పెట్టండి.", "ज़रूरत के किट के लिए नया ऑर्डर दें।"),
      t("Follow each order from submitted through processing and dispatched to delivered.", "ప్రతి ఆర్డర్‌ను సమర్పణ నుండి ప్రాసెసింగ్, పంపకం, డెలివరీ వరకు అనుసరించండి.", "हर ऑर्डर को submitted से processing, dispatched और delivered तक ट्रैक करें।"),
      t("Your monthly minimum order is tracked on this page.", "మీ నెలవారీ కనీస ఆర్డర్ ఈ పేజీలో లెక్కించబడుతుంది.", "आपका मासिक न्यूनतम ऑर्डर इसी पेज पर ट्रैक होता है।"),
    ],
    tip: t("Open an order to read the notes Neoplatron adds at each stage.", "ఆర్డర్‌ను తెరిచి ప్రతి దశలో Neoplatron చేర్చిన నోట్లు చదవండి.", "ऑर्डर खोलकर हर चरण पर Neoplatron के जोड़े नोट पढ़ें।"),
  },
  warranty: {
    title: t("Warranty", "వారంటీ (Warranty)", "वारंटी (Warranty)"),
    summary: t("Warranty registrations made with your seller code, and a quick way to check any warranty.", "మీ సెల్లర్ కోడ్‌తో జరిగిన వారంటీ నమోదులు, ఏ వారంటీనైనా త్వరగా తనిఖీ చేసే మార్గం.", "आपके सेलर कोड से हुई वारंटी रजिस्ट्रेशन, और किसी भी वारंटी को जल्दी जाँचने का तरीका।"),
    points: [
      t("The installations list shows each customer's warranty. You can search it.", "ఇన్‌స్టాలేషన్ల జాబితా ప్రతి కస్టమర్ వారంటీని చూపిస్తుంది. దాన్ని వెతకవచ్చు.", "इंस्टॉलेशन सूची हर ग्राहक की वारंटी दिखाती है। इसमें खोज सकते हैं।"),
      t("To check a warranty, enter its UID or the vehicle number. Warranties from your own sales show full details.", "వారంటీ తనిఖీ చేయడానికి దాని UID లేదా వాహనం నంబర్ ఇవ్వండి. మీ సొంత అమ్మకాల వారంటీలకు పూర్తి వివరాలు కనిపిస్తాయి.", "वारंटी जाँचने के लिए उसका UID या वाहन नंबर डालें। आपकी अपनी बिक्री की वारंटी का पूरा विवरण दिखता है।"),
      t("For warranties sold by others you only see whether it is Active or Expired, and the valid-till date.", "ఇతరులు అమ్మిన వారంటీలకు Active లేదా Expired అనేది, చెల్లుబాటు తేదీ మాత్రమే కనిపిస్తాయి.", "दूसरों की बेची वारंटी में सिर्फ़ Active या Expired और वैधता की तारीख दिखती है।"),
    ],
    tip: t("Use the check when a customer comes in with a claim and you need to confirm cover.", "కస్టమర్ క్లెయిమ్‌తో వచ్చి, వారంటీ ఉందో లేదో నిర్ధారించాల్సినప్పుడు ఈ తనిఖీ వాడండి.", "ग्राहक क्लेम लेकर आए और कवर की पुष्टि करनी हो तब यह जाँच इस्तेमाल करें।"),
  },
  network: {
    title: t("My Dealers", "నా డీలర్లు (My Dealers)", "मेरे डीलर (My Dealers)"),
    summary: t("The dealers and franchises linked to you.", "మీకు అనుసంధానమైన డీలర్లు, ఫ్రాంచైజీలు.", "आपसे जुड़े डीलर और फ़्रैंचाइज़ी।"),
    points: [
      t("See each linked partner's sales, orders and activity.", "అనుసంధానమైన ప్రతి పార్ట్నర్ అమ్మకాలు, ఆర్డర్లు, కార్యకలాపాలు చూడండి.", "जुड़े हर पार्टनर की बिक्री, ऑर्डर और गतिविधि देखें।"),
      t("Their warranty registrations also appear in your own warranty list.", "వారి వారంటీ నమోదులు మీ సొంత వారంటీ జాబితాలో కూడా కనిపిస్తాయి.", "उनकी वारंटी रजिस्ट्रेशन आपकी अपनी वारंटी सूची में भी दिखती हैं।"),
    ],
  },
  profile: {
    title: t("Profile", "ప్రొఫైల్ (Profile)", "प्रोफ़ाइल (Profile)"),
    summary: t("Your business details and login.", "మీ వ్యాపార వివరాలు, లాగిన్.", "आपके व्यवसाय का विवरण और लॉगिन।"),
    points: [
      t("Update your contact person, phone number and address.", "మీ సంప్రదింపు వ్యక్తి, ఫోన్ నంబర్, చిరునామా నవీకరించండి.", "अपना संपर्क व्यक्ति, फ़ोन नंबर और पता अपडेट करें।"),
      t("Your seller code is shown here. Customers type it in when they register a warranty.", "మీ సెల్లర్ కోడ్ ఇక్కడ కనిపిస్తుంది. కస్టమర్లు వారంటీ నమోదు చేసేటప్పుడు దీన్ని టైప్ చేస్తారు.", "आपका सेलर कोड यहाँ दिखता है। ग्राहक वारंटी रजिस्टर करते समय इसे डालते हैं।"),
      t("Keep your phone number and address current.", "మీ ఫోన్ నంబర్, చిరునామా ఎప్పటికప్పుడు తాజాగా ఉంచండి.", "अपना फ़ोन नंबर और पता हमेशा ताज़ा रखें।"),
    ],
    tip: t("Share your seller code with customers at the time of sale.", "అమ్మే సమయంలోనే మీ సెల్లర్ కోడ్‌ను కస్టమర్లకు చెప్పండి.", "बिक्री के समय ही ग्राहकों को अपना सेलर कोड बताएँ।"),
  },
};

// Step-by-step tour of the controls on a page. `target` matches a data-tour attribute in that page.
export type PageStepText = Guide & { target: string; fallback?: string };

export const LEADS_STEPS: PageStepText[] = [
  {
    target: "lead-refresh",
    title: t("Refresh", "రిఫ్రెష్ (Refresh)", "रिफ्रेश (Refresh)"),
    summary: t("Reloads the list to show the newest enquiries and changes made by others.", "కొత్త విచారణలను, ఇతరులు చేసిన మార్పులను చూపడానికి జాబితాను మళ్ళీ లోడ్ చేస్తుంది.", "नई पूछताछ और दूसरों के किए बदलाव दिखाने के लिए सूची दोबारा लोड करता है।"),
    points: [t("The icon spins while it loads.", "లోడ్ అవుతున్నప్పుడు ఐకాన్ తిరుగుతుంది.", "लोड होते समय आइकन घूमता है।")],
  },
  {
    target: "lead-export",
    title: t("Export", "ఎక్స్‌పోర్ట్ (Export)", "एक्सपोर्ट (Export)"),
    summary: t("Downloads the leads you are currently seeing as a CSV file you can open in Excel.", "ప్రస్తుతం మీకు కనిపిస్తున్న లీడ్స్‌ను Excel లో తెరవగల CSV ఫైల్‌గా డౌన్‌లోడ్ చేస్తుంది.", "इस समय दिख रही लीड्स को CSV फ़ाइल में डाउनलोड करता है जिसे Excel में खोल सकते हैं।"),
    points: [
      t("Only the leads that match your filters are exported.", "మీ ఫిల్టర్లకు సరిపోయే లీడ్స్ మాత్రమే ఎక్స్‌పోర్ట్ అవుతాయి.", "सिर्फ़ आपके फ़िल्टर से मेल खाती लीड्स एक्सपोर्ट होती हैं।"),
      t("Telecallers do not see this button.", "టెలికాలర్లకు ఈ బటన్ కనిపించదు.", "टेलीकॉलर को यह बटन नहीं दिखता।"),
    ],
  },
  {
    target: "lead-import",
    title: t("Import sheet", "ఇంపోర్ట్ షీట్ (Import sheet)", "इम्पोर्ट शीट (Import sheet)"),
    summary: t("Adds many leads at once from a Google Sheet or CSV file.", "Google Sheet లేదా CSV ఫైల్ నుండి ఒకేసారి చాలా లీడ్స్‌ను చేరుస్తుంది.", "Google Sheet या CSV फ़ाइल से एक साथ कई लीड्स जोड़ता है।"),
    points: [t("Only the master account sees this button.", "ఈ బటన్ మాస్టర్ ఖాతాకు మాత్రమే కనిపిస్తుంది.", "यह बटन सिर्फ़ मास्टर अकाउंट को दिखता है।")],
  },
  {
    target: "lead-add",
    title: t("Add enquiry", "ఎంక్వైరీ చేర్చు (Add enquiry)", "पूछताछ जोड़ें (Add enquiry)"),
    summary: t("Adds one new lead by hand, for example someone who called or walked in.", "ఒక కొత్త లీడ్‌ను చేత్తో చేరుస్తుంది, ఉదా. ఫోన్ చేసిన లేదా నేరుగా వచ్చిన వ్యక్తి.", "एक नई लीड हाथ से जोड़ता है, जैसे फ़ोन करने वाला या सीधे आया व्यक्ति।"),
    points: [
      t("Name and mobile number are required. City, state, vehicle and notes are optional.", "పేరు, మొబైల్ నంబర్ తప్పనిసరి. నగరం, రాష్ట్రం, వాహనం, నోట్లు ఐచ్ఛికం.", "नाम और मोबाइल नंबर ज़रूरी हैं। शहर, राज्य, वाहन और नोट वैकल्पिक हैं।"),
    ],
  },
  {
    target: "lead-types",
    title: t("Enquiry type", "ఎంక్వైరీ రకం (Enquiry type)", "पूछताछ का प्रकार (Enquiry type)"),
    summary: t("Switch between all enquiries and one kind: installation, franchise or distribution.", "అన్ని విచారణలు, లేదా ఒక రకం: ఇన్‌స్టాలేషన్, ఫ్రాంచైజీ, డిస్ట్రిబ్యూషన్ మధ్య మారండి.", "सभी पूछताछ या एक प्रकार (इंस्टॉलेशन, फ़्रैंचाइज़ी, डिस्ट्रीब्यूशन) के बीच बदलें।"),
    points: [
      t("The number on each tab is how many leads of that kind there are.", "ప్రతి ట్యాబ్‌పై ఉన్న సంఖ్య ఆ రకం లీడ్స్ ఎన్ని ఉన్నాయో చూపిస్తుంది.", "हर टैब पर लिखी संख्या बताती है कि उस प्रकार की कितनी लीड्स हैं।"),
      t("Installation leads are customers who want the kit fitted. Franchise and distribution leads are people who want to become partners.", "ఇన్‌స్టాలేషన్ లీడ్స్ అంటే కిట్ అమర్చుకోవాలనుకునే కస్టమర్లు. ఫ్రాంచైజీ, డిస్ట్రిబ్యూషన్ లీడ్స్ అంటే పార్ట్నర్ కావాలనుకునే వారు.", "इंस्टॉलेशन लीड्स वे ग्राहक हैं जो किट लगवाना चाहते हैं। फ़्रैंचाइज़ी और डिस्ट्रीब्यूशन लीड्स वे हैं जो पार्टनर बनना चाहते हैं।"),
    ],
  },
  {
    target: "lead-search",
    title: t("Search", "వెతుకు (Search)", "खोज (Search)"),
    summary: t("Type a name, mobile number, vehicle or city to find a lead straight away.", "లీడ్‌ను వెంటనే కనుగొనడానికి పేరు, మొబైల్ నంబర్, వాహనం లేదా నగరం టైప్ చేయండి.", "लीड तुरंत ढूँढने के लिए नाम, मोबाइल नंबर, वाहन या शहर टाइप करें।"),
    points: [t("Tap the X inside the box to clear your search.", "సెర్చ్‌ను తొలగించడానికి బాక్స్ లోపల X నొక్కండి.", "खोज हटाने के लिए बॉक्स के अंदर X दबाएँ।")],
  },
  {
    target: "lead-status",
    title: t("Show me: status and follow-up", "చూపించు: స్టేటస్, ఫాలో-అప్ (Show me)", "दिखाएँ: स्टेटस और फ़ॉलो-अप (Show me)"),
    summary: t("One tap shows only the leads in that status, such as New, Interested or Installed.", "ఒక్క నొక్కుతో New, Interested, Installed వంటి ఆ స్టేటస్‌లోని లీడ్స్ మాత్రమే కనిపిస్తాయి.", "एक दबाव में सिर्फ़ उस स्टेटस की लीड्स दिखती हैं, जैसे New, Interested या Installed।"),
    points: [
      t("Overdue means the follow-up date has passed and the lead still needs a call.", "Overdue అంటే ఫాలో-అప్ తేదీ దాటిపోయింది, ఇంకా కాల్ చేయాలి.", "Overdue का मतलब है फ़ॉलो-अप की तारीख निकल गई और कॉल अभी बाकी है।"),
      t("Due today means the follow-up is planned for today.", "Due today అంటే ఫాలో-అప్ ఈ రోజు కోసం ప్లాన్ చేయబడింది.", "Due today का मतलब है फ़ॉलो-अप आज के लिए तय है।"),
      t("Tap the same button again to turn it off.", "ఆఫ్ చేయడానికి అదే బటన్‌ను మళ్ళీ నొక్కండి.", "बंद करने के लिए वही बटन फिर दबाएँ।"),
    ],
    tip: t("Start each day with Overdue, then Due today.", "ప్రతి రోజు Overdue తో మొదలుపెట్టి, తర్వాత Due today చూడండి.", "हर दिन Overdue से शुरू करें, फिर Due today देखें।"),
  },
  {
    target: "lead-filters",
    fallback: "lead-filters-btn",
    title: t("More filters", "మరిన్ని ఫిల్టర్లు (More filters)", "और फ़िल्टर (More filters)"),
    summary: t("Narrow the list by state, vehicle type, engine size and follow-up, change the sort order, or pick an enquiry date range.", "రాష్ట్రం, వాహనం రకం, ఇంజిన్ పరిమాణం, ఫాలో-అప్ ప్రకారం జాబితాను తగ్గించండి, క్రమం మార్చండి, లేదా విచారణ తేదీ పరిధిని ఎంచుకోండి.", "राज्य, वाहन के प्रकार, इंजन साइज़ और फ़ॉलो-अप से सूची छोटी करें, क्रम बदलें, या पूछताछ की तारीख सीमा चुनें।"),
    points: [
      t("On a phone, tap the Filters button next to search to show or hide these.", "ఫోన్‌లో, సెర్చ్ పక్కన ఉన్న Filters బటన్ నొక్కి వీటిని చూపవచ్చు లేదా దాచవచ్చు.", "फ़ोन पर सर्च के पास का Filters बटन दबाकर इन्हें दिखाएँ या छिपाएँ।"),
      t("A blue outline means that filter is active.", "నీలి అంచు ఉంటే ఆ ఫిల్టర్ పనిచేస్తోందని అర్థం.", "नीला आउटलाइन मतलब वह फ़िल्टर चालू है।"),
      t("Sort: Follow-ups first shows overdue and due calls at the top.", "Sort: Follow-ups first అంటే గడువు దాటిన, గడువు ఉన్న కాల్స్ పైన కనిపిస్తాయి.", "Sort: Follow-ups first में बकाया और आज के कॉल सबसे ऊपर आते हैं।"),
      t("Use Reset filters (above the list) to clear everything.", "అన్నీ క్లియర్ చేయడానికి జాబితా పైన ఉన్న Reset filters వాడండి.", "सब हटाने के लिए सूची के ऊपर का Reset filters इस्तेमाल करें।"),
    ],
  },
  {
    target: "lead-states",
    title: t("Top states", "టాప్ రాష్ట్రాలు (Top states)", "शीर्ष राज्य (Top states)"),
    summary: t("Shortcuts to the states with the most leads. The number is how many leads each has.", "ఎక్కువ లీడ్స్ ఉన్న రాష్ట్రాలకు షార్ట్‌కట్‌లు. సంఖ్య ఆ రాష్ట్రంలో ఎన్ని లీడ్స్ ఉన్నాయో చూపిస్తుంది.", "सबसे ज़्यादा लीड्स वाले राज्यों के शॉर्टकट। संख्या बताती है कि हर राज्य में कितनी लीड्स हैं।"),
    points: [t("Tap a state to see only its leads. Tap it again to go back to all.", "ఒక రాష్ట్రాన్ని నొక్కితే దాని లీడ్స్ మాత్రమే కనిపిస్తాయి. మళ్ళీ నొక్కితే అన్నీ కనిపిస్తాయి.", "किसी राज्य पर दबाएँ तो सिर्फ़ उसकी लीड्स दिखेंगी। दोबारा दबाने पर सब वापस आ जाएँगी।")],
  },
  {
    target: "lead-list",
    title: t("The lead list", "లీడ్ జాబితా (Lead list)", "लीड की सूची (Lead list)"),
    summary: t("Each row or card is one person: name, mobile, place, vehicle, status and next follow-up.", "ప్రతి వరుస లేదా కార్డ్ ఒక వ్యక్తి: పేరు, మొబైల్, ప్రదేశం, వాహనం, స్టేటస్, తదుపరి ఫాలో-అప్.", "हर पंक्ति या कार्ड एक व्यक्ति है: नाम, मोबाइल, जगह, वाहन, स्टेटस और अगला फ़ॉलो-अप।"),
    points: [
      t("Red means the follow-up is overdue. Amber means a follow-up is set. Blue means nothing is scheduled.", "ఎరుపు అంటే ఫాలో-అప్ గడువు దాటింది. పసుపు అంటే ఫాలో-అప్ పెట్టారు. నీలం అంటే ఏమీ ప్లాన్ చేయలేదు.", "लाल मतलब फ़ॉलो-अप की तारीख निकल गई। पीला मतलब फ़ॉलो-अप तय है। नीला मतलब कुछ तय नहीं।"),
      t("Scroll to the bottom and tap Show more to load more leads.", "మరిన్ని లీడ్స్ కోసం చివరకు వెళ్ళి Show more నొక్కండి.", "और लीड्स के लिए नीचे जाकर Show more दबाएँ।"),
    ],
  },
  {
    target: "lead-row",
    title: t("Open a lead", "లీడ్‌ను తెరవండి (Open a lead)", "लीड खोलें (Open a lead)"),
    summary: t("Tap anywhere on a lead to open its details, where the real work happens.", "అసలు పని జరిగే వివరాలను తెరవడానికి లీడ్‌పై ఎక్కడైనా నొక్కండి.", "असली काम जहाँ होता है वह विवरण खोलने के लिए लीड पर कहीं भी दबाएँ।"),
    points: [
      t("Log this call: write what was discussed, choose the new status and a reason or remark.", "Log this call: ఏం మాట్లాడారో రాయండి, కొత్త స్టేటస్, కారణం లేదా వ్యాఖ్యను ఎంచుకోండి.", "Log this call: क्या बात हुई लिखें, नया स्टेटस और कारण या टिप्पणी चुनें।"),
      t("Follow-up / reminder: pick the date and time to call again. The lead returns to your reminders then.", "Follow-up / reminder: మళ్ళీ కాల్ చేయాల్సిన తేదీ, సమయం ఎంచుకోండి. అప్పుడు లీడ్ మీ రిమైండర్లలో మళ్ళీ వస్తుంది.", "Follow-up / reminder: दोबारा कॉल की तारीख और समय चुनें। तब लीड आपके रिमाइंडर में लौट आती है।"),
      t("Call history: every earlier call with its note, so you never repeat yourself.", "Call history: ఇంతకుముందు చేసిన ప్రతి కాల్ నోట్‌తో సహా, కాబట్టి మీరు ఒకే విషయం మళ్ళీ అడగనక్కర్లేదు.", "Call history: पहले की हर कॉल नोट के साथ, ताकि आपको वही बात दोबारा न पूछनी पड़े।"),
      t("The pencil icon edits the lead's details. Admins also get a bin icon to delete the lead.", "పెన్సిల్ ఐకాన్ లీడ్ వివరాలను సవరిస్తుంది. అడ్మిన్లకు లీడ్‌ను తొలగించడానికి డస్ట్‌బిన్ ఐకాన్ కూడా ఉంటుంది.", "पेंसिल आइकन लीड का विवरण बदलता है। एडमिन को लीड हटाने के लिए डस्टबिन आइकन भी मिलता है।"),
    ],
    tip: t("Always save a follow-up date before you close the lead.", "లీడ్‌ను మూసే ముందు ఎల్లప్పుడూ ఫాలో-అప్ తేదీని సేవ్ చేయండి.", "लीड बंद करने से पहले हमेशा फ़ॉलो-अप तारीख सेव करें।"),
  },
  {
    target: "lead-call",
    title: t("Call and WhatsApp", "కాల్, వాట్సాప్ (Call, WhatsApp)", "कॉल और व्हाट्सऐप (Call, WhatsApp)"),
    summary: t("Call starts a phone call to the lead. WhatsApp opens a chat with them.", "Call అంటే లీడ్‌కు ఫోన్ కాల్ మొదలవుతుంది. WhatsApp అంటే వారితో చాట్ తెరుచుకుంటుంది.", "Call लीड को फ़ोन कॉल लगाता है। WhatsApp उनके साथ चैट खोलता है।"),
    points: [
      t("On a phone, tap Call and the dialler opens with the number filled in.", "ఫోన్‌లో Call నొక్కితే నంబర్‌తో సహా డయలర్ తెరుచుకుంటుంది.", "फ़ोन पर Call दबाते ही नंबर भरा हुआ डायलर खुलता है।"),
      t("After the call, open the lead and log it so the history stays complete.", "కాల్ తర్వాత, చరిత్ర పూర్తిగా ఉండేలా లీడ్‌ను తెరిచి నమోదు చేయండి.", "कॉल के बाद लीड खोलकर उसे दर्ज करें ताकि इतिहास पूरा रहे।"),
    ],
  },
  {
    target: "lead-select",
    title: t("Select many leads", "చాలా లీడ్స్‌ను ఎంచుకోండి (Select)", "कई लीड चुनें (Select)"),
    summary: t("Tick the boxes to pick several leads. The top box picks every lead that matches your filters.", "అనేక లీడ్స్‌ను ఎంచుకోవడానికి బాక్స్‌లను టిక్ చేయండి. పై బాక్స్ మీ ఫిల్టర్లకు సరిపోయే అన్ని లీడ్స్‌ను ఎంచుకుంటుంది.", "कई लीड चुनने के लिए बॉक्स पर टिक करें। ऊपर वाला बॉक्स आपके फ़िल्टर से मेल खाती सभी लीड चुन लेता है।"),
    points: [
      t("A bar appears at the bottom with Change status to, Apply, Export, Delete and a clear (X) button.", "కింద ఒక బార్ కనిపిస్తుంది: Change status to, Apply, Export, Delete, క్లియర్ (X) బటన్.", "नीचे एक बार दिखता है: Change status to, Apply, Export, Delete और क्लियर (X) बटन।"),
      t("Change status to + Apply updates every selected lead at once.", "Change status to + Apply ఎంచుకున్న అన్ని లీడ్స్‌ను ఒకేసారి మారుస్తుంది.", "Change status to + Apply चुनी हुई सभी लीड एक साथ बदल देता है।"),
      t("Delete removes the leads and their call history for good, so check before you confirm.", "Delete లీడ్స్‌ను, వాటి కాల్ చరిత్రను శాశ్వతంగా తొలగిస్తుంది, కాబట్టి నిర్ధారించే ముందు చూసుకోండి.", "Delete लीड और उनकी कॉल हिस्ट्री हमेशा के लिए हटा देता है, इसलिए पक्का करने से पहले जाँच लें।"),
    ],
    tip: t("This box only shows for admins and the master account.", "ఈ బాక్స్ అడ్మిన్లకు, మాస్టర్ ఖాతాకు మాత్రమే కనిపిస్తుంది.", "यह बॉक्स सिर्फ़ एडमिन और मास्टर अकाउंट को दिखता है।"),
  },
];

// Page tours, keyed by the last part of the page URL.
export const PAGE_STEPS: Record<string, PageStepText[]> = { leads: LEADS_STEPS };
