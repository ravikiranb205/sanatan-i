import { formatClock } from "./time.js";
import { parseKey, zonedTimeToUtc } from "./time.js";

function pad(n) {
  return String(n).padStart(2, "0");
}

function stamp(date) {
  const p = {
    y: date.getUTCFullYear(),
    m: date.getUTCMonth() + 1,
    d: date.getUTCDate(),
    h: date.getUTCHours(),
    min: date.getUTCMinutes(),
    s: date.getUTCSeconds(),
  };
  return `${p.y}${pad(p.m)}${pad(p.d)}T${pad(p.h)}${pad(p.min)}${pad(p.s)}Z`;
}

function localStamp(key, hour, minute) {
  const { year, month, day } = parseKey(key);
  return `${year}${pad(month)}${pad(day)}T${pad(hour)}${pad(minute)}00`;
}

function escapeText(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function fold(line) {
  const chunks = [];
  let rest = line;
  while (rest.length > 73) {
    chunks.push(rest.slice(0, 73));
    rest = ` ${rest.slice(73)}`;
  }
  chunks.push(rest);
  return chunks.join("\r\n");
}

function describe(event) {
  const lines = [
    event.title.en,
    event.title.te,
    "",
    event.about.en,
    event.about.te,
    "",
    event.practice.en,
    event.practice.te,
  ];
  if (event.start && event.end) {
    lines.push("", `Tithi: ${formatClock(event.start)} – ${formatClock(event.end)} (Detroit time)`);
  }
  if (event.instant) {
    lines.push("", `Moment: ${formatClock(event.instant)} (Detroit time)`);
  }
  if (event.note) lines.push("", event.note.en);
  lines.push(
    "",
    "Sanatan-I reminder for 48178, Michigan. Alert at 6:00 PM the evening before and at 7:00 AM on the day.",
  );
  return lines.join("\n");
}

function vevent(event) {
  const uid = `${event.id}@sanatan-i.local`;
  const lines = [
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART;TZID=America/Detroit:${localStamp(event.date, 7, 0)}`,
    `DTEND;TZID=America/Detroit:${localStamp(event.date, 7, 30)}`,
    fold(`SUMMARY:${escapeText(`${event.title.en} · ${event.title.te}`)}`),
    fold(`DESCRIPTION:${escapeText(describe(event))}`),
    "LOCATION:48178\\, Michigan",
    "BEGIN:VALARM",
    "TRIGGER:-PT13H",
    "ACTION:DISPLAY",
    fold(`DESCRIPTION:${escapeText(`Tomorrow: ${event.title.en}`)}`),
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:PT0S",
    "ACTION:DISPLAY",
    fold(`DESCRIPTION:${escapeText(`This morning: ${event.title.en}`)}`),
    "END:VALARM",
    "END:VEVENT",
  ];
  return lines.join("\r\n");
}

const VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  "TZID:America/Detroit",
  "X-LIC-LOCATION:America/Detroit",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:-0500",
  "TZOFFSETTO:-0400",
  "TZNAME:EDT",
  "DTSTART:19700308T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:-0400",
  "TZOFFSETTO:-0500",
  "TZNAME:EST",
  "DTSTART:19701101T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
].join("\r\n");

export function buildIcs(events) {
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sanatan-I//Panchangam//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Sanatan-I",
    "X-WR-TIMEZONE:America/Detroit",
    VTIMEZONE,
    ...events.map(vevent),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  return body;
}

export function downloadIcs(filename, events) {
  const blob = new Blob([buildIcs(events)], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function morningOf(key) {
  const { year, month, day } = parseKey(key);
  return zonedTimeToUtc(year, month, day, 7, 0);
}
