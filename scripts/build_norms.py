"""Rebuild src/data/norms.json from the public IPIP-NEO-120 dataset.

Source: John A. Johnson's IPIP-NEO data repository, https://osf.io/tbmh5/
File:   IPIP120.dat (https://osf.io/download/q9jrh/), codebook DAT120.doc.
Paper:  Johnson, J. A. (2014). Measuring thirty facets of the Five Factor Model
        with a 120-item public domain inventory. J. Res. Personality, 51, 78-89.

Usage:  python scripts/build_norms.py path/to/IPIP120.dat src/data/norms.json
Needs numpy. The dataset (95 MB) is not stored in this repository.

Record layout (1-based columns): SEX 7, AGE 8-9, I1..I120 32-151. Reverse-keyed
items are already recoded in the file; 0 means missing. Only complete records
are used.
"""

import json
import sys

import numpy as np

TRAITS = ["neuroticism", "extraversion", "openness", "agreeableness", "conscientiousness"]
FACETS = {
    "neuroticism": ["anxiety", "anger", "depression", "self_consciousness", "immoderation", "vulnerability"],
    "extraversion": ["friendliness", "gregariousness", "assertiveness", "activity_level", "excitement_seeking", "cheerfulness"],
    "openness": ["imagination", "artistic_interests", "emotionality", "adventurousness", "intellect", "liberalism"],
    "agreeableness": ["trust", "morality", "altruism", "cooperation", "modesty", "sympathy"],
    "conscientiousness": ["self_efficacy", "orderliness", "dutifulness", "achievement_striving", "self_discipline", "cautiousness"],
}
AGE_BANDS = ["under21", "21to40", "41to60", "over60"]
SEXES = {"male": 1, "female": 2}
# Reverse-keyed items, by position in the official questionnaire.
REVERSED = [
    9, 19, 24, 30, 39, 40, 48, 49, 51, 53, 54, 60, 62, 67, 68, 69, 70, 73, 74, 75,
    78, 79, 80, 81, 83, 84, 85, 88, 89, 90, 92, 94, 96, 97, 98, 99, 100, 101, 102,
    103, 104, 105, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 118, 119, 120,
]


def load(path):
    """Return (item scores, sex, age) for complete records."""
    raw = open(path, "rb").read()
    width = raw.index(b"\n") + 1
    rows = np.frombuffer(raw[: len(raw) // width * width], dtype=np.uint8).reshape(-1, width)
    assert (rows[:, -1] == 10).all(), "expected a fixed-width file"
    digit = lambda c: np.where(rows[:, c] == 32, 48, rows[:, c]).astype(int) - 48
    sex, age = digit(6), digit(7) * 10 + digit(8)
    items = rows[:, 31:151].astype(np.int8) - 48
    ok = (items > 0).all(1) & np.isin(sex, [1, 2])
    return items[ok], sex[ok], age[ok]


def percentiles(scores, weights, low, high):
    """Mid-rank percentile (1-99) for every possible sum score from low to high."""
    counts = np.bincount(scores - low, weights=weights, minlength=high - low + 1)
    below = np.concatenate([[0], np.cumsum(counts)[:-1]])
    pct = 100 * (below + counts / 2) / counts.sum()
    return [round(float(p), 1) for p in np.clip(pct, 0.5, 99.5)]


def alpha(x):
    """Cronbach's alpha for a people-by-items matrix."""
    x = x.astype(float)
    k = x.shape[1]
    return k / (k - 1) * (1 - x.var(0).sum() / x.sum(1).var())


def main(source, target):
    items, sex, age = load(source)
    band = np.digitize(age, [21, 41, 61])
    scales = {}
    for t, trait in enumerate(TRAITS):
        slots = range(t, 30, 5)
        cols = [[s, s + 30, s + 60, s + 90] for s in slots]
        scales[trait] = (sum(cols, []), 24, 120)
        for facet, c in zip(FACETS[trait], cols):
            scales[facet] = (c, 4, 20)
    sums = {k: items[:, c].sum(1, dtype=int) for k, (c, _, _) in scales.items()}

    groups = {}
    for sx in ["any", *SEXES]:
        for b in ["any", *AGE_BANDS]:
            mask = np.ones(len(sex), bool)
            if sx != "any":
                mask &= sex == SEXES[sx]
            if b != "any":
                mask &= band == AGE_BANDS.index(b)
            # With no sex given, men and women count equally despite unequal sample sizes.
            w = np.ones(mask.sum())
            if sx == "any":
                g = sex[mask]
                w = np.where(g == 1, 0.5 / (g == 1).sum(), 0.5 / (g == 2).sum())
            groups[f"{sx}:{b}"] = {
                "n": int(mask.sum()),
                "scales": {k: percentiles(sums[k][mask], w, lo, hi) for k, (_, lo, hi) in scales.items()},
            }

    sem = {}
    for k, (c, _, _) in scales.items():
        a = alpha(items[:, c])
        sem[k] = {"alpha": round(float(a), 3), "sem": round(float(sums[k].std() * np.sqrt(1 - a)), 3)}

    out = {
        "source": "Johnson, J. A. (2014) IPIP-NEO-120 data, https://osf.io/tbmh5/",
        "n": int(len(items)),
        "reliability": sem,
        "groups": groups,
    }
    with open(target, "w", encoding="utf8", newline="\n") as f:
        json.dump(out, f, separators=(",", ":"))
        f.write("\n")
    print(f"{len(items)} records, {len(groups)} groups -> {target}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
