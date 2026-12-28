"""Every PR declares learner impact and links engineering evidence."""
import subprocess
import sys
import tomllib
from pathlib import Path

def changes(base):
    return set(subprocess.check_output(["git","diff","--name-only",base+"...HEAD"],text=True).splitlines())


def require(files, docs, why):
    missing=set(docs)-files
    if missing:
        raise SystemExit(f"{why}. Update {sorted(missing)}")


if __name__=="__main__":
    files=changes(sys.argv[1])
    lock = "apps/desktop/Cargo.lock"
    if lock in files:
        before = tomllib.loads(subprocess.check_output(["git","show",sys.argv[1]+":"+lock],text=True))
        after = tomllib.loads(Path(lock).read_text())
        pinned = {p["checksum"]:(p["name"],p["version"]) for p in before["package"] if "checksum" in p}
        for package in after["package"]:
            previous = pinned.get(package.get("checksum"))
            if previous and previous != (package["name"],package["version"]):
                raise SystemExit("Changed locked crate identity with unchanged checksum: "+package["name"])
    runtime=any(p.endswith((".py",".js",".mjs",".mts",".ts",".tsx",".rs",".html",".css",".sh",".toml"))
                and not p.startswith(("tests/","test_","tools/")) for p in files)
    course=bool(files.intersection({"knowledge.txt","readings.json","coaching.txt","tasks.txt","course.txt","transfer.txt","contrasts.txt","workshops.txt","profile.json","sources.json"}))
    if runtime or course or "VERSION" in files:
        require(files,["HANDOFF.md","CHANGELOG.md"],"Document the update and recovery impact")
    if "VERSION" in files:
        require(files,["PROJECT_STATE.md"],"Record the release boundary")
    if course:
        require(files,["quality/STATUS.md","courses/cissp/manifest.json"],"Record original sources and pack version")
    if runtime and not any(f.startswith(("tests/","test_")) or f in {"journey.js","smoke.py","check-install.sh"} for f in files):
        require(files,["TESTING.md"],"Supply regression tests or an explicit validation plan")
    print("Change control passed",len(files),"files")
