"""Summit. A single-user loopback server with immutable, portable study events."""

import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import threading
import webbrowser
import sqlite3
import storage
import subprocess
import tempfile
from packages.storage import recovery
from packages.sync import transport, outbox

SAFE = os.getenv("SUMMIT_SAFE") == "1"

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parent
def study_folder(root, profile):
    if not profile:
        return root
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,31}", profile):
        raise ValueError("Use a study profile of 1–32 lowercase letters, digits or hyphens")
    return root / "profiles" / profile


STUDY_PROFILE = os.getenv("SUMMIT_PROFILE", "")
DATA = study_folder(Path(os.environ.get("SUMMIT_HOME", Path.home() / ".local/share/summit")), STUDY_PROFILE)
SYNC = (
    Path(os.environ["SUMMIT_SYNC"]).expanduser() if os.getenv("SUMMIT_SYNC") and not SAFE and not STUDY_PROFILE else None
)
import pack, catalogue, course_update
import education

SLUG = os.getenv("SUMMIT_COURSE", "cissp")
BASE = (
    course_update.active(DATA) if __name__ == "__main__" and not SAFE and SLUG == "cissp" else ROOT
)
COURSE, PROFILE, SOURCES = pack.load(BASE, SLUG)
SPACE = PROFILE["slug"] + "-v1"
DOMAINS = PROFILE["editions"][0]["domains"]


def course(refresh=True):
    days, bank = [], {}
    for n, row in enumerate((COURSE / "course.txt").read_text().splitlines(), 1):
        obj, title, case, raw, why = row.split("|")
        terms = [pair.split("=") for pair in raw.split(";")]
        assert len(terms) == 5 and all(len(p) == 2 and all(p) for p in terms)
        # Stable IDs do not depend on randomized presentation order.
        order = sorted(range(5), key=lambda i: hashlib.sha256(terms[i][0].encode()).digest())
        days.append(
            dict(
                day=n,
                domain=int(obj[0]),
                obj=obj,
                title=title,
                terms=[terms[i] for i in order],
                why=why,
                case=case,
            )
        )
        for i in range(11):
            key = f"{n}.{i}"
            target = i % 5 if i < 10 else 0
            side = int(5 <= i < 10)
            stem = (
                f"Which concept best matches this description? {education.recall_cue(terms[target][1])}"
                if i < 5
                else f"Which description best fits {terms[target][0]}?"
                if i < 10
                else case
            )
            omit = (target + 1 + (n + i) % 4) % 5
            choices = {p[side]: p[1 - side] for j, p in enumerate(terms) if j != omit}
            bank[key] = dict(
                id=key,
                day=n,
                domain=int(obj[0]),
                stem=stem,
                answer=terms[target][side],
                choices=choices,
                kind="Case" if i == 10 else "Recall",
                why=why if i == 10 else " · ".join(terms[target]),
            )
    for line in (COURSE / "workshops.txt").read_text().splitlines():
        day, a, b, c, d = line.split("|")
        days[int(day) - 1]["workshop"] = [[a, b], [c, d]]
    pack.add_cases(COURSE, days, bank)
    education.attach(COURSE, days, bank, PROFILE)
    education.tasks(COURSE, days, PROFILE)
    education.knowledge(COURSE, days, bank, PROFILE)
    if refresh and PROFILE["slug"] == "cissp":
        import item_design
        item_design.refresh(days, bank)
    for ed in PROFILE["editions"]:
        for i, w in enumerate(ed["weights"], 1):
            if sum(d["domain"] == i for d in days) * 6 < round(w * ed["size"] / 100):
                raise ValueError("Insufficient items for domain " + str(i))
    return days, bank


DAYS, BANK = course()
LABS = PROFILE["labs"]
links = ROOT / "courses" / SLUG / "paths.json"
if links.exists():
    prerequisites = json.loads(links.read_text())
    if len(prerequisites) != len(DAYS):
        raise ValueError("Every day needs a prerequisite list")
    for lesson, parents in zip(DAYS, prerequisites):
        if not isinstance(parents,list) or any(type(n)!=int or not 1<=n<lesson["day"] for n in parents):
            raise ValueError("Invalid or circular prerequisite")
        lesson["parents"] = parents
