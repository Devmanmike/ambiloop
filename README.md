# AmbiLoop

Turn a short sound (rain, keyboard, whisper…) into a **seamless 10 min / 1 h / 3 h loop video** for YouTube.
One self-contained file, `index.html`. Runs 100% in the browser. No server, no uploads, no dependencies.

**Live:** https://devmanmike.github.io/ambiloop/

## How it works
- **Seamless loop:** the last *X* seconds of the clip are blended into the first *X* seconds (equal-power or linear crossfade), so the repeat point sits in the middle of a continuous signal. Web Audio previews it as a looping buffer; an A/B button compares it to a plain cut.
- **Export:** WebCodecs (`AudioEncoder` Opus + `VideoEncoder` VP9/VP8) encodes much faster than real time, and a small built-in WebM muxer writes the file. (1 h ≈ 40 s, 3 h ≈ 100 s on the test PC.)
- **Fallback:** browsers without WebCodecs record in real time with `MediaRecorder` + `canvas.captureStream` (≤ 30 min).
- **Audio only:** Opus WebM or 16-bit WAV (≤ 30 min), or download one seamless loop as WAV.
- Demo sounds (rain / wind / waves) and the default night scene are generated in code.

## Tests
`tests/` has the headless-Chrome (playwright-core) scripts used to check the app, e.g. `node tests/export.js video 30 none 0 t30` after serving the folder (`node tests/serve.js 18431`).
