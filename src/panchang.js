/**
 * Telugu (amanta) panchang for one place.
 * Tithis come from the Moon–Sun elongation in astronomy-engine.
 * Nakshatra, yoga, and sankranti use Lahiri (Chitrapaksha) sidereal longitude.
 */
import {
  Body,
  EclipticGeoMoon,
  MakeTime,
  Observer,
  SearchRiseSet,
  SunPosition,
} from "astronomy-engine";
import { TIME_ZONE, addDaysKey, dateKey, parseKey, zonedTimeToUtc } from "./time.js";

/** Pilot household: 48178, South Lyon area, Michigan. */
export const PLACE_48178 = {
  id: "48178",
  label: "48178, Michigan",
  timeZone: TIME_ZONE,
  latitude: 42.4606,
  longitude: -83.6513,
  elevation: 290,
};

/** Drik Panchang's Detroit city fix, used only for the cross-check. */
export const PLACE_DETROIT = {
  id: "detroit",
  label: "Detroit, Michigan",
  timeZone: TIME_ZONE,
  latitude: 42 + 19 / 60 + 53 / 3600,
  longitude: -(83 + 2 / 60 + 44 / 3600),
  elevation: 192,
};

const TITHI_EN = [
  "Padyami", "Vidiya", "Tadiya", "Chaviti", "Panchami", "Shashthi", "Saptami",
  "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Pournami",
  "Padyami", "Vidiya", "Tadiya", "Chaviti", "Panchami", "Shashthi", "Saptami",
  "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya",
];

const TITHI_TE = [
  "పాడ్యమి", "విదియ", "తదియ", "చవితి", "పంచమి", "షష్ఠి", "సప్తమి",
  "అష్టమి", "నవమి", "దశమి", "ఏకాదశి", "ద్వాదశి", "త్రయోదశి", "చతుర్దశి", "పౌర్ణమి",
  "పాడ్యమి", "విదియ", "తదియ", "చవితి", "పంచమి", "షష్ఠి", "సప్తమి",
  "అష్టమి", "నవమి", "దశమి", "ఏకాదశి", "ద్వాదశి", "త్రయోదశి", "చతుర్దశి", "అమావాస్య",
];

const NAKSHATRA_EN = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Arudra", "Punarvasu",
  "Pushyami", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta",
  "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Moola", "Purva Ashadha",
  "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadra",
  "Uttara Bhadra", "Revati",
];

const NAKSHATRA_TE = [
  "అశ్విని", "భరణి", "కృత్తిక", "రోహిణి", "మృగశిర", "ఆరుద్ర", "పునర్వసు",
  "పుష్యమి", "ఆశ్లేష", "మఘ", "పూర్వ ఫల్గుణి", "ఉత్తర ఫల్గుణి", "హస్త",
  "చిత్త", "స్వాతి", "విశాఖ", "అనూరాధ", "జ్యేష్ఠ", "మూల", "పూర్వాషాఢ",
  "ఉత్తరాషాఢ", "శ్రవణం", "ధనిష్ఠ", "శతభిషం", "పూర్వాభాద్ర",
  "ఉత్తరాభాద్ర", "రేవతి",
];

const YOGA_EN = [
  "Vishkambha", "Preeti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma",
  "Dhriti", "Shoola", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra",
  "Siddhi", "Vyatipata", "Variyana", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha",
  "Shukla", "Brahma", "Indra", "Vaidhriti",
];

const YOGA_TE = [
  "విష్కంభ", "ప్రీతి", "ఆయుష్మాన్", "సౌభాగ్య", "శోభన", "అతిగండ", "సుకర్మ",
  "ధృతి", "శూల", "గండ", "వృద్ధి", "ధ్రువ", "వ్యాఘాత", "హర్షణ", "వజ్ర",
  "సిద్ధి", "వ్యతీపాత", "వరీయాన్", "పరిఘ", "శివ", "సిద్ధ", "సాధ్య", "శుభ",
  "శుక్ల", "బ్రహ్మ", "ఐంద్ర", "వైధృతి",
];

const KARANA_REPEAT = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti"];
const KARANA_REPEAT_TE = ["బవ", "బాలవ", "కౌలవ", "తైతిల", "గరజ", "వణిజ", "విష్టి"];