EVIDENCE = ROOT / "quality/reviews.json"
CATALOGUE = catalogue.describe(
    BANK,
    DAYS,
    json.loads(EVIDENCE.read_text())
    if EVIDENCE.exists() and SLUG == "cissp" and BASE == ROOT
    else {},
)


def valid(e):
    if not isinstance(e, dict) or set(e) != {"v", "id", "at", "kind", "key", "value"}:
        return False
    if (
        type(e["v"]) is not int
        or e["v"] != 1
        or not re.fullmatch("[0-9a-f]{32}", str(e["id"]))
        or not isinstance(e["id"], str)
    ):
        return False
    if type(e["at"]) is not int or not 0 < e["at"] < 10**13 or type(e["key"]) is not str:
        return False
    k, v = e["key"], e["value"]
    match e["kind"]:
        case "answer":
            return k in BANK and isinstance(v, str) and v in BANK[k]["choices"]
        case "rating":
            return (
                k in BANK
                and isinstance(v, dict)
                and set(v) == {"answer", "confidence", "ms", "session"}
                and all(
                    isinstance(v[f], str) and re.fullmatch("[0-9a-f]{32}", v[f])
                    for f in ("answer", "session")
                )
                and type(v["ms"]) is int
                and 0 <= v["ms"] <= 86400000
                and v["confidence"] in ("low", "medium", "high", "unrated")
            )
        case "journal" | "highlight":
            return k in DAY_IDS and isinstance(v, str) and len(v) <= 3000
        case "note":
            return k in DAY_IDS and isinstance(v, str) and len(v) <= 3000
        case "complete":
            return k in DAY_IDS and v is True
        case "lab":
            return any(str(day) == k and type(v) is int and v == ans for day, _, _, ans, _ in LABS)
        case "exam":
            try:
                return (
                    k == "date" and isinstance(v, str) and dt.date.fromisoformat(v).isoformat() == v
                )
            except ValueError:
                return False
    return False


DAY_IDS = {str(d["day"]) for d in DAYS}


def suffix(folder):
    return ".age" if SYNC and folder == SYNC / SPACE and transport.encrypted() else ".json"


def save(folder, event):
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    dest = folder / (event["id"] + suffix(folder))
    if dest.exists():
        if transport.read(dest) != event:
            raise ValueError("Conflicting event")
        return
    tmp = folder / ("." + secrets.token_hex(16) + ".tmp")
    data = json.dumps(event).encode()
    if dest.suffix == ".age":
        data = transport.transform(data)
    with tmp.open("xb") as out:
        out.write(data)
        out.flush()
        os.fsync(out.fileno())
    try:
        # Publish without replacing another writer's event.
        try:
            os.link(tmp, dest)
        except FileExistsError:
            if transport.read(dest) != event:
                raise ValueError("Conflicting event")
    finally:
        tmp.unlink(missing_ok=True)


def sync():
    local = DATA / SPACE
    events = {}
    folders = [local]
    if SYNC:
        folders.append(SYNC / SPACE)
    for folder in folders:
        for path in folder.glob("*" + suffix(folder)):
            if path.stat().st_size > 65536:
                raise ValueError("Oversized event")
            e = transport.read(path)
            if not valid(e) or path.stem != e["id"] or events.get(e["id"], e) != e:
                raise ValueError("Invalid event " + path.name)
            events[e["id"]] = e
    if SYNC:
        for folder in folders:
            for e in events.values():
                if not (folder / (e["id"] + suffix(folder))).exists():
                    save(folder, e)
    return sorted(events.values(), key=lambda e: (e["at"], e["id"]))


def mirror(event):
    save(DATA / SPACE, event)
    if SYNC:
        save(SYNC / SPACE, event)


