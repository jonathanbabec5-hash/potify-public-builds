"""Run with an MP4 and an SRT. Requires FFmpeg and FFprobe on PATH."""
import hashlib, json, pathlib, re, subprocess, sys

def require(value, message):
    if not value:
        raise SystemExit(message)

require(len(sys.argv) == 3, "Usage: check_export.py ad.mp4 ad.srt")
movie, subs = map(pathlib.Path, sys.argv[1:])
data = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(movie)]))
streams = data["streams"]
v = next((s for s in streams if s["codec_type"] == "video"), None)
require(v and v["width"] * 16 == v["height"] * 9, "Expected vertical 9:16")
require(any(s["codec_type"] == "audio" for s in streams), "Missing audio")
duration = float(data["format"]["duration"])
cues = re.split(r"\n\s*\n", subs.read_text(encoding="utf-8-sig").strip())
last = 0
for i, cue in enumerate(cues, 1):
    lines = cue.splitlines()
    require(len(lines) >= 3 and lines[0].isdigit(), f"Invalid cue {i}")
    pair = lines[1].split(" --> ")
    require(len(pair) == 2, f"Invalid timing {i}")
    times = []
    for stamp in pair:
        require(re.fullmatch(r"\d{2}:[0-5]\d:[0-5]\d,\d{3}", stamp), f"Bad timestamp {i}")
        h,m,s,ms = map(int, re.split("[:,]", stamp))
        times.append(3600*h + 60*m + s + ms/1000)
    require(last <= times[0] < times[1] <= duration + .01, f"Check cue {i}")
    last = times[1]
subprocess.run(["ffmpeg","-v","error","-xerror","-i",str(movie),"-map","0:v:0",
                "-map","0:a:0","-f","null","-"], check=True)
digest = hashlib.sha256()
with movie.open("rb") as f:
    for block in iter(lambda: f.read(1048576), b""):
        digest.update(block)
print(duration, "seconds,", len(cues), "cues, SHA256", digest.hexdigest())
