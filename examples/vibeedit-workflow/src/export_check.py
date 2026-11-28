"""Check the delivered MP4 itself, without inferring device playback behavior."""
import argparse
import json
import re
import subprocess


def verify(path, frames, width, height, *, require_sound=True):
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
    return {"frames": frames, "width": width, "height": height, "peak_dbfs": peak_dbfs}


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("mp4")
    cli.add_argument("--frames", type=int, required=True)
    cli.add_argument("--width", type=int, required=True)
    cli.add_argument("--height", type=int, required=True)
    args = cli.parse_args()
    print(json.dumps(verify(args.mp4, args.frames, args.width, args.height), indent=2))