def read_progress(store):
    pending = store.flush(mirror)
    try:
        files = sync()
    except (OSError, ValueError, RecursionError):
        # Recover usable local records if the shared directory is offline or corrupt.
        pending = True
        files = []
        for path in (DATA / SPACE).glob("*.json"):
            try:
                if path.stat().st_size <= 65536:
                    e = transport.read(path)
                    if valid(e) and path.stem == e["id"]:
                        files.append(e)
            except (OSError, ValueError, RecursionError):
                continue
    try:
        return dict(**store.snapshot(files), pending=pending)
    except storage.Conflict:
        return dict(**store.snapshot(), pending=True)


class Handler(BaseHTTPRequestHandler):
    timeout = 15

    def log_message(self, *args):
        pass

    def route(self):
        if self.headers.get("Host") != self.server.host or not self.path.startswith(
            self.server.prefix
        ):
            return None
        return self.path[len(self.server.prefix) :].removeprefix("api/v1/")

    def send(self, data, kind="application/json", status=200):
        body = (json.dumps(data) if kind == "application/json" else data).encode()
        self.send_response(status)
        self.send_header("Content-Type", kind + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
        )
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.route()
        if path in ("", "app.js", "style.css", "peak.svg", "summit.svg") or (
            path
            and re.fullmatch(
                r"(?:ui|packages/(?:learning-engine|analytics))/[a-z-]+[.]mjs|dist/platform[.]js",
                path,
            )
            and (ROOT / path).is_file()
        ):
            kind = {"": "text/html", "style.css": "text/css", "peak.svg": "image/svg+xml", "summit.svg": "image/svg+xml"}
            self.send(
                (ROOT / (path or "index.html")).read_text(), kind.get(path, "text/javascript")
            )
        elif path == "pending":
            worker = getattr(self.server, "worker", None)
            try:
                self.send({"pending": bool(worker and worker.pending())})
            except sqlite3.Error:
                self.send({"pending": True})
        elif path in ("data", "backup", "snapshots"):
            try:
                store = storage.Store(DATA, SPACE, valid, BANK)
                if path == "snapshots":
                    self.send(
                        [
                            dict(
                                name=p.name, size=p.stat().st_size, at=int(p.stat().st_mtime * 1000)
                            )
                            for p in recovery.list_backups(store.path)
                        ]
                    )
                elif path == "backup":
                    self.send(dict(format="summit-backup-1", **store.snapshot()))
                else:
                    self.send(
                        dict(
                            apiVersion=1,
                            studyProfile=STUDY_PROFILE,
                            courseVersion=(course_update.MANIFEST if BASE==ROOT and SLUG=="cissp"
                                else json.loads((COURSE/"manifest.json").read_text())
                                if (COURSE/"manifest.json").exists() else {}).get("version","local"),
                            dbVersion=storage.migrations.VERSION,
                            catalogue=CATALOGUE,
                            safe=SAFE,
                            encrypted=transport.encrypted(),
                            tutorStartup=not SAFE and os.getenv("SUMMIT_TUTOR") == "1",
                            enhanced=not SAFE and (ROOT / "dist/platform.js").is_file(),
                            days=DAYS,
                            bank=BANK,
                            labs=LABS,
                            domains=DOMAINS,
                            **read_progress(store),
                            sources=SOURCES,
                            profile=PROFILE,
                            shared=bool(SYNC),
                            version=(ROOT / "VERSION").read_text().strip(),
                        )
                    )
            except (ValueError, OSError, sqlite3.Error):
                self.send("Unable to read progress. Check disk and folder access.", status=409)
        else:
            self.send_error(404)

    def do_POST(self):
        if (
            self.route() not in ("commit", "restore", "snapshot", "recover")
            or self.headers.get("Origin") != "http://" + self.server.host
            or self.headers.get("Content-Type") != "application/json"
        ):
            return self.send_error(403)
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= (64_000_000 if self.route() == "restore" else 256_000):
                raise ValueError()
            payload = json.loads(self.rfile.read(length))
            store = storage.Store(DATA, SPACE, valid, BANK)
            if self.route() == "snapshot":
                recovery.rotate(store.path)
                return self.send({"ok": True})
            if self.route() == "recover":
                src = next(
                    p for p in recovery.list_backups(store.path) if p.name == payload["name"]
                )
                with tempfile.TemporaryDirectory(dir=DATA) as tmp:
                    recovery.copy_checked(src, Path(tmp) / store.path.name)
                    previous = storage.Store(Path(tmp), SPACE, valid, BANK).snapshot()
                    revision = store.restore(
                        payload["revision"], dict(format="summit-backup-1", **previous)
                    )
            elif self.route() == "restore":
                revision = store.restore(payload["revision"], payload["archive"])
            else:
                revision = store.commit(payload["revision"], payload["state"], payload["events"])
            worker = getattr(self.server, "worker", None)
            if worker:
                worker.wake.set()
                self.send(dict(revision=revision, pending=True, queued=True))
            else:
                self.send(dict(revision=revision, pending=store.flush(mirror)))
        except storage.Conflict as err:
            self.send(str(err), status=409)
        except (
            ValueError,
            OSError,
            RecursionError,
            TypeError,
            KeyError,
            AttributeError,
            sqlite3.Error,
            OverflowError,
            StopIteration,
        ) as exc:
            recovery.diagnostic(DATA, "commit", exc)
            self.send("Save refused. Check available disk space and the file format.", status=422)


