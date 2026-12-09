import liturgy from "../content/liturgy.json";
import { chime, loadAudioManifest, playPiece, speakPiece, stopAudio } from "./audio.js";
import { RANGE_END, RANGE_START, buildFestivals, eventsOn, upcoming } from "./festivals.js";
import { UI } from "./i18n.js";
import { downloadIcs } from "./ics.js";
import {
  PLACE_48178,
  describeInstant,
  getPanchang,
  sunriseOn,
  sunsetOn,
  varaFor,
} from "./panchang.js";
import { dateKey, daysInMonth, formatClock, formatPretty, monthKey, parseKey } from "./time.js";

const place = PLACE_48178;
const data = getPanchang(place);
const events = buildFestivals(place, data);
const mantras = liturgy.mantras;

const state = {
  lang: localStorage.getItem("sanatan-i-lang") === "te" ? "te" : "en",
  filter: "all",
  month: monthKey(todayKey()),
  selected: todayKey(),
  mantraId: mantras[0].id,
  loop: false,
  playing: false,
  voice: "device",
  audioFiles: [],
  mala: Number(localStorage.getItem("sanatan-i-mala") || 0),
  rounds: Number(localStorage.getItem("sanatan-i-rounds") || 0),
  timerOn: false,
  timerBase: 0,
  timerMark: 0,
};

let timerHandle = 0;

function todayKey() {
  return dateKey(new Date(), place.timeZone);
}

