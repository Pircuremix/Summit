"""Export keyed editorial material separately from randomized blind assignments."""

import json
from pathlib import Path
import secrets
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import education
import quality
import summit as s


def packet():
    items = list(s.BANK.values())
    rng = secrets.SystemRandom()
    rng.shuffle(items)
    for q in items:
        choices = list(q["choices"])
        rng.shuffle(choices)
        yield dict(code=education.revision(q), prompt=q["stem"], options=choices)


def report():
    tasks = education.scope(s.DAYS, s.BANK, s.PROFILE, s.SOURCES,
                            (quality.ROOT / "objectives.txt").read_text().split())
    ledger = json.loads((quality.ROOT / "scope-reviews.json").read_text())
    for key, task in tasks.items():
        task["approved"] = education.signed_scope(task, ledger.get(key))
    items = {}
    for key, q in s.BANK.items():
        d = s.DAYS[q["day"] - 1]
        examples = d["coach"]["examples"]
        items[key] = dict(
            **s.CATALOGUE[key], prompt=q["stem"], key=q["answer"], reason=q["why"],
            decision=d["coach"], contrast=d["contrast"],
            reading_target=d["knowledge"]["page"], source=d["knowledge"]["reference"],
            section=d["knowledge"]["section"],
            related_reading=s.SOURCES[s.PROFILE["readingIndex"]][1],
            alternatives={x: examples[x if x in examples else y]
                          for x, y in q["choices"].items() if x != q["answer"]},
        )
    return dict(tasks=tasks, items=items, priority=sorted(
        items, key=lambda k: (-len(items[k]["flags"]), s.BANK[k]["kind"] != "Case", k)
    ))


if __name__ == "__main__":
    if sys.argv[1:] == ["--blind"]:
        for row in packet():
            print(json.dumps(row))
    elif not sys.argv[1:]:
        print(json.dumps(report()))
    else:
        raise SystemExit("Expected --blind or no arguments")
