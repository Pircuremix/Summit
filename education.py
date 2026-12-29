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


def recall_cue(meaning):
    # Preserve the reverse option text stored in existing learner histories.
    if meaning == "Delivery to all hosts in a broadcast domain":
        return "Delivery addressed to every station on a local segment"
    return meaning


def apply_revisions(bank, revisions):
    """Retire a specific revision without rewriting answer text in the event log."""
    replacements = {}
    for key, edit in revisions.items():
        q = bank[key]
        if revision(q) == edit.get("replacement"):
            continue
        if revision(q) != edit["previous"] or not edit["reason"].strip():
            raise ValueError("Stale retirement " + key)
        if set(edit) - {"previous", "replacement", "stem", "labels", "reason"}:
            raise ValueError("A key change requires an event migration " + key)
        revised = dict(q)
        for field in ("stem", "labels"):
            if field in edit:
                revised[field] = edit[field]
        labels = revised.get("labels", {})
        shown = [labels.get(o, o) for o in q["choices"]]
        if (not set(labels) <= set(q["choices"]) or len({o.strip().casefold() for o in shown}) != 4
                or any(not v.strip() or "<" in v or ">" in v for v in [*shown, revised["stem"]])
                or ("stem" in edit and not revised["stem"].endswith("?")) or edit.get("replacement") != revision(revised)
                or edit["previous"] == edit["replacement"]):
            raise ValueError("Quarantined revision has no valid replacement " + key)
        replacements[key] = revised
    bank.update(replacements)


def applied_cases(days, bank):
    """Each concept has exactly one keyed scenario across practice and final."""
    for d in days:
        n = d["day"]
        items = d["knowledge"]["books"].pop("applied")
        terms = dict(d["terms"])
        tested = {bank[f"{n}.{i}"]["answer"] for i in (10, 11)} | {d["final"]["answer"]}
        if len(items) != 2 or {x["answer"] for x in items} != set(terms)-tested:
            raise ValueError(f"Application coverage mismatch {n}")
        for i, item in enumerate(items, 12):
            key = f"{n}.{i}"
            if (set(item) != {"answer","why","stem"} or not item["stem"].endswith("?")
                    or min(len(item["why"]),len(item["stem"])) < 30
                    or any(c in item["stem"]+item["why"] for c in "<>")):
                raise ValueError("Invalid application case " + key)
            others = sorted(set(terms)-{item["answer"]},key=lambda t:revision([key,t]))
            choices = {t:terms[t] for t in sorted([item["answer"], *others[:3]])}
            bank[key] = dict(**item, id=key, day=n, domain=d["domain"], kind="Case", choices=choices)


