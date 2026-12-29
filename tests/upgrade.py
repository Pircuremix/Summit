"""Run the original 2.0 updater against a signed candidate before publication."""

import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from unittest.mock import patch
from urllib.request import urlopen


def boot(env, version, event):
    with subprocess.Popen(
        [Path(env["HOME"]) / ".local/bin/summit", "--no-browser"],
        env=dict(env, SUMMIT_OFFLINE="1"), stdout=subprocess.PIPE, text=True,
    ) as process:
        try:
            address = process.stdout.readline().strip()
            assert address.startswith("http://127.0.0.1:")
            with urlopen(address + "api/v1/data", timeout=10) as response:
                data = json.load(response)
            assert data["version"] == version
            assert data["state"]["target"] == 30 and data["events"] == [event]
            assert len(data["bank"]) == (1200 if version == "2.0.0" else 1400)
        finally:
            process.terminate()


def exercise(home, baseline, candidate):
    os.environ.update(HOME=str(home), SUMMIT_HOME=str(home / "records"),
                      XDG_DATA_HOME=str(home / "data"), SUMMIT_SYNC="", SUMMIT_COURSE="cissp")
    subprocess.run(["sh", "install.sh"], cwd=baseline, check=True)
    installed = home / ".local/opt/summit"
    sys.path.insert(0, str(installed))
    import updater
    import summit

    assert updater.BASE == installed and updater.version(installed) == (2, 0, 0)
    target = Path("VERSION").read_text().strip()
    tag = "v" + target
    event = dict(id="a" * 32, at=1000, kind="note", key="1", value="Synthetic", v=1)
    store = summit.storage.Store(summit.DATA, summit.SPACE, summit.valid, summit.BANK)
    store.commit(0, {"target": 30}, [event])
    boot(os.environ, "2.0.0", event)
    # The candidate does not have a public release URL yet. Substitute only discovery
    # and download. The old gh verifier and stage, backup and startup paths run intact.
    responses = {
        "https://api.github.com/repos/Pircuremix/Summit/releases/latest":
            json.dumps({"tag_name": tag}).encode(),
        f"https://github.com/Pircuremix/Summit/releases/download/{tag}/summit-linux.tar.gz":
            candidate.read_bytes(),
    }
    with patch.object(updater, "urlopen", lambda url, timeout: io.BytesIO(responses[url])):
        assert updater.update(installed) == updater.CACHE / tag
    assert list((home / "records/snapshots/cissp-v1").glob("upgrade-*.sqlite3"))
    boot(os.environ, target, event)
    assert (installed/"summit.svg").read_bytes() == Path("summit.svg").read_bytes()
    assert "Icon="+str(installed/"summit.svg") in (home/".local/share/applications/summit.desktop").read_text()
    boot(dict(os.environ, SUMMIT_BUNDLED="1"), "2.0.0", event)
    boot(os.environ, target, event)
    print("Upgrade snapshot, offline restart, bundled rollback and reactivation preserved progress")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        exercise(Path(tmp), Path(sys.argv[1]).resolve(), Path("summit-linux.tar.gz"))
