"""Show concept application and source gaps independently of academic sign-off."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import summit as s

REPORT = ROOT / "quality/COVERAGE.md"


def report():
    lines = [
        "# CISSP practice and evidence by day",
        "",
        "Each day includes ten retrieval items, five applied decisions and one reserved case. "
        "The decision column counts unique routine case targets. "
        "Notes count concepts with a curated source pointer. "
        "The last two columns count displayed options with notes and items where all four options have notes. "
        "A note does not establish that the key is unique or the distractors are wrong.",
        "",
        "Day | Primary objective | Lesson | Decisions /5 | Notes /5 | Options /64 | Items /16",
        "---|---|---|---:|---:|---:|---:",
    ]
    totals = [0]*4
    for day in s.DAYS:
        n = day["day"]
        notes = {r["term"] for r in day["knowledge"]["terms"] if r.get("authority")}
        items = [s.BANK[f"{n}.{i}"] for i in range(15)]
        targets = {q["answer"] for q in items[10:]}
        if targets != set(dict(day["terms"])):
            raise ValueError(f"Missing applied decision on day {n}")
        counts = [sum(a in notes or b in notes for a,b in q["choices"].items())
                  for q in [*items,day["final"]]]
        row = [len(targets),len(notes),sum(counts),counts.count(4)]
        totals = [a+b for a,b in zip(totals,row)]
        lines.append(f'{n} | {day["obj"]} | {day["title"]} | ' + " | ".join(map(str,row)))
    lines.append("Total | | | " + " | ".join(map(str,totals)))
    lines.extend(["", "See [review status](STATUS.md) for scope limitations and "
                  "[review protocol](../docs/education/ACADEMIC.md) for evidence requirements.", ""])
    return "\n".join(lines)


if __name__ == "__main__":
    if sys.argv[1:] == ["--write"]:
        REPORT.write_text(report())
    elif REPORT.read_text() != report():
        raise SystemExit("Regenerate quality/COVERAGE.md after checking changed rows")
