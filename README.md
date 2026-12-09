# Sanatan-I

A free, installable iPhone web app for a Sanatan day at home: Telugu panchangam, festivals, and japa. It is a static site. After the first load it works offline. Nothing here calls a paid service while the app is open.

The pilot place is the 48178 area of Michigan, in the America/Detroit time zone. The coordinates used are 42.4606° N, 83.6513° W. No personal data is stored or shown.

## Name and look

**Sanatan-I.** The mark is a minimal Shiva third eye: a vertical eye, a small crescent, and a tripundra of three lines, in maroon, saffron, and gold on warm ivory. Icons at 180, 192, and 512 pixels are generated from `public/logo.svg`.

```bash
npm run icons
```

## Run it

```bash
npm install
npm run check
npm run build
npm run preview
```

Open http://127.0.0.1:4173 on a phone-sized window. `npm run dev` starts a live reload server.

On an iPhone, open the hosted site in Safari, tap Share, then **Add to Home Screen**. The manifest name and the Apple touch icon are both Sanatan-I. The status bar uses the maroon theme, and the layout respects the notch and the home indicator.

## What is in Release 1

- Today’s tithi, nakshatra, yoga, karana, sunrise, and sunset, plus the Telugu month and the Shalivahana year. Parabhava runs until Ugadi; Plavanga begins on 7 April 2027.
- A month calendar from December 2026 through December 2027, with filters.
- Major Telugu observances and the monthly vrats: Ekadashi, Pournami, Amavasya, Sankashti, and Pradosham.
- Each festival has a short note in Telugu and in English: what it is, and what is usually done.
- A language toggle. The choice is kept on the phone.
- Japa for six mantras, shown in Telugu, Devanagari, and English letters, with a 108-bead mala, a completion chime, a session timer, and looped playback.
- An `.ics` file for one observance or for the whole year.

## How the dates are found

