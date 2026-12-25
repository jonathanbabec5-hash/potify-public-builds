# Independent editorial acceptance (private, proposed v1.3)

A completed render, an AI assertion, a passing FFprobe result, or a matching checksum is **not** independent editorial confirmation. Four distinct steps are required for new private review-ready exports under this gate.

1. **Render with locked inputs.** One writer produces the exact export from a locked shot/cut board and source manifest, then records the renderer execution identity, SHA-256 of both input records and SHA-256 of the final artifact. Those input records preserve original source dates, precise source ranges and cut times. Maintain separate approved reference cuts (Day 05 editorial, Day 13 structure, Day 18 pacing and intelligibility). Keep all of this in owner-authorized private storage.
2. **Technical verification.** Another run checks the bytes, expected raster/fps/duration, stream alignment and full decode. Read the materialized upload back, compare SHA and rerun the gate. This verifies technical properties, not the words, music or visuals. 
3. **Independent editorial acceptance.** Assign a different authorized reviewer, ideally a fresh context/model or human, with actual read access to the materialized exact video and complete audio, locked board, source inventory, original cues, and benchmark cuts. The reviewer must derive their own review without being given the renderer's claimed quality score or verdict; inspect the true playback and independently reach a verdict before reading the renderer's QA. A second AI is not inherently unbiased, and different names or models do not authenticate independent observations.
4. **Owner acceptance and publication are separate.** Only the owner can explicitly accept an exact revision. The reviewer cannot infer owner approval, public permissions or rights. No publishing or external communication is authorized by this gate.

## Review procedure

- Compare source timestamps, actual cuts, source identity, continuity and date labels to the locked plan and original files. Never infer unrecorded days or fabricate readings. Verify the exact opening, outro, ad setup, complete ad, and crop return.
- Play the full clip and inspect motion at each source/section boundary and after any still. Young plant detail must remain intelligible and moving: don't interrupt contiguous motion with redundant stills, awkward boxed/letterboxed crops or unsupported image inserts. Photo sequences or fitted landscape are legitimate only when purposeful, legible and supported by the actual plan, not filler. Examples to prioritize during private review: sequences previously reported as showing stills or boxy crops. Review against the Day 05/13/18 benchmarks, not a generic viral template.
- Listen through the entire actual audio, particularly speech/music transitions; evaluate natural complete phrases, music choice appropriate to the POTIFY ambience/hype contrast, clear voice above music, full ad phrase endings and intentional stem separation. Flag weak, generic or distracting music and any masked/competing narration; consult source stems and the approved references. Loudness measurements alone cannot establish intelligibility or taste.
- Review opening/closing and phone-size graphics for natural framing, cadence, transitions and text. Record real timecodes and concrete reasons for each checklist item. State any missing source/reference, audio/playback or reviewer capability. Mark fail or not tested and return to rendered/blocked; do not create a pass receipt.
- Keep the receipt independently authored and read-only to the rendering lane. Record artifact version and reviewer identity, method and actual observations in owner-authorized review storage; store detailed evidence privately. For a revision, new artifact SHA invalidates the previous receipt. Changed source manifest or shot/cut-board hashes also require re-review. 
- In review-ready status require actual visual and audio inspection as a strict gate. For this review, no presumed pass based on a still contact sheet, transcript, automated technical checks, unreliable prior message, or self-attested checkbox. If a reviewer cannot observe an element, leave it unverified and stop before review-ready. Native iPhone playback remains separately reported as passed/not-tested, never inferred.
- The checker validates receipt consistency, not authenticity or truth. Owner-controlled process must issue stable renderer/reviewer execution identifiers, independently select and observe the reviewer, restrict receipt editing, resolve actual source and receipt references and verify recorded input digests. It is not a cryptographic signature, anti-collusion check or permission transfer. No credentials, private media or receipt details in public Git. 

## Required ledger fields

Add these fields to every review-ready/accepted episode; use actual verified SHA-256 strings and private references, no placeholders for a real review:

- `renderer_id`: assigned renderer execution identity.
- `board_sha256`: locked cut/shot board digest.
- `source_manifest_sha256`: locked source inventory digest.
- `independent_review`: object with `schema: 1`, matching numeric `day`, `artifact_sha256` matching export SHA, `renderer_id` matching renderer, separate `reviewer_id`, timezone-aware ISO `reviewed_at`, matching `board_sha256` and `source_manifest_sha256`, `actual_video_viewed: true`, `actual_audio_listened: true`, `verdict: "pass"`, private `review_evidence_ref` and `checks`.
- Each checklist key below has object `{"result":"pass","timecodes":[number_of_seconds], "evidence":"actual observed reason"}`. All keys are required; choose actual seconds within the clip; attach detailed source/time mapping and findings to the private evidence record. For negative or unavailable review use fail/not-tested; do not classify ready.
- For accepted status add separately recorded `owner_acceptance`: object `decision: "accepted", artifact_sha256, receipt_ref, decided_at` (timezone-aware ISO timestamp). Approval is an externally verified owner decision, not merely the existence of these fields.

Checklist keys:
- source_time_and_cut_accuracy
- chronological_growth_progression
- moving_plant_detail_and_portrait_composition
- complete_natural_voice_phrases
- speech_clear_and_music_appropriate
- music_transitions_and_stem_separation
- ad_and_return_to_crop
- opening_closing_and_graphics
- benchmark_day05_day13_day18

## Commands

```sh
python3 scripts/check_batch.py manifest.json --verify-files --require-editorial
```

Strict mode demands actual local bytes and exact SHA, runs complete technical verifier, requires an independent review receipt matching the artifact and inputs, and rejects non-completed episodes; owner acceptance is separately demanded if marked accepted. Without strict mode the longstanding diagnostic ledger commands remain available but are not editorial gates, even if all_ready fields happen to be true. `editorial_receipts_checked` and `all_editorial_review_ready_or_accepted` explicitly distinguish the gate from technical-only validation.

Synthetic regression: `python3 -m unittest discover -s tests -v` with Python 3.11+, FFmpeg and FFprobe on PATH for media fixtures. A passing receipt schema test does not establish any actual rendered episode's quality.
