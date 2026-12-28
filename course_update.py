"""Install a data-only CISSP package from the independently attested course channel."""

from pathlib import Path
import argparse
import tempfile
import json
import subprocess
import os
import re

ROOT = Path(__file__).resolve().parent
REPO = "Pircuremix/Summit"
MANIFEST = json.loads((ROOT / "courses/cissp/manifest.json").read_text())


def version(manifest):
    if not re.fullmatch(r"[0-9]+[.][0-9]+[.][0-9]+", manifest["version"]):
        raise ValueError("Invalid version")
    return tuple(map(int, manifest["version"].split(".")))


def validate(data, current):
    manifest = data["manifest"]
    if set(data["files"]) != set(MANIFEST["inputs"]) or any(
        manifest[k] != MANIFEST[k] for k in ("engine", "slug", "schema", "days", "inputs")
    ):
        raise ValueError("Incompatible pack")
    if manifest["status"] != "approved" or version(manifest) <= version(current):
        raise ValueError("Require a newer approved release")
    if any(not isinstance(t, str) for t in data["files"].values()):
        raise ValueError("Invalid course input")


def active(root):
    pointer = root / "course-current"
    if pointer.exists():
        folder = pointer.read_text().strip()
        if not re.fullmatch(r"cissp-[0-9]+[.][0-9]+[.][0-9]+", folder):
            raise ValueError("Invalid course selection")
        path = root / "packs" / folder
        if version(json.loads((path / "manifest.json").read_text())) > version(MANIFEST):
            return path
    return ROOT


def verify(archive):
    subprocess.run(
        [
            "gh",
            "attestation",
            "verify",
            str(archive),
            "-R",
            REPO,
            "--source-ref",
            "refs/heads/main",
            "--deny-self-hosted-runners",
            "--signer-workflow",
            REPO + "/.github/workflows/course.yml",
        ],
        check=True,
        timeout=60,
    )


def install(archive, root):
    # Verify the exact bytes we will parse, even if a download path is replaced.
    with archive.open("rb") as source:
        raw = source.read(8000001)
    if len(raw) > 8000000:
        raise ValueError("Oversized course")
    with tempfile.TemporaryDirectory() as tmp:
        snapshot = Path(tmp) / "course.json"
        snapshot.write_bytes(raw)
        verify(snapshot)
    data = json.loads(raw)
    src = active(root)
    validate(data, MANIFEST if src == ROOT else json.loads((src / "manifest.json").read_text()))
    _activate(data, root)


def _activate(data, root):
    """Stage a verified, validated envelope and atomically select compatible data."""
    manifest = data["manifest"]
    packs = root / "packs"
    packs.mkdir(mode=0o700, parents=True, exist_ok=True)
    name = "cissp-" + manifest["version"]
    with tempfile.TemporaryDirectory(dir=packs) as tmp:
        folder = Path(tmp) / "course"
        folder.mkdir()
        for key, text in data["files"].items():
            (folder / key).write_text(text)
        (folder / "manifest.json").write_text(json.dumps(manifest))
        import summit

        candidate = summit.pack.load(folder, "cissp")
        old = summit.COURSE, summit.PROFILE
        try:
            summit.COURSE, summit.PROFILE = candidate[:2]
            days, bank = summit.course()
        finally:
            summit.COURSE, summit.PROFILE = old

        def identity(q):
            return q["stem"], q["answer"], sorted(q["choices"]), q["domain"]

        if set(bank) != set(summit.BANK) or any(
            identity(q) != identity(summit.BANK[k]) for k, q in bank.items()
        ):
            raise ValueError("Item migration required")
        if candidate[1]["labs"] != summit.LABS:
            raise ValueError("Lab migration required")
        folder.rename(packs / name)
        marker = Path(tmp) / "marker"
        marker.write_text(name)
        marker.replace(root / "course-current")


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    args.add_argument("archive", type=Path)
    install(
        args.parse_args().archive,
        Path(os.getenv("SUMMIT_HOME", Path.home() / ".local/share/summit")),
    )
