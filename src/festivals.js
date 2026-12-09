import {
  arunodaya,
  madhyahnaDate,
  monthAt,
  moonrisesBetween,
  nishitaMoments,
  primaryDateForSpan,
  sunsetDatesForSpan,
  sunsetOn,
  sunriseOn,
  tithiIndex,
  varaFor,
} from "./panchang.js";
import { addDaysKey, dateKey, formatClock } from "./time.js";

export const RANGE_START = "2026-12-01";
export const RANGE_END = "2027-12-31";

const COPY = {
  dhanurmasam: {
    te: ["ధనుర్మాసం ప్రారంభం", "సూర్యుడు ధనుస్సు రాశిలోకి ప్రవేశించాక మొదలయ్యే నెలరోజుల ఆరాధన."],
    en: ["Dhanurmasam begins", "A month of early worship that starts when the Sun enters sidereal Dhanu."],
    practiceTe: "ఈ రోజుల్లో చాలామంది తెల్లవారుజామునే లేచి విష్ణుసహస్రనామం, తిరుప్పావై లేదా శ్రీవేంకటేశ్వర సుప్రభాతం వింటారు. మకర సంక్రాంతి వరకు కొనసాగుతుంది.",
    practiceEn: "Many households rise before dawn for Vishnu sahasranama, Tiruppavai, or Suprabhatam. It continues until Makara Sankranti.",
  },
  vaikuntha: {
    te: ["వైకుంఠ ఏకాదశి", "మార్గశిర శుక్ల ఏకాదశి. ముక్కోటి ఏకాదశి అని కూడా అంటారు."],
    en: ["Vaikuntha Ekadashi", "Margashira Shukla Ekadashi, also called Mukkoti Ekadashi."],
    practiceTe: "ఉపవాసం, విష్ణు ఆలయ దర్శనం, ఏకాదశి రోజంతా హరినామ స్మరణ సాధారణం. మరుసటి ఉదయం పారణ చేస్తారు.",
    practiceEn: "A fast, a visit to a Vishnu temple, and remembering the name of Hari through the day. The fast is broken the next morning.",
  },
  bhogi: {
    te: ["భోగి", "సంక్రాంతికి ముందు రోజు. పాతదాన్ని వదిలి కొత్తదాన్ని చేర్చుకునే రోజు."],
    en: ["Bhogi", "The day before Sankranti, kept for letting go of what is worn out."],
    practiceTe: "భోగి మంట, పిల్లలకు భోగి పళ్ళు, ఇల్లు కడిగి ముగ్గు పెట్టడం తెలుగు ఇళ్ళల్లో సాధారణం.",
    practiceEn: "A Bhogi bonfire, a small harvest of treats for children, and washing the house before the kolam are usual in Telugu homes.",
  },
  sankranti: {
    te: ["మకర సంక్రాంతి", "సూర్యుడు మకర రాశిలోకి వచ్చే పెద్ద పండుగ. పెద్ద పండుగ అని కూడా అంటారు."],
    en: ["Makara Sankranti", "The festival when the Sun enters sidereal Makara. Telugu families also call it Pedda Panduga."],
    practiceTe: "గంగిరెద్దులు, హరిదాసులు, అరిసెలు, గారెలు, కోడి పందాలు, ఇంటి ముంగిట ముగ్గు. సూర్యునికి నైవేద్యం పెడతారు.",
    practiceEn: "Gangireddu, Haridasu visits, ariselu, freshly drawn muggu, and an offering to Surya are the usual observances.",
  },
  kanuma: {
    te: ["కనుమ", "సంక్రాంతి మరుసటి రోజు. పశువులను పూజించే రోజుగా ఆచరిస్తారు."],
    en: ["Kanuma", "The day after Sankranti, kept especially for cattle and for visiting family."],
    practiceTe: "ఎద్దులు, ఆవులను అలంకరించి పూజిస్తారు. బంధువుల ఇళ్ళకు వెళ్లి విందు చేస్తారు.",
    practiceEn: "Cattle are decorated and honored. Relatives visit one another for a meal.",
  },
  mukkanuma: {
    te: ["ముక్కనుమ", "సంక్రాంతి నాలుగో రోజు. కనుమ విందు ముగిసే రోజు."],
    en: ["Mukkanuma", "The fourth day of the Sankranti cluster, when the Kanuma visits wind down."],
    practiceTe: "మిగిలిన బంధువులను పిలవడం, పందాలు, సాయంత్రం ఇంట్లో పూజ సాధారణం.",
    practiceEn: "Families finish their visits, and some towns still hold small games or a last gathering.",
  },
  panchami: {
    te: ["వసంత పంచమి", "మాఘ శుక్ల పంచమి. సరస్వతీ పూజకు, వసంతానికి చెందిన రోజు. శ్రీ పంచమి అని కూడా అంటారు."],
    en: ["Vasanta Panchami", "Magha Shukla Panchami, also called Sri Panchami, kept for Saraswati and the coming of spring."],
    practiceTe: "పసుపు రంగు బట్టలు, సరస్వతీ వ్రతం, పుస్తకాల పూజ, పిల్లలకు అక్షరాభ్యాసం చేయించడం కనిపిస్తుంది.",
    practiceEn: "Yellow clothes, a Saraswati vrata, and sometimes a child's first letters are the usual acts.",
  },
  ratha: {
    te: ["రథ సప్తమి", "మాఘ శుక్ల సప్తమి. సూర్యుని రథం ఉత్తరాయణంలో ముందుకు సాగుతుందని భావించే రోజు."],
    en: ["Ratha Saptami", "Magha Shukla Saptami, kept as the day Surya's chariot turns firmly toward the north."],
    practiceTe: "ఏరువాక సూర్యునికి అర్ఘ్యం, ఆవు పేడతో ఏడు ఆకులపై స్నానం, సూర్య నమస్కారాలు సాధారణం.",
    practiceEn: "An arghya to the morning Sun, a bath with seven leaves, and Surya namaskar are the usual practice.",
  },
  shivaratri: {
    te: ["మహా శివరాత్రి", "మాఘ బహుళ చతుర్దశి రాత్రి. శివుని నిశిత కాల పూజకు ఉంచిన వ్రతం."],
    en: ["Maha Shivaratri", "The night of Magha Krishna Chaturdashi, kept for Shiva through nishita kala."],
    practiceTe: "ఉపవాసం, రాత్రంతా జాగరణ, ఓం నమః శివాయ జపం, లింగానికి అభిషేకం. నిశిత సమయంలో ప్రత్యేక పూజ.",
    practiceEn: "A fast, a night vigil, japa of Om Namah Shivaya, and abhisheka to the linga, with a particular puja at nishita.",
  },
  holi: {
    te: ["హోళీ", "ఫాల్గుణ పౌర్ణమి. తెలుగు ఇళ్ళల్లో కాముని పండుగగా, సాయంత్రం మంటతో ఆచరిస్తారు."],
    en: ["Holi", "Phalguna Pournami. Telugu homes keep it as Kamuni Panduga, with the bonfire in the evening."],
    practiceTe: "కామదహనం, పూలు, సాయంత్రం మంట. కొందరు మరుసటి ఉదయం రంగులు ఆడతారు.",
    practiceEn: "The evening bonfire is the Telugu observance. Some families also play colors the next morning.",
  },
  ugadi: {
    te: ["ఉగాది", "చైత్ర శుక్ల పాడ్యమి. తెలుగు నూతన సంవత్సరం, ప్లవంగ నామ సంవత్సరం మొదలయ్యే రోజు."],
    en: ["Ugadi", "Chaitra Shukla Padyami, the Telugu new year, when Plavanga nama samvatsara begins."],
    practiceTe: "ఉగాది పచ్చడి, పంచాంగ శ్రవణం, మామిడి తోరణం, ఇంటి దేవుళ్ళకు నైవేద్యం. చైత్ర నవరాత్రి కూడా ఈ రోజే మొదలవుతుంది.",
    practiceEn: "Ugadi pachadi, listening to the new panchangam, a mango-leaf torana, and neivedyam. Chaitra Navaratri begins the same day.",
  },
  rama: {
    te: ["శ్రీ రామ నవమి", "చైత్ర శుక్ల నవమి. శ్రీరాముని జనన తిథి."],
    en: ["Sri Rama Navami", "Chaitra Shukla Navami, the tithi kept as the birth of Sri Rama."],
    practiceTe: "రామ పరివార పూజ, సీతా రామ కల్యాణం, పానకం, వడపప్పు, రామాయణ పారాయణం సాధారణం.",
    practiceEn: "A Rama parivara puja, sometimes Sita-Rama kalyanam, panakam, vadapappu, and reading from the Ramayana.",
  },
  akshaya: {
    te: ["అక్షయ తృతీయ", "వైశాఖ శుక్ల తదియ. దానం, పూజ నిలిచి ఉంటాయని చెప్పే శుభ తిథి."],
    en: ["Akshaya Tritiya", "Vaishakha Shukla Tadiya, a tithi kept for gifts and worship that are said to endure."],
    practiceTe: "విష్ణు పూజ, దానం, కొందరు ఈ రోజు కొత్త వస్తువు కొనడం, జపం చేస్తారు.",
    practiceEn: "Vishnu puja, dana, and a period of japa. Some families also begin a new purchase on this day.",
  },
  hanuman: {
    te: ["హనుమజ్జయంతి", "వైశాఖ బహుళ దశమి. ఆంధ్ర, తెలంగాణ ఇళ్ళల్లో హనుమంతుని జయంతిగా ఆచరించే రోజు."],
    en: ["Hanuman Jayanti", "Vaishakha Krishna Dashami, the Telugu day kept for Hanuman."],
    practiceTe: "హనుమాన్ చాలీసా, సుందరకాండ, వడపప్పు నైవేద్యం, ఆలయంలో దీపారాధన సాధారణం.",
    practiceEn: "Hanuman Chalisa, a portion of the Sundarakanda, vadapappu as neivedyam, and a lamp at the shrine.",
  },
  guru: {
    te: ["గురు పౌర్ణమి", "ఆషాఢ పౌర్ణమి. వ్యాసుని పూజ, గురువును స్మరించే రోజు."],
    en: ["Guru Pournami", "Ashadha Pournami, kept for Vyasa and for remembering one's guru."],
    practiceTe: "వ్యాస పూజ, గురువుకు నమస్కారం, సత్యనారాయణ వ్రతం కొందరు ఈ రోజే చేస్తారు.",
    practiceEn: "Vyasa puja and a greeting to the guru. Some families also perform Satyanarayana vratam.",
  },
  varalakshmi: {
    te: ["వరలక్ష్మీ వ్రతం", "శ్రావణ శుక్ల పక్షంలో పౌర్ణమికి ముందు వచ్చే శుక్రవారం. లక్ష్మీ వ్రతం."],
    en: ["Varalakshmi Vratam", "The Friday of Shravana Shukla before Pournami, kept for Lakshmi."],
    practiceTe: "కళశం పెట్టి వ్రతం, తోరం, చేతికి దారం, నైవేద్యంగా చక్కెర పొంగలి లేదా తీపి. ఎనిమిది మంది పుణ్యస్త్రీలకు తాంబూలం ఇవ్వడం సాధారణం.",
    practiceEn: "A kalasha is set, a thread is tied, and a sweet offering is made. Tamboolam is offered to married women.",
  },
  rakhi: {
    te: ["రాఖీ పౌర్ణమి", "శ్రావణ పౌర్ణమి. రక్షా బంధన్ అని కూడా అంటారు."],
    en: ["Rakhi Pournami", "Shravana Pournami, also kept as Raksha Bandhan."],
    practiceTe: "అక్కచెల్లెములు అన్నదమ్ములకు రాఖీ కడతారు. ఉపాకర్మ ఈ పౌర్ణమి పరిసరాల్లోనే వస్తుంది.",
    practiceEn: "Sisters tie a protective thread. Upakarma also falls near this full moon for many families.",
  },
  krishna: {
    te: ["శ్రీ కృష్ణాష్టమి", "శ్రావణ బహుళ అష్టమి. కృష్ణుని జననానికి నిశిత కాలంలో చేసే పూజ."],
    en: ["Sri Krishnashtami", "Shravana Krishna Ashtami. The birth of Krishna is worshipped at nishita."],
    practiceTe: "ఉపవాసం, అర్ధరాత్రి జాగరణ, బాలకృష్ణునికి పాలు, వెన్న నైవేద్యం. పూజ అర్ధరాత్రి దాటాక.",
    practiceEn: "A fast and a vigil. Milk and butter are offered to Bala Krishna. The puja itself is after midnight.",
  },
  vinayaka: {
    te: ["వినాయక చవితి", "భాద్రపద శుక్ల చవితి. గణపతిని ఇంటికి ఆహ్వానించే పండుగ."],
    en: ["Vinayaka Chavithi", "Bhadrapada Shukla Chaviti, when Ganesha is welcomed at home."],
    practiceTe: "మట్టి వినాయకుడు, 21 పత్రి పూజ, కుడుములు, ఉండ్రాళ్ళు, సాయంత్రం హారతి. కొన్ని రోజులకు నిమజ్జనం.",
    practiceEn: "A clay Ganesha, the twenty-one leaves, kudumulu and undrallu, and an evening harati. Visarjan follows after a few days.",
  },
  bathukamma: {
    te: ["బతుకమ్మ", "భాద్రపద అమావాస్య సాయంత్రం మొదలయ్యే తొమ్మిది రోజుల పూల పండుగ. ఎంగిలి పూల బతుకమ్మతో మొదలవుతుంది."],
    en: ["Bathukamma", "Nine evenings of flower stacks beginning on Bhadrapada Amavasya, starting with Engili Pula Bathukamma."],
    practiceTe: "పూలతో బతుకమ్మ చేసి, పాటలు పాడి, చివరి రోజు సద్దుల బతుకమ్మను చెరువులో వదులుతారు. దుర్గాష్టమి దాకా సాగుతుంది.",
    practiceEn: "Women stack seasonal flowers, sing, and on the last evening immerse Saddula Bathukamma. The nine evenings run through Durgashtami.",
  },
  navaratri: {
    te: ["శరన్నవరాత్రి", "ఆశ్వయుజ శుక్ల పక్షంలో అమ్మవారి తొమ్మిది రాత్రులు."],
    en: ["Sharad Navaratri", "Nine nights of the Mother in Ashwayuja Shukla paksha."],
    practiceTe: "ప్రతి రోజు ఒక రూపానికి పూజ, దీపం, సుందల్ లేదా నైవేద్యం. ఇంట్లో బొమ్మల కొలువు కొందరు పెడతారు.",
    practiceEn: "Each day has its own form, a lamp, and a simple offering. Some homes also set out a koluvu of dolls.",
  },
  durga: {
    te: ["దుర్గాష్టమి", "ఆశ్వయుజ శుక్ల అష్టమి. నవరాత్రిలో ఎనిమిదో రోజు, సద్దుల బతుకమ్మ రోజు కూడా."],
    en: ["Durgashtami", "Ashwayuja Shukla Ashtami, the eighth night of Navaratri and the day of Saddula Bathukamma."],
    practiceTe: "అష్టమి పూజ, బాలలకు బంగారు లేదా పసుపు దారం, సాయంత్రం పెద్ద బతుకమ్మ.",
    practiceEn: "Ashtami puja, a turmeric or gold thread for children, and the largest Bathukamma in the evening.",
  },
  mahanavami: {
    te: ["మహానవమి", "ఆశ్వయుజ శుక్ల నవమి. ఆయుధ పూజకు ఉంచే రోజు."],
    en: ["Mahanavami", "Ashwayuja Shukla Navami, kept for Ayudha puja."],
    practiceTe: "పుస్తకాలు, వాహనాలు, పనిముట్లు పూజిస్తారు. సాయంత్రం అమ్మవారికి హారతి.",
    practiceEn: "Books, vehicles, and tools are honored, with harati to the Mother in the evening.",
  },
  dussehra: {
    te: ["విజయదశమి", "ఆశ్వయుజ శుక్ల దశమి. దసరా. శ్రీరాముని విజయంగా జరుపుకునే రోజు."],
    en: ["Vijayadashami", "Ashwayuja Shukla Dashami, Dasara, kept as Sri Rama's victory."],
    practiceTe: "శమీ పూజ, ఆయుధాల ప్రదర్శన, పిల్లలకు జమ్మి ఆకులు, సాయంత్రం రావణ దహనం కొన్ని ఊర్లల్లో.",
    practiceEn: "Shami puja, a display of tools and books, jammi leaves for children, and in some towns an evening Ravana effigy.",
  },
  atla: {
    te: ["అట్ల తద్ది", "ఆశ్వయుజ బహుళ తదియ. చిన్నపిల్లలు, అమ్మాయిలు అట్లు వేసుకుని చంద్రునికి చూపే పండుగ."],
    en: ["Atla Taddi", "Ashwayuja Krishna Tadiya. Girls make atlu and offer them toward the Moon."],
    practiceTe: "మినప అట్లు, పెరుగు, చంద్రుని చూసి పాట. తల్లులు కూతుళ్ల ఆరోగ్యం కోరుతారు.",
    practiceEn: "Minapa atlu with curd, a song to the Moon, and a mother's wish for her children's health.",
  },
  naraka: {
    te: ["నరక చతుర్దశి", "ఆశ్వయుజ బహుళ చతుర్దశి. తెలుగు ఇళ్ళల్లో దీపావళి ఉదయం ఈ రోజే."],
    en: ["Naraka Chaturdashi", "Ashwayuja Krishna Chaturdashi. In Telugu homes this is the Deepavali morning."],
    practiceTe: "తెల్లవారుజామున నూనె స్నానం, కొత్త బట్టలు, పెద్దల పాదాలకు నమస్కారం, తినే ముందు దీపం.",
    practiceEn: "An oil bath before sunrise, new clothes, namaskaram to elders, and a lamp before the first meal.",
  },
  deepavali: {
    te: ["దీపావళి", "లక్ష్మీ పూజ అమావాస్య సాయంత్రం. ఇంటిని దీపాలతో నింపే రోజు."],
    en: ["Deepavali", "Lakshmi puja on the Amavasya evening, when the house is filled with lamps."],
    practiceTe: "సాయంత్రం లక్ష్మీ, గణేశ, కుబేర పూజ, దీపాల వరుస, బాణాసంచా కొందరి ఇళ్ళల్లో. అమావాస్య తర్పణం మరుసటి ఉదయం కావచ్చు.",
    practiceEn: "An evening puja of Lakshmi with Ganesha, rows of lamps, and in some homes fireworks. Amavasya tarpanam may fall the next morning.",
  },
  nagula: {
    te: ["నాగుల చవితి", "కార్తీక శుక్ల చవితి. నాగదేవతలను పూజించే తెలుగు పండుగ."],
    en: ["Nagula Chavithi", "Kartika Shukla Chaviti, the Telugu festival for the naga devatas."],
    practiceTe: "పుట్ట వద్ద లేదా ఇంటి వద్ద పాలు, చక్కెర, పూలు. నాగుల చవితి వ్రతం, కథ వినడం సాధారణం.",
    practiceEn: "Milk, sugar, and flowers at an anthill or at home, with the Nagula Chavithi katha.",
  },
  skanda: {
    te: ["సుబ్రహ్మణ్య షష్ఠి", "కార్తీక శుక్ల షష్ఠి. సుబ్రహ్మణ్యేశ్వరుని వ్రతం."],
    en: ["Subrahmanya Shashthi", "Kartika Shukla Shashthi, a vrata for Subrahmanya."],
    practiceTe: "స్కంద పూజ, సుబ్రహ్మణ్య భుజంగం లేదా షష్ఠి వ్రత కథ. కొందరు ఉపవాసం ఉంటారు.",
    practiceEn: "A Skanda puja and the Shashthi vrata katha. Some people fast.",
  },
  karthika: {
    te: ["కార్తీక పౌర్ణమి", "కార్తీక శుక్ల పౌర్ణమి. దీపోత్సవం. నెలరోజుల దీపాలకు ముగింపు."],
    en: ["Karthika Pournami", "Kartika Shukla Pournami, the lamp festival that closes the month of evening lights."],
    practiceTe: "ఇంటి గుమ్మాన, పెరట్లో, చెరువు గట్టున దీపాలు. కార్తీక పురాణం, శివ పూజ సాధారణం.",
    practiceEn: "Lamps at the threshold, in the yard, and by water. Reading and a Shiva puja are usual.",
  },
  ekadashi: {
    te: ["ఏకాదశి", "శుక్ల, కృష్ణ పక్షాల్లో వచ్చే ఉపవాస తిథి."],
    en: ["Ekadashi", "The fasting tithi of both the bright and dark fortnights."],
    practiceTe: "ఉపవాసం లేదా ఫలాహారం, విష్ణు స్మరణ, మరుసటి రోజు పారణ. వైష్ణవ సంప్రదాయంలో అరుణోదయ నియమం వేరే రోజు పెట్టవచ్చు.",
    practiceEn: "A fast or a fruit meal, remembering Vishnu, and parana the next day. Some Vaishnava houses shift the fast when Dashami touches arunodaya.",
  },
  pournami: {
    te: ["పౌర్ణమి", "నెలవంక నిండిన రోజు. సత్యనారాయణ వ్రతం ఈ రోజే చేసేవారు చాలా ఇళ్ళు."],
    en: ["Pournami", "The full-moon day. Many homes perform Satyanarayana vratam on Pournami."],
    practiceTe: "దీపం, సత్యనారాయణ కథ, చంద్రునికి అర్ఘ్యం. ఉపవాసం ఐచ్ఛికం.",
    practiceEn: "A lamp, the Satyanarayana katha, and an arghya to the Moon. Fasting is optional.",
  },
  amavasya: {
    te: ["అమావాస్య", "పితృ తర్పణానికి ఉంచే రోజు."],
    en: ["Amavasya", "The new-moon day, kept for pitru tarpanam."],
    practiceTe: "ఉదయం తర్పణం, దీపం, సాత్విక భోజనం. పితృ దేవతలను స్మరిస్తారు.",
    practiceEn: "Morning tarpanam, a lamp, and a simple meal. The pitru devatas are remembered.",
  },
  sankashti: {
    te: ["సంకష్టి చతుర్థి", "ప్రతి కృష్ణ పక్ష చవితి. చంద్రోదయం వరకు ఉపవాసం."],
    en: ["Sankashti Chaturthi", "Krishna Chaviti each month. The fast is kept until the Moon rises."],
    practiceTe: "గణపతి పూజ, చంద్రుడు వచ్చాక నైవేద్యం తినడం. ఉండ్రాళ్ళు లేదా కుడుములు సాధారణం.",
    practiceEn: "A Ganesha puja. The fast is broken after moonrise, often with undrallu or kudumulu.",
  },
  pradosham: {
    te: ["ప్రదోషం", "శుక్ల, కృష్ణ త్రయోదశి సాయంత్రం శివునికి చేసే వ్రతం."],
    en: ["Pradosham", "The evening vrata for Shiva on both Shukla and Krishna Trayodashi."],
    practiceTe: "సూర్యాస్తమయానికి ముందు శివునికి అభిషేకం, బిల్వదళం, ప్రదోష కాలంలో లింగ ప్రదక్షిణ.",
    practiceEn: "Abhisheka, bilva, and pradakshina of the linga during the pradosha time around sunset.",
  },
};

