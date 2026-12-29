"""Export keyed editorial material separately from randomized blind assignments."""

import json
from pathlib import Path
import secrets
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import education
import quality
import summit as s


def packet(include_final=False):
    items = list(s.BANK.values())
    if include_final:
        items.extend(d['final'] for d in s.DAYS)
    rng = secrets.SystemRandom()
    rng.shuffle(items)
    for q in items:
        choices = [q.get("labels",{}).get(o,o) for o in q["choices"]]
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
            **s.CATALOGUE[key], prompt=q["stem"], displayed=q.get("labels",{}), key=q["answer"], reason=q["why"],
            decision=d["coach"], contrast=d["contrast"],
            reading_target=d["knowledge"]["page"], source=d["knowledge"]["reference"],
            section=d["knowledge"]["section"],
            related_reading=s.SOURCES[s.PROFILE["readingIndex"]][1],
            alternatives={x: examples[x if x in examples else y]
                          for x, y in q["choices"].items() if x != q["answer"]},
        )
    candidates = json.loads((quality.ROOT/"chapter-candidates.json").read_text())
    concepts = {}
    for d in s.DAYS:
        k = d["knowledge"]
        for t in k["terms"]:
            id = t["ids"][0]
            chapters = candidates[id]
            concepts[id] = dict(term=t["term"], definition=dict(d["terms"])[t["term"]],
                example=d["coach"]["examples"][t["term"]], alias=t["alias"], ids=t["ids"],
                topic=d["obj"], day=d["day"], revision=education.revision(d),
                chapters=chapters, guide_heading=k["books"]["heading"], technical=k["reference"],
                section=k["section"], research=t.get("research"), authority=t.get("authority"),
                next_step="Read in context" if chapters else "Check terminology against research lead")
            if bool(chapters) == bool(t.get("research")):
                raise ValueError("Review changed vocabulary routing " + id)
    if set(candidates)!=set(concepts):
        raise ValueError("Stale vocabulary index")
    reserved = {}
    for d in s.DAYS:
        q = d["final"]
        k = d["knowledge"]
        reserved[q["id"]] = dict(question=q, revision=education.revision(q),
            lesson_revision=education.revision(d), source=k["reference"], section=k["section"],
            alternatives={t:d["coach"]["examples"][t] for t in q["choices"] if t!=q["answer"]})
    for task in tasks.values():
        linked = [s.DAYS[i-1] for i in task["lessons"]]
        task["evidence"] = [dict(day=d["day"], concepts=[t[0] for t in d["terms"]],
            practice=[f"{d['day']}.{i}" for i in range(15)], reserved=d["final"]["id"],
            demonstration=d["coach"]["action"], artifact=d["knowledge"]["books"]["artifact"],
            required_evidence=d["coach"]["evidence"], guide_page=d["knowledge"]["page"],
            worked=d["knowledge"]["books"]["worked"],
            incident_sources=[h[5] for h in s.PROFILE["history"] if d["day"] in h[0]],
            incidents=[h[1] for h in s.PROFILE["history"] if d["day"] in h[0]]) for d in linked]
    from tools.integrity import report as integrity_report
    return dict(integrity=integrity_report(), concepts=concepts, tasks=tasks, reserved=reserved, items=items, priority=sorted(
        items, key=lambda k: (-len(items[k]["flags"]), s.BANK[k]["kind"] != "Case", k)
    ))


if __name__ == "__main__":
    if sys.argv[1:] == ["--blind"]:
        for row in packet(include_final=True):
            print(json.dumps(row))
    elif not sys.argv[1:]:
        print(json.dumps(report()))
    else:
        raise SystemExit("Expected --blind or no arguments")
