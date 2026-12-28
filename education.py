"""Load original practice material without changing an assessment's identity."""

import hashlib
import json


def revision(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def attach(folder, days, bank, profile):
    path = folder / "coaching.txt"
    if profile["slug"] != "cissp" and not path.exists():
        return
    rows = path.read_text().splitlines()
    if len(rows) != len(days):
        raise ValueError("Expected one coaching record per day")
    for d, row in zip(days, rows):
        n = d["day"]
        fields = row.split("|")
        if len(fields) != 9 or fields[0] != str(n) or any(
            not v.strip() or '<' in v or '>' in v for v in fields[1:]
        ):
            raise ValueError(f"Invalid coaching record {n}")
        cues = fields[1:6]
        if len(set(v.casefold() for v in cues)) != 5:
            raise ValueError(f"Repeated example on day {n}")
        terms = [bank[f"{n}.{i}"]["answer"] for i in range(5)]
        examples = dict(zip(terms, cues))
        if examples.keys() != dict(d["terms"]).keys():
            raise ValueError(f"Concept bindings disagree on day {n}")
        prompt, action, evidence = fields[6:]
        if not prompt.endswith("?") or min(len(action), len(evidence)) < 45:
            raise ValueError(f"Incomplete practice decision {n}")
        d["coach"] = dict(examples=examples, prompt=prompt, action=action, evidence=evidence)


def audit(days, bank):
    """Cross-check all four choices and link every paired question to its evidence."""
    seen = set()
    for d in days:
        n = d["day"]
        coach = d["coach"]
        terms = dict(d["terms"])
        reverse = {meaning: term for term, meaning in d["terms"]}
        if len(terms) != 5 or len(reverse) != 5 or set(terms) & set(reverse):
            raise ValueError(f"Ambiguous concept dictionary {n}")
        if coach["prompt"].casefold() in seen:
            raise ValueError(f"Duplicate decision {n}")
        seen.add(coach["prompt"].casefold())
        for i in range(12):
            key = f"{n}.{i}"
            q = bank[key]
            lookup = reverse if 5 <= i < 10 else terms
            if q["day"] != n or q["kind"] != ("Case" if i >= 10 else "Recall"):
                raise ValueError(f"Category mismatch {key}")
            for option, meaning in q["choices"].items():
                term = meaning if lookup is reverse else option
                if lookup.get(option) != meaning or not coach["examples"].get(term):
                    raise ValueError(f"Unexplained alternative {key}")
            if i < 10:
                partner = bank[f"{n}.{(i+5)%10}"]
                if lookup[q["answer"]] != partner["answer"] or not q["stem"].endswith(
                    partner["answer"] + ("?" if i >= 5 else "")
                ):
                    raise ValueError(f"Recall mismatch {key}")
        if bank[f"{n}.10"]["answer"] == bank[f"{n}.11"]["answer"]:
            raise ValueError(f"Case pair lacks transfer {n}")
    if len(bank) != len(days) * 12:
        raise ValueError("Unexpected item count")


def tasks(folder, days, profile):
    path = folder / "tasks.txt"
    if profile["slug"] != "cissp" and not path.exists():
        return
    pairs = {}
    for row in path.read_text().splitlines():
        key, current, future, model = row.split("|")
        if len(model) < 60 or key in pairs or current == future or not all(
            q.endswith("?") and len(q) >= 30 for q in (current, future)
        ):
            raise ValueError("Invalid task prompts " + key)
        pairs[key] = [current, future, model]
    if set(pairs) != {t for d in days for t in d["obj"].split(",")}:
        raise ValueError("Task prompts must cover exactly the taught tasks")
    for d in days:
        d["tasks"] = {t: pairs[t] for t in d["obj"].split(",")}


def scope(days, bank, profile, sources, objectives):
    """Edition-specific assignments. A mapping alone never grants clearance."""
    rows = {}
    for index, ed in enumerate(profile["editions"]):
        for task in sorted(objectives):
            linked = [d for d in days if task in d.get("tasks", {})]
            ids = [f"{d['day']}.{i}" for d in linked for i in range(12)]
            key = ed["date"] + "/" + task
            rows[key] = dict(
                objective=task, effective=ed["date"], source=sources[index][1],
                lessons=[d["day"] for d in linked], items=ids,
                checkpoint=linked[0]["tasks"][task][index] if linked else None,
                status="mapped" if linked else "external",
                revision=revision([ed, task, linked, [bank[k] for k in ids], sources,
                                   profile["labs"], profile["history"]]),
            )
    return rows


def signed_scope(row, record):
    if not isinstance(record, dict) or row["status"] != "mapped":
        return False
    return (record.get("revision") == row["revision"]
            and record.get("source") == row["source"]
            and record.get("decision") == "approved"
            and all(isinstance(record.get(k), str) and record[k].strip()
                    for k in ("reviewer", "section", "subtopics", "instruction",
                              "retrieval", "application", "feedback", "exceptions"))
            and record.get("gaps") == [])


def lab_check(labs):
    # Independent recomputation against the exercise inputs. Update with any changed case.
    expected = {
        11: 400000 * .20 / 4 / 2 - 9000,
        16: 100 * 120 / 500,
        41: 300 * 8 / 12,
        56: 100 * 12 / 600,
        74: 100 * 160 / (160 + 20 + 20),
        75: 100 * (100 - 15) / (100 - 15 + 15),
        82: 1 + 4,
        87: (9 * 60 + 15) - (8 * 60 + 50) - 15,
        89: 240 - 35 - 45,
        96: 100 * 40 / 50,
    }
    if len(labs) != len(expected) or {r[0]: r[3] for r in labs} != expected:
        raise ValueError("Review numerical lab calculations")
