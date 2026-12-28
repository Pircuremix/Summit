"""Use real GitHub provenance on main without minting an approved release."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import course_update as updater


def envelope():
    major, minor, patch = updater.version(updater.MANIFEST)
    return dict(
        manifest=dict(updater.MANIFEST, version=f"{major}.{minor}.{patch+1}", status="rehearsal"),
        files={f: (updater.ROOT / f).read_text() for f in updater.MANIFEST["inputs"]},
    )


def exercise(path, root):
    data = json.loads(path.read_bytes())
    assert data == envelope()
    try:
        updater.install(path, root)
    except ValueError as error:
        assert str(error) == "Require a newer approved release"
    else:
        raise AssertionError("Rehearsal passed the release gate")
    assert updater.active(root) == updater.ROOT
    print("Real attestation accepted and rehearsal status refused")
    altered = root / "changed.json"
    altered.write_bytes(path.read_bytes() + b" ")
    try:
        updater.verify(altered)
    except subprocess.CalledProcessError:
        pass
    else:
        raise AssertionError("Modified envelope passed attestation")
    # Exercise the data migration in isolation. No production validation override.
    updater._activate(data, root)
    selected = updater.active(root)
    assert selected.parent == root / "packs"
    assert all((selected / f).read_text() == text for f, text in data["files"].items())
    (root / "course-current").unlink()
    assert updater.active(root) == updater.ROOT
    print("Modified bytes refused, isolated staging and rollback passed")


if __name__ == "__main__":
    path = Path("rehearsal.json")
    if sys.argv[1:] == ["prepare"]:
        path.write_text(json.dumps(envelope()))
    elif sys.argv[1:] == ["verify"]:
        with tempfile.TemporaryDirectory() as tmp:
            exercise(path, Path(tmp))
    else:
        raise SystemExit("Expected prepare or verify")