const NAVARATRI_FORMS = [
  ["శైలపుత్రి", "Shailaputri"],
  ["బ్రహ్మచారిణి", "Brahmacharini"],
  ["చంద్రఘంట", "Chandraghanta"],
  ["కూష్మాండ", "Kushmanda"],
  ["స్కందమాత", "Skandamata"],
  ["కాత్యాయని", "Katyayani"],
  ["కాలరాత్రి", "Kalaratri"],
  ["మహాగౌరి", "Mahagauri"],
  ["సిద్ధిదాత్రి", "Siddhidatri"],
];

function inRange(key) {
  return key >= RANGE_START && key <= RANGE_END;
}

function spansInMasa(data, masaIndex, tithiIndex) {
  const found = [];
  for (const month of data.months) {
    if (month.masaIndex !== masaIndex || month.adhika) continue;
    for (const span of data.spans) {
      if (span.index !== tithiIndex) continue;
      const mid = new Date((span.start.getTime() + span.end.getTime()) / 2);
      if (mid >= month.start && mid < month.end) found.push(span);
    }
  }
  return found;
}

function clock(date, place) {
  return `${dateKey(date, place.timeZone)} ${formatClock(date, place.timeZone)}`;
}

function eventBase(partial) {
  return {
    kind: "festival",
    note: null,
    start: null,
    end: null,
    instant: null,
    ...partial,
  };
}

