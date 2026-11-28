"""Check the delivered MP4 itself, without inferring device playback behavior."""
import argparse
from array import array
import json
import math
import re
import subprocess
import sys


def verify(path, frames, width, height, *, require_sound=True, audio_windows=()):
    meta = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams",
                                               "-of", "json", path], timeout=20))
    streams = meta["streams"]
    video = next((s for s in streams if s["codec_type"] == "video"), {})
    audio = next((s for s in streams if s["codec_type"] == "audio"), {})
    if (video.get("codec_name"), video.get("pix_fmt"), video.get("width"), video.get("height"),
        int(video.get("nb_frames", "0"))) != ("h264", "yuv420p", width, height, frames):
        raise ValueError("Unexpected H.264 video dimensions, pixel format or frame count.")
    if audio.get("codec_name") != "aac":
        raise ValueError("No AAC stream.")
    decoded = subprocess.run(["ffmpeg", "-nostdin", "-v", "info", "-xerror", "-i", path,
                              "-vf", "blackdetect=d=0.75:pix_th=0.10", "-af", "volumedetect",
                              "-f", "null", "-"], text=True, capture_output=True, timeout=120, check=True).stderr
    peak = re.search(r"max_volume:\s*(-?[\d.]+) dB", decoded)
    peak_dbfs = float(peak[1]) if peak else None
    if require_sound and (peak_dbfs is None or peak_dbfs < -45):
        raise ValueError("Soundtrack was expected but decoded audio is effectively silent.")
    if any(float(x) >= frames / 30 * .75 for x in re.findall(r"black_duration:([\d.]+)", decoded)):
        raise ValueError("Most of the video decoded as black.")
    result = {"frames": frames, "width": width, "height": height, "peak_dbfs": peak_dbfs}
    if audio_windows:
        result["audio_windows"] = verify_audio_windows(path, frames / 30, audio_windows)
    return result


def verify_audio_windows(path, seconds, windows, *, floor_dbfs=-38):
    """Measure RMS where sound is expected; leave intentional pauses unscored."""
    windows = tuple(windows)
    for start, end in windows:
        if not (0 <= start < end <= seconds and end - start >= .25):
            raise ValueError("Each expected-audio window must be inside the clip and at least 0.25 seconds.")
    rate, channels = 8000, 2
    raw = subprocess.check_output(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-i", path,
                                   "-map", "0:a:0", "-t", str(seconds), "-ar", str(rate), "-ac", str(channels),
                                   "-f", "s16le", "-"], timeout=120)
    samples = array("h", raw)
    if sys.byteorder != "little":
        samples.byteswap()
    measured = []
    for start, end in windows:
        first, last = (round(t * rate) * channels for t in (start, end))
        bucket = samples[first:last]
        if len(bucket) < last - first - round(.05 * rate) * channels:
            raise ValueError(f"Audio does not cover the expected window {start:g}–{end:g}s.")
        mean_square = sum(s * s for s in bucket) / (len(bucket) * 32768**2) if bucket else 0
        level = 10 * math.log10(mean_square) if mean_square else None
        if level is None or level < floor_dbfs:
            raise ValueError(f"Expected audible audio at {start:g}–{end:g}s.")
        measured.append({"start_sec": start, "end_sec": end, "rms_dbfs": round(level, 1)})
    return measured


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("mp4")
    cli.add_argument("--frames", type=int, required=True)
    cli.add_argument("--width", type=int, required=True)
    cli.add_argument("--height", type=int, required=True)
    cli.add_argument("--audio-window", nargs=2, type=float, action="append", default=[],
                     metavar=("START", "END"), help="Require audible content in this interval; repeat as needed.")
    args = cli.parse_args()
    print(json.dumps(verify(args.mp4, args.frames, args.width, args.height, audio_windows=args.audio_window), indent=2))
