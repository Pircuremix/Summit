"""Course evidence, distractor diagnostics and revision-specific dependencies."""

import hashlib
import json
from collections import defaultdict
import re


def digest(item):
    return hashlib.sha256(json.dumps(item, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def distractors(q, day):
    """Classify the concept represented by each actual wrong choice."""
    terms = dict(day["terms"])
    def resolve(option):
        return option if option in terms else q["choices"][option]
    expected = resolve(q["answer"])
    rows = {}
    for option in q["choices"]:
        if option == q["answer"]:
            continue
        chosen = resolve(option)
        category = {
            3:"decision authority", 6:"investigation mandate", 7:"policy hierarchy",
            8:"analysis purpose", 12:"risk treatment", 13:"control timing", 17:"asset responsibility",
            21:"privacy responsibility", 26:"cloud control scope", 30:"lifecycle sequence",
            40:"protocol layer", 51:"traffic protection", 53:"access decision", 60:"authorization model",
            68:"sampling design", 69:"evidence method", 74:"measurement", 81:"duty boundary",
            82:"recovery dependency", 87:"time or data loss", 91:"development stage",
        }.get(day["day"], "application context" if q["kind"]=="Case" else "definition boundary")
        rows[option]=dict(category=category,expected=expected,chosen=chosen,
            cue=day.get("coach",{}).get("examples",{}).get(chosen,terms.get(chosen,"")))
    return rows


def describe(bank, days, reviews):
    result = {}
    for key, q in bank.items():
        options = [q.get("labels", {}).get(o, o) for o in q["choices"]]
        flags = []
        lengths = sorted(map(len, options))
        if lengths[-1] > 2.5 * lengths[-2]:
            flags.append("Check unusually long option")
        if any(re.search(r"\b(always|never|only)\b", o, re.I) for o in options):
            flags.append("Review absolute wording")
        if any(o.lower() in q["stem"].lower() for o in options if len(o) > 4):
            flags.append("Check wording for clues")
        rev = digest(q)
        review = reviews.get(key, {})
        day = days[q["day"] - 1]
        result[key] = dict(
            revision=rev,
            flags=flags,
            difficulty=("decision" if q["kind"]=="Case" else
                        "recognition" if int(key.split(".")[-1])<5 else "reverse recall"),
            distractors=distractors(q, day),
            lesson_revision=digest(day),
            status="Evidence filed" if (review.get("revision") == rev and
                    review.get("lesson_revision") == digest(day)) else "Pending review",
            objective=day["obj"],
            control=day["reading"],
            day=q["day"],
        )
    return result


def dependencies(entries):
    index = defaultdict(list)
    for key, info in entries.items():
        for topic in [*info["objective"].split(","), info["control"], "day-" + str(info["day"])]:
            index[topic].append(key)
    return dict(index)
