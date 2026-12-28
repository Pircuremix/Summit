"""Trusted local course packs. Only simple data files, no code discovery."""

from datetime import date
import json
from pathlib import Path
import re


def load(root, slug):
    if not re.fullmatch("[a-z][a-z0-9-]{0,39}", slug):
        raise ValueError("Invalid course ID")
    path = root if slug == "cissp" else root / "courses" / slug
    profile = json.loads((path / "profile.json").read_text())
    if profile["slug"] != slug or not re.fullmatch(r"[A-Za-z0-9 +.-]{1,50}", profile["name"]):
        raise ValueError("Invalid course profile")
    versions = profile["editions"]
    if len(versions) != 2 or date.fromisoformat(versions[0]["date"]) >= date.fromisoformat(
        versions[1]["date"]
    ):
        raise ValueError("Expected two sequential exam windows")
    for ed in versions:
        if (
            len(ed["domains"]) != len(ed["weights"])
            or len(ed["domains"]) < 1
            or len(ed["domains"]) > 9
        ):
            raise ValueError("Incorrect domain configuration")
        if any(w <= 0 for w in ed["weights"]) or abs(sum(ed["weights"]) - 100) > 1e-7:
            raise ValueError("Weights must be positive and total 100")
        if not 1 <= ed["minutes"] <= 600 or not 1 <= ed["size"] <= 500:
            raise ValueError("Invalid rehearsal duration or size")
        if sum(round(w * ed["size"] / 100) for w in ed["weights"]) != ed["size"] or any(
            abs(w * ed["size"] / 100 - round(w * ed["size"] / 100)) > 1e-7 for w in ed["weights"]
        ):
            raise ValueError("Use an exactly allocatable rehearsal size")
    if len(versions[0]["domains"]) != len(versions[1]["domains"]):
        raise ValueError("Separate major revisions into distinct packs")
    sources = json.loads((path / "sources.json").read_text())
    if len(sources) < 2 or any(not url.startswith("https://") for _, url, _ in sources):
        raise ValueError("Missing source links")
    return path, profile, sources


def add_cases(path, days, bank):
    rows = (path / "transfer.txt").read_text().splitlines()
    if len(rows) != len(days) or not days:
        raise ValueError("Expected one transfer scenario per day")
    for d, line in zip(days, rows):
        ref, answer, stem, why = line.split("|")
        n = d["day"]
        d["reading"] = ref
        original = bank[f"{n}.10"]["answer"]
        terms = dict(d["terms"])
        if answer == original or answer not in terms or not ref:
            raise ValueError(f"Day {n} must test another concept")
        others = [t for t in terms if t not in (original, answer)]
        del others[n % 3]
        key = f"{n}.11"
        bank[key] = dict(
            id=key,
            day=n,
            domain=d["domain"],
            stem=stem,
            answer=answer,
            choices={t: terms[t] for t in (answer, original, *others)},
            kind="Case",
            why=why,
        )

    pairs = (path / "contrasts.txt").read_text().splitlines()
    if len(pairs) != len(days):
        raise ValueError("Missing case pair")
    for i, line in enumerate(pairs, 1):
        n, a, b, why = line.split("|")
        if (
            str(i) != n
            or not why.strip()
            or [a, b] != [bank[n + "." + j]["answer"] for j in ("10", "11")]
        ):
            raise ValueError(f"Contradictory case pair at {i}")
        days[i - 1]["contrast"] = why
