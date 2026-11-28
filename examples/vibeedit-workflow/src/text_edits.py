"""Explicit positional caption commands, applied before signed review."""
import re
from decimal import Decimal, ROUND_HALF_UP

def storyboard_lengths(brief, count, seconds):
    """Allow explicit source-bound still durations; never silently change a locked cue."""
    matches=list(re.finditer(r'\bshot lengths \(seconds\)\s*:\s*([\d., \t]+)',brief,re.I))
    if not matches:
        return None
    values=[v.strip().rstrip('.') for v in matches[-1][1].strip().split(',')]
    if len(values)!=count or any(not re.fullmatch(r'\d{1,2}(?:\.\d{1,3})?',v) for v in values):
        raise ValueError('Give one valid shot length for every image in the storyboard.')
    lengths=[int((Decimal(v)*30).to_integral_value(rounding=ROUND_HALF_UP)) for v in values]
    if any(not 12<=n<=900 for n in lengths) or sum(lengths)!=seconds*30:
        raise ValueError('The supplied shot lengths must add up to the requested cut length.')
    return lengths

def captions(brief,count):
    out={}
    pattern=r'\bcaption\s+(?:the\s+)?(opening|first|middle|closing|last)\s*[:=]?\s*["“]([^"”\r\n]{1,80})["”]'
    for match in re.finditer(pattern,brief,re.I):
        place=match[1].lower()
        index=0 if place in ('opening','first') else count-1 if place in ('closing','last') else count//2
        out[index]=''.join(c for c in match[2] if c.isprintable()).strip()
    return out
