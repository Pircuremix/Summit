"""Fail closed on stale platform handoff, missing traceability or unsafe packaging."""

import json
import re
from pathlib import Path
import tomllib


def check(root):
    version = (root / "VERSION").read_text().strip()
    assert re.fullmatch(r"\d+\.\d+\.\d+", version)
    for name in (
        "AGENTS PROJECT_STATE ROADMAP ARCHITECTURE REQUIREMENTS QUALITY TESTING SECURITY PRIVACY RELEASE RECOVERY CONTENT_STANDARDS SOURCE_POLICY COURSE_DEVELOPMENT KNOWN_ISSUES CHANGELOG HANDOFF"
    ).split():
        body = (root / (name + ".md")).read_text()
        assert len(body) > 180, name
        if name in {"PROJECT_STATE", "HANDOFF", "CHANGELOG"}:
            assert version in body.splitlines()[0], name
    rows = (root / "REQUIREMENTS.md").read_text().splitlines()
    entries = [x.split("|")[1:5] for x in rows if x.startswith("| S") and x[3].isdigit()]
    assert [x[0].strip() for x in entries] == [f"S{i:02}" for i in range(1, 76)]
    for key, title, path, state in entries:
        assert (root / path.strip()).is_file(), key
        assert state.strip() in {"Integrated", "Partial", "Prototype", "Open"}, key
    for name in ["README.md", "updater.py", "course_update.py"]:
        assert "Pircuremix/Summit" in (root / name).read_text()
    assert (
        tomllib.loads((root / "apps/desktop/Cargo.toml").read_text())["package"]["version"]
        == version
    )
    assert json.loads((root / "apps/desktop/tauri.conf.json").read_text())["version"] == version
    lock = json.loads((root / "package-lock.json").read_text())["packages"][""]
    pkg = json.loads((root / "package.json").read_text())
    for key in ("dependencies", "devDependencies"):
        assert pkg[key] == lock[key] and all(
            re.fullmatch(r"\d+\.\d+\.\d+", x) for x in pkg[key].values()
        )
    workflow=(root/".github/workflows/check.yml").read_text()
    for command in ("python3 tests/student_browser.py","python3 tools/item_gate.py",
                    "env SUMMIT_LONG_TEST=1 node tests/engine.mjs","bash check-install.sh",
                    "python3 tests/replicas.py","python3 tests/accessibility.py"):
        if not any(command in line.split("#",1)[0] for line in workflow.splitlines()):
            raise ValueError("Missing release check " + command)
    print("Governance checks passed", version, len(entries), "requirements")


if __name__ == "__main__":
    check(Path(__file__).resolve().parents[1])
    import handbook
    handbook.validate(handbook.ci_base())
