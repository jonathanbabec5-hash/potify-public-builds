# Making *Built From the Ground Up*

This short brings real grow photos together with imagined scenes from the world of *The First Cycle*. The film and its walkthrough are in the [media folder](../media/README.md).

## Set up once

Bring an image worker with reference-image support, a renderer that can produce an H.264/AAC MP4, Python 3.10+, and FFmpeg/ffprobe. The public implementation is a local workflow reference, not the hosted editor or a bundled image model. Read [how the modules fit](WORKFLOW.md), then run the tests from the [project README](../README.md). Disclose your hardware, model, warmup and costs. The reference code is free; your image worker and renderer may have separate costs.

## From brief to finished cut

1. Give the agent a brief, reference and soundtrack. Let it infer format, mood and pace; ask only what is still ambiguous. Use the beat grid for timing unless the brief says otherwise.
2. Turn the brief into at least three distinct scene directions. Carry the same subject or visual identity through them, with new action or composition rather than just a changed background. Generate from the reference with your authorized image worker. Review the actual panels. Save successful panels and do not silently duplicate an image or use a paid fallback.
3. Approve the scene lineup, the music window, and locked cut points. Use cuts where they tell the story. Add a title, end banner, fade or brief impact shake only if the direction calls for it.
4. Render and decode the finished file. Verify the required visual frame count and audible audio in the windows where the soundtrack should play. Watch and listen to the whole cut before sharing it.

### Check a 26-second export like the demo

```sh
python3 -m src.export_check cut.mp4 --frames 780 --width 720 --height 1280 \
  --audio-window 0 2 --audio-window 10 12 --audio-window 23 25
```

Those are example windows. For your own run, check each scene or expected soundtrack span; an MP4 containing a single loud cue followed by silence does not pass.

## What the walkthrough actually shows

| Evidence | What happened |
| --- | --- |
| Opening | Three real source photos were reviewed. The remix excerpt and its roughly 111 BPM estimate were selected before capture. |
| Creative brief | The exact text prompt for four photoreal inserts was shown. The separate image worker returned a four-panel sheet. This demo did not generate those four images by feeding one reference image into VibeEdit. |
| Storyboard | The sheet was split and combined with real brand assets, the existing photos, and a branded end card. The beat-spaced shot lengths were locks, not automatically moved in the final render. |
| VibeEdit chat | The editor received the scene order, portrait layout, soundtrack choice, opening caption, hard cuts and the 26-second duration. The signed preview was reviewed before render. |
| Verified export | The walkthrough ends with playback and file checks. The released cut has 780 frames, with audible music verified across all 11 shots. |
| Game-free edition | The front-page finished cut swaps two game shots for photographic-style blueprint and soil inserts, preserving scene lengths and the original soundtrack. The original walkthrough shows the earlier source list and cut. |

No video generation model was used in this edit. The public code license covers the reference implementation and its tests, not demo media, trademarks, music, third-party models, or the private app.
