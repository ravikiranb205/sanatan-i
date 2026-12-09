import { PLACE_48178, PLACE_DETROIT, getPanchang } from "../src/panchang.js";
import { buildFestivals, pradoshaKey, sankashtiKey } from "../src/festivals.js";
import { dateKey, formatClock, zonedTimeToUtc } from "../src/time.js";

const EXPECT = {
  "dhanurmasam-2026-12-15": "2026-12-15",
  "vaikuntha-2026-12-20": "2026-12-20",
  "bhogi-2027-01-13": "2027-01-13",
  "sankranti-2027-01-14": "2027-01-14",
  "kanuma-2027-01-15": "2027-01-15",
  "mukkanuma-2027-01-16": "2027-01-16",
  "panchami-2027-02-11": "2027-02-11",
  "ratha-2027-02-13": "2027-02-13",
  "shivaratri-2027-03-06": "2027-03-06",
  "holi-2027-03-21": "2027-03-21",
  "ugadi-2027-04-07": "2027-04-07",
  "rama-2027-04-14": "2027-04-14",
  "akshaya-2027-05-08": "2027-05-08",
  "hanuman-2027-05-30": "2027-05-30",
  "guru-2027-07-18": "2027-07-18",
  "varalakshmi-2027-08-13": "2027-08-13",
  "rakhi-2027-08-16": "2027-08-16",
  "krishna-2027-08-24": "2027-08-24",
  "vinayaka-2027-09-03": "2027-09-03",
  "bathukamma-2027-09-29": "2027-09-29",
  "navaratri-2027-09-30": "2027-09-30",
  "durga-2027-10-07": "2027-10-07",
  "mahanavami-2027-10-08": "2027-10-08",
  "dussehra-2027-10-09": "2027-10-09",
  "atla-2027-10-17": "2027-10-17",
  "naraka-2027-10-28": "2027-10-28",
  "deepavali-2027-10-28": "2027-10-28",
  "nagula-2027-11-01": "2027-11-01",
  "skanda-2027-11-04": "2027-11-04",
  "karthika-2027-11-13": "2027-11-13",
  "dhanurmasam-2027-12-16": "2027-12-16",
  "vaikuntha-2027-12-09": "2027-12-09",
};

const DRIK_PRADOSH = [
  "2027-01-04", "2027-01-19", "2027-02-03", "2027-02-18", "2027-03-05", "2027-03-19",
  "2027-04-03", "2027-04-18", "2027-05-03", "2027-05-17", "2027-06-02", "2027-06-15",
  "2027-07-01", "2027-07-15", "2027-07-30", "2027-08-13", "2027-08-29", "2027-09-12",
  "2027-09-27", "2027-10-12", "2027-10-26", "2027-11-11", "2027-11-25", "2027-12-10",
  "2027-12-24",
];

const DRIK_SANKASHTI = [
  "2027-01-25", "2027-02-23", "2027-03-25", "2027-04-23", "2027-05-23", "2027-06-22",
  "2027-07-21", "2027-08-20", "2027-09-19", "2027-10-18", "2027-11-16", "2027-12-16",
];

const DRIK_EKADASHI_PRIMARY = [
  "2027-01-02", "2027-01-18", "2027-02-01", "2027-02-16", "2027-03-03", "2027-03-18",
  "2027-04-02", "2027-04-16", "2027-05-02", "2027-05-16", "2027-05-31", "2027-06-14",
  "2027-06-30", "2027-07-13", "2027-07-29", "2027-08-12", "2027-08-27", "2027-09-11",
  "2027-09-26", "2027-10-10", "2027-10-25", "2027-11-09", "2027-11-23", "2027-12-09",
  "2027-12-23",
];

function minutesBetween(a, b) {
  return Math.abs(a.getTime() - b.getTime()) / 60000;
}

function byId(events) {
  return new Map(events.map((item) => [item.id, item]));
}

let failed = 0;
function fail(message) {
  failed += 1;
  console.error("FAIL", message);
}

const detroit = getPanchang(PLACE_DETROIT);
const local = getPanchang(PLACE_48178);
const detroitEvents = buildFestivals(PLACE_DETROIT, detroit);
const localEvents = buildFestivals(PLACE_48178, local);
const got = byId(detroitEvents);

