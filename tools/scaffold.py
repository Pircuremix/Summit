"""Create a blank data-only pack without touching an existing course."""

import argparse
import json
import re
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("slug")
parser.add_argument("name")
args = parser.parse_args()
if not re.fullmatch("[a-z][a-z0-9-]{0,39}", args.slug) or not re.fullmatch(
    "[A-Za-z0-9 +.-]{1,50}", args.name
):
    parser.error("Use a simple slug and display name")
root = Path("courses") / args.slug
root.mkdir(exist_ok=False)
manifest = json.loads(Path("courses/cissp/manifest.json").read_text())
manifest.update(slug=args.slug, version="0.1.0", days=1)
profile = json.loads(Path("profile.json").read_text())
empty = dict(date="", domains=[], weights=[], size=1, minutes=1)
profile = {k: [] if isinstance(v, list) else "" for k, v in profile.items()}
profile.update(slug=args.slug, name=args.name, editions=[empty, empty], readingIndex=0)
for file in manifest["inputs"]:
    (root / file).touch()
for name, data in [("manifest", manifest), ("profile", profile), ("sources", []), ("reviews", {})]:
    (root / (name + ".json")).write_text(json.dumps(data, indent=2) + "\n")
