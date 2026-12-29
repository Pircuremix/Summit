"""Generate the public file register and require an append-only update record."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
INDEX = "docs/INVENTORY.md"
LOG = "docs/MEMORY.md"
FIELDS = ("Intent", "Behavior", "Evidence", "Recovery", "Remaining")
CHAPTERS = {
    "Study": "docs/PRODUCT.md",
    "Learning": "docs/education/MODELS.md",
    "Curriculum": "docs/education/ACADEMIC.md",
    "Delivery": "docs/operations/SYSTEM.md",
    "Quality": "TESTING.md",
    "Project": "docs/START.md",
}


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True)


def chapter(path):
    if path.startswith(("tests/", "test_", "tools/", ".github/")) or path in ("journey.js","smoke.py"):
        return "Quality"
    if path.startswith("packages/learning-engine/"):
        return "Learning"
    if path.startswith(("quality/", "courses/")) or path.endswith(".txt") or path in (
        "quality.py", "education.py", "pack.py", "catalogue.py", "sources.json", "profile.json", "readings.json"):
        return "Curriculum"
    if path.startswith(("ui/", "packages/ui/", "apps/content-studio/", "packages/analytics/")) or path in (
        "style.css", "app.ts", "app.js", "index.html"):
        return "Study"
    return "Project" if path.endswith(".md") else "Delivery"


def inventory():
    paths = sorted(p for p in git("ls-files", "-z").split("\0") if p and p != INDEX)
    lines = ["# Summit " + (ROOT/"VERSION").read_text().strip() + " · File register", "",
             "Generated with `python3 tools/handbook.py --write`. Includes every tracked file except this register.",
             "The fingerprint is the first 16 hex digits of SHA-256 for drift detection. Release verification uses full attestations.", ""]
    for area, link in CHAPTERS.items():
        lines.extend([f"## [{area}](../{link})", "", "| Path | Fingerprint |", "|---|---|"])
        for p in paths:
            if chapter(p) == area:
                digest = sha256((ROOT/p).read_bytes()).hexdigest()[:16]
                lines.append(f"| [{p}](../{p}) | `{digest}` |")
        lines.append("")
    return "\n".join(lines)


def require_entry(old, current):
    if not current.startswith(old):
        raise ValueError("Project memory is append-only. Correct errors with a superseding entry.")
    addition = current[len(old):].strip()
    if not old and current.startswith("# Project decision memory"):
        addition = current[current.index("## "):].strip()
    if not re.match(r"^## [0-9]+\.[0-9]+\.[0-9]+ · .+", addition):
        raise ValueError("Append a versioned change record to " + LOG)
    for entry in re.split(r"\n## ", addition):
        for field in FIELDS:
            if not re.search(r"^- \*\*" + field + r"\*\* .{20,}$", entry, re.M):
                raise ValueError("Missing substantive memory field " + field)


def validate(base=None):
    if (ROOT/INDEX).read_text() != inventory():
        raise ValueError("Stale handbook. Stage new paths and run python3 tools/handbook.py --write")
    if (ROOT/"apps/desktop/logo.svg").read_bytes() != (ROOT/"summit.svg").read_bytes():
        raise ValueError("Desktop and web icons differ")
    routes = re.search(r"mount\(\{(.*?)\}(?:,\s*actions)?\);", (ROOT/"app.ts").read_text(), re.S)[1]
    product = (ROOT/CHAPTERS["Study"]).read_text()
    for route in re.findall(r"^\s*(\w+):", routes, re.M):
        if "\n## "+route+"\n" not in product:
            raise ValueError("Missing route instructions for "+route)
    for path in [*CHAPTERS.values(), LOG, INDEX]:
        text = (ROOT/path).read_text()
        for link in re.findall(r"\]\(([^)]+)\)", text):
            if not link.startswith(("https://","#")) and not ((ROOT/path).parent/link.split("#")[0]).is_file():
                raise ValueError("Broken handbook link "+link)
    if base:
        files=set(git("diff","--name-only",base+"...HEAD").splitlines())
        old=git("show",base+":"+LOG) if git("ls-tree",base,"--",LOG).strip() else ""
        require_entry(old,(ROOT/LOG).read_text())
        expected={"HANDOFF.md","CHANGELOG.md",LOG,INDEX}
        for path in files:
            if path not in (INDEX,LOG) and not path.endswith(".md"):
                expected.add(CHAPTERS[chapter(path)])
        if expected-files:
            raise ValueError("Explain impact in "+", ".join(sorted(expected-files)))
    print("Handbook and route coverage passed")


def ci_base():
    event=os.environ.get("GITHUB_EVENT_NAME")
    if event not in ("pull_request","push") or not os.environ.get("GITHUB_EVENT_PATH"):
        return None
    data=json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    if event=="pull_request":
        return data["pull_request"]["base"]["sha"]
    if data.get("ref")=="refs/heads/main":
        return data["before"]
    return None


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--write",action="store_true")
    parser.add_argument("--base")
    args=parser.parse_args()
    if args.write:
        (ROOT/INDEX).write_text(inventory())
    validate(args.base)