function fromCopy(key, date, extra = {}) {
  const copy = COPY[key];
  return eventBase({
    id: `${key}-${date}`,
    key,
    date,
    title: { te: copy.te[0], en: copy.en[0] },
    about: { te: copy.te[1], en: copy.en[1] },
    practice: { te: copy.practiceTe, en: copy.practiceEn },
    ...extra,
  });
}

export function pradoshaKey(place, span) {
  const inside = sunsetDatesForSpan(place, span);
  if (inside.length) return inside[0].key;
  let key = dateKey(new Date(span.start.getTime() - 36 * 3600 * 1000), place.timeZone);
  for (let i = 0; i < 5; i += 1) {
    const set = sunsetOn(place, key);
    if (set) {
      const late = set.getTime() + 96 * 60 * 1000;
      if (span.start.getTime() >= set.getTime() - 5 * 60 * 1000 && span.start.getTime() <= late) {
        return key;
      }
    }
    key = addDaysKey(key, 1);
  }
  return primaryDateForSpan(place, span);
}

export function sankashtiKey(place, span) {
  const rises = moonrisesBetween(
    place,
    new Date(span.start.getTime() - 60 * 1000),
    new Date(span.end.getTime() + 8 * 3600 * 1000),
  );
  const inside = rises.find((rise) => rise >= span.start && rise < span.end);
  const rise = inside || rises.find((item) => item >= span.start);
  if (!rise) return primaryDateForSpan(place, span);
  const key = dateKey(rise, place.timeZone);
  const riseAt = sunriseOn(place, key);
  if (riseAt && rise < riseAt) return addDaysKey(key, -1);
  return key;
}

