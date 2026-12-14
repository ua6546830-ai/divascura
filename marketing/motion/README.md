# DiVascura motion pack: sources

The kinetic films (reel, film, demo) built with the motion-studio engine.
- `*.html` plays in any browser: press Play, or scrub.
- `build.py` writes the HTML files from `lines.py` and the whisper word timings (`*.words.json`). It changes only the engine's THEME and SPEC, plus a small brand style block (local DM Serif Display and Manrope fonts).
- `tools/render.js` renders frame-exact MP4s by seeking the paused GSAP timeline in Chromium.
- `tools/mixone.sh` builds each soundtrack: voice, ducked music and one CC0 sound effect per cue, normalised to -14 LUFS.

The MP4s and the music files are **not** in this repo, because the music is a Mixkit download and must not be re-hosted. They are in DiVascura_Motion_Pack.zip.

## Rebuild
```
python3 build.py   # expects the motion-studio skill at ../skill/motion-studio (its assets/kinetic.html engine)
node tools/render.js reel.html reel.video.mp4 --start 0.3 --cues reel.cues.json
tools/mixone.sh reel vo/reel.trim.wav music/m130.mp3 4
```
Download the music from `https://assets.mixkit.co/music/130/130.mp3` (Tech House Vibes) and `132/132.mp3` (Hazy After Hours).
The voice is Kokoro TTS (voice am_michael, speed 1.12). The name is spelled with phonemes: `[Divascura](/dˌivəskjˈʊɹə/)`.

## Shot lists (timecodes in the final MP4)
### Reel 9:16 and 4:5 (31.1 s)
| s | Line (spoken; on-screen text drops hidden words) | FX | Transition |
|---|---|---|---|
|   0.0 | Two conditions. One patient. |  |  |
|   1.9 | Over 34 million adults in Pakistan live with diabetes. | count 34 (million · IDF Diabetes Atlas 2025) | pixel |
|   6.2 | Only 12% with high blood pressure have it controlled. | count 12 (per cent · WHO hypertension profile 2025) | flash |
|   9.9 | Her readings end up in three places. |  | whip |
|  12.2 | So I built DiVascura. | chat | streak |
|  13.6 | One record for patient, family and doctor. | card m1.jpg | zoom |
|  16.4 | An AI that answers from her own numbers, | card m2.jpg | pixel |
|  18.8 | in English, Urdu or Roman Urdu. |  | flash |
|  21.1 | Urgent readings trigger fixed rules and 1122. | card m5.jpg | whip |
|  24.5 | A web app. One link, any phone. |  | streak |
|  26.7 | by Uzair Ahmad Pharm.D candidate, FUUAST | cta Try the live MVP / DiVascura / divascura.vercel.app | zoom |

### Film 16:9 (50.4 s)
| s | Line (spoken; on-screen text drops hidden words) | FX | Transition |
|---|---|---|---|
|   0.0 | Two conditions. One patient. |  |  |
|   2.0 | Over 34 million adults in Pakistan live with diabetes. | count 34 (million · IDF Diabetes Atlas 2025) | pixel |
|   6.3 | Only 12% with high blood pressure have it controlled. | count 12 (per cent · WHO hypertension profile 2025) | flash |
|   9.8 | With both, her numbers sit in three places. |  | whip |
|  12.5 | So I built DiVascura. | chat | streak |
|  14.0 | One record for diabetes and blood pressure. | card d1.jpg | zoom |
|  16.4 | Miss a reading, and her daughter is alerted, with consent. | card d4.jpg | pixel |
|  19.7 | A very high reading shows urgent guidance and 1122 at once. | card d5.jpg | flash |
|  24.2 | Her doctor sees one combined trend. | card d6.jpg | whip |
|  26.4 | The AI answers from her own record, | card d2.jpg | streak |
|  28.7 | in English, Urdu or Roman Urdu. |  | zoom |
|  30.9 | It runs as a web app. One link opens it on any phone. |  | pixel |
|  34.5 | About 91% of mobile browsing in Pakistan is on Android. | count 91 (per cent · StatCounter, Aug 2026) | flash |
|  38.9 | 36 automated tests run on every change. | count 36 (in the public MVP repo) | whip |
|  41.5 | Planned next: device sync and a smarter agent. |  | streak |
|  45.0 | by Uzair Ahmad Pharm.D candidate, FUUAST | cta Try the live MVP / DiVascura / divascura.vercel.app | pixel |