Tithis are the Moon’s elongation from the Sun, computed with [astronomy-engine](https://github.com/cosinekitty/astronomy-engine), not typed in by hand. Nakshatra, yoga, and sankranti use the Lahiri (Chitrapaksha) ayanamsa on top of that same Sun and Moon.

The Telugu calendar here is amanta: the month ends at Amavasya, and the month takes its name from the sankranti that falls inside it. A festival day is not always “the sunrise tithi”:

| Observance | Rule used |
| --- | --- |
| Most tithis, including Ekadashi, Pournami, Amavasya, Ugadi | The sunrise that falls inside the tithi. If the tithi contains no sunrise (kshaya), the day on which it occurs. |
| Rama Navami, Vinayaka Chavithi, Nagula Chavithi, Akshaya Tritiya, Atla Taddi | The tithi at midday (madhyahna). |
| Maha Shivaratri, Sri Krishnashtami | The night whose nishita (the middle of the night) falls in the tithi. The date is that evening, even when the puja is after midnight. |
| Pradosham | Trayodashi around sunset. If the tithi begins in the hour after sunset, that evening is kept. |
| Sankashti | Krishna Chaviti at moonrise. A moonrise just after midnight belongs to the previous evening. |
| Makara Sankranti and Dhanurmasam | The Detroit clock time when the Sun enters that sidereal sign. Bhogi is the day before; Kanuma and Mukkanuma follow. |
| Varalakshmi Vratam | The Friday of Shravana Shukla before Pournami, or Pournami itself when that falls on a Friday. |

`npm run check` rebuilds the year for Detroit (Drik Panchang’s city fix, 42°19′53″ N, 83°02′44″ W) and for 48178. The table is what the app shows. Ugadi, Rama Navami, Vinayaka Chavithi, Vijayadashami, Deepavali, Naraka Chaturdashi, Makara Sankranti, Maha Shivaratri, and every 2027 Pradosham, Sankashti, and sunrise Ekadashi were compared with Drik Panchang for Detroit. The other rows match a Telugu amanta calendar for Detroit, except Krishnashtami and Vaikuntha Ekadashi in December 2026, which are discussed below. Subrahmanya Shashthi is the sunrise tithi and was not on the Drik pages used for this check.

### Dates checked

These are the dates Sanatan-I shows for 48178. They are the same dates it computes for Detroit city.

| Observance | Date |
| --- | --- |
| Dhanurmasam begins | Tue 15 Dec 2026, 11:55 PM |
| Vaikuntha Ekadashi | Sun 20 Dec 2026 |
| Bhogi | Wed 13 Jan 2027 |
| Makara Sankranti | Thu 14 Jan 2027, 10:40 AM |
| Kanuma | Fri 15 Jan 2027 |
| Mukkanuma | Sat 16 Jan 2027 |
| Vasanta Panchami | Thu 11 Feb 2027 |
| Ratha Saptami | Sat 13 Feb 2027 |
| Maha Shivaratri | Sat 6 Mar 2027 |
| Holi (Kamuni Panduga) | Sun 21 Mar 2027 |
| Ugadi | Wed 7 Apr 2027 |
| Sri Rama Navami | Wed 14 Apr 2027 |
| Akshaya Tritiya | Sat 8 May 2027 |
| Hanuman Jayanti (Vaishakha Krishna Dashami) | Sun 30 May 2027 |
| Guru Pournami | Sun 18 Jul 2027 |
| Varalakshmi Vratam | Fri 13 Aug 2027 |
| Rakhi Pournami | Mon 16 Aug 2027 |
| Sri Krishnashtami | Tue 24 Aug 2027 |
| Vinayaka Chavithi | Fri 3 Sep 2027 |
| Bathukamma begins | Wed 29 Sep 2027 |
| Sharad Navaratri begins | Thu 30 Sep 2027 |
| Durgashtami | Thu 7 Oct 2027 |
| Mahanavami | Fri 8 Oct 2027 |
| Vijayadashami | Sat 9 Oct 2027 |
| Atla Taddi | Sun 17 Oct 2027 |
| Naraka Chaturdashi and Lakshmi puja | Thu 28 Oct 2027 |
| Nagula Chavithi | Mon 1 Nov 2027 |
| Subrahmanya Shashthi | Thu 4 Nov 2027 |
| Karthika Pournami | Sat 13 Nov 2027 |
| Dhanurmasam begins again | Thu 16 Dec 2027, 6:09 AM |
| Mokshada / Vaikuntha Ekadashi | Thu 9 Dec 2027 |

Also matched to Drik Panchang for Detroit, for all of 2027: 25 Pradosham dates, 12 Sankashti dates, and the sunrise Ekadashi dates used by the Telugu month tables (2 and 18 Jan, 1 and 16 Feb, 3 and 18 Mar, 2 and 16 Apr, 2, 16 and 31 May, 14 and 30 Jun, 13 and 29 Jul, 12 and 27 Aug, 11 and 26 Sep, 10 and 25 Oct, 9 and 23 Nov, 9 and 23 Dec).

Clock checks against Drik, Detroit time:

- Ugadi Padyami begins 7:51 PM on 6 Apr 2027. Drik says 7:50 PM. About 1 minute.
- Shravana Krishna Ashtami ends 9:50 AM on 25 Aug 2027. Drik says 9:49 AM. About 1 minute.
- Makara Sankranti is 10:40 AM on 14 Jan 2027. Drik says 10:44 AM. About 3 minutes. The date does not change. The other 2027 sankrantis are early by a similar amount and land on Drik’s dates, including Kumbha, Meena, Mesha, and Dhanu (16 Dec 2027, 6:09 AM; Drik 6:12 AM).

48178 is about 40 miles west of the Detroit city fix Drik uses. Local sunrise is roughly two minutes later. None of the checked festival dates move.

### Where a published date uses another rule

- **Sri Krishnashtami.** Sanatan-I uses the nishita night, Tuesday 24 August 2027. The puja is after midnight, in the early hours of Wednesday the 25th. Drik Panchang’s Detroit page lists Wednesday 25 August, because Ashtami is still current at sunrise that morning (until 9:49 AM). Telugu lists for Detroit name the 24th. The tithi window itself matches Drik.
- **Vaikuntha Ekadashi, December 2026.** Sanatan-I uses Sunday 20 December, the sunrise Ekadashi. The Telugu calendar for Detroit does the same. Drik’s Detroit page names Mokshada Ekadashi on Saturday 19 December, the afternoon the tithi begins (11:39 AM). It is still current at sunrise on the 20th.
- **Two-day tithis.** When a Pournami or Amavasya runs across two midnights, Drik sometimes prints both a “vrat” day and the sunrise day. Examples: Ashadha Pournami vrat on 17 July and Pournami on 18 July; Amavasya listed on both 28 and 29 October. Sanatan-I keeps the sunrise day, which is the single date in the Telugu calendar. Deepavali Lakshmi puja is still the evening of 28 October, because Amavasya is current then. Sunrise Amavasya, for tarpanam, is 29 October. Naraka Chaturdashi is the morning of the 28th.
- **Vaishnava Ekadashi.** The fast in this app is the sunrise Ekadashi, or the day a kshaya tithi occurs. Drik also lists a second, Vaishnava date when Dashami is still on at arunodaya: 17 February 2027 (the app says 16 February and notes the 17th) and 28 August 2027 (the app says 27 August and notes the 28th). 26 September is both the sunrise day and Drik’s Vaishnava date; Drik also lists 25 September as the afternoon the tithi begins.

## Reminders

iPhone web push needs a server, so this app does not try to push. **Add to Calendar** downloads an `.ics` file. Each observance is a 7:00–7:30 AM event in `America/Detroit`, with two alarms: 6:00 PM the evening before, and 7:00 AM on the day. The iPhone Calendar shows those. One button saves a single observance. The other saves every observance currently included by the calendar filter.

## Offline purohit voice

Chanting audio is meant to be generated once, then shipped inside the app. Until a key is present, Play uses the phone’s own `speechSynthesis`. It prefers a Telugu voice, then Hindi, then reads the English transliteration, and the screen says which of those it is doing. The mala chime is synthesized in the browser. No audio is scraped.

To generate Telugu mp3 files, put a key in the environment (not in a file that gets committed) and run:

```bash
# Google Cloud Text-to-Speech, Telugu (India), male by default.
GOOGLE_TTS_API_KEY=your-key npm run tts

# or Azure Speech
AZURE_SPEECH_KEY=your-key AZURE_SPEECH_REGION=eastus npm run tts
```

Optional voice names: `GOOGLE_TTS_VOICE` (default `te-IN-Standard-B`) and `AZURE_SPEECH_VOICE` (default `te-IN-MohanNeural`). If both keys are set, Google is used. The script reads `content/liturgy.json`, writes `public/audio/<id>.mp3` for each mantra, writes `public/audio/lines/<line-id>.mp3` for each line, and updates `public/audio/manifest.json`. Commit those files and rebuild. Playback then uses the recording and works offline, with no runtime cost.

Release 2 pooja guides reuse the same file. Add objects under `guides`, each with `steps`, and each step with the same `lines` shape (`id`, `text`, `devanagari`, `transliteration`, `lang`). The script already walks that array. Leave `guides` empty until those steps exist.

With no key, `npm run tts` prints a short note and leaves the manifest with `"generated": false`.

## Hosting on GitHub Pages

This repository publishes a project site at https://ravikiranb205.github.io/sanatan-i/.

`.github/workflows/pages.yml` runs on every push to `main`. It runs `npm ci` and `npm run build`, then deploys the `dist` folder. Asset paths are relative (`base: "./"` in `vite.config.js`). The manifest `start_url` and `scope` are `./`, and the service worker is registered as `./sw.js` with scope `./`. From `https://ravikiranb205.github.io/sanatan-i/` those resolve inside `/sanatan-i/`, so the page, the manifest, and the worker stay on the project site. The same relative paths also work at the root of a user site.

Before the first deploy can publish, open **Settings**, then **Pages**, and under **Build and deployment** set **Source** to **GitHub Actions**. The workflow passes `enablement: true` to `actions/configure-pages`, which asks GitHub to create the Pages site. The token Actions provides cannot do that administration step, so the source still has to be selected once. Later pushes to `main` publish on their own.

Pages serves HTTPS, which the service worker needs. After the first visit, the home-screen app opens without a network. Do not commit `node_modules` or `dist`. If you generated mp3 files, commit them before the build so they are inside `dist`.

There is no server to configure, and no API key is required for the hosted site.

## Credits

- Dates: [astronomy-engine](https://github.com/cosinekitty/astronomy-engine), MIT. Lahiri ayanamsa follows the Swiss Ephemeris epoch (23°15′00.658″ at 21 March 1956, nutation removed, then IAU 1976 precession).
- Cross-check: [Drik Panchang](https://www.drikpanchang.com) for Detroit, Michigan, geoname 4990729, for 2026–2027.
- Fonts: Noto Sans Telugu and Source Serif 4, SIL Open Font License, shipped in the app.
- The third-eye mark, the chime, and the festival wording were made for this app. No recorded audio is included until you generate it.