const MASA_EN = [
  "Chaitram", "Vaishakham", "Jyeshtham", "Ashadham", "Shravanam", "Bhadrapadam",
  "Ashwayujam", "Kartikam", "Margashiram", "Pushyam", "Magham", "Phalgunam",
];
const MASA_TE = [
  "చైత్రం", "వైశాఖం", "జ్యేష్ఠం", "ఆషాఢం", "శ్రావణం", "భాద్రపదం",
  "ఆశ్వయుజం", "కార్తీకం", "మార్గశిరం", "పుష్యం", "మాఘం", "ఫాల్గుణం",
];

const VARA_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const VARA_TE = ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"];

const SAMVATSARA = [
  ["Prabhava", "ప్రభవ"], ["Vibhava", "విభవ"], ["Shukla", "శుక్ల"], ["Pramodoota", "ప్రమోదూత"],
  ["Prajotpatti", "ప్రజోత్పత్తి"], ["Angirasa", "ఆంగీరస"], ["Srimukha", "శ్రీముఖ"], ["Bhava", "భావ"],
  ["Yuva", "యువ"], ["Dhata", "ధాత"], ["Ishvara", "ఈశ్వర"], ["Bahudhanya", "బహుధాన్య"],
  ["Pramathi", "ప్రమాథి"], ["Vikrama", "విక్రమ"], ["Vrisha", "వృష"], ["Chitrabhanu", "చిత్రభాను"],
  ["Svabhanu", "స్వభాను"], ["Tarana", "తారణ"], ["Parthiva", "పార్థివ"], ["Vyaya", "వ్యయ"],
  ["Sarvajit", "సర్వజిత్"], ["Sarvadhari", "సర్వధారి"], ["Virodhi", "విరోధి"], ["Vikriti", "వికృతి"],
  ["Khara", "ఖర"], ["Nandana", "నందన"], ["Vijaya", "విజయ"], ["Jaya", "జయ"],
  ["Manmatha", "మన్మథ"], ["Durmukhi", "దుర్ముఖి"], ["Hevilambi", "హేవళంబి"], ["Vilambi", "విళంబి"],
  ["Vikari", "వికారి"], ["Sharvari", "శార్వరి"], ["Plava", "ప్లవ"], ["Shubhakrit", "శుభకృత్"],
  ["Shobhakrit", "శోభకృత్"], ["Krodhi", "క్రోధి"], ["Vishvavasu", "విశ్వావసు"], ["Parabhava", "పరాభవ"],
  ["Plavanga", "ప్లవంగ"], ["Kilaka", "కీలక"], ["Saumya", "సౌమ్య"], ["Sadharana", "సాధారణ"],
  ["Virodhikrit", "విరోధికృత్"], ["Paridhavi", "పరిధావి"], ["Pramadicha", "ప్రమాదీచ"], ["Ananda", "ఆనంద"],
  ["Rakshasa", "రాక్షస"], ["Nala", "నల"], ["Pingala", "పింగళ"], ["Kalayukti", "కాళయుక్తి"],
  ["Siddharthi", "సిద్ధార్థి"], ["Raudri", "రౌద్రి"], ["Durmati", "దుర్మతి"], ["Dundubhi", "దుందుభి"],
  ["Rudhirodgari", "రుధిరోద్గారి"], ["Raktakshi", "రక్తాక్షి"], ["Krodhana", "క్రోధన"], ["Akshaya", "అక్షయ"],
];

/** Parabhava began at Ugadi 2026. Index 39 in the cycle above. */
const SAMVATSARA_ANCHOR_YEAR = 2026;
const SAMVATSARA_ANCHOR_INDEX = 39;

function norm(deg) {
  let x = deg % 360;
  if (x < 0) x += 360;
  return x;
}

function jdUt(date) {
  return MakeTime(date).ut + 2451545.0;
}

/** IAU 1976 general precession in longitude, degrees, from jd1 to jd2. */
function precessionLongitude(jd1, jd2) {
  const T = (jd1 - 2451545.0) / 36525;
  const t = (jd2 - jd1) / 36525;
  const arcsec =
    (5029.0966 + 2.22213 * T + 0.000042 * T * T) * t +
    (1.11113 + 0.000127 * T) * t * t +
    0.000006 * t * t * t;
  return arcsec / 3600;
}