### Demo 9:16 and 16:9 (21.1 s, music only)
| s | Line (spoken; on-screen text drops hidden words) | FX | Transition |
|---|---|---|---|
|   0.0 | Six steps. One record. |  |  |
|   1.8 | 1 She logs BP and sugar | card m1.jpg | pixel |
|   4.3 | 2 Asks in Roman Urdu | card m2.jpg | whip |
|   6.9 | 3 Missed readings are flagged | card m3.jpg | streak |
|   9.5 | 4 Her daughter is alerted, with consent | card m4.jpg | zoom |
|  12.1 | 5 184/112 gets urgent guidance | card m5.jpg | flash |
|  14.7 | 6 The doctor sees one trend | card m6.jpg | whip |
|  17.3 | Concept MVP Simulated data | cta Try it yourself / DiVascura / divascura.vercel.app | pixel |

## Voiceover scripts (as sent to the TTS)
**Reel:** Two conditions. One patient. Over thirty-four million adults in Pakistan live with diabetes. Only twelve percent with high blood pressure have it controlled. Her readings end up in three places. So I built [Divascura](/dˌivəskjˈʊɹə/). One record for patient, family and doctor. An AI that answers from her own numbers, in English, Urdu or Roman Urdu. Urgent readings trigger fixed rules and eleven twenty-two. A web app. One link, any phone. Try the live demo at [Divascura](/dˌivəskjˈʊɹə/) dot [vercel](/vˈɜɹsəl/) dot app.

**Film:** Two conditions. One patient. Over thirty-four million adults in Pakistan live with diabetes. Only twelve percent with high blood pressure have it controlled. With both, her numbers sit in three places. So I built [Divascura](/dˌivəskjˈʊɹə/). One record for diabetes and blood pressure. Miss a reading, and her daughter is alerted, with consent. A very high reading shows urgent guidance and eleven twenty-two at once. Her doctor sees one combined trend. The AI answers from her own record, in English, Urdu or Roman Urdu. It runs as a web app. One link opens it on any phone. About ninety-one percent of mobile browsing in Pakistan is on Android. Thirty-six automated tests run on every change. Planned next: device sync and a smarter agent. Try the live demo at [Divascura](/dˌivəskjˈʊɹə/) dot [vercel](/vˈɜɹsəl/) dot app.

## Sound
- **Cue sheets:** `cues/*.cues.clean.json` hold every sound with its time; same-kind cues closer than 0.12 s are merged.
- **Sound effects:** CC0 one-shots from the skill library (Kenney, Freesound): impact, pop, click, whoosh, tick, ding, glitch and typing.
- **Music:** Mixkit Stock Music Free License.
  - Reel and demo: Mixkit 130, "Tech House Vibes" by Alejandro Magaña, starting at 4 s into the track.
  - Film: Mixkit 132, "Hazy After Hours" by Alejandro Magaña.
  - Under the voice the music is ducked about 9 dB.

## Quality gate (SKILL §7) and audit
| Check | Result |
|---|---|
| Hook on frame 1 | Yes. Frame 1 shows "Two conditions." (reel, film) or "Six steps." (demo). |
| Length | Reel 31.1 s (target 20–35), film 50.4 s (target 40–50, about 0.4 s over), demo 21.1 s. |
| CTA hold | Reel about 4 s, film about 5 s, demo 3.6 s (all ≥ 2.5 s). |
| Cuts | New shot on every line; no transition used twice in a row. |
| Word sync | Whisper word times; spot check on the film: "One", "controlled", "three" land within 0.05 s of their cues. |
| Loudness | Reel and 4:5: -14.0 LUFS, -1.0 dBTP. Film: -14.1 LUFS, -2.0 dBTP. Demo: -14.0 LUFS, -1.5 dBTP. |
| Facts | 34.5M adults with diabetes (IDF 2025), about 12% of people with hypertension controlled (WHO 2025), about 91% Android web traffic (StatCounter, Aug 2026), 36 tests (repo). Device sync and the smarter agent are labelled "Planned". |
| Honesty tag | "DiVascura · concept MVP, simulated data" stays on screen in every frame. |

**Kept:** the engine's moves (slam, highlight, typed URL, count, card whips) and its transitions.

**Changed:**
- Brand: forest/ivory/copper/gold palette, and DM Serif Display for slams and counts.
- The "light" background was not used, because its text-colour rule never applies, so text would be ivory on ivory.
- Counts are whole numbers only, so the reel shows 34 (million) and 12 (per cent).
- The live screen recording was replaced by crisp step stills from the MVP's /demo page, because the recording jittered.

**Cut:**
- The reel's "1 in 8" line, replaced by "12 per cent" so it matches the WHO figure exactly.
- A spoken "fixed clinical rules" line, cut to keep the film near 50 s.

**Left out:** the waving mascot. The brain artifact serves only an HTML shell, so the art could not be fetched, and the skill forbids redrawing it.