def transfer_cases(days, bank, records):
    """Require one independent routine decision for the previously reserved target."""
    if set(records) != {str(d["day"]) for d in days}:
        raise ValueError("Transfer inventory changed")
    for d in days:
        n = d["day"]
        key = f"{n}.14"
        row = records[str(n)]
        terms = dict(d["terms"])
        target = row["answer"]
        if (set(row) != {"stem","why","answer"} or target != d["final"]["answer"]
                or not row["stem"].endswith("?") or row["stem"] == d["final"]["stem"]
                or min(len(row["stem"]),len(row["why"])) < 60
                or any(c in row["why"]+row["stem"] for c in "<>")):
            raise ValueError("Invalid transfer case " + key)
        # Use a different distractor set from the reserved case.
        excluded = next(t for t in terms if t not in d["final"]["choices"])
        others = sorted(set(terms)-{target,excluded},key=lambda t:revision([key,t]))
        choices = {t:terms[t] for t in sorted([target,excluded,*others[:2]])}
        bank[key] = dict(**row,id=key,day=n,domain=d["domain"],kind="Case",choices=choices)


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
        for i in range(15):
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
                rewrite = d.get("revisedCues", {}).get(key)
                if lookup[q["answer"]] != partner["answer"] or not (q["stem"] == rewrite or q["stem"].endswith(
                    partner["answer"] + "?" if i >= 5 else recall_cue(partner["answer"])
                )):
                    raise ValueError(f"Recall mismatch {key}")
        if bank[f"{n}.10"]["answer"] == bank[f"{n}.11"]["answer"]:
            raise ValueError(f"Case pair lacks transfer {n}")
    if len(bank) != len(days) * 15:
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
            ids = [f"{d['day']}.{i}" for d in linked for i in range(15)]
            key = ed["date"] + "/" + task
            rows[key] = dict(
                objective=task, effective=ed["date"], source=sources[index][1],
                lessons=[d["day"] for d in linked], items=ids,
                checkpoint=linked[0]["tasks"][task][index] if linked else None,
                rubric=linked[0].get("rubrics", {}).get(task, [None, None])[index] if linked else None,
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


def book_plan(days, records):
    """Partition review sets in print order, preserving every chapter boundary."""
    if len(records) != len(days) or len({r["question"] for r in records}) != len(days):
        raise ValueError("Incomplete book plan")
    # Guide chapters grouped by teaching domain. Chapter 19 spans ethics and operations.
    groups = [(1, 2, 3, 4, 19), (5,), (6, 7, 8, 9, 10), (11, 12), (13, 14),
              (15,), (16, 17, 18), (20, 21)]
    counts = (100, 105, 101, 101, 100, 100, 100, 100)
    for domain, chapters in enumerate(groups, 1):
        lessons = [d for d in days if d["domain"] == domain]
        size = len(lessons)
        if not size:
            raise ValueError("Missing domain in book plan")
        for index, day in enumerate(lessons):
            n = day["day"]
            item = records[n - 1]
            if (item["day"] != n or item["page"] != day["knowledge"]["page"]
                    or not item["heading"].strip() or not item["question"].endswith("?")
                    or len(item["answer"]) < 50):
                raise ValueError("Invalid book prompt")
            def bounds(total):
                return index * total // size, (index + 1) * total // size

            start, end = bounds(20 * len(chapters))
            review = []
            for j, chapter in enumerate(chapters):
                first = max(1, start - j * 20 + 1)
                last = min(20, end - j * 20)
                if first <= last:
                    review.append([chapter, first, last])
            first, last = bounds(counts[domain - 1])
            day["knowledge"]["books"] = dict(
                **item, review=review, domainSet=[domain, first + 1, last],
                total=end - start + last - first,
            )


def reserved(days, bank):
    """Keep the capstone outside all routine selection and replay paths."""
    seen = {q["stem"].casefold() for q in bank.values()}
    for d in days:
        n = d["day"]
        b = d["knowledge"]["books"]
        q = b.pop("final")
        answer = q["answer"]
        terms = dict(d["terms"])
        if (answer not in terms or answer in {bank[f"{n}.10"]["answer"], bank[f"{n}.11"]["answer"]}
                or not q["stem"].endswith("?") or q["stem"].casefold() in seen
                or len(q["why"]) < 35 or not b["artifact"].strip()):
            raise ValueError(f"Invalid reserved case {n}")
        seen.add(q["stem"].casefold())
        others = sorted(set(terms) - {answer}, key=lambda t: revision([n, t]))[:3]
        options = {k: terms[k] for k in sorted([*others, answer])}
        d["final"] = dict(**q, choices=options, id=f"final.{n}", day=n,
                          domain=d["domain"], kind="Case")
        d["finalCode"] = revision(d["final"])[:16]


def check_clinic(history, records):
    from urllib.parse import urlsplit

    if len(history) != 100 or len(records) != 100:
        raise ValueError("Missing clinic material")
    for i, (case, item) in enumerate(zip(history, records), 1):
        ids, name, account, prompt, response, url = case
        source = urlsplit(url)
        model = item["worked"]
        if (ids != [i] or item["day"] != i or not name.strip()
                or source.scheme != "https" or not source.hostname or source.username
                or min(len(account), len(prompt), len(response)) < 40
                or not model["owner"].strip() or min(len(model["decision"]), len(model["test"])) < 30):
            raise ValueError(f"Invalid clinic entry {i}")
    for values in ([row[col] for row in history] for col in range(1, 6)):
        if len(set(values)) != len(values):
            raise ValueError("Repeated incident material")
    for field in ("decision", "test"):
        if len({item["worked"][field] for item in records}) != 100:
            raise ValueError("Repeated worked example")


def knowledge(folder, days, bank, profile):
    """Resolve reading references at load time. Never fetch web content at study time."""
    from bisect import bisect_right
    from datetime import date
    from urllib.parse import urlsplit

    path = folder / "knowledge.txt"
    if profile["slug"] != "cissp" and not path.exists():
        return
    library = json.loads((folder / "readings.json").read_text())
    rubrics = library.get("rubrics", {})
    if rubrics:
        if set(rubrics) != {key for day in days for key in day["tasks"]}:
            raise ValueError("Edition rubric inventory changed")
        for key, pair in rubrics.items():
            if (not isinstance(pair, list) or len(pair) != 2 or pair[0] == pair[1]
                    or any(not isinstance(x,str) or len(x.strip()) < 55 for x in pair)):
                raise ValueError("Invalid edition rubric " + key)
        for day in days:
            day["rubrics"] = {key: rubrics[key] for key in day["tasks"]}
    research = dict(library.get("research", {}))
    date.fromisoformat(library["accessed"])
    guide, practice = library["guide"], library["practice"]
    starts = guide["starts"]
    if (len(starts) != 21 or sorted(set(starts)) != starts or starts[0] != 1
            or (guide["isbn"], guide["edition"]) != ("9781394254699", 10)
            or (practice["isbn"], practice["edition"]) != ("9781394255078", 4)):
        raise ValueError("Review edition and pagination")
    refs = library["references"]
    links = [guide["contents"], guide["preview"], practice["preview"]]
    if any(urlsplit(url).hostname != "catalogimages.wiley.com" for url in links):
        raise ValueError("Unexpected publisher host")
    for url in links + [r["url"] for r in refs.values()]:
        parsed = urlsplit(url)
        if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
            raise ValueError("Invalid reading URL")
    rows = path.read_text().splitlines()
    if len(rows) != len(days):
        raise ValueError("Incomplete knowledge library")
    aliases = library["aliases"]
    known = {term for day in days for term, _ in day["terms"]}
    if set(aliases) - known:
        raise ValueError("Dangling alias")
    authorities = library.get("authority", {})
    if set(authorities) - known:
        raise ValueError("Unbound authority record")
    seen, used = set(), set()
    for d, row in zip(days, rows):
        n, page, ref, section, related, theory, prompt, response = row.split("|")
        page, related = int(page), int(related)
        if (n != str(d["day"]) or not 1 <= related <= len(days) or related == int(n)
                or not 1 <= page <= 1100 or ref not in refs or not section.strip()
                or min(len(theory), len(response)) < 60 or not prompt.endswith("?")
                or len(prompt) < 40 or prompt in seen or theory in seen or response in seen):
            raise ValueError("Invalid teaching record " + n)
        seen.update((theory, prompt, response))
        used.add(ref)
        terms = []
        for i in range(5):
            front, back = f"{n}.{i}", f"{n}.{i+5}"
            term = bank[front]["answer"]
            if bank[back]["answer"] != dict(d["terms"])[term]:
                raise ValueError("Invalid knowledge binding " + front)
            entry = dict(term=term, alias=aliases.get(term, ""), ids=[front, back])
            if term in authorities:
                note = authorities[term]
                parsed = urlsplit(note["url"])
                if (parsed.scheme != "https" or not parsed.hostname or parsed.username
                        or not note["section"].strip() or len(note["point"]) < 45
                        or note["binding"] != revision([term, dict(d["terms"])[term]])):
                    raise ValueError("Stale authority record " + front)
                entry["authority"] = note
            if front in research:
                lead = research.pop(front)
                source = urlsplit(lead["url"])
                if (lead["term"] != term or source.scheme != "https"
                        or not source.hostname or source.username):
                    raise ValueError("Invalid research lead " + front)
                entry["research"] = dict(title=source.hostname, url=lead["url"])
            terms.append(entry)
        d["knowledge"] = dict(
            terms=terms, theory=theory, prompt=prompt, response=response, related=related,
            section=section, reference=refs[ref], chapter=bisect_right(starts,page),
            page=page, accessed=library["accessed"], contents=guide["contents"],
            sample=guide["preview"], practice=practice["preview"],
        )
    if profile["slug"] == "cissp":
        check_clinic(profile["history"], library["companion"])
        book_plan(days, library["companion"])
        revisions = library.get("revisions", {})
        apply_revisions(bank, revisions)
        for key, edit in revisions.items():
            if "stem" in edit:
                q = bank[key]
                lesson = days[q["day"]-1]
                if q["kind"] == "Recall":
                    lesson.setdefault("revisedCues", {})[key] = q["stem"]
                elif key.endswith(".10"):
                    lesson["case"] = q["stem"]
        reserved(days, bank)
        applied_cases(days, bank)
        transfer_cases(days,bank,library["transfer"])
        names = library["displayNames"]
        for d in days:
            n = d["day"]
            if str(n) in library["previousFinal"]:
                d["previousFinal"] = library["previousFinal"][str(n)]
            for q in (bank[f"{n}.12"], bank[f"{n}.13"], bank[f"{n}.14"], d["final"]):
                labels = {a:names[a] for a in q["choices"] if a in names}
                if labels:
                    q["labels"] = labels
            d["finalCode"] = revision(d["final"])[:16]
    if research:
        raise ValueError("Unmapped research lead")
    if used != set(refs):
        raise ValueError("Unmapped publication")