/** Meeus nutation in longitude, degrees. Enough for a minute of solar time. */
function nutationLongitude(jd) {
  const T = (jd - 2451545.0) / 36525;
  const d = Math.PI / 180;
  const omega = (125.04452 - 1934.136261 * T) * d;
  const L = (280.4665 + 36000.7698 * T) * d;
  const Lm = (218.3165 + 481267.8813 * T) * d;
  const arcsec =
    -17.2 * Math.sin(omega) -
    1.32 * Math.sin(2 * L) -
    0.23 * Math.sin(2 * Lm) +
    0.21 * Math.sin(2 * omega);
  return arcsec / 3600;
}

/**
 * True Lahiri ayanamsa. Epoch value is the Swiss Ephemeris SE_SIDM_LAHIRI
 * mean ayanamsa at 1956-03-21 0h TT (true 23°15′00.658″ minus nutation).
 */
export function lahiriAyanamsa(date) {
  const jd = jdUt(date);
  const jd0 = 2435553.5;
  const ayan0 = 23.250182778 - 0.004658035;
  return ayan0 + precessionLongitude(jd0, jd) + nutationLongitude(jd);
}

export function tropicalSun(date) {
  return norm(SunPosition(date).elon);
}

export function tropicalMoon(date) {
  return norm(EclipticGeoMoon(date).lon);
}

export function siderealSun(date) {
  return norm(tropicalSun(date) - lahiriAyanamsa(date));
}

export function siderealMoon(date) {
  return norm(tropicalMoon(date) - lahiriAyanamsa(date));
}

/** Elongation of the Moon past the Sun, 0–360. This is the tithi angle. */
export function elongation(date) {
  return norm(tropicalMoon(date) - tropicalSun(date));
}

function degreesUntil(date, target) {
  return norm(target - elongation(date));
}

/** Next instant the elongation crosses `target` degrees while increasing. */
export function nextElongation(start, target) {
  const dist = (ms) => degreesUntil(new Date(ms), target);
  let lo = start.getTime() + 1000;
  let hi = lo + 60 * 60 * 1000;
  let guard = 0;
  while (dist(hi) < 300 && guard < 40) {
    const remain = dist(hi);
    const hours = Math.min(26, Math.max(0.4, remain / 0.52));
    hi += hours * 3600 * 1000;
    guard += 1;
  }
  while (hi - lo > 20000) {
    const mid = (lo + hi) / 2;
    if (dist(mid) > 300) hi = mid;
    else lo = mid;
  }
  return new Date(hi);
}

function degreesUntilSun(date, target) {
  return norm(target - siderealSun(date));
}

export function nextSiderealSun(start, target) {
  const dist = (ms) => degreesUntilSun(new Date(ms), target);
  let lo = start.getTime() + 1000;
  let hi = lo + 6 * 3600 * 1000;
  let guard = 0;
  while (dist(hi) < 300 && guard < 50) {
    const remain = dist(hi);
    const hours = Math.min(48, Math.max(1, remain * 24));
    hi += hours * 3600 * 1000;
    guard += 1;
  }
  while (hi - lo > 20000) {
    const mid = (lo + hi) / 2;
    if (dist(mid) > 300) hi = mid;
    else lo = mid;
  }
  return new Date(hi);
}

export function tithiIndex(date) {
  return Math.floor(elongation(date) / 12) % 30;
}

export function tithiInfo(index) {
  const paksha = index < 15 ? "shukla" : "krishna";
  return {
    index,
    paksha,
    nameEn: TITHI_EN[index],
    nameTe: TITHI_TE[index],
    pakshaEn: paksha === "shukla" ? "Shukla paksha" : "Krishna paksha",
    pakshaTe: paksha === "shukla" ? "శుక్ల పక్షం" : "కృష్ణ పక్షం",
  };
}

export function nakshatraIndex(date) {
  return Math.floor(siderealMoon(date) / (360 / 27)) % 27;
}

export function yogaIndex(date) {
  return Math.floor(norm(siderealSun(date) + siderealMoon(date)) / (360 / 27)) % 27;
}

export function karanaAt(date) {
  const k = Math.floor(elongation(date) / 6) % 60;
  if (k === 0) return { en: "Kimstughna", te: "కింస్తుఘ్న" };
  if (k === 57) return { en: "Shakuni", te: "శకుని" };
  if (k === 58) return { en: "Chatushpada", te: "చతుష్పాద" };
  if (k === 59) return { en: "Naga", te: "నాగ" };
  const i = (k - 1) % 7;
  return { en: KARANA_REPEAT[i], te: KARANA_REPEAT_TE[i] };
}

export function observerFor(place) {
  return new Observer(place.latitude, place.longitude, place.elevation);
}

