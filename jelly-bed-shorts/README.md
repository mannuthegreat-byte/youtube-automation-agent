# Jelly Beds: Shorts in Hindi and Urdu

Two 36-second vertical Shorts (1080×1920, 24 fps, −14 LUFS), made entirely in code with the
[Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) **Glass Product Render** style.

| File | What it is |
|---|---|
| `jelly-beds-hi.mp4` | Hindi voice (hi-IN-MadhurNeural), Roman-letter captions burned in |
| `jelly-beds-ur.mp4` | Urdu voice (ur-PK-AsadNeural), Roman-letter captions burned in |
| `subtitles_hi.srt`, `subtitles_ur.srt` | the captions as text (upload them to YouTube if you want selectable captions too) |
| `poster.jpg` | a still for a thumbnail |
| `TREATMENT.md` | the plan: structure, shots, beats, sound |
| `CREDITS` | third-party material and licences |

Format: "Levels of jelly beds": Level 1 strawberry (a chrome ball sinks in), Level 2 mango (rocks like someone turning
over), Level 3 blue mint (frost clears), Level 4 rainbow (seven layers float apart and snap shut), then the catch
(who cleans it?) and a line-up with a question for the comments.

## Change and rebuild

- Captions: `captions.json`. Voice lines (native script, for pronunciation): `voice/lines_hi.json`, `voice/lines_ur.json`.
- Timing: `story.js`. Picture: `main.js`, `jelly.js`, `studio.js`. Sound: `mix.py`.
- `sh build.sh` rebuilds everything. It needs the Lemo-Opuscar library (`LIB=/path/to/lemo-opuscar`, with
  `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps` run once), ffmpeg 7+, and internet for the voices.
  The 3D picture is the slow part (about 30 min on a 4-core machine without a GPU, much faster with one); delete
  `out/video.mp4` to re-render it, otherwise only voices, mix and captions are redone.
