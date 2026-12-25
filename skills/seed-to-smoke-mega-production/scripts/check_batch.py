#!/usr/bin/env python3
"""Validate the batch checkpoint; optional local export integrity check."""
import argparse, hashlib, json, math, pathlib, re, sys
from verify_delivery import check, rate_value
from verify_editorial import validation_errors
STATES = {"pending", "blocked", "planned", "rendering", "rendered", "review-ready", "accepted"}
GATES = ("full_decode", "visual_joins", "complete_voice_phrases", "stem_separation", "source_continuity", "ad_boundaries")

def validate(data, base, verify=False, require_editorial=False):
    errors = []
    if require_editorial and not verify: return ['editorial acceptance requires actual file verification']
    if data.get("schema") != 1: errors.append("schema must be 1")
    if data.get("mode") != "private-review": errors.append("mode must be private-review")
    wanted = data.get("range")
    if not isinstance(wanted, list) or len(wanted) != 2 or not all(type(n) is int for n in wanted) or wanted[0] < 0 or wanted[1] < wanted[0]:
        return errors + ["range must be [first_day, last_day]"]
    seen = set()
    for ep in data.get("episodes", []):
        day, state = ep.get("day"), ep.get("status")
        def error(msg): errors.append(f"day {day}: {msg}")
        if type(day) is not int or not wanted[0] <= day <= wanted[1]: error("day outside range"); continue
        if day in seen: error("duplicate day")
        seen.add(day)
        if state not in STATES: error("unknown status"); continue
        if state in {"planned","rendering","rendered","review-ready","accepted"}:
            for key in ("board","sources","voice","ad","music"):
                if not ep.get(key): error(f"missing {key}")
        if state == "blocked" and not ep.get("next_action"): error("missing next action")
        if state not in {"review-ready","accepted"}:
            if require_editorial: error("episode not independently review-ready or accepted")
            continue
        exp, qa = ep.get("export", {}), ep.get("qa", {})
        for key in ("path","sha256","duration","width","height","fps","private_link"):
            if not exp.get(key): error(f"missing export {key}")
        sha = exp.get("sha256", "")
        if not re.fullmatch(r"[a-fA-F0-9]{64}", str(sha)): error("invalid SHA-256")
        w,h = exp.get("width",0),exp.get("height",0)
        if type(w) is not int or type(h) is not int or w <= 0 or h <= 0 or w*16 != h*9: error("export not 9:16")
        duration=exp.get("duration")
        if isinstance(duration,bool) or not isinstance(duration,(int,float)) or not math.isfinite(duration) or duration<=0: error("invalid duration")
        try: rate_value(exp.get("fps"))
        except (ValueError,ZeroDivisionError,OverflowError): error("invalid fps")
        for gate in GATES:
            if qa.get(gate) is not True: error(f"QA gate not passed: {gate}")
        for gate in ("listening", "iphone"):
            if qa.get(gate) not in {"passed","not-tested"}: error(f"record {gate} as passed or not-tested")
        if require_editorial:
            for detail in validation_errors(ep): error(detail)
        if verify:
            p = base / str(exp.get("path", ""))
            if not p.is_file(): error("export file unavailable")
            else:
                with p.open("rb") as f: actual = hashlib.file_digest(f, "sha256").hexdigest()
                if actual != str(sha).lower(): error("export SHA-256 mismatch")
                # Do not trust manifest metadata or QA booleans in place of probing the file.
                try:
                    media_errors,_=check(str(p),duration,True,width=w,height=h,fps=exp.get("fps"))
                except Exception as exc:
                    media_errors=[f"media verification failed: {exc}"]
                for detail in media_errors: error(detail)
    missing = sorted(set(range(wanted[0],wanted[1]+1))-seen)
    if missing: errors.append(f"missing day entries: {missing}")
    return errors

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=pathlib.Path)
    parser.add_argument("--verify-files", action="store_true")
    parser.add_argument("--require-editorial", action="store_true", help="check independent actual-media receipt plus local technical verification")
    args = parser.parse_args()
    data = json.loads(args.manifest.read_text())
    errors = validate(data, args.manifest.parent, args.verify_files, args.require_editorial)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    totals = {s: sum(e["status"] == s for e in data["episodes"]) for s in sorted(STATES)}
    print(json.dumps({"valid": True, "counts": totals, "technical_files_checked": args.verify_files, "editorial_receipts_checked": args.require_editorial, "all_editorial_review_ready_or_accepted": args.require_editorial and totals["review-ready"] + totals["accepted"] == len(data["episodes"]), "all_review_ready_or_accepted": totals["review-ready"] + totals["accepted"] == len(data["episodes"])}))
    return 0
if __name__ == "__main__": sys.exit(main())
