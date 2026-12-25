# POTIFY skills

> “What will you recognize tomorrow?” · [*The Soil Remembers* · 00:07.500](https://github.com/jonathanbabec5-hash/potify-seed-to-smoke/blob/main/public/film/field-note.vtt)

On Day 5, it was the plant beside the orange tag. These are the skills we use to follow a detail like that from the bench to the screen and keep a record of what we share.

| What do you have? | Start here |
| --- | --- |
| A narrated episode | [Shot planning](#episode-shot-planning) |
| One visit to the tray | [Daily Check](#daily-check) |
| A batch of consecutive daily videos | [Mega Production](#mega-production) |
| Two visits with a gap | [Archive Bridge](#archive-bridge) |
| An idea for a new short | [Original teasers](#original-vertical-teasers) |
| A project to demonstrate | [Project ads](#create-potify-project-ads) |
| A release to plan | [Public rollouts](#plan-public-rollouts) |
| Copy ready for review | [Buffer scheduling](#buffer-scheduling) |
| A post you can’t trace | [Publishing audit](#publishing-audit) |

**Full guide** opens the public instructions. **Overview** gives you a sample brief for a workflow we use privately.

## From Seed to Smoke

### Episode shot planning

[Full guide](https://github.com/jonathanbabec5-hash/potify-seed-to-smoke/blob/main/docs/workflows/seed-to-smoke-shot-planning/SKILL.md) · `seed-to-smoke-shot-planning`

Match a line of narration to a shot that shows what the host means. The shot sheet keeps the time in the episode separate from the time in the original recording and flags anything still to film.

**Try it.** When the host mentions the lining of a matchbox, find the frame where you can see inside. If the box stays shut, add the open box to the pickup list.

### Daily Check

[Full guide](seed-to-smoke-daily-check/SKILL.md) · `seed-to-smoke-daily-check`

Build one vertical update around a real visit to the tray. Keep the host’s thought intact, show the gauge from that session and label any footage from a past crop. Return to the tray for **Seed → Soil → Solana**.

**Current benchmark.** [Day 13 — best approved editing workflow](seed-to-smoke-daily-check/references/day-13-best-editing-workflow.md) records the complete 80-second edit, exact shot progression, original voice, modular ad, boundary checks and next-run music refinement.

**Editorial reference.** The [Day 5 timeline](seed-to-smoke-daily-check/references/day-05-breakdown.md) follows the orange tag through a 35-second check-in, a room reading and a [VibeEdit](../examples/vibeedit-workflow/README.md) spotlight.

### Mega Production

[Full guide](seed-to-smoke-mega-production/SKILL.md) · `seed-to-smoke-mega-production`

Plan consecutive Daily Checks together, reuse authorized source assets, build distinct narration-led cut sheets, render in batches, and independently verify both media streams before handoff. Read the [portable production contract](seed-to-smoke-mega-production/references/production-contract.md), use the [batch ledger validator](seed-to-smoke-mega-production/scripts/check_batch.py), and run the [delivery verification gate](seed-to-smoke-mega-production/scripts/verify_delivery.py). Private source media and episode-specific records remain outside this public repository.

### Archive Bridge

[Full guide](seed-to-smoke-archive-bridge/SKILL.md) · `seed-to-smoke-archive-bridge`

Use this when two check-ins show a change and the days between them are missing. Match the subject across both clips, record what establishes each date and build a comparison the viewer can follow.

**Try it.** If the next clip shows the same plant but its date is uncertain, use “Next Check” and leave the day number open.

### Original vertical teasers

**Overview** · `edit-seed-to-smoke-shorts`

Plan a short film with its own setup, payoff and sound. Shoot fresh material for the teaser and leave the episode footage and audio untouched.

**Try it.** Plan a ten-second vertical shot of six handwritten labels. One is face down. Let the viewer hear the paper turn, then hold long enough to read the last name.

## Project ads

### Create POTIFY project ads

[Full guide](create-potify-project-ads/SKILL.md) · `create-potify-project-ads`

Start with one viewer question. Show one action the project can demonstrate and give the viewer one next step. Review the standalone spot before placing it in a Daily Check.

- [Canopy House](create-potify-project-ads/references/canopy-house.md) follows the handwriting on the Apartment 7B lease until Mira recognizes it.
- [Project Reclaim](create-potify-project-ads/references/reclaim-case.md) uses a sample account to explain the fee and estimated recovery before approval.
- The [export checker](create-potify-project-ads/scripts/check_export.py) checks the video format, audio stream and subtitle timing. Review the spoken claims and picture separately.

## Rollouts and publishing

### Plan public rollouts

**Overview** · `potify-plan-public-rollouts`

Choose an audience, a destination and one action worth measuring. Rank the work, assign each step and record what would count as evidence.

**Try it.** For a [Field Card 01](https://github.com/jonathanbabec5-hash/potify-field-card) release, write down who checks the link, how to confirm the card opens on a phone and what evidence would establish a completed download.

### Buffer scheduling

**Overview** · `potify-buffer-scheduling`

Prepare posts for review, check the intended channel and time zone, and look for duplicates before scheduling approved copy.

**Try it.** Draft one post for the field film. Include the destination and proposed time, flag any overlap with the queue and leave it for review.

### Publishing audit

**Overview** · `potify-publishing-audit`

Trace a post from its approved draft to its queue entry and publication receipt. Record the last confirmed step before deciding whether to retry.

**Try it.** A post has left the queue. Check for a sent receipt and a public link. If both are missing, mark publication unconfirmed and investigate before reposting.

## Credits and updates

The Daily Check guide draws on work by two other authors.

- [Matt Pocock’s grilling skill](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md) helps editors resolve open questions.
- [kmilo93sd’s vlog recipe](https://github.com/kmilo93sd/agent-video-editor/blob/main/skills/editing-videos/recipes/vlog.md) and [review checklist](https://github.com/kmilo93sd/agent-video-editor/blob/main/skills/editing-videos/review-checklist.md) guide the edit and final playback.

To add a skill, give it one entry under the task it supports. Include its identifier, what it produces and a concrete example. Link to the original public guide when available. Keep private workflows at the overview level.

[All POTIFY projects](../docs/PROJECT-INDEX.md) · [POTIFY Public Builds](../README.md)
