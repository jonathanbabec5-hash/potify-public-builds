---
name: create-potify-project-ads
description: Write, edit, and verify standalone short marketing videos for POTIFY projects using the approved Project Reclaim ad as a reference. Use for a product spot, voiceover, shot-and-cut plan, or modular ad for insertion into other content. Not for editing the host episode or publishing an ad.
---

# Create POTIFY project ads

Build one spot around **one viewer question, one thing the project can show, and one next step**. Use the product's real story; don't force Reclaim's finance framing or exact pacing onto another project. Treat the owner's newest approved ad/take as the reference. Deliver a private standalone first. Host-video insertion is a separate scope.

## Pass 1: Evidence and script
- Pin the build, footage, existing ads, current read, objective and one CTA. Classify the product as live, early access, fictional demo, or planned, and verify the destination fits that status. Confirm only uncertain decisions that affect the cut; check supplied sources before asking.
- Write a claim ledger: exact spoken/visible claim, current evidence, real or illustrative image, required qualifier, and approved wording. If proof is missing, narrow the wording, label the illustration, or remove the claim. Never make a mock look like a live outcome. Check implied claims too: a lookalike still followed by a match cut can imply an unverified input-to-output transformation even if the caption is vague. Don't advertise payments, earnings, medical/safety benefits, or license status from a screenshot or repo title. Keep any client, account, health, wallet or payment data out.
- Start on a concrete detail that makes the viewer curious. Reveal the product as the answer, show one action and its result or consequence, then close on a single action the viewer can actually take. Put relevant fees or limitations where the viewer needs them, not in an unreadable footer. Record for natural delivery; timing follows the read, not a word count.
- Reuse a clear approved read before requesting a new one. If no voice is needed, use clear on-screen copy. Only use synthetic speech when authorized; label it in the handoff and never pass it off as the owner. If asked for recording lines, send only the spoken words in their own message.

## Pass 2: Voice-first edit
- Use a cue sheet: timeline in/out | exact line | source file and in/out | what the viewer sees | overlay | music/effect | intended hold. Cut on the named object, action or proof. If you can't honestly fill the requested runtime, propose a shorter cut rather than pad, loop or invent a result. Hold a meaningful reveal rather than adding motion for its own sake.
- Keep voice, music/effects and picture independently editable. Leave complete phrase endings, breaths that work and silence for the CTA. One intentional score under speech; let it rise in gaps, not fight the read. Reuse supplied approved tracks; don't replace an approved soundtrack or spend credits without permission. Build mobile-readable text with large contrast and safe placement. Visible editorial text isn't a substitute for an accessibility caption track; avoid layering duplicate text.
- Give the CTA a real closing hold. Where a QR is useful, test it on a decoded frame and provide a readable label plus a tappable link for viewers on the same phone. Use only verified destinations; don't send viewers into a wallet/signing flow as a demo. Default to 9:16 for a vertical spot; keep native detail and avoid claiming upscaled video is native UHD.

## Pass 3: Review and handoff
- Inspect the export, not just the timeline. Verify the opening at phone size, a sampled proof frame per beat, phrase endings, music under speech, safe title placement and final CTA. Cross-check SRT against actual speech. Probe the container, fully decode picture/audio, check loudness and true peak, and capture the runtime and checksum. A software playback check is not an iPhone test. Treat Reclaim's measured settings as a reference, not universal targets.
- Review once sound-off (still understandable) and once eyes-off (speech remains clear). If human listening or physical phone playback wasn't possible, say so. No guaranteed virality, launch approval or publication claim.
- Deliver the private MP4, and when reuse matters, a voice-free picture-plus-music/effects MP4, aligned dry VO/bed stems, timed captions, and concise edit notes. Preserve originals. If the user later requests insertion, protect non-ad frames and sound; verify the closing frames at their new offset if the slot duration changes. Follow the existing Daily Check workflow for the host timeline.

## Separate sessions, one cut
For a multi-pass job, start each fresh context from this compact handoff: project/build; audience/one CTA; current approved source and draft; claim ledger; source/timecode + voice/music/caption lanes; what's locked; next decision; output/QA/approval status. Parallelize evidence and edit analysis only; name one editor, use one versioned cut and reconcile findings before rendering. Don't re-audit unchanged material or start competing masters. If a requirement fails, fix that gate and recheck affected sections before handing off.

Read [the Reclaim case and test fixtures](references/reclaim-case.md) when using it as a benchmark, or when stress-testing an ad for a different kind of product.

## Standalone POTIFY rotation

Read [the Canopy House case](references/canopy-house.md) for the approved voice-first trailer workflow. For repeat commissions, inspect recent private handoffs and completed cuts. Prefer the least recently featured project with a real, demonstrable action. Choose a new question, scene, and payoff before revisiting a project. A new crop, soundtrack or title alone does not count. Skip unavailable projects and try another. Keep a short private record with project, angle, source version, prior use, output links and outstanding review.

Default to 35–45 seconds vertical when the material supports it. Open directly on the subject. Keep camera directions and production notes out of narration. Respect each project's place in POTIFY lore. Use “Seed. Soil. Solana.” as a visual signature after the one CTA. Keep the signature distinct from spoken captions. Deliver privately and never auto-post.

Run `python3 scripts/check_export.py ad.mp4 ad.srt` with FFmpeg and FFprobe available. This checks structure and decode only. Inspect decoded frames, speech, music, destination and editorial claims separately. Never put private footage, voices, credentials, or session links into a public repository.
