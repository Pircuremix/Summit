"""Run two independent launchers against a disposable private shared folder."""
import contextlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import urllib.request
from urllib.parse import urlsplit


@contextlib.contextmanager
def launch(home, folder, safe=False, profile=""):
    env = {**os.environ, "HOME":str(home), "SUMMIT_HOME":str(home),
           "SUMMIT_PROFILE":profile,"SUMMIT_SYNC":str(folder),"SUMMIT_SAFE":str(int(safe)),
           "SUMMIT_AGE_KEY":"","SUMMIT_AGE_RECIPIENTS":"","SUMMIT_COURSE":"cissp",
           "SUMMIT_OFFLINE":"1","XDG_DATA_HOME":str(home/"data")}
    p = subprocess.Popen([sys.executable, "updater.py", "--no-browser"],
                         env=env, stdout=subprocess.PIPE, text=True)
    try:
        address = p.stdout.readline().strip()
        origin = "http://" + urlsplit(address).netloc

        def api(route="data", **params):
            body = json.dumps(params).encode() if params else None
            req = urllib.request.Request(address+"api/v1/"+route, data=body, headers={
                "Content-Type":"application/json", "Origin":origin})
            with urllib.request.urlopen(req, timeout=5) as response:
                return json.load(response)
        yield api
    finally:
        p.terminate()
        p.wait(timeout=5)


def commit(api, i):
    data = api()
    event = dict(id=f"{i:032x}", v=1, kind="journal", key="1", value=f"revision-{i}", at=i)
    api("commit",revision=data["revision"],state=data["state"],events=[event])
    for _ in range(100):
        if not api("pending")["pending"]:
            return
        time.sleep(.02)
    raise AssertionError("Mirror pending")


with tempfile.TemporaryDirectory() as tmp:
    base=Path(tmp)
    shared=base/"shared"
    with launch(base/"a", shared) as a, launch(base/"b", shared) as b:
        commit(a,1)
        assert b()["events"][0]["value"]=="revision-1"
        commit(b,2)
        assert a()["events"]==b()["events"]
        assert a("backup")["format"]=="summit-backup-1"
    with launch(base/"a", shared, safe=True) as offline:
        assert offline()["safe"] and not offline()["shared"]
        commit(offline,3)
        assert len(list(shared.rglob("*.json")))==2
    with launch(base/"a", shared) as a, launch(base/"b", shared) as b:
        assert len(a()["events"])==3
        assert b()["events"]==a()["events"]
        assert len(a("snapshots"))>=4
    print("Two launchers converged after offline study and restart")
    with launch(base/"a", shared, profile="fresh") as fresh:
        assert not fresh()["shared"] and fresh()["events"]==[]
        commit(fresh,4)
    with launch(base/"a", shared, profile="fresh") as fresh:
        assert [e["value"] for e in fresh()["events"]]==["revision-4"]
    with launch(base/"a", shared) as original:
        assert len(original()["events"])==3
    print("Named profile reopened without altering the synced account")
