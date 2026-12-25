#!/usr/bin/env python3
"""Offline regression: synthetic media only, no credentials or external I/O."""
import hashlib
import json
import pathlib
import subprocess
import sys
import tempfile
import unittest

SCRIPTS = pathlib.Path(__file__).resolve().parents[1] / "scripts"
VERIFY = SCRIPTS / "verify_delivery.py"
BATCH = SCRIPTS / "check_batch.py"


def render(path, size="144x256", rate="30", picture=2):
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
        f"testsrc2=size={size}:rate={rate}:duration={picture}",
        "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono:d=2",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac",
        "-movflags", "+faststart", str(path),
    ], check=True, capture_output=True)


class DeliveryProfile(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.temp.name)
        self.addCleanup(self.temp.cleanup)

    def call(self, script, *args):
        return subprocess.run([sys.executable, str(script), *map(str, args)],
                              capture_output=True, text=True)

    def delivery(self, path):
        return self.call(VERIFY, "--delivery", "--expected", "2", "--width", "144",
                         "--height", "256", "--fps", "30", "--decode", path)

    def manifest(self, path, **overrides):
        export = {
            "path": path.name, "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
            "duration": 2, "width": 144, "height": 256, "fps": 30,
            "private_link": "<synthetic>",
        }
        export.update(overrides)
        data = {"schema": 1, "mode": "private-review", "range": [1, 1],
                "episodes": [{
                    "day": 1, "status": "review-ready", "board": "synthetic board",
                    "sources": ["synthetic"], "voice": "synthetic", "ad": "synthetic",
                    "music": "synthetic", "export": export,
                    "qa": {"full_decode": True, "visual_joins": True,
                           "complete_voice_phrases": True, "stem_separation": True,
                           "source_continuity": True, "ad_boundaries": True,
                           "listening": "not-tested", "iphone": "not-tested"},
                }]}
        manifest = self.root / "manifest.json"
        manifest.write_text(json.dumps(data))
        return manifest

    def test_correct_profile(self):
        path = self.root / "good.mp4"
        render(path)
        result = self.delivery(path)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertTrue(json.loads(result.stdout)["planned_profile_checked"])
        result = self.call(BATCH, self.manifest(path), "--verify-files")
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_wrong_cadence(self):
        path = self.root / "wrong-fps.mp4"
        render(path, rate="24")
        result = self.delivery(path)
        self.assertEqual(result.returncode, 1)
        self.assertIn("planned frame rate mismatch", result.stdout)
        result = self.call(BATCH, self.manifest(path), "--verify-files")
        self.assertEqual(result.returncode, 1)
        self.assertIn("planned frame rate mismatch", result.stderr)

    def test_wrong_portrait_dimensions(self):
        path = self.root / "wrong-size.mp4"
        render(path, size="180x320")
        result = self.delivery(path)
        self.assertEqual(result.returncode, 1)
        self.assertIn("planned dimensions mismatch", result.stdout)
        result = self.call(BATCH, self.manifest(path), "--verify-files")
        self.assertEqual(result.returncode, 1)
        self.assertIn("planned dimensions mismatch", result.stderr)

    def test_short_picture_long_audio(self):
        path = self.root / "short-picture.mp4"
        render(path, picture=1)
        result = self.delivery(path)
        self.assertEqual(result.returncode, 1)
        self.assertIn("picture/audio length mismatch", result.stdout)
        result = self.call(BATCH, self.manifest(path), "--verify-files")
        self.assertEqual(result.returncode, 1)
        self.assertIn("streams do not cover planned timeline", result.stderr)

    def test_legacy_and_incomplete_contract(self):
        path = self.root / "legacy.mp4"
        render(path)
        result = self.call(VERIFY, "--expected", "2", "--decode", path)
        self.assertEqual(result.returncode, 0)
        self.assertFalse(json.loads(result.stdout)["planned_profile_checked"])
        result = self.call(VERIFY, "--delivery", "--expected", "2", "--decode", path)
        self.assertEqual(result.returncode, 2)
        self.assertIn("--delivery requires", result.stderr)
        result = self.call(BATCH, self.manifest(path, fps="garbage"), "--verify-files")
        self.assertEqual(result.returncode, 1)
        self.assertIn("invalid fps", result.stderr)

    def test_fractional_rate(self):
        path = self.root / "fractional.mp4"
        render(path, rate="30000/1001")
        result = self.call(VERIFY, "--delivery", "--expected", "2", "--width", "144",
                           "--height", "256", "--fps", "30000/1001", "--decode", path)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        result = self.call(BATCH, self.manifest(path, fps="30000/1001"), "--verify-files")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)


if __name__ == "__main__":
    unittest.main()