function ekadashiNote(place, span, shown) {
  const rise = sunriseOn(place, shown);
  const dawn = arunodaya(place, shown);
  const atRise = rise ? tithiIndex(rise) : null;
  const atDawn = dawn ? tithiIndex(dawn) : null;
  const ekIndex = span.index;
  const dashami = ekIndex - 1;
  if (atRise !== ekIndex) {
    const next = addDaysKey(shown, 1);
    return {
      te: `ఈ ఏకాదశి సూర్యోదయానికి ముందే ముగియకుండా, సూర్యోదయం దాటాక మొదలై మరుసటి సూర్యోదయానికి ముందే అయిపోతుంది. తిథి ఉన్న రోజు ${shown}. కొన్ని వైష్ణవ ఆలయాలు ${next} నాడు ఉపవాసం ఉంటాయి.`,
      en: `This Ekadashi begins after sunrise and ends before the next sunrise, so no sunrise falls inside it. The tithi is observed on ${shown}. Some Vaishnava temples fast on ${next}.`,
    };
  }
  if (atDawn === dashami) {
    const next = addDaysKey(shown, 1);
    return {
      te: `అరుణోదయం వరకు దశమి ఉంది. కాబట్టి కొన్ని వైష్ణవ సంప్రదాయాలు ఉపవాసాన్ని ${next}కి జరుపుతాయి. ఇక్కడ చూపిన రోజు సూర్యోదయ ఏకాదశి.`,
      en: `Dashami is still current at arunodaya, so some Vaishnava traditions move the fast to ${next}. The date shown here is the sunrise Ekadashi.`,
    };
  }
  return null;
}

