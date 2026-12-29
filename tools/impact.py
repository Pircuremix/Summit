"""Trace the affected study material before changing a reference or a lesson."""
from collections import defaultdict
import json
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import summit as s
from tools.review import report


def build():
    index=defaultdict(set)
    packet=report()
    for d in s.DAYS:
        n=d["day"]
        k=d["knowledge"]
        for url in [k["reference"]["url"],k["contents"],k["sample"],k["practice"],
                    *[t[field]["url"] for t in k["terms"] for field in ("research","authority") if field in t]]:
            index[url].add(n)
    for ids,*_,url in s.PROFILE["history"]:
        index[url].update(ids)
    for title,url,domains in s.SOURCES:
        index[url].update(d["day"] for d in s.DAYS if str(d["domain"]) in domains)
    for url,days in sorted(index.items()):
        yield dict(source=url,days=sorted(days),
                   scope=[key for key,t in packet["tasks"].items() if days.intersection(t["lessons"])],
                   concepts=[key for key,c in packet["concepts"].items() if c["day"] in days],
                   routine=[q["id"] for q in s.BANK.values() if q["day"] in days],
                   reserved=[s.DAYS[i-1]["final"]["id"] for i in sorted(days)],
                   linked_lessons=[d["day"] for d in s.DAYS if days.intersection(d["parents"])
                                   or d["knowledge"]["related"] in days])


if __name__=="__main__":
    needle=sys.argv[1] if len(sys.argv)>1 else ""
    rows=[r for r in build() if needle in r["source"]]
    if not rows:
        raise SystemExit("No matching reference. Check the full URL.")
    print(json.dumps(rows,indent=2))
