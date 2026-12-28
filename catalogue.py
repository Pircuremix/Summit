"""Course evidence, distractor diagnostics and revision-specific dependencies."""

import hashlib
import json
from collections import defaultdict
import re


def digest(item):
    return hashlib.sha256(json.dumps(item, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def describe(bank, days, reviews):
    result = {}
    for key, q in bank.items():
        options = list(q["choices"])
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