def server(port=0):
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    srv.host = "127.0.0.1:" + str(srv.server_port)
    srv.prefix = "/" + secrets.token_urlsafe(24) + "/"
    srv.url = "http://" + srv.host + srv.prefix
    return srv


def upgrade_menu(home):
    """Only upgrade an unchanged legacy Summit launcher owned by this account."""
    entry = home / ".local/share/applications/summit.desktop"
    root = home / ".local/opt/summit"
    if not entry.is_file() or entry.is_symlink() or not (root / "launch").is_file():
        return
    body = entry.read_text()
    if ('Exec="' + str(root / "launch") + '"' not in body.splitlines()
            or "Icon=education-other" not in body.splitlines()
            or "Name=Summit" not in body.splitlines()):
        return
    for path, data in [(root/"summit.svg", (ROOT/"summit.svg").read_text()),
                       (entry, body.replace("Icon=education-other\n", "Icon="+str(root/"summit.svg")+"\n"))]:
        with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as tmp:
            tmp.write(data)
        os.replace(tmp.name, path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    os.umask(0o077)
    if not SAFE and (ROOT == Path.home()/".local/opt/summit" or ROOT.parent.name=="releases"):
        try:
            upgrade_menu(Path.home())
        except (OSError, UnicodeError):
            pass  # Optional desktop integration cannot block study.
    try:
        store = storage.Store(DATA, SPACE, valid, BANK)
        with store.transaction() as db:
            recovery.check(db)
        recovery.rotate(store.path)
    except (ValueError, OSError, sqlite3.Error) as exc:
        recovery.diagnostic(DATA, "startup", exc)
        raise SystemExit("Startup check failed. Keep the data folder and run python3 recover.py.")
    with server() as srv:
        if SYNC:
            srv.worker = outbox.Outbox(store, mirror)
            srv.worker.thread.start()
        print(srv.url, flush=True)

        def open_window():
            if (
                not SAFE
                and os.getenv("SUMMIT_NATIVE") == "1"
                and (ROOT / "summit-window").is_file()
            ):
                try:
                    if subprocess.run([ROOT / "summit-window", srv.url]).returncode == 0:
                        srv.shutdown()
                        return
                except OSError as exc:
                    recovery.diagnostic(DATA, "native", exc)
            webbrowser.open(srv.url)

        if not args.no_browser:
            threading.Timer(0.25, open_window).start()
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            if SYNC:
                srv.worker.close()
