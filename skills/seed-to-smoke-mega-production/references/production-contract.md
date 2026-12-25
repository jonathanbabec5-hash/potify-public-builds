# Portable production contract

This is the model-independent fallback for the multi-day orchestrator. Keep the current single-day skill and its approved references authoritative when accessible. Exact worked example timings are not defaults. The documentary is a chronological record, not a simulation.

## Editorial recipe
- Day 05: lead with one recognizable real action/detail; genuine original narration, held visual evidence, clean transitions. Day 13: complete original phrases, full portrait view, distinct room check, labeled archive, complete selected ad, real closing image. Day 18: faster meaningful picture beats and intelligible original voice. Preserve the cream/olive or current approved series treatment, no generic logo-only bumper. Do not break the fourth wall with camera instructions.
- Story: series title over action → check-in → room/gauge on actual cue → back to real plant detail → host archive introduction → labeled past grow and music accent → bridge back → approved project ad → return to actual crop and single Seed → Soil → Solana sign-off.
- Aim for a little over a minute; do not remove required story beats to hit a duration. Let crop shots hold enough to inspect detail. Faster cuts must be motivated by words, genuine action or musical phrases. Do not jump back from planted cups to seed bags as current footage. Do not invent continuity based on tag color. Preserve names only when actually legible or confirmed.
- Maintain actual date (camera/EXIF or corroborated owner note) separate from numbered episode. On a quiet day, focus on a truthful different detail, or clearly date older material on-screen. Reserve footage showing later states. A dated comparison is not a new measurement. A gauge insert must be legible and from the stated session; hold three seconds minimum. If documented targets are used, label them ROOM TARGETS; prior readings must be dated; if unsupported, show room detail without numbers. Never fake an environmental value or hide a false claim in a graphic.
- Use only authorized original archive footage and existing complete project ads. Check current verified feature/claim and destination before public release. Keep the ad separate and preserve its chosen duration; no crossfading away its last word. If the ad was an older demo, identify it as such, not a new experiment.

## Picture
Portrait 9:16, default review 1080×1920, 30 fps CFR; H.264, yuv420p, AAC, faststart. UHD 2160×3840 only when requested/approved; label upscaling honestly. Resolve rotation before cropping; fit landscape inside a deliberate portrait composition without cutting off the subject. Prefer full-resolution originals over a compressed preview. Match exposure and color subtly, avoid oversharpening, extreme zoom, wobble, fake depth, illegible text and awkward flash frames. Keep captions/overlays in mobile-safe area. Hold gauges and names long enough to read. For a single requested repair, freeze unaffected approved sections and compare protected frame ranges before and after.

## Original voice and music
- Read the full memo/transcript before cutting; map complete sentences and verify source timing against waveform. Choose the correct alternate take, retain natural breaths, don't stretch or pitch-shift speech to make room. Clean false starts gently; leave consonant tails. Apply consistent high-pass/EQ and gentle compression only as needed; avoid heavy noise gate, loudness pumping, distortion and robotic processing.
- Use separate aligned HOST, AMBIENCE, HYPE, AD and optional ROOM stems. Use authorized, musical POTIFY ambience with low density under speech, not a generic drone or a competing vocal. No female vocals as a brand preference. Select existing authorized hype source; use the exact chosen musical transition and verify its waveform. AMBIENCE and ROOM fully silent during HOST + HYPE overlap. Allow music-only archive to breathe; land on a musical phrase. AD gets its own mix, no accidental host or grow bed underneath. Return with a deliberate bed fade and intact signature. Inspect stems before combining.
- Practical starting point for a review: about -16 to -18 LUFS integrated and true peak <= -2 dBTP (not a substitute for speech clarity); adjust to material. Preserve dynamics and audition the voice at phone-like size/volume. Record actual measured values, not guessed values. Do not obtain protected songs from external sources; use authorized supplied material or approved original music workflow.

## QA and reproducible commands
Use equivalent NLE tools if available. Run against each actual review, not a timeline proxy:
```sh
ffprobe -v error -show_streams -show_format -of json review.mp4
ffmpeg -v error -xerror -i review.mp4 -f null -
ffmpeg -hide_banner -i review.mp4 -af loudnorm=I=-16:TP=-2:LRA=7:print_format=json -vn -f null -
sha256sum review.mp4
```
Check actual decoded frames just before/at/after each join (including ad and outro), plus phone-size contact sheets through each scene. Listen across each voice phrase splice and both audio handoffs. Measure an aligned isolated ambience stem over the entire hype interval with astats/volumedetect; silence means silence, not simply a lower combined peak. Use frame-accurate normalized durations to avoid single-frame prior-day label carryover. If an actual listening or iPhone test is unavailable, record not tested; do not mark passed. File properties and decode are separate from actual visual and auditory approval.

## Independent editorial review

Apply the [independent acceptance gate](independent-editorial-acceptance.md) to the exact final uploaded and read-back artifact, and require the separate reviewer to actually play/listen and compare source chronology/cut ranges, moving coherent portrait plant coverage, music/voice clarity and Day 05/13/18 benchmarks. Run strict ledger verification with the per-artifact receipt; unavailable review means blocked, never assumed good. Owner acceptance remains separate; the receipt is not authenticated by the checker.

## Release and version control
One private review per episode; version subsequent revisions, keep accepted masters intact, maintain separate public release approval. Verify accessible private links and exact files before sending. Store generic reusable skill, code, templates and anonymized acceptance lessons in version control; never commit camera originals, memos, song assets, private links, secret tokens, or personal identifiers. Do not make a private folder public to solve download issues. A public posting requires a separate approved release step and relevant rights review.

## Mandatory final delivery regressions (v1.2)
A prior 82.589-second review had only 24.400 seconds of actual picture; container duration and audio decoding had hidden the truncation. A concat/mux success message is not a QA pass. Before publication or handover, verify each stream's independent duration, exact intended frame count, monotonically increasing decode timestamps and contiguous presentation timestamps. Do not use container duration as the expected duration; use the locked shot/cut board. Normalize each rendered segment to the same frame clock and validate its frame count, then generate a continuous final CFR timeline; a final mux may introduce timestamp faults even if segments individually pass.
Lock the planned width, height and exact frame rate before the render. An output that is merely 9:16 can still have a wrong raster or cadence. With Python 3.11+ and FFmpeg/FFprobe on PATH, run the complete gate, e.g. for a planned 1080×1920 30fps review:
```sh
python3 scripts/verify_delivery.py --delivery --expected 81.2 --width 1080 --height 1920 --fps 30 --decode review.mp4
python3 scripts/check_batch.py manifest.json --verify-files
```
Use actual locked board duration and planned dimensions/cadence, not the example values. `--delivery` rejects incomplete arguments; legacy `--expected ... --decode` checks are diagnostic only (`planned_profile_checked: false`). `--verify-files` now reruns the full media gate against each recorded export's locked profile and checks the SHA. Run synthetic offline regression tests with `python3 -m unittest discover -s tests -v` from the skill directory. Compare the SHA-256 and repeat the gate on the actual uploaded/re-downloaded copy. Test playback start, scrub near every join and end, close and reopen if possible. Device playback remains unconfirmed until observed; label accordingly. For replacement files use a new version/link, retire the broken link in the private ledger, do not change approved content unless necessary to restore the locked board.
