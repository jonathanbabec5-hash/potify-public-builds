import shutil
import subprocess
import tempfile
from pathlib import Path
import unittest
from src.export_check import verify
from src.storyboard import Storyboard, cut_plan, digest


def board(consent="demo", cents=0):
    return Storyboard.create(provider="demo", reference=digest(b"fixture"),
                             directions=["Kitchen", "Garden", "Meadow"],
                             consent_to=consent, directions_price_cents=cents)


class Workflow(unittest.TestCase):
    def test_requires_dest_specific_consent_and_zero_cost(self):
        for consent, cents in [("other", 0), ("demo", 1)]:
            with self.assertRaises(ValueError):
                board(consent, cents)

    def test_matching_input_key_and_capacity_gate(self):
        first = board()
        self.assertEqual(first.key, board().key)
        self.assertIsNone(first.claim(free_capacity_verified=False))
        self.assertEqual(first.claim(free_capacity_verified=True), 0)
        self.assertIsNone(first.claim(free_capacity_verified=True))

    def test_capacity_recheck_reuses_same_job_and_keeps_panels(self):
        job = board()
        job.claim(free_capacity_verified=True)
        job.accept_receipt(0, "scene-one")
        job.complete(0, digest(b"first panel"))
        job.claim(free_capacity_verified=True)
        job.accept_receipt(1, "declined-on-capacity")
        job.rejected_for_capacity(1, confirmed=True)
        restored = Storyboard.restore(job.snapshot())
        self.assertEqual(restored.key, job.key)
        self.assertEqual(restored.claim(free_capacity_verified=True), 1)
        self.assertEqual(restored.panels[0].receipt, "scene-one")
        self.assertEqual(restored.panels[1].declined_receipts, ["declined-on-capacity"])

    def test_unconfirmed_dispatch_cannot_replay_after_restart(self):
        job = board()
        job.claim(free_capacity_verified=True)
        recovered = Storyboard.restore(job.snapshot())
        self.assertEqual(recovered.state, "needs_attention")
        self.assertIsNone(recovered.claim(free_capacity_verified=True))

    def test_blocks_same_reference_and_keeps_verified_receipt(self):
        job = board()
        job.claim(free_capacity_verified=True)
        job.accept_receipt(0, "scene-one")
        with self.assertRaises(ValueError):
            job.complete(0, job.reference)
        self.assertEqual(job.panels[0].receipt, "scene-one")

    def test_exact_six_shot_cut_and_approval_changes(self):
        imgs = [digest(bytes([i])) for i in range(6)]
        music = digest(b"music")
        brief = "Shot lengths (seconds): 2.5, 2.8, 2.7, 2.2, 3.2, 2.6."
        plan, approval = cut_plan(imgs, music, brief=brief, seconds=16)
        self.assertEqual(plan["scenes"][3]["in"], 240)
        self.assertEqual(plan["scenes"][-1]["out"], 480)
        self.assertNotEqual(approval, cut_plan(imgs[::-1], music, brief=brief, seconds=16)[1])
        for invalid in [imgs[:-1] + [imgs[0]], imgs[:-1]]:
            with self.assertRaises(ValueError):
                cut_plan(invalid, music, brief=brief, seconds=16)

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "Install FFmpeg for media tests.")
    def test_verified_aac_and_silence_rejection(self):
        with tempfile.TemporaryDirectory() as work:
            for name, audio in [("audible", "sine=frequency=440:sample_rate=48000"), ("silent", "anullsrc=r=48000")]:
                clip = str(Path(work) / (name + ".mp4"))
                subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-f", "lavfi", "-i",
                                "color=c=blue:s=144x256:r=30", "-f", "lavfi", "-i", audio, "-t", "1",
                                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", clip], check=True, timeout=20)
                if name == "audible":
                    self.assertGreater(verify(clip, 30, 144, 256)["peak_dbfs"], -45)
                else:
                    with self.assertRaisesRegex(ValueError, "silent"):
                        verify(clip, 30, 144, 256)

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "Install FFmpeg for media tests.")
    def test_single_cue_does_not_satisfy_other_audio_windows(self):
        with tempfile.TemporaryDirectory() as work:
            clip = str(Path(work) / "one-cue.mp4")
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-f", "lavfi", "-i", "color=c=blue:s=144x256:r=30",
                            "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=0.3",
                            "-af", "apad", "-t", "2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", clip],
                           check=True, timeout=20)
            self.assertGreater(verify(clip, 60, 144, 256)["peak_dbfs"], -45)
            self.assertEqual(len(verify(clip, 60, 144, 256, audio_windows=[(0, .3)])["audio_windows"]), 1)
            with self.assertRaisesRegex(ValueError, "Expected audible audio"):
                verify(clip, 60, 144, 256, audio_windows=[(0, .3), (1, 2)])
