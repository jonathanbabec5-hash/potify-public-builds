#!/usr/bin/env python3
"""Receipt validator regression cases. Uses no media, network or account access."""
import copy
import pathlib
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "scripts"))
from verify_editorial import CHECKS, validation_errors
from check_batch import validate


def episode():
    art = "a" * 64
    board = "b" * 64
    sources = "c" * 64
    r = {"schema": 1, "day": 7, "artifact_sha256": art, "renderer_id": "render-A",
         "reviewer_id": "review-B", "reviewed_at": "2026-12-25T10:00:00Z",
         "verdict": "pass", "actual_video_viewed": True, "actual_audio_listened": True,
         "board_sha256": board, "source_manifest_sha256": sources,
         "review_evidence_ref": "private synthetic review record",
         "checks": {key: {"result": "pass", "timecodes": [0, 42],
                          "evidence": "Synthetic test evidence only"} for key in CHECKS}}
    return {"day": 7, "status": "review-ready", "export": {"sha256": art, "duration": 65},
            "renderer_id": "render-A", "board_sha256": board, "source_manifest_sha256": sources,
            "independent_review": r}


class IndependentReview(unittest.TestCase):
    def reject(self, ep, text):
        self.assertTrue(any(text in e for e in validation_errors(ep)), validation_errors(ep))

    def test_valid_consistency_is_not_media_quality(self):
        self.assertEqual(validation_errors(episode()), [])

    def test_missing_malformed_receipt(self):
        ep = episode()
        del ep["independent_review"]
        self.reject(ep, "missing or malformed")
        ep["independent_review"] = []
        self.reject(ep, "missing or malformed")

    def test_modified_artifact_hash(self):
        ep = episode()
        ep["export"]["sha256"] = "d" * 64
        self.reject(ep, "artifact SHA-256 mismatch")
        ep["export"]["sha256"] = "invalid"
        self.reject(ep, "valid export SHA-256")

    def test_renderer_cannot_review(self):
        ep = episode()
        ep["independent_review"]["reviewer_id"] = " Render-A "
        self.reject(ep, "reviewer must be separate")

    def test_technical_only_is_not_editorial(self):
        ep = episode()
        ep["independent_review"]["actual_audio_listened"] = False
        ep["independent_review"]["actual_video_viewed"] = False
        self.reject(ep, "actual full video")
        self.reject(ep, "actual full audio")
        self.assertIn("editorial acceptance requires actual file verification",
                      validate({}, pathlib.Path("."), False, True))

    def test_failed_or_unreviewed_visual_audio_check(self):
        ep = episode()
        ep["independent_review"]["checks"]["speech_clear_and_music_appropriate"]["result"] = "fail"
        ep["independent_review"]["checks"]["moving_plant_detail_and_portrait_composition"]["result"] = "not-tested"
        self.reject(ep, "speech_clear_and_music_appropriate")
        self.reject(ep, "moving_plant_detail_and_portrait_composition")

    def test_board_or_source_revision_mismatch(self):
        ep = episode()
        ep["board_sha256"] = "e" * 64
        ep["source_manifest_sha256"] = "f" * 64
        self.reject(ep, "board_sha256 mismatch")
        self.reject(ep, "source_manifest_sha256 mismatch")

    def test_missing_out_of_range_or_untyped_evidence(self):
        ep = episode()
        ep["independent_review"]["checks"]["source_time_and_cut_accuracy"]["timecodes"] = [100]
        self.reject(ep, "editorial timecode outside export")
        ep["independent_review"]["checks"]["source_time_and_cut_accuracy"]["timecodes"] = ["00:42"]
        self.reject(ep, "editorial evidence not passed")

    def test_accepted_requires_separate_owner_receipt(self):
        ep = episode()
        ep["status"] = "accepted"
        self.reject(ep, "separate owner acceptance")
        ep["owner_acceptance"] = {"decision": "accepted", "artifact_sha256": "a"*64,
                                  "receipt_ref": "private explicit owner review decision",
                                  "decided_at": "2026-12-25T10:01:00Z"}
        self.assertEqual(validation_errors(ep), [])
        ep["owner_acceptance"]["artifact_sha256"] = "b"*64
        self.reject(ep, "separate owner acceptance")

    def test_wrong_day_or_unidentified_renderer(self):
        ep = episode()
        ep["independent_review"]["day"] = 8
        ep["independent_review"]["renderer_id"] = "unknown"
        self.reject(ep, "review receipt day mismatch")
        self.reject(ep, "identify the recorded renderer")

    def test_strict_incomplete_batch_fails_closed(self):
        data = {"schema":1,"mode":"private-review","range":[7,7],
                "episodes":[{"day":7,"status":"blocked","next_action":"review unavailable"}]}
        self.assertEqual(validate(data,pathlib.Path("."),False),[])
        self.assertTrue(any("not independently review-ready" in e
                            for e in validate(data,pathlib.Path("."),True,True)))

if __name__ == "__main__":
    unittest.main()