export function nextRiseSet(place, body, direction, start, limitDays = 2) {
  const hit = SearchRiseSet(body, observerFor(place), direction, start, limitDays);
  return hit ? hit.date : null;
}

const riseCache = new Map();

export function sunriseOn(place, key) {
  const id = `${place.latitude}|r|${key}`;
  if (riseCache.has(id)) return riseCache.get(id);
  const { year, month, day } = parseKey(key);
  const midnight = zonedTimeToUtc(year, month, day, 0, 0, 0, place.timeZone);
  const hit = nextRiseSet(place, Body.Sun, 1, midnight, 1);
  riseCache.set(id, hit);
  return hit;
}

export function sunsetOn(place, key) {
  const id = `${place.latitude}|s|${key}`;
  if (riseCache.has(id)) return riseCache.get(id);
  const { year, month, day } = parseKey(key);
  const noon = zonedTimeToUtc(year, month, day, 12, 0, 0, place.timeZone);
  const morning = new Date(noon.getTime() - 10 * 3600 * 1000);
  const hit = nextRiseSet(place, Body.Sun, -1, morning, 1);
  riseCache.set(id, hit);
  return hit;
}

/** Moonrises with a local date inside [start, end). */
export function moonrisesBetween(place, start, end) {
  const found = [];
  let cursor = new Date(start.getTime() - 2 * 3600 * 1000);
  while (cursor < end) {
    const hit = nextRiseSet(place, Body.Moon, 1, cursor, 2);
    if (!hit) break;
    if (hit >= start && hit < end) found.push(hit);
    cursor = new Date(hit.getTime() + 60 * 60 * 1000);
    if (hit >= end) break;
  }
  return found;
}

export function buildTithiSpans(start, end) {
  const spans = [];
  let cursor = new Date(start.getTime());
  let index = tithiIndex(new Date(cursor.getTime() + 60 * 1000));
  while (cursor < end) {
    const target = ((index + 1) * 12) % 360;
    const boundary = nextElongation(cursor, target);
    const spanEnd = boundary < end ? boundary : new Date(end.getTime());
    spans.push({
      index,
      ...tithiInfo(index),
      start: new Date(cursor.getTime()),
      end: spanEnd,
    });
    if (boundary >= end) break;
    cursor = boundary;
    index = (index + 1) % 30;
  }
  return spans;
}

export function buildSankrantis(start, end) {
  const names = [
    ["Mesha", "మేష"], ["Vrishabha", "వృషభ"], ["Mithuna", "మిథున"], ["Karka", "కర్కాటక"],
    ["Simha", "సింహ"], ["Kanya", "కన్య"], ["Tula", "తుల"], ["Vrishchika", "వృశ్చిక"],
    ["Dhanu", "ధనుస్సు"], ["Makara", "మకర"], ["Kumbha", "కుంభ"], ["Meena", "మీన"],
  ];
  const events = [];
  let cursor = new Date(start.getTime() - 2 * 86400000);
  const limit = new Date(end.getTime() + 2 * 86400000);
  let guard = 0;
  while (cursor < limit && guard < 20) {
    const lon = siderealSun(new Date(cursor.getTime() + 3600 * 1000));
    const target = ((Math.floor(lon / 30) + 1) * 30) % 360;
    const when = nextSiderealSun(cursor, target);
    const entered = target / 30;
    if (when >= start && when < end) {
      events.push({
        index: entered,
        nameEn: names[entered][0],
        nameTe: names[entered][1],
        masaIndex: entered,
        instant: when,
      });
    }
    cursor = new Date(when.getTime() + 2 * 86400000);
    guard += 1;
  }
  return events;
}

/**
 * Amanta lunar months run from one amavasya's end to the next.
 * The month takes the name of the sidereal sankranti that falls inside it.
 * No sankranti means an adhika month; two means a rare kshaya pairing.
 */
export function buildLunarMonths(spans, sankrantis) {
  const amavasyaEnds = spans.filter((span) => span.index === 29).map((span) => span.end);
  const months = [];
  for (let i = 0; i < amavasyaEnds.length - 1; i += 1) {
    const start = amavasyaEnds[i];
    const end = amavasyaEnds[i + 1];
    const inside = sankrantis.filter((item) => item.instant >= start && item.instant < end);
    let masaIndex = null;
    let adhika = false;
    let kshaya = false;
    if (inside.length === 1) masaIndex = inside[0].masaIndex;
    else if (inside.length === 0) adhika = true;
    else {
      masaIndex = inside[0].masaIndex;
      kshaya = true;
    }
    months.push({ start, end, masaIndex, adhika, kshaya, sankrantis: inside });
  }
  for (let i = 0; i < months.length; i += 1) {
    if (!months[i].adhika) continue;
    const follow = months.slice(i + 1).find((month) => month.masaIndex != null);
    months[i].masaIndex = follow ? follow.masaIndex : 0;
  }
  return months;
}

