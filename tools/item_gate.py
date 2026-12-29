"""Per-option release checks and a separate, independent suitability decision."""
from collections import Counter
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import catalogue
import education


def examine(q, day):
    terms = dict(day["terms"])
    examples = day["coach"]["examples"]
    labels = q.get("labels", {})
    errors = []
    choices = q["choices"]
    if len(choices) != 4 or q["answer"] not in choices or not set(labels) <= set(choices):
        return ["choice identity"]
    if q["stem"].count("?") != 1 or len(q["why"]) < 40 or not q["stem"].endswith("?"):
        errors.append("lead-in or rationale")
    if q["kind"] == "Case":
        if q["form"] not in ("scenario", "action") or ". " not in q["stem"]:
            errors.append("missing scenario and lead-in")
    elif q["form"] != "retrieval":
        errors.append("incorrect routing")
    displayed = set()
    concepts = set()
    for key, meaning in choices.items():
        label = labels.get(key, key)
        term, definition = (key, meaning) if key in terms else (meaning, key)
        if terms.get(term) != definition or not examples.get(term) or term in concepts:
            errors.append("unbound concept " + key)
        concepts.add(term)
        normalized = " ".join(label.casefold().split())
        if not normalized or normalized in displayed or any(c in label for c in "<>"):
            errors.append("unsafe or repeated option " + key)
        if normalized in {"all of the above", "none of the above", "both a and b"}:
            errors.append("order dependent option " + key)
        displayed.add(normalized)
    if len(concepts) != 4 or q["answer"] not in q["why"]:
        errors.append("inconsistent answer explanation")
    if not day["knowledge"]["reference"]["url"].startswith("https://") or not day["knowledge"]["section"]:
        errors.append("missing research assignment")
    return errors


def sourced(q, record):
    """All four rationales must have independently recorded passage references."""
    from urllib.parse import urlsplit
    evidence = record.get("option_sources") if isinstance(record, dict) else None
    if not isinstance(evidence,dict) or set(evidence) != set(q["choices"]):
        return False
    for raw, row in evidence.items():
        if not isinstance(row,dict) or not all(isinstance(row.get(k),str) and row[k].strip()
                for k in ("url","section","claim","rendered","edition","accessed")):
            return False
        try:
            from datetime import date
            date.fromisoformat(row["accessed"])
            url = urlsplit(row["url"])
            if (url.scheme != "https" or not url.hostname or url.username or url.password
                    or row["rendered"] != q.get("labels",{}).get(raw,raw)):
                return False
        except ValueError:
            return False
    return True


def adjudicated(q, record):
    # Even an affirmative decision still needs the independent factual review.
    if not isinstance(record, dict):
        return False
    checks = ("one_best", "parallel_options", "no_clues", "original", "scope_fit")
    reasons = record.get("option_reasoning")
    if not isinstance(reasons, dict) or set(reasons) != set(q["choices"]):
        return False
    if any(not isinstance(v, str) or len(v.strip()) < 20 for v in reasons.values()):
        return False
    return (len({v.casefold().strip() for v in reasons.values()}) == 4
            and all(record.get(k) is True for k in checks)
            and record.get("form") == q["form"]
            and record.get("revision") == education.revision(q)
            and bool(str(record.get("decisive_fact") or "").strip())
            and record.get("decision") == "approved")


def inspect(days, bank, locks):
    pool = {**bank, **{day["final"]["id"]:day["final"] for day in days}}
    errors = []
    if set(locks) != set(pool):
        errors.append("Lock inventory does not match the two pools")
    for key, q in pool.items():
        if q["id"] != key or locks.get(key) != education.revision(q):
            errors.append("Changed revision " + key)
        errors.extend(key + " " + issue for issue in examine(q, days[q["day"]-1]))
    return errors


def main():
    import quality
    import summit as s
    locks, reviews = {}, {}
    for filename, target in (("lock", locks), ("reserved-lock", locks),
                             ("reviews", reviews), ("final-reviews", reviews)):
        target.update(json.loads((quality.ROOT / (filename+".json")).read_text()))
    errors = inspect(s.DAYS, s.BANK, locks)
    if errors:
        raise SystemExit(errors[:15])
    pool = {**s.BANK, **{d["final"]["id"]:d["final"] for d in s.DAYS}}
    from tools import academic
    expected = academic.answer_map()
    academic.reconcile(pool)
    from tools import passages
    evidence = passages.evidence(pool)
    meta = catalogue.describe(pool, s.DAYS, reviews)
    screen = json.loads((quality.ROOT/"term-screen.json").read_text())
    if set(screen) != {term for d in s.DAYS for term,_ in d["terms"]}:
        raise ValueError("Source screening inventory changed")
    rows = {}
    for key, q in pool.items():
        d = s.DAYS[q["day"]-1]
        options = {}
        for raw, meaning in q["choices"].items():
            term = raw if raw in d["coach"]["examples"] else meaning
            record = next(t for t in d["knowledge"]["terms"] if t["term"] == term)
            if screen[term]["revision"] != education.revision([term,dict(d["terms"])[term]]):
                raise ValueError("Stale term screen " + term)
            options[raw] = dict(passage=evidence[key]["choices"][raw],screen=screen[term],annotation=record.get("authority"),shown=q.get("labels", {}).get(raw, raw), correct=raw==q["answer"],
                                term=term, definition=dict(d["terms"])[term], example=d["coach"]["examples"][term])
        if meta[key]["flags"]:
            raise SystemExit("Resolve wording risk " + key)
        rows[key] = dict(case_constraint=evidence[key]["constraint"],author_answer=expected[key],
                         check_method="paired definition" if q["form"] == "retrieval" else "author solution",
                         revision=locks[key], lesson=education.revision(d), form=q["form"],
                         objective=d["obj"], stem=q["stem"], rule=q["why"], options=options,
                         source=d["knowledge"]["reference"], section=d["knowledge"]["section"],
                         approved=quality.reviewed(q,reviews.get(key)))
    annotated=sum(bool(o["annotation"]) for row in rows.values() for o in row["options"].values())
    complete=sum(all(o["annotation"] for o in row["options"].values()) for row in rows.values())
    print(json.dumps(dict(annotated_options=annotated,all_concepts_annotated=complete,forms=Counter(q["form"] for q in pool.values()), items=rows)))


if __name__ == "__main__":
    main()
