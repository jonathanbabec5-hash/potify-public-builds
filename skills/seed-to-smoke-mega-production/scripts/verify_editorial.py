#!/usr/bin/env python3
"""Validate independent private-review evidence; not an identity or quality oracle."""
import re
import math
from datetime import datetime

CHECKS = (
    "source_time_and_cut_accuracy",
    "chronological_growth_progression",
    "moving_plant_detail_and_portrait_composition",
    "complete_natural_voice_phrases",
    "speech_clear_and_music_appropriate",
    "music_transitions_and_stem_separation",
    "ad_and_return_to_crop",
    "opening_closing_and_graphics",
    "benchmark_day05_day13_day18",
)


def token(value):
    return isinstance(value, str) and bool(value.strip())


def digest(value):
    return isinstance(value, str) and bool(re.fullmatch(r"[0-9a-fA-F]{64}", value))


def identity(value):
    return value.strip().casefold() if token(value) else None


def same_digest(a, b):
    return digest(a) and digest(b) and a.lower() == b.lower()


def time(value):
    if not token(value):
        return False
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return parsed.tzinfo is not None
    except ValueError:
        return False


def validation_errors(ep):
    """Receipt consistency only. Cannot authenticate reviewers or authorize release."""
    errors = []
    if not isinstance(ep, dict):
        return ["episode must be an object"]
    export = ep.get("export")
    receipt = ep.get("independent_review")
    if not isinstance(export, dict) or not digest(export.get("sha256")):
        errors.append("valid export SHA-256 required")
        export = {}
    if not isinstance(receipt, dict):
        return errors + ["independent editorial review receipt missing or malformed"]
    if type(receipt.get("schema")) is not int or receipt["schema"] != 1:
        errors.append("unsupported independent review schema")
    if type(receipt.get("day")) is not int or receipt["day"] != ep.get("day"):
        errors.append("review receipt day mismatch")
    if not same_digest(receipt.get("artifact_sha256"), export.get("sha256")):
        errors.append("review receipt artifact SHA-256 mismatch")
    renderer = identity(ep.get("renderer_id"))
    reviewer = identity(receipt.get("reviewer_id"))
    if not renderer or identity(receipt.get("renderer_id")) != renderer:
        errors.append("review receipt must identify the recorded renderer")
    if not reviewer or not renderer or reviewer == renderer:
        errors.append("reviewer must be separate from renderer")
    if not time(receipt.get("reviewed_at")):
        errors.append("review timestamp must be timezone-aware")
    if receipt.get("verdict") != "pass":
        errors.append("editorial verdict not pass")
    if receipt.get("actual_video_viewed") is not True:
        errors.append("actual full video not independently viewed")
    if receipt.get("actual_audio_listened") is not True:
        errors.append("actual full audio not independently listened to")
    for key in ("board_sha256", "source_manifest_sha256"):
        if not same_digest(ep.get(key), receipt.get(key)):
            errors.append(f"review receipt {key} mismatch")
    if not token(receipt.get("review_evidence_ref")):
        errors.append("private timestamped review evidence reference missing")
    checks = receipt.get("checks")
    if not isinstance(checks, dict):
        errors.append("editorial checks missing or malformed")
        checks = {}
    for name in CHECKS:
        item = checks.get(name)
        if (
            not isinstance(item, dict)
            or item.get("result") != "pass"
            or not token(item.get("evidence"))
            or not isinstance(item.get("timecodes"), list)
            or not item["timecodes"]
            or not all(isinstance(t, (int, float)) and not isinstance(t, bool)
                       and math.isfinite(t) and t >= 0 for t in item["timecodes"])
        ):
            errors.append(f"editorial evidence not passed: {name}")
        else:
            duration = export.get("duration")
            if isinstance(duration, (int, float)) and not isinstance(duration, bool) and math.isfinite(duration):
                if any(t >= duration for t in item["timecodes"]):
                    errors.append(f"editorial timecode outside export: {name}")
    if ep.get("status") == "accepted":
        owner = ep.get("owner_acceptance")
        if (
            not isinstance(owner, dict)
            or owner.get("decision") != "accepted"
            or not same_digest(owner.get("artifact_sha256"), export.get("sha256"))
            or not token(owner.get("receipt_ref"))
            or not time(owner.get("decided_at"))
        ):
            errors.append("separate owner acceptance receipt missing or invalid")
    return errors