function text(key) {
  return UI[state.lang][key];
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function otherLang() {
  return state.lang === "te" ? "en" : "te";
}

function route() {
  const parts = (location.hash.replace(/^#/, "") || "/").split("/").filter(Boolean);
  if (parts[0] === "calendar") return { name: "calendar", month: parts[1] };
  if (parts[0] === "festival") return { name: "festival", id: decodeURIComponent(parts[1] || "") };
  if (parts[0] === "chant") return { name: "chant", id: parts[1] };
  return { name: "home" };
}

function go(hash) {
  location.hash = hash;
}

function shell(body, tab) {
  const lang = state.lang;
  return `
    <header class="top">
      <img class="logo" src="./logo.svg" alt="Sanatan-I">
      <div>
        <h1 class="wordmark">Sanatan-I</h1>
        <p class="tagline">${esc(text("tagline"))}</p>
        <p class="place">${esc(text("place"))}</p>
      </div>
      <div class="lang">
        <button type="button" data-lang="te" aria-pressed="${lang === "te"}">తెలుగు</button>
        <button type="button" data-lang="en" aria-pressed="${lang === "en"}">English</button>
      </div>
    </header>
    <main class="screen">${body}</main>
    <nav class="tabs">
      <a href="#/" ${tab === "home" ? 'aria-current="page"' : ""}>${esc(text("home"))}</a>
      <a href="#/calendar" ${tab === "calendar" ? 'aria-current="page"' : ""}>${esc(text("calendar"))}</a>
      <a href="#/chant" ${tab === "chant" ? 'aria-current="page"' : ""}>${esc(text("japa"))}</a>
    </nav>`;
}

function dayInfo(key) {
  const rise = sunriseOn(place, key);
  const set = sunsetOn(place, key);
  const atRise = rise ? describeInstant(place, rise, data) : null;
  return { key, rise, set, atRise, vara: varaFor(key) };
}

function homeView() {
  const key = todayKey();
  const inRelease = key >= RANGE_START && key <= RANGE_END;
  const shown = inRelease ? key : (key < RANGE_START ? RANGE_START : RANGE_END);
  const info = dayInfo(shown);
  const tithi = info.atRise?.tithi;
  const now = describeInstant(place, new Date(), data);
  const showNow = inRelease && now.tithi && tithi && now.tithi.index !== tithi.index;
  const lang = state.lang;
  const name = lang === "te" ? tithi?.nameTe : tithi?.nameEn;
  const alt = lang === "te" ? tithi?.nameEn : tithi?.nameTe;
  const paksha = lang === "te" ? tithi?.pakshaTe : tithi?.pakshaEn;
  const items = upcoming(events, shown, 6);
  return shell(`
    ${inRelease ? "" : `<p class="note">${esc(text("rangeNote"))}</p>`}
    <article class="card">
      <p class="kicker">${esc(formatPretty(shown, lang))}</p>
      <h2>${esc(info.atRise?.samvatsara[lang] || "")} · ${esc(info.atRise?.masa[lang] || "")}</h2>
      <p class="quiet">${esc(text("shaka"))} ${info.atRise?.shaka ?? ""} · ${esc(info.vara[lang])}</p>
      <p class="kicker" style="margin-top:14px">${esc(text("todayTithi"))}</p>
      <p class="tithi-name">${esc(name || "")}</p>
      <p class="quiet">${esc(alt || "")} · ${esc(paksha || "")}</p>
      <p class="quiet">${esc(text("until"))} ${info.atRise?.span ? esc(formatClock(info.atRise.span.end)) : ""}</p>
      ${showNow ? `<p class="quiet">${esc(text("now"))}: ${esc(lang === "te" ? now.tithi.nameTe : now.tithi.nameEn)} ${esc(text("until"))} ${esc(formatClock(now.span.end))}</p>` : ""}
      <div class="meta">
        <div><span>${esc(text("nakshatra"))}</span>${esc(info.atRise?.nakshatra[lang] || "")}</div>
        <div><span>${esc(text("yoga"))}</span>${esc(info.atRise?.yoga[lang] || "")}</div>
        <div><span>${esc(text("karana"))}</span>${esc(info.atRise?.karana[lang] || "")}</div>
        <div><span>${esc(text("sunrise"))}</span>${info.rise ? esc(formatClock(info.rise)) : "—"}</div>
        <div><span>${esc(text("sunset"))}</span>${info.set ? esc(formatClock(info.set)) : "—"}</div>
      </div>
    </article>
    <h2>${esc(text("coming"))}</h2>
    <div class="list">
      ${items.map((item) => `
        <a class="row" href="#/festival/${encodeURIComponent(item.id)}">
          <span class="date-label">${esc(shortDate(item.date))}</span>
          <span><strong>${esc(item.title[lang])}</strong><span class="quiet">${esc(item.title[otherLang()])}</span></span>
        </a>`).join("")}
    </div>
    <p><a class="btn secondary" href="#/calendar">${esc(text("seeAll"))}</a></p>
    <p class="quiet">${esc(text("credits"))}</p>
  `, "home");
}

function spanWindow(item) {
  if (item.instant && !item.start) return formatClock(item.instant);
  if (!item.start || !item.end) return "";
  const startKey = dateKey(item.start, place.timeZone);
  const endKey = dateKey(item.end, place.timeZone);
  if (startKey === endKey) return `${formatClock(item.start)} – ${formatClock(item.end)}`;
  return `${shortDate(startKey)} ${formatClock(item.start)} – ${shortDate(endKey)} ${formatClock(item.end)}`;
}

function shortDate(key) {
  const { month, day } = parseKey(key);
  const months = state.lang === "te"
    ? ["జన", "ఫిబ్ర", "మార్చి", "ఏప్రి", "మే", "జూన్", "జూలై", "ఆగ", "సెప్టెం", "అక్టో", "నవం", "డిసెం"]
    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[month - 1]} ${day}`;
}

function monthTitle(key) {
  const { year, month } = parseKey(`${key}-01`);
  const date = new Date(Date.UTC(year, month - 1, 1, 17));
  return new Intl.DateTimeFormat(state.lang === "te" ? "te-IN" : "en-US", {
    timeZone: place.timeZone,
    month: "long",
    year: "numeric",
  }).format(date);
}

function shiftMonth(key, delta) {
  const { year, month } = parseKey(`${key}-01`);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  const next = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  if (next < RANGE_START.slice(0, 7) || next > RANGE_END.slice(0, 7)) return key;
  return next;
}

function filtered(list) {
  if (state.filter === "all") return list;
  if (state.filter === "festival") return list.filter((item) => item.kind === "festival");
  return list.filter((item) => item.kind === state.filter);
}

function calendarView() {
  const month = state.month;
  const { year, month: monthNum } = parseKey(`${month}-01`);
  const lead = varaFor(`${month}-01`).index;
  const count = daysInMonth(year, monthNum);
  const inMonth = events.filter((item) => item.date.startsWith(month));
  const visible = filtered(inMonth);
  const byDate = new Map();
  for (const item of visible) {
    if (!byDate.has(item.date)) byDate.set(item.date, []);
    byDate.get(item.date).push(item);
  }
  const heads = state.lang === "te"
    ? ["ఆది", "సోమ", "మంగళ", "బుధ", "గురు", "శుక్ర", "శని"]
    : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const cells = Array.from({ length: lead }, () => `<span></span>`).concat(
    Array.from({ length: count }, (_, index) => {
      const day = index + 1;
      const key = `${month}-${String(day).padStart(2, "0")}`;
      const hits = byDate.get(key) || [];
      const festival = hits.some((item) => item.kind === "festival");
      const dots = hits.slice(0, 3).map((item) => `<i class="dot${item.kind === "festival" ? " festival" : ""}"></i>`).join("");
      return `<button type="button" class="day${key === todayKey() ? " today" : ""}" data-day="${key}" aria-pressed="${state.selected === key}">${day}<span class="dots">${dots}</span></button>`;
    }),
  );
  const selectedEvents = (byDate.get(state.selected) || []).filter((item) => visible.includes(item));
  const chips = Object.entries(text("filters")).map(([id, label]) =>
    `<button type="button" data-filter="${id}" aria-pressed="${state.filter === id}">${esc(label)}</button>`).join("");
  const canPrev = month > RANGE_START.slice(0, 7);
  const canNext = month < RANGE_END.slice(0, 7);
  return shell(`
    <div class="month-bar">
      <button class="icon-btn" type="button" data-month="-1" ${canPrev ? "" : "disabled"} aria-label="Previous">‹</button>
      <h2>${esc(monthTitle(month))}</h2>
      <button class="icon-btn" type="button" data-month="1" ${canNext ? "" : "disabled"} aria-label="Next">›</button>
    </div>
    <div class="chips">${chips}</div>
    <div class="week">${heads.map((day) => `<span>${day}</span>`).join("")}</div>
    <div class="grid">${cells.join("")}</div>
    <h3 style="margin-top:16px">${state.selected ? esc(formatPretty(state.selected, state.lang)) : ""}</h3>
    <div class="list">
      ${selectedEvents.length ? selectedEvents.map((item) => `
        <a class="row single" href="#/festival/${encodeURIComponent(item.id)}">
          <span><strong>${esc(item.title[state.lang])}</strong><span class="quiet">${esc(item.title[otherLang()])}</span></span>
        </a>`).join("") : `<p class="quiet">${esc(text("empty"))}</p>`}
    </div>
    <button class="btn block" type="button" data-year-ics>${esc(text("addYear"))}</button>
    <p class="quiet">${esc(text("reminder"))}</p>
  `, "calendar");
}

function festivalView(id) {
  const item = events.find((entry) => entry.id === id);
  if (!item) return shell(`<p>${esc(text("empty"))}</p>`, "calendar");
  const lang = state.lang;
  const alt = otherLang();
  const windowText = spanWindow(item);
  return shell(`
    <button class="back" type="button" data-back>${esc(text("back"))}</button>
    <p class="kicker">${esc(formatPretty(item.date, lang))}</p>
    <h2>${esc(item.title[lang])}</h2>
    <p class="quiet">${esc(item.title[alt])}</p>
    <p class="quiet">${esc(lang === "te" ? item.anchorTe : item.anchorEn)}${windowText ? ` · ${esc(windowText)}` : ""}</p>
    ${item.note ? `<p class="note">${esc(item.note[lang])}</p>` : ""}
    <h3>${esc(text("about"))}</h3>
    <p>${esc(item.about[lang])}</p>
    <h3>${esc(text("practice"))}</h3>
    <p>${esc(item.practice[lang])}</p>
    <h3>${esc(text("also"))}</h3>
    <p>${esc(item.about[alt])}</p>
    <p>${esc(item.practice[alt])}</p>
    <button class="btn block" type="button" data-one-ics="${esc(item.id)}">${esc(text("addOne"))}</button>
    <p class="quiet">${esc(text("reminder"))}</p>
  `, "calendar");
}

function malaMarkup() {
  const beads = [];
  for (let i = 0; i < 108; i += 1) {
    const angle = -Math.PI / 2 + (i / 108) * Math.PI * 2;
    const x = 150 + 112 * Math.cos(angle);
    const y = 150 + 112 * Math.sin(angle);
    const on = i < state.mala;
    const mark = (i + 1) % 27 === 0;
    beads.push(`<circle class="bead${on ? " on" : ""}${mark ? " mark" : ""}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${mark ? 4.4 : 3.3}"></circle>`);
  }
  const label = state.mala === 108 ? text("complete") : text("count");
  return `
    <div class="mala-wrap" data-mala>
      <svg viewBox="0 0 300 300" aria-hidden="true">${beads.join("")}</svg>
      <button class="count-btn" type="button" data-tap>
        <b>${state.mala}</b>
        <span>${esc(label)}</span>
      </button>
    </div>
    <p class="quiet" style="text-align:center">${esc(text("rounds"))}: ${state.rounds}</p>
    <p style="text-align:center"><button class="btn secondary" type="button" data-reset-mala>${esc(text("reset"))}</button></p>`;
}

function timerText() {
  const ms = state.timerOn ? state.timerBase + (Date.now() - state.timerMark) : state.timerBase;
  const total = Math.floor(ms / 1000);
  const min = String(Math.floor(total / 60)).padStart(2, "0");
  const sec = String(total % 60).padStart(2, "0");
  return `${min}:${sec}`;
}

function voiceCopy() {
  if (state.voice === "file") return text("voiceFile");
  if (state.voice === "te") return text("voiceTe");
  if (state.voice === "hi") return text("voiceHi");
  if (state.voice === "default") return text("voiceDefault");
  return text("voiceDevice");
}

function chantView() {
  const piece = mantras.find((item) => item.id === state.mantraId) || mantras[0];
  const lang = state.lang;
  const hasFile = state.audioFiles.includes(piece.id);
  return shell(`
    <div class="mantra-switch">
      ${mantras.map((item) => `<button type="button" data-mantra="${item.id}" aria-pressed="${item.id === piece.id}">${esc(item.title[lang])}</button>`).join("")}
    </div>
    <article class="card">
      ${piece.lines.map((line) => `<p class="script-te">${esc(line.text)}</p><p class="script-de">${esc(line.devanagari)}</p><p class="script-en">${esc(line.transliteration)}</p>`).join("")}
      <div class="actions">
        <button class="btn" type="button" data-play>${esc(state.playing ? text("pause") : text("play"))}</button>
        <button class="btn secondary" type="button" data-loop aria-pressed="${state.loop}">${esc(text("loop"))}</button>
      </div>
    </article>
    ${malaMarkup()}
    <p class="voice" data-voice>${esc(hasFile && state.voice === "device" ? text("voiceFile") : voiceCopy())}</p>
    <p class="quiet">${esc(text("meaning"))}: ${esc(piece.meaning[lang])}</p>
    <article class="card timer">
      <div>
        <span class="quiet">${esc(text("timer"))}</span>
        <b data-timer>${timerText()}</b>
      </div>
      <button class="btn" type="button" data-timer-toggle>${esc(state.timerOn ? text("pause") : text("start"))}</button>
    </article>
  `, "chant");
}

function render() {
  const current = route();
  if (current.name === "calendar" && current.month) state.month = current.month;
  if (current.name === "chant" && current.id && mantras.some((item) => item.id === current.id)) {
    state.mantraId = current.id;
  }
  const root = document.querySelector("#app");
  const html = current.name === "calendar"
    ? calendarView()
    : current.name === "festival"
      ? festivalView(current.id)
      : current.name === "chant"
        ? chantView()
        : homeView();
  root.innerHTML = html;
  bind(current);
  if (current.name === "chant") startTimerPaint();
  else stopTimerPaint();
}

function bind(current) {
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.onclick = () => {
      state.lang = button.dataset.lang;
      localStorage.setItem("sanatan-i-lang", state.lang);
      document.documentElement.lang = state.lang === "te" ? "te" : "en";
      render();
    };
  });
  document.querySelector("[data-back]")?.addEventListener("click", () => history.back());
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.onclick = () => {
      state.filter = button.dataset.filter;
      render();
    };
  });
  document.querySelectorAll("[data-month]").forEach((button) => {
    button.onclick = () => {
      state.month = shiftMonth(state.month, Number(button.dataset.month));
      state.selected = `${state.month}-01`;
      go(`/calendar/${state.month}`);
    };
  });
  document.querySelectorAll("[data-day]").forEach((button) => {
    button.onclick = () => {
      state.selected = button.dataset.day;
      render();
    };
  });
  document.querySelector("[data-year-ics]")?.addEventListener("click", () => {
    downloadIcs("sanatan-i-2026-2027.ics", filtered(events));
  });
  document.querySelector("[data-one-ics]")?.addEventListener("click", (event) => {
    const item = events.find((entry) => entry.id === event.currentTarget.dataset.oneIcs);
    if (item) downloadIcs(`sanatan-i-${item.date}.ics`, [item]);
  });
  if (current.name === "chant") bindChant();
}

function bindChant() {
  document.querySelectorAll("[data-mantra]").forEach((button) => {
    button.onclick = () => {
      stopAudio();
      state.playing = false;
      state.voice = state.audioFiles.includes(button.dataset.mantra) ? "file" : "device";
      go(`/chant/${button.dataset.mantra}`);
    };
  });
  document.querySelector("[data-play]")?.addEventListener("click", togglePlay);
  document.querySelector("[data-loop]")?.addEventListener("click", () => {
    state.loop = !state.loop;
    render();
  });
  document.querySelector("[data-tap]")?.addEventListener("click", tapMala);
  document.querySelector("[data-reset-mala]")?.addEventListener("click", () => {
    state.mala = 0;
    state.rounds = 0;
    localStorage.setItem("sanatan-i-mala", "0");
    localStorage.setItem("sanatan-i-rounds", "0");
    render();
  });
  document.querySelector("[data-timer-toggle]")?.addEventListener("click", () => {
    if (state.timerOn) {
      state.timerBase += Date.now() - state.timerMark;
      state.timerOn = false;
    } else {
      state.timerMark = Date.now();
      state.timerOn = true;
    }
    render();
  });
}

function piece() {
  return mantras.find((item) => item.id === state.mantraId) || mantras[0];
}

function togglePlay() {
  if (state.playing) {
    stopAudio();
    state.playing = false;
    render();
    return;
  }
  const current = piece();
  const hasFile = state.audioFiles.includes(current.id);
  const onState = (mode) => {
    if (mode === "ended") {
      state.playing = false;
      if (route().name === "chant") render();
      return;
    }
    state.voice = mode === "file" ? "file" : mode;
    state.playing = mode !== "missing";
    const banner = document.querySelector("[data-voice]");
    if (banner) banner.textContent = voiceCopy();
    const play = document.querySelector("[data-play]");
    if (play) play.textContent = text("pause");
  };
  if (hasFile) playPiece(current, { loop: state.loop, onState });
  else speakPiece(current, { loop: state.loop, onState });
  state.playing = true;
  const play = document.querySelector("[data-play]");
  if (play) play.textContent = text("pause");
}

function tapMala() {
  if (state.mala >= 108) state.mala = 0;
  state.mala += 1;
  if (state.mala === 108) {
    state.rounds += 1;
    chime();
  }
  localStorage.setItem("sanatan-i-mala", String(state.mala));
  localStorage.setItem("sanatan-i-rounds", String(state.rounds));
  const wrap = document.querySelector("[data-mala]")?.parentElement;
  if (!wrap) return;
  const block = document.createElement("div");
  block.innerHTML = malaMarkup();
  const fresh = block.firstElementChild;
  document.querySelector("[data-mala]").replaceWith(fresh);
  fresh.querySelector("[data-tap]").onclick = tapMala;
  const rounds = fresh.nextElementSibling;
  if (rounds) rounds.textContent = `${text("rounds")}: ${state.rounds}`;
}

function startTimerPaint() {
  stopTimerPaint();
  timerHandle = window.setInterval(() => {
    const node = document.querySelector("[data-timer]");
    if (node) node.textContent = timerText();
  }, 250);
}

function stopTimerPaint() {
  if (timerHandle) window.clearInterval(timerHandle);
  timerHandle = 0;
}

export async function startApp() {
  document.documentElement.lang = state.lang === "te" ? "te" : "en";
  const manifest = await loadAudioManifest();
  state.audioFiles = manifest.generated ? manifest.files || [] : [];
  window.addEventListener("hashchange", () => {
    stopAudio();
    state.playing = false;
    render();
  });
  if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = () => {};
    window.speechSynthesis.getVoices();
  }
  render();
}

export { events, todayKey };