function pushSpan(events, place, data, spec) {
  for (const span of spansInMasa(data, spec.masa, spec.index)) {
    let date;
    if (spec.anchor === "madhyahna") date = madhyahnaDate(place, span);
    else if (spec.anchor === "nishita") {
      const nights = nishitaMoments(place, span);
      date = nights[0] ? nights[0].key : primaryDateForSpan(place, span);
    } else if (spec.anchor === "sunset") date = pradoshaKey(place, span);
    else date = primaryDateForSpan(place, span);
    if (!inRange(date)) continue;
    const anchorTe = {
      sunrise: "సూర్యోదయ తిథి",
      madhyahna: "మధ్యాహ్న తిథి",
      nishita: "నిశిత కాలం ఈ రాత్రి",
      sunset: "సూర్యాస్తమయం",
    }[spec.anchor || "sunrise"];
    const anchorEn = {
      sunrise: "Tithi at sunrise",
      madhyahna: "Tithi at midday",
      nishita: "Nishita falls on this night",
      sunset: "Tithi at sunset",
    }[spec.anchor || "sunrise"];
    const extra = {
      id: spec.id || `${spec.key}-${date}`,
      kind: spec.kind || "festival",
      anchorTe,
      anchorEn,
      start: span.start,
      end: span.end,
      note: spec.note || null,
    };
    if (spec.title) extra.title = spec.title;
    if (spec.about) extra.about = spec.about;
    if (spec.practice) extra.practice = spec.practice;
    events.push(fromCopy(spec.key, date, extra));
  }
}

