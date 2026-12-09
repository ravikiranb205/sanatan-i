/**
 * Build-time speech for Sanatan-I.
 *
 * Reads content/liturgy.json and writes mp3 files under public/audio/.
 * Nothing here runs in the browser. With no key, the app uses speechSynthesis.
 *
 *   GOOGLE_TTS_API_KEY=... npm run tts
 *   AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=eastus npm run tts
 *
 * Optional:
 *   GOOGLE_TTS_VOICE=te-IN-Standard-B
 *   AZURE_SPEECH_VOICE=te-IN-MohanNeural
 *
 * Google is used when GOOGLE_TTS_API_KEY is set, otherwise Azure.
 * Voices default to a Telugu male "purohit" voice.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const liturgy = JSON.parse(await readFile(resolve(root, "content/liturgy.json"), "utf8"));
const audioDir = resolve(root, "public/audio");
const lineDir = resolve(audioDir, "lines");

function pieces() {
  const mantras = liturgy.mantras || [];
  const steps = (liturgy.guides || []).flatMap((guide) =>
    (guide.steps || []).map((step) => ({
      id: step.id,
      lines: step.lines || [],
    })));
  return [...mantras, ...steps].filter((piece) => piece.lines?.length);
}

function spokenText(piece) {
  return piece.lines.map((line) => line.text).join(". ");
}

async function googleMp3(text) {
  const voice = process.env.GOOGLE_TTS_VOICE || "te-IN-Standard-B";
  const response = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(process.env.GOOGLE_TTS_API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: "te-IN", name: voice },
        audioConfig: { audioEncoding: "MP3", speakingRate: 0.85 },
      }),
    },
  );
  if (!response.ok) {
    throw new Error(`Google TTS ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  const payload = await response.json();
  return { buffer: Buffer.from(payload.audioContent, "base64"), voice, engine: "google" };
}

function escapeSsml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function azureMp3(text) {
  const region = process.env.AZURE_SPEECH_REGION;
  const voice = process.env.AZURE_SPEECH_VOICE || "te-IN-MohanNeural";
  if (!region) throw new Error("AZURE_SPEECH_REGION is required with AZURE_SPEECH_KEY");
  const ssml = `<?xml version="1.0" encoding="utf-8"?>
<speak version="1.0" xml:lang="te-IN">
  <voice name="${voice}">${escapeSsml(text)}</voice>
</speak>`;
  const response = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": process.env.AZURE_SPEECH_KEY,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-16khz-128kbitrate-mono-mp3",
      "User-Agent": "Sanatan-I",
    },
    body: ssml,
  });
  if (!response.ok) {
    throw new Error(`Azure Speech ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  return { buffer: Buffer.from(await response.arrayBuffer()), voice, engine: "azure" };
}

async function synthesize(text) {
  if (process.env.GOOGLE_TTS_API_KEY) return googleMp3(text);
  if (process.env.AZURE_SPEECH_KEY) return azureMp3(text);
  return null;
}

const list = pieces();
const engineReady = Boolean(process.env.GOOGLE_TTS_API_KEY || process.env.AZURE_SPEECH_KEY);
if (!engineReady) {
  console.log("No GOOGLE_TTS_API_KEY or AZURE_SPEECH_KEY in the environment.");
  console.log("Leaving public/audio empty. The app will use the phone's speechSynthesis voice.");
  console.log("See README.md, section “Offline purohit voice”.");
  process.exit(0);
}

await mkdir(lineDir, { recursive: true });
const files = [];
let engine = null;
let voice = null;
for (const piece of list) {
  const full = await synthesize(spokenText(piece));
  engine = full.engine;
  voice = full.voice;
  await writeFile(resolve(audioDir, `${piece.id}.mp3`), full.buffer);
  files.push(piece.id);
  console.log("wrote", `${piece.id}.mp3`);
  for (const line of piece.lines) {
    const clip = await synthesize(line.text);
    await writeFile(resolve(lineDir, `${line.id}.mp3`), clip.buffer);
    console.log("wrote", `lines/${line.id}.mp3`);
  }
}

await writeFile(
  resolve(audioDir, "manifest.json"),
  `${JSON.stringify({ generated: true, engine, voice, language: "te-IN", files }, null, 2)}\n`,
);
console.log(`Generated ${files.length} mantra recordings with ${engine} (${voice}).`);
