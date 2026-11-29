# VibeEdit · Reference photo to a finished cut

**Free to use and open source.** Run, modify, or share the reference workflow under the [MIT license](LICENSE). Your choice of image worker and renderer is separate.

Upload one reference, describe what happens in each scene, review the stills, then approve the edit. VibeEdit assembles the soundtrack and ordered shots into an MP4. It does not need a video generation model to make this kind of edit.

This folder contains a public, offline reference implementation of the latest private pilot's workflow. It does not include the full VibeEdit app, a live provider integration, models, credentials, or any private media.

```text
vibeedit-workflow/
├── README.md
├── .gitignore
├── requirements.txt
├── docs/
│   ├── BUILT-FROM-THE-GROUND-UP.md
│   └── WORKFLOW.md
├── src/
│   ├── storyboard.py
│   ├── text_edits.py
│   └── export_check.py
└── tests/
    └── test_storyboard.py
```

[Making *Built From the Ground Up*](docs/BUILT-FROM-THE-GROUND-UP.md) · [Demo videos and playback checks](media/README.md) · [MIT license (reference code only)](LICENSE)

## Run the checks

```sh
git clone https://github.com/jonathanbabec5-hash/potify-public-builds.git
cd potify-public-builds/examples/vibeedit-workflow
python3 -m unittest discover -s tests -v
```

Python 3.10 or newer is required. With FFmpeg and ffprobe installed, the suite also generates synthetic MP4s and checks that audible AAC passes and a silent audio stream fails. The tests don't call an image worker or use credits.

For an exported portrait MP4 you already have:

```sh
python3 -m src.export_check local-test.mp4 --frames 480 --width 720 --height 1280
```

[Workflow and reproduction notes](docs/WORKFLOW.md)
