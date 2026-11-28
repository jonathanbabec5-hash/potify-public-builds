"""Offline reference for consent, free capacity, receipts and approved still cuts."""
from dataclasses import asdict, dataclass, field
from hashlib import sha256
from itertools import accumulate
import json
from .text_edits import storyboard_lengths


def canonical(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()


def digest(data):
    return sha256(data).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def media_hash(value):
    return isinstance(value, str) and len(value) == 64 and all(c in "0123456789abcdef" for c in value)


@dataclass
class Panel:
    state: str = "pending"
    receipt: str | None = None
    output: str | None = None
    declined_receipts: list[str] = field(default_factory=list)


@dataclass
class Storyboard:
    key: str
    provider: str
    reference: str
    panels: list[Panel]
    state: str = "waiting"

    @classmethod
    def create(cls, *, provider, reference, directions, consent_to, directions_price_cents=0):
        require(bool(provider) and consent_to == provider, "Consent must name this provider.")
        require(type(directions_price_cents) is int and directions_price_cents == 0, "Only zero-cost generation is allowed.")
        require(media_hash(reference), "A normalized reference SHA-256 is required.")
        require(len(directions) == 3 and len({d.strip() for d in directions}) == 3 and all(d.strip() for d in directions), "Plan three distinct directions.")
        key = digest(canonical([provider, reference, [d.strip() for d in directions]]))
        return cls(key, provider, reference, [Panel() for _ in directions])

    def claim(self, *, free_capacity_verified):
        """Persist this transition atomically before doing a provider request."""
        if self.state != "waiting" or free_capacity_verified is not True:
            return None
        index = next((i for i, panel in enumerate(self.panels) if panel.state == "pending"), None)
        if index is None:
            return None
        self.panels[index].state = "dispatching"
        self.state = "active"
        return index

    def accept_receipt(self, index, receipt):
        panel = self._panel(index)
        require(self.state == "active" and panel.state == "dispatching" and bool(receipt), "No dispatch to acknowledge.")
        require(all(receipt != p.receipt and receipt not in p.declined_receipts for p in self.panels), "Receipt already recorded.")
        panel.receipt = receipt
        panel.state = "processing"

    def complete(self, index, output_sha256):
        panel = self._panel(index)
        require(self.state == "active" and panel.state == "processing", "No acknowledged panel to complete.")
        require(media_hash(output_sha256) and output_sha256 != self.reference and
                output_sha256 not in [p.output for p in self.panels], "Reference copy or duplicate panel.")
        panel.output = output_sha256
        panel.state = "ready"
        self.state = "ready" if all(p.state == "ready" for p in self.panels) else "waiting"

    def rejected_for_capacity(self, index, *, confirmed):
        panel = self._panel(index)
        require(self.state == "active" and panel.state in {"dispatching", "processing"}, "No active panel.")
        if confirmed is True:
            if panel.receipt:
                panel.declined_receipts.append(panel.receipt)
            panel.state, panel.receipt = "pending", None
            self.state = "waiting"
        else:
            self.interrupted()

    def _panel(self, index):
        require(type(index) is int and 0 <= index < len(self.panels), "Unknown panel index.")
        return self.panels[index]

    def interrupted(self):
        if self.state == "active":
            self.state = "needs_attention"

    def snapshot(self):
        return canonical(asdict(self))

    @classmethod
    def restore(cls, snapshot):
        row = json.loads(snapshot)
        row["panels"] = [Panel(**p) for p in row["panels"]]
        board = cls(**row)
        board.interrupted()
        return board


def cut_plan(image_sha256s, soundtrack_sha256, *, brief, seconds):
    """Use editor order exactly. Integer frames preserve the music handoff."""
    require(2 <= len(image_sha256s) <= 12 and len(image_sha256s) == len(set(image_sha256s))
            and all(media_hash(x) for x in image_sha256s), "Use 2 to 12 distinct reviewed stills.")
    require(media_hash(soundtrack_sha256), "An approved soundtrack SHA-256 is required.")
    require(type(seconds) is int and 3 <= seconds <= 60, "Expected 3 to 60 seconds.")
    lengths = storyboard_lengths(brief, len(image_sha256s), seconds)
    require(lengths is not None, "Specify one duration per shot.")
    edges = [0, *accumulate(lengths)]
    plan = {"fps": 30, "frames": edges[-1], "soundtrack": soundtrack_sha256,
            "scenes": [{"asset": sha, "in": edges[i], "out": edges[i + 1]}
                       for i, sha in enumerate(image_sha256s)]}
    return plan, digest(canonical(plan))
