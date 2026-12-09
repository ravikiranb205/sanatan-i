/** America/Detroit helpers. No dependency on the astronomy library. */

export const TIME_ZONE = "America/Detroit";

const weekdayFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  weekday: "short",
});

export function zonedParts(date, timeZone = TIME_ZONE) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const bag = {};
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== "literal") bag[part.type] = part.value;
  }
  return {
    year: Number(bag.year),
    month: Number(bag.month),
    day: Number(bag.day),
    hour: Number(bag.hour),
    minute: Number(bag.minute),
    second: Number(bag.second),
  };
}

export function dateKey(date, timeZone = TIME_ZONE) {
  const p = zonedParts(date, timeZone);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function pad(n) {
  return String(n).padStart(2, "0");
}

/** UTC instant of a wall-clock time in America/Detroit. */
export function zonedTimeToUtc(year, month, day, hour = 0, minute = 0, second = 0, timeZone = TIME_ZONE) {
  let utc = Date.UTC(year, month - 1, day, hour, minute, second);
  for (let i = 0; i < 4; i += 1) {
    const p = zonedParts(new Date(utc), timeZone);
    const got = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    const want = Date.UTC(year, month - 1, day, hour, minute, second);
    const shift = want - got;
    if (shift === 0) break;
    utc += shift;
  }
  return new Date(utc);
}

export function parseKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return { year, month, day };
}

export function addDaysKey(key, days) {
  const { year, month, day } = parseKey(key);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return `${utc.getUTCFullYear()}-${pad(utc.getUTCMonth() + 1)}-${pad(utc.getUTCDate())}`;
}

export function weekdayIndex(key) {
  const { year, month, day } = parseKey(key);
  const noon = zonedTimeToUtc(year, month, day, 12, 0);
  const name = weekdayFmt.format(noon);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(name);
}

export function formatClock(date, timeZone = TIME_ZONE) {
  const p = zonedParts(date, timeZone);
  const hour12 = p.hour % 12 || 12;
  const suffix = p.hour < 12 ? "AM" : "PM";
  return `${hour12}:${pad(p.minute)} ${suffix}`;
}

export function formatPretty(key, lang) {
  const { year, month, day } = parseKey(key);
  const noon = zonedTimeToUtc(year, month, day, 12, 0);
  return new Intl.DateTimeFormat(lang === "te" ? "te-IN" : "en-US", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(noon);
}

export function monthKey(key) {
  return key.slice(0, 7);
}

export function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function compareKey(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