for (const [id, date] of Object.entries(EXPECT)) {
  const item = got.get(id);
  if (!item) fail(`missing ${id}`);
  else if (item.date !== date) fail(`${id} is ${item.date}, expected ${date}`);
}

const ugadi = detroit.spans.find((span) => span.index === 0 && dateKey(span.start) === "2027-04-06");
const ugadiTarget = zonedTimeToUtc(2027, 4, 6, 19, 50);
if (!ugadi || minutesBetween(ugadi.start, ugadiTarget) > 3) {
  fail(`Ugadi tithi start off by ${ugadi ? minutesBetween(ugadi.start, ugadiTarget).toFixed(1) : "missing"} min`);
} else {
  console.log(`Ugadi Padyami begins ${formatClock(ugadi.start)} (Drik 7:50 PM, off ${minutesBetween(ugadi.start, ugadiTarget).toFixed(1)} min)`);
}

const makara = detroit.sankrantis.find((item) => item.nameEn === "Makara" && dateKey(item.instant).startsWith("2027"));
const makaraTarget = zonedTimeToUtc(2027, 1, 14, 10, 44);
if (!makara || minutesBetween(makara.instant, makaraTarget) > 8) {
  fail(`Makara sankranti off by ${makara ? minutesBetween(makara.instant, makaraTarget).toFixed(1) : "missing"} min`);
} else {
  console.log(`Makara Sankranti ${formatClock(makara.instant)} (Drik 10:44 AM, off ${minutesBetween(makara.instant, makaraTarget).toFixed(1)} min)`);
}

const ashtami = detroit.spans.find((span) => span.index === 22 && dateKey(span.start) === "2027-08-24");
const ashtamiEnd = zonedTimeToUtc(2027, 8, 25, 9, 49);
if (!ashtami || minutesBetween(ashtami.end, ashtamiEnd) > 3) {
  fail(`Krishnashtami tithi end off by ${ashtami ? minutesBetween(ashtami.end, ashtamiEnd).toFixed(1) : "missing"} min`);
} else {
  console.log(`Shravana Krishna Ashtami ends ${formatClock(ashtami.end)} (Drik 9:49 AM, off ${minutesBetween(ashtami.end, ashtamiEnd).toFixed(1)} min)`);
}

function datesOf(events, kind) {
  return events.filter((item) => item.kind === kind && item.date.startsWith("2027")).map((item) => item.date);
}

const pradosh = datesOf(detroitEvents, "pradosham");
for (const date of DRIK_PRADOSH) {
  if (!pradosh.includes(date)) fail(`pradosham missing ${date}`);
}
for (const date of pradosh) {
  if (!DRIK_PRADOSH.includes(date)) fail(`extra pradosham ${date}`);
}

const sankashti = datesOf(detroitEvents, "sankashti");
for (const date of DRIK_SANKASHTI) {
  if (!sankashti.includes(date)) fail(`sankashti missing ${date}`);
}
for (const date of sankashti) {
  if (!DRIK_SANKASHTI.includes(date)) fail(`extra sankashti ${date}`);
}

const ekadashi = datesOf(detroitEvents, "ekadashi").filter((date) => date !== "2027-12-09");
const ekadashiPlusVaikuntha = [...ekadashi, "2027-12-09"].sort();
for (const date of DRIK_EKADASHI_PRIMARY) {
  if (!ekadashiPlusVaikuntha.includes(date)) fail(`ekadashi missing ${date}`);
}

const localById = byId(localEvents);
const shifted = [];
for (const [id, date] of Object.entries(EXPECT)) {
  const item = localById.get(id);
  if (item && item.date !== date) shifted.push(`${id}: 48178 ${item.date}, Detroit ${date}`);
}
if (shifted.length) {
  console.log("48178 differs from Detroit:");
  for (const line of shifted) console.log(" ", line);
} else {
  console.log("48178 matches Detroit on every checked festival date.");
}

console.log(`Festivals in the 48178 year: ${localEvents.length}`);
if (failed) {
  console.error(`${failed} checks failed`);
  process.exit(1);
}
console.log("All checked festival dates match.");