export function monthAt(months, date) {
  return months.find((month) => date >= month.start && date < month.end) || null;
}

export function masaLabel(month) {
  if (!month || month.masaIndex == null) {
    return { en: "—", te: "—" };
  }
  const prefixEn = month.adhika ? "Adhika " : "";
  const prefixTe = month.adhika ? "అధిక " : "";
  return {
    en: `${prefixEn}${MASA_EN[month.masaIndex]}`,
    te: `${prefixTe}${MASA_TE[month.masaIndex]}`,
    index: month.masaIndex,
    adhika: month.adhika,
  };
}

export function spanCovering(spans, date) {
  return spans.find((span) => date >= span.start && date < span.end) || null;
}

/**
 * Telugu observance date for a tithi.
 * If a local sunrise falls inside the tithi, that sunrise's calendar date is the day.
 * A kshaya tithi (no sunrise inside it) is kept on the civil date of its midpoint,
 * which is the day the tithi actually occurs.
 * When two sunrises fall inside, both dates are returned; callers pick.
 */
export function sunriseDatesForSpan(place, span) {
  const dates = [];
  let key = dateKey(new Date(span.start.getTime() - 20 * 3600 * 1000), place.timeZone);
  for (let i = 0; i < 5; i += 1) {
    const rise = sunriseOn(place, key);
    if (rise && rise >= span.start && rise < span.end) dates.push({ key, instant: rise });
    key = addDaysKey(key, 1);
    const { year, month, day } = parseKey(key);
    const probe = zonedTimeToUtc(year, month, day, 12, 0, 0, place.timeZone);
    if (probe > span.end.getTime() + 36 * 3600 * 1000) break;
  }
  return dates;
}

export function primaryDateForSpan(place, span) {
  const rises = sunriseDatesForSpan(place, span);
  if (rises.length) return rises[0].key;
  const mid = new Date((span.start.getTime() + span.end.getTime()) / 2);
  return dateKey(mid, place.timeZone);
}

/** Madhyahna is the middle fifth of the sunrise-to-sunset day. */
export function madhyahnaWindow(place, key) {
  const rise = sunriseOn(place, key);
  const set = sunsetOn(place, key);
  if (!rise || !set) return null;
  const len = set.getTime() - rise.getTime();
  return {
    start: new Date(rise.getTime() + (2 / 5) * len),
    end: new Date(rise.getTime() + (3 / 5) * len),
  };
}

export function madhyahnaDate(place, span) {
  let key = dateKey(new Date(span.start.getTime() - 30 * 3600 * 1000), place.timeZone);
  const hits = [];
  for (let i = 0; i < 5; i += 1) {
    const window = madhyahnaWindow(place, key);
    if (window && window.end > span.start && window.start < span.end) {
      const mid = new Date((window.start.getTime() + window.end.getTime()) / 2);
      hits.push({ key, coversMid: mid >= span.start && mid < span.end, window });
    }
    key = addDaysKey(key, 1);
  }
  const preferred = hits.find((hit) => hit.coversMid) || hits[0];
  return preferred ? preferred.key : primaryDateForSpan(place, span);
}

/**
 * Nishita is the middle of the night. The festival date is the sunrise-day
 * that owns that night (the evening you begin), not the after-midnight clock date.
 */
export function nishitaMoments(place, span) {
  const hits = [];
  let key = dateKey(new Date(span.start.getTime() - 40 * 3600 * 1000), place.timeZone);
  for (let i = 0; i < 6; i += 1) {
    const set = sunsetOn(place, key);
    const nextRise = sunriseOn(place, addDaysKey(key, 1));
    if (set && nextRise) {
      const mid = new Date((set.getTime() + nextRise.getTime()) / 2);
      if (mid >= span.start && mid < span.end) {
        hits.push({ key, instant: mid, sunset: set, sunrise: nextRise });
      }
    }
    key = addDaysKey(key, 1);
  }
  return hits;
}

