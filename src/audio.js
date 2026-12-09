let active = null;

export async function loadAudioManifest() {
  try {
    const response = await fetch("./audio/manifest.json", { cache: "no-cache" });
    if (!response.ok) return { generated: false, files: [] };
    return await response.json();
  } catch {
    return { generated: false, files: [] };
  }
}

export function stopAudio() {
  if (!active) return;
  active.stop();
  active = null;
}

export function playPiece(piece, { loop, onState }) {
  stopAudio();
  const audio = new Audio(`./audio/${piece.id}.mp3`);
  let settled = false;
  const fallback = () => {
    if (settled) return;
    settled = true;
    active = null;
    speakPiece(piece, { loop, onState });
  };
  audio.loop = loop;
  audio.onended = () => {
    if (!loop) onState("ended");
  };
  audio.onerror = fallback;
  active = {
    kind: "file",
    stop() {
      settled = true;
      audio.pause();
      audio.src = "";
    },
  };
  return audio.play().then(() => {
    settled = true;
    onState("file");
  }).catch(fallback);
}

export function speakPiece(piece, { loop, onState }) {
  if (!window.speechSynthesis) {
    onState("missing");
    return;
  }
  const voices = window.speechSynthesis.getVoices();
  const telugu = voices.find((voice) => voice.lang.toLowerCase().startsWith("te"));
  const hindi = voices.find((voice) => voice.lang.toLowerCase().startsWith("hi"));
  let text;
  let mode;
  if (telugu) {
    text = piece.lines.map((line) => line.text).join(". ");
    mode = "te";
  } else if (hindi) {
    text = piece.lines.map((line) => line.devanagari).join(" ");
    mode = "hi";
  } else {
    text = piece.lines.map((line) => line.transliteration).join(". ");
    mode = "default";
  }
  const utterance = new SpeechSynthesisUtterance(text);
  if (telugu) {
    utterance.voice = telugu;
    utterance.lang = telugu.lang;
  } else if (hindi) {
    utterance.voice = hindi;
    utterance.lang = hindi.lang;
  } else {
    utterance.lang = "en-US";
  }
  utterance.rate = 0.78;
  let stopped = false;
  utterance.onend = () => {
    if (stopped) return;
    if (loop && active?.kind === "speech") speakPiece(piece, { loop, onState });
    else onState("ended");
  };
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  active = {
    kind: "speech",
    mode,
    stop() {
      stopped = true;
      window.speechSynthesis.cancel();
    },
  };
  onState(mode);
}

export function chime() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  const ctx = new Context();
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.25, now + 0.02);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
  master.connect(ctx.destination);
  for (const [freq, type, gain] of [[523.25, "sine", 0.7], [784, "sine", 0.35], [1046.5, "triangle", 0.15]]) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.value = gain;
    osc.connect(amp);
    amp.connect(master);
    osc.start(now);
    osc.stop(now + 1.6);
  }
  setTimeout(() => ctx.close(), 2000);
}
