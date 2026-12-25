# Batch ledger and recovery

Use one versioned JSON manifest in the authorized private workspace, with atomic writes after each transition. The example is fictitious template data, not an actual capture record or a claim of completed edits. Use local paths or authorized source handles privately. Each episode also has a separate shot/cut sheet, written before render.

```json
{
  "schema": 1,
  "range": [24, 35],
  "benchmark": "Day 05 editorial / Day 13 structure / Day 18 audio",
  "mode": "private-review",
  "episodes": [
    {"day": 24, "status": "planned", "board": "day024/shot-cut.md",
     "sources": [{"ref": "original-a.mov", "capture_date": "YYYY-MM-DD", "in": 2.0, "out": 7.0, "role": "dated-lookback"}],
     "voice": {"ref": "master-a.m4a", "in": 0.5, "out": 8.5},
     "ad": {"ref": "approved-ad.mp4", "selection": "full"},
     "music": {"ambience": "authorized-bed", "hype": "authorized-hype"},
     "next_action": "render locked board"}
  ]
}
```

Enumerate every day once; statuses: pending, blocked, planned, rendering, rendered, review-ready, accepted. Work in a unique batch directory. A failed render reverts to planned with failure detail; if blocked, name the exact missing input. On completion add:
```json
{
  "status": "review-ready",
  "export": {"path": "day024/review-v1.mp4", "sha256": "<64 hex characters>", "duration": 81.2, "width": 1080, "height": 1920, "fps": 30, "private_link": "<verified owner-only link>"},
  "qa": {"full_decode": true, "visual_joins": true, "complete_voice_phrases": true, "stem_separation": true, "source_continuity": true, "ad_boundaries": true, "peak_dbTP": -2.2, "integrated_lufs": -17.1, "listening": "not-tested", "iphone": "not-tested"},
  "next_action": "owner review"
}
```
Before rendering, lock expected duration, width, height and fps (integer or exact fraction string such as `30000/1001`) against the shot board; do not populate these values from the completed file to make a failed check pass. The export record carries the locked planned profile for verification.

Capture shot ranges in seconds separately from output range; identify actual evidence and reason for each cut. Include source dates, factual claim vs owner observation, exact intro and outro cues, source hash, expected ad file/duration, music stems and entry/exit edges. Keep one source inventory with hashes, original metadata, duplicates, reserved later footage, verified gauge details and transcript cue index. All private.

## Resume
Read manifest first; compare requested range, board and export versions and hash. Run:
```sh
python3 scripts/check_batch.py path/to/manifest.json
python3 scripts/check_batch.py path/to/manifest.json --verify-files
```
Path values are relative to manifest directory unless absolute. The first command checks only ledger structure/claims. The second verifies each locally available ready/accepted export hash, planned dimensions, exact rational frame rate, CFR timestamps, stream lengths, packet integrity and full decode; it requires Python 3.11+ and FFmpeg/FFprobe on PATH. A good hash or passing QA flags alone no longer count as a local export verification. Neither command proves editorial quality, human listening, device playback or private link delivery; independently verify those. A scheduled worker or restarted session must acquire one batch lock, look at the same manifest and skip completed review-ready/accepted episodes unless specifically asked to revise.

## Independent acceptance before owner review (v1.3)

For new review-ready or accepted entries, add the renderer/source/board identities and exact per-artifact independent editorial receipt specified in [the independent acceptance gate](independent-editorial-acceptance.md). Run `python3 scripts/check_batch.py path/to/manifest.json --verify-files --require-editorial` after uploaded read-back. Strict mode rejects missing or mismatched evidence, same recorded renderer/reviewer, absent actual visual/audio inspection, and incomplete review states. Technical-only mode is diagnostic. Owner acceptance is separately recorded and must refer to the same SHA. This does not authenticate the reviewer or authorize release.

## Demonstrated pattern
A 12-installment run (Days 24–35) used two original master voice memos, a shared inventory and staggered genuine dated sources. It produced 12 independently planned 1080×1920 private reviews, 68–96 seconds, using separate authorized score/host/ad modules. Later larger-pot footage was reserved rather than falsely showing an earlier transplant. Every export was locally decoded; physical iPhone viewing and independent listening were not certified. This demonstrates a repeatable method, not a promise that every future batch has enough evidence or can finish within one context window. Rebuild fresh boards, never reuse the old timecodes.
