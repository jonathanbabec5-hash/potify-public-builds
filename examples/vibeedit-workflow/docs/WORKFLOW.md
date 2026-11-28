# VibeEdit workflow notes

## What changed

| Step | What the pilot did |
| --- | --- |
| Intake | One portrait reference and separate instructions for each image. Ask for the user's consent before sending a metadata-stripped crop and scene brief to the named image worker. |
| Generate | Keep a stable review job and track each panel separately. On confirmed free-capacity rejection, retain successful images and receipts. Resume only unfinished panels. An uncertain dispatch needs inspection rather than an automatic retry. |
| Direct the reference | Offer two distinct treatments: preserve the subject in an existing composition, or draw a fresh image using the reference for identity only. If the request calls for a new pose, don't transfer the source bounding box. |
| Review | Compare the actual images for pose, framing, style, and recurring identity cues. Hashes detect exact repeats, not perceptual sameness. Keep rejected panels out of an approved cut unless the editor explicitly wants them as a baseline. |
| Edit | Use the ordinary chat to pin the sequence of approved stills. Lock shot lengths in integer frames before signing off; assemble with hard cuts and a supplied soundtrack. No video model or unapproved substitution. |
| Verify | Decode the delivered file, check H.264, AAC, frame count, and audible audio. Verify byte-range playback and check actual iPhone listening separately from file integrity. |

## Evidence from the private pilot

One reference produced two three-shot sections. In the first, the surroundings changed, but the subject's pose was mostly carried over. The second used a tighter identity crop and a redraw instruction with no transfer box: all three poses changed while distinctive markings and an accessory remained recognizable. It demonstrates the combination, not the independent effect of any one change. A fair follow-up changes only one setting on the same crop, seed, and shot.

The free queue paused and the second section resumed on the original job. The isolated app rendered the six approved stills in 16 seconds at 30 fps (480 frames, 720 × 1280), with the section change exactly at 8 seconds. The H.264/AAC file decoded with non-silent audio and a byte-range response of HTTP 206. The owner reported that the downloaded iPhone copy played correctly with sound, after initially getting no sound in the chat preview. Export and preview therefore remain separate checks.

## How the standalone code fits

`src/storyboard.py` is an offline state-and-approval example, not an HTTP service. Use a durable per-project owner boundary and atomic write/claim in a real integration. Persist the claim before network dispatch, then the provider receipt as soon as it arrives. After restart, an in-flight claim is not replayed. In the edited plan, a different order or soundtrack changes the approval hash.

`src/text_edits.py` contains the pilot's typed duration and caption parsing. A six-shot brief could specify `Shot lengths (seconds): 2.5, 2.8, 2.7, 2.2, 3.2, 2.6.` The first three durations sum to 8 seconds. `src/export_check.py` extracts file-level evidence; it cannot verify an iPhone player's mute state.

Use synthetic references for new-provider tests. Public demos and volunteer queues have availability limits and their own input handling and terms. This private pilot did not establish a $0 production service, a supported alternative worker, or permission to send private media to a fallback.

## Audio follow-up · November 28, 2026

The second private test exported a 12-second, four-shot edit with a separate reference-guided illustration pass and an original placeholder score. Decoded audio was present throughout all four shots. The creative review rejected the synthetic sound, so a passing waveform is not a soundtrack approval. Keep source music and effects separate, pick the music excerpt by ear, and put the musical change where the story turns.

The verifier now accepts one or more `--audio-window START END` options. It checks decoded RMS in each interval where sound is expected. A regression fixture proves that a loud opening cue can pass a whole-file peak test but fails if the rest of the expected soundtrack is missing. Do not include intentional quiet in the expected windows. This is an export check, not an iPhone-player test or a music-quality measurement.