export function buildFestivals(place, data) {
  const events = [];
  const placeTz = place.timeZone;

  for (const sankranti of data.sankrantis) {
    const when = dateKey(sankranti.instant, placeTz);
    if (sankranti.nameEn === "Dhanu" && inRange(when)) {
      events.push(fromCopy("dhanurmasam", when, {
        instant: sankranti.instant,
        anchorEn: `Sun enters Dhanu at ${formatClock(sankranti.instant, placeTz)}`,
        anchorTe: `సూర్యుడు ధనుస్సులోకి ${formatClock(sankranti.instant, placeTz)}కి ప్రవేశం`,
      }));
    }
    if (sankranti.nameEn === "Makara") {
      const bhogi = addDaysKey(when, -1);
      const kanuma = addDaysKey(when, 1);
      const mukka = addDaysKey(when, 2);
      const time = formatClock(sankranti.instant, placeTz);
      if (inRange(bhogi)) events.push(fromCopy("bhogi", bhogi, {
        anchorEn: "The day before Makara Sankranti",
        anchorTe: "మకర సంక్రాంతికి ముందు రోజు",
      }));
      if (inRange(when)) events.push(fromCopy("sankranti", when, {
        instant: sankranti.instant,
        anchorEn: `Sun enters Makara at ${time}`,
        anchorTe: `సూర్యుడు మకరంలోకి ${time}కి ప్రవేశం`,
      }));
      if (inRange(kanuma)) events.push(fromCopy("kanuma", kanuma, {
        anchorEn: "The day after Makara Sankranti",
        anchorTe: "మకర సంక్రాంతి మరుసటి రోజు",
      }));
      if (inRange(mukka)) events.push(fromCopy("mukkanuma", mukka, {
        anchorEn: "Fourth day of the Sankranti cluster",
        anchorTe: "సంక్రాంతి నాలుగో రోజు",
      }));
    }
  }

  const majors = [
    { key: "panchami", masa: 10, index: 4, anchor: "sunrise" },
    { key: "ratha", masa: 10, index: 6, anchor: "sunrise" },
    { key: "shivaratri", masa: 10, index: 28, anchor: "nishita" },
    { key: "holi", masa: 11, index: 14, anchor: "sunrise" },
    { key: "ugadi", masa: 0, index: 0, anchor: "sunrise" },
    { key: "rama", masa: 0, index: 8, anchor: "madhyahna" },
    { key: "akshaya", masa: 1, index: 2, anchor: "madhyahna" },
    { key: "hanuman", masa: 1, index: 24, anchor: "sunrise" },
    { key: "guru", masa: 3, index: 14, anchor: "sunrise" },
    { key: "rakhi", masa: 4, index: 14, anchor: "sunrise" },
    { key: "krishna", masa: 4, index: 22, anchor: "nishita" },
    { key: "vinayaka", masa: 5, index: 3, anchor: "madhyahna" },
    { key: "atla", masa: 6, index: 17, anchor: "madhyahna" },
    { key: "naraka", masa: 6, index: 28, anchor: "sunrise" },
    { key: "nagula", masa: 7, index: 3, anchor: "madhyahna" },
    { key: "skanda", masa: 7, index: 5, anchor: "sunrise" },
    { key: "karthika", masa: 7, index: 14, anchor: "sunrise" },
  ];
  for (const spec of majors) pushSpan(events, place, data, spec);

  for (const span of spansInMasa(data, 4, 14)) {
    const pournami = primaryDateForSpan(place, span);
    let friday = pournami;
    let guard = 0;
    while (varaFor(friday).index !== 5 && guard < 8) {
      friday = addDaysKey(friday, -1);
      guard += 1;
    }
    if (inRange(friday)) {
      events.push(fromCopy("varalakshmi", friday, {
        anchorEn: `Friday before Shravana Pournami (${pournami})`,
        anchorTe: `శ్రావణ పౌర్ణమి (${pournami})కి ముందు శుక్రవారం`,
      }));
    }
  }

  for (const span of spansInMasa(data, 5, 29)) {
    const date = primaryDateForSpan(place, span);
    if (inRange(date)) {
      events.push(fromCopy("bathukamma", date, {
        start: span.start,
        end: span.end,
        anchorEn: "Bhadrapada Amavasya, the evening Bathukamma begins",
        anchorTe: "భాద్రపద అమావాస్య, బతుకమ్మ మొదలయ్యే సాయంత్రం",
      }));
    }
  }

  for (const span of spansInMasa(data, 6, 29)) {
    const sets = sunsetDatesForSpan(place, span);
    const date = sets[0] ? sets[0].key : primaryDateForSpan(place, span);
    if (inRange(date)) {
      events.push(fromCopy("deepavali", date, {
        start: span.start,
        end: span.end,
        anchorEn: "Amavasya during the evening of Lakshmi puja",
        anchorTe: "లక్ష్మీ పూజ సాయంత్రం అమావాస్య ఉన్న రోజు",
      }));
    }
  }

  for (let index = 0; index <= 8; index += 1) {
    for (const span of spansInMasa(data, 6, index)) {
      const date = primaryDateForSpan(place, span);
      if (!inRange(date)) continue;
      const form = NAVARATRI_FORMS[index];
      if (index === 7) {
        events.push(fromCopy("durga", date, { start: span.start, end: span.end, anchorEn: "Tithi at sunrise", anchorTe: "సూర్యోదయ తిథి" }));
      } else if (index === 8) {
        events.push(fromCopy("mahanavami", date, { start: span.start, end: span.end, anchorEn: "Tithi at sunrise", anchorTe: "సూర్యోదయ తిథి" }));
      } else if (index === 0) {
        events.push(fromCopy("navaratri", date, {
          id: `navaratri-${date}`,
          start: span.start,
          end: span.end,
          title: { te: "శరన్నవరాత్రి ప్రారంభం", en: "Sharad Navaratri begins" },
          about: {
            te: `ఆశ్వయుజ శుక్ల పాడ్యమి. ఈ రోజు రూపం ${form[0]}. ${COPY.navaratri.te[1]}`,
            en: `Ashwayuja Shukla Padyami. Today's form is ${form[1]}. ${COPY.navaratri.en[1]}`,
          },
          anchorEn: "Tithi at sunrise",
          anchorTe: "సూర్యోదయ తిథి",
        }));
      } else {
        events.push(fromCopy("navaratri", date, {
          id: `navaratri-${date}`,
          start: span.start,
          end: span.end,
          title: { te: `నవరాత్రి · ${index + 1}వ రోజు`, en: `Navaratri · day ${index + 1}` },
          about: {
            te: `ఈ రోజు అమ్మవారి రూపం ${form[0]}. ${COPY.navaratri.te[1]}`,
            en: `Today's form is ${form[1]}. ${COPY.navaratri.en[1]}`,
          },
          anchorEn: "Tithi at sunrise",
          anchorTe: "సూర్యోదయ తిథి",
        }));
      }
    }
  }
  pushSpan(events, place, data, { key: "dussehra", masa: 6, index: 9, anchor: "sunrise" });

  for (const span of spansInMasa(data, 8, 10)) {
    const date = primaryDateForSpan(place, span);
    if (!inRange(date)) continue;
    const item = fromCopy("vaikuntha", date, {
      start: span.start,
      end: span.end,
      anchorEn: "Margashira Shukla Ekadashi at sunrise",
      anchorTe: "మార్గశిర శుక్ల ఏకాదశి, సూర్యోదయం",
    });
    if (date === "2026-12-20") {
      item.note = {
        te: "ద్రిక్ పంచాంగం డిట్రాయిట్ పేజీ ఈ తిథి మొదలయ్యే డిసెంబర్ 19ను మోక్షద ఏకాదశిగా చూపిస్తుంది. తిథి డిసెంబర్ 19 మధ్యాహ్నం మొదలై, డిసెంబర్ 20 సూర్యోదయం వరకు ఉంటుంది. ఇక్కడ సూర్యోదయ ఏకాదశి అయిన 20ని వైకుంఠ ఏకాదశిగా ఉంచాం. తెలుగు క్యాలెండర్ కూడా 20నే పెట్టింది.",
        en: "Drik Panchang's Detroit page names Mokshada Ekadashi on 19 December 2026, the afternoon the tithi begins. The tithi is still current at sunrise on 20 December. This app keeps the sunrise Ekadashi, 20 December, which is also the Telugu calendar's Vaikuntha date.",
      };
    }
    events.push(item);
  }

  const krishna = events.find((item) => item.key === "krishna");
  if (krishna && krishna.date === "2027-08-24") {
    krishna.note = {
      te: "ద్రిక్ పంచాంగం డిట్రాయిట్ తేదీని 25 ఆగస్టు 2027గా పెడుతుంది, ఎందుకంటే అష్టమి ఆ ఉదయం 9:49 వరకు ఉంటుంది. నిశిత పూజ మాత్రం 24 రాత్రి అర్ధరాత్రి దాటాక, 25 తేదీ తెల్లవారుజామున. తెలుగు జాబితాలు 24నే పెడతాయి. ఇక్కడ ఆ రాత్రినే శ్రీ కృష్ణాష్టమిగా ఉంచాం.",
      en: "Drik Panchang lists Detroit's Krishna Janmashtami as 25 August 2027, because Ashtami lasts until 9:49 that morning. The nishita puja is after midnight, in the early hours of the 25th, on the night that began on the 24th. Telugu lists name the 24th. This app follows that night.",
    };
  }

  const covered = new Set(events.filter((item) => ["vaikuntha", "ekadashi"].includes(item.key)).map((item) => item.date));
  for (const span of data.spans) {
    if (span.index !== 10 && span.index !== 25) continue;
    const date = primaryDateForSpan(place, span);
    if (!inRange(date) || covered.has(date)) continue;
    const pakshaTe = span.index === 10 ? "శుక్ల" : "కృష్ణ";
    const pakshaEn = span.index === 10 ? "Shukla" : "Krishna";
    const month = monthAt(data.months, new Date((span.start.getTime() + span.end.getTime()) / 2));
    const masa = month ? (span.index < 15 ? month : month) : null;
    const masaTe = masa && masa.masaIndex != null ? ["చైత్ర", "వైశాఖ", "జ్యేష్ఠ", "ఆషాఢ", "శ్రావణ", "భాద్రపద", "ఆశ్వయుజ", "కార్తీక", "మార్గశిర", "పుష్య", "మాఘ", "ఫాల్గుణ"][masa.masaIndex] : "";
    const masaEn = masa && masa.masaIndex != null ? ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashwayuja", "Kartika", "Margashira", "Pushya", "Magha", "Phalguna"][masa.masaIndex] : "";
    const special = specialEkadashi(masa && masa.masaIndex, span.index);
    events.push(fromCopy("ekadashi", date, {
      id: `ekadashi-${date}`,
      kind: "ekadashi",
      start: span.start,
      end: span.end,
      title: {
        te: special ? special.te : `${pakshaTe} ఏకాదశి`,
        en: special ? special.en : `${pakshaEn} Ekadashi`,
      },
      about: {
        te: `${masaTe} ${pakshaTe} ఏకాదశి. ${COPY.ekadashi.te[1]}`,
        en: `${masaEn} ${pakshaEn} Ekadashi. ${COPY.ekadashi.en[1]}`,
      },
      anchorEn: "Tithi at sunrise, or the day a kshaya tithi occurs",
      anchorTe: "సూర్యోదయ తిథి, లేక క్షయ తిథి ఉన్న రోజు",
      note: ekadashiNote(place, span, date),
    }));
    covered.add(date);
  }

  const namedPournami = new Set(events.filter((item) => ["holi", "guru", "rakhi", "karthika"].includes(item.key)).map((item) => item.date));
  const namedAmavasya = new Set(events.filter((item) => item.key === "bathukamma").map((item) => item.date));

  for (const span of data.spans) {
    if (span.index !== 14 && span.index !== 29) continue;
    const date = primaryDateForSpan(place, span);
    if (!inRange(date)) continue;
    if (span.index === 14 && namedPournami.has(date)) continue;
    if (span.index === 29 && namedAmavasya.has(date)) continue;
    const key = span.index === 14 ? "pournami" : "amavasya";
    const month = monthAt(data.months, new Date((span.start.getTime() + span.end.getTime()) / 2));
    const masaEn = month && month.masaIndex != null ? ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashwayuja", "Kartika", "Margashira", "Pushya", "Magha", "Phalguna"][month.masaIndex] : "";
    const masaTe = month && month.masaIndex != null ? ["చైత్ర", "వైశాఖ", "జ్యేష్ఠ", "ఆషాఢ", "శ్రావణ", "భాద్రపద", "ఆశ్వయుజ", "కార్తీక", "మార్గశిర", "పుష్య", "మాఘ", "ఫాల్గుణ"][month.masaIndex] : "";
    events.push(fromCopy(key, date, {
      id: `${key}-${date}`,
      kind: key,
      start: span.start,
      end: span.end,
      title: {
        te: `${masaTe} ${COPY[key].te[0]}`,
        en: `${masaEn} ${COPY[key].en[0]}`,
      },
      anchorEn: "Tithi at sunrise, or the day a kshaya tithi occurs",
      anchorTe: "సూర్యోదయ తిథి, లేక క్షయ తిథి ఉన్న రోజు",
    }));
  }

  for (const span of data.spans) {
    if (span.index !== 18) continue;
    const date = sankashtiKey(place, span);
    if (!inRange(date)) continue;
    events.push(fromCopy("sankashti", date, {
      id: `sankashti-${date}`,
      kind: "sankashti",
      start: span.start,
      end: span.end,
      anchorEn: "Krishna Chaviti at moonrise",
      anchorTe: "చంద్రోదయాన కృష్ణ చవితి",
    }));
  }

  for (const span of data.spans) {
    if (span.index !== 12 && span.index !== 27) continue;
    const date = pradoshaKey(place, span);
    if (!inRange(date)) continue;
    const pakshaEn = span.index === 12 ? "Shukla" : "Krishna";
    const pakshaTe = span.index === 12 ? "శుక్ల" : "కృష్ణ";
    events.push(fromCopy("pradosham", date, {
      id: `pradosham-${date}-${span.index}`,
      kind: "pradosham",
      start: span.start,
      end: span.end,
      title: { te: `${pakshaTe} ప్రదోషం`, en: `${pakshaEn} Pradosham` },
      anchorEn: "Trayodashi during pradosha, around sunset",
      anchorTe: "సూర్యాస్తమయ ప్రదోష కాలంలో త్రయోదశి",
    }));
  }

  const kindRank = { festival: 0, ekadashi: 1, sankashti: 2, pradosham: 3, pournami: 4, amavasya: 5 };
  events.sort((a, b) => a.date.localeCompare(b.date) || (kindRank[a.kind] - kindRank[b.kind]) || a.title.en.localeCompare(b.title.en));
  return events;
}

function specialEkadashi(masa, index) {
  if (index === 10 && masa === 2) return { te: "నిర్జల ఏకాదశి", en: "Nirjala Ekadashi" };
  if (index === 10 && masa === 3) return { te: "దేవశయని ఏకాదశి", en: "Devshayani Ekadashi" };
  if (index === 10 && masa === 7) return { te: "దేవుత్థాన ఏకాదశి", en: "Devutthana Ekadashi" };
  if (index === 10 && masa === 4) return { te: "పుత్రద ఏకాదశి", en: "Putrada Ekadashi" };
  return null;
}

export function upcoming(events, fromKey, count = 6) {
  return events.filter((item) => item.date >= fromKey).slice(0, count);
}

export function eventsOn(events, key) {
  return events.filter((item) => item.date === key);
}

export { clock };