export function sunsetDatesForSpan(place, span) {
  const dates = [];
  let key = dateKey(new Date(span.start.getTime() - 30 * 3600 * 1000), place.timeZone);
  for (let i = 0; i < 5; i += 1) {
    const set = sunsetOn(place, key);
    if (set && set >= span.start && set < span.end) dates.push({ key, instant: set });
    key = addDaysKey(key, 1);
  }
  return dates;
}

/** Arunodaya is two muhurtas, 96 minutes, before sunrise. */
export function arunodaya(place, key) {
  const rise = sunriseOn(place, key);
  if (!rise) return null;
  return new Date(rise.getTime() - 96 * 60 * 1000);
}

export function samvatsaraFor(date, ugadiKey) {
  const key = typeof date === "string" ? date : dateKey(date);
  const index = ugadiKey && key >= ugadiKey
    ? SAMVATSARA_ANCHOR_INDEX + 1
    : SAMVATSARA_ANCHOR_INDEX;
  const pair = SAMVATSARA[((index % 60) + 60) % 60];
  return { en: pair[0], te: pair[1], index };
}

export function shakaFor(date, ugadiKey) {
  const key = typeof date === "string" ? date : dateKey(date);
  return ugadiKey && key >= ugadiKey ? 1949 : 1948;
}

export function varaFor(key) {
  const { year, month, day } = parseKey(key);
  const noon = zonedTimeToUtc(year, month, day, 12, 0);
  const name = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "short" }).format(noon);
  const index = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(name);
  return { index, en: VARA_EN[index], te: VARA_TE[index] };
}

export function yogaName(index) {
  return { en: YOGA_EN[index], te: YOGA_TE[index] };
}

export function nakshatraName(index) {
  return { en: NAKSHATRA_EN[index], te: NAKSHATRA_TE[index] };
}

export function endOfAngle(start, read, step, size) {
  const current = Math.floor(read(start) / size);
  const target = ((current + 1) * size) % 360;
  const dist = (ms) => norm(target - read(new Date(ms)));
  let lo = start.getTime() + 1000;
  let hi = lo + step;
  let guard = 0;
  while (dist(hi) < 300 && guard < 40) {
    const remain = dist(hi);
    hi += Math.min(36, Math.max(0.3, remain / (size / (step / 3600000)))) * 3600 * 1000;
    guard += 1;
  }
  while (hi - lo > 30000) {
    const mid = (lo + hi) / 2;
    if (dist(mid) > 300) hi = mid;
    else lo = mid;
  }
  return new Date(hi);
}

const cache = new Map();

export function getPanchang(place = PLACE_48178) {
  const key = `${place.latitude},${place.longitude}`;
  if (cache.has(key)) return cache.get(key);
  const start = zonedTimeToUtc(2026, 11, 1, 0, 0);
  const end = zonedTimeToUtc(2028, 1, 20, 0, 0);
  const spans = buildTithiSpans(start, end);
  const sankrantis = buildSankrantis(start, end);
  const months = buildLunarMonths(spans, sankrantis);
  const ugadiKey = findUgadiKey(place, spans, months);
  const value = { place, start, end, spans, sankrantis, months, ugadiKey };
  cache.set(key, value);
  return value;
}

function findUgadiKey(place, spans, months) {
  const chaitra = months.find((month) => {
    if (month.masaIndex !== 0 || month.adhika) return false;
    const key = dateKey(month.start, place.timeZone);
    return key >= "2027-03-01" && key < "2027-06-01";
  });
  if (!chaitra) return "2027-04-07";
  const span = spans.find((item) =>
    item.index === 0 &&
    item.start >= chaitra.start &&
    item.start < new Date(chaitra.start.getTime() + 4 * 86400000));
  return span ? primaryDateForSpan(place, span) : dateKey(chaitra.start, place.timeZone);
}

export function describeInstant(place, date, data = getPanchang(place)) {
  const span = spanCovering(data.spans, date);
  const month = monthAt(data.months, date);
  const nak = nakshatraIndex(date);
  const yog = yogaIndex(date);
  const kar = karanaAt(date);
  return {
    at: date,
    span,
    tithi: span ? tithiInfo(span.index) : null,
    masa: masaLabel(month),
    month,
    nakshatra: nakshatraName(nak),
    nakshatraIndex: nak,
    yoga: yogaName(yog),
    karana: kar,
    samvatsara: samvatsaraFor(date, data.ugadiKey),
    shaka: shakaFor(date, data.ugadiKey),
  };
}
