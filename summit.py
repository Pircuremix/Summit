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
from http.server import BaseHTTPRequestHandler, HTTPServer

ROOT = Path(__file__).resolve().parent
DATA = Path(os.environ.get("SUMMIT_HOME", Path.home()/".local/share/summit"))
SYNC = Path(os.environ["SUMMIT_SYNC"]).expanduser() if os.getenv("SUMMIT_SYNC") else None
DOMAINS = ["Security and Risk Management", "Asset Security", "Security Architecture and Engineering",
           "Communication and Network Security", "Identity and Access Management",
           "Security Assessment and Testing", "Security Operations", "Software Development Security"]


def course():
    days, bank = [], {}
    for n, row in enumerate((ROOT/"course.txt").read_text().splitlines(), 1):
        obj, title, case, raw, why = row.split("|")
        terms = [pair.split("=") for pair in raw.split(";")]
        assert len(terms) == 5 and all(len(p) == 2 and all(p) for p in terms)
        # Stable IDs do not depend on randomized presentation order.
        order = sorted(range(5), key=lambda i: hashlib.sha256(terms[i][0].encode()).digest())
        days.append(dict(day=n, domain=int(obj[0]), obj=obj, title=title,
                         terms=[terms[i] for i in order], why=why, case=case))
        for i in range(11):
            key = f"{n}.{i}"
            target = i % 5 if i < 10 else 0
            side = int(5 <= i < 10)
            stem = (f"Which concept best matches this description? {terms[target][1]}" if i < 5
                    else f"Which description best fits {terms[target][0]}?" if i < 10 else case)
            omit = (target + 1 + (n+i) % 4) % 5
            choices = {p[side]: p[1-side] for j, p in enumerate(terms) if j != omit}
            bank[key] = dict(id=key, day=n, domain=int(obj[0]), stem=stem, answer=terms[target][side],
                             choices=choices, kind="Case" if i == 10 else "Recall",
                             why=why if i == 10 else " · ".join(terms[target]))
    for line in (ROOT/"workshops.txt").read_text().splitlines():
        day, a, b, c, d = line.split("|")
        days[int(day)-1]["workshop"] = [[a,b],[c,d]]
    return days, bank


DAYS, BANK = course()
LABS = [
    [11, "Budget hearing", "A $400,000 asset loses 20% per incident. Expect one incident every four years. A $9,000 annual control halves the frequency. What is the net annual saving in dollars?", 1000, "One loss costs $80,000. Annual loss drops from $20,000 to $10,000. Subtract the $9,000 cost."],
    [74, "Audit desk", "A sample includes 160 on-time reviews, 20 late reviews and 20 missing reviews. What percentage of required reviews were on time?", 80, "Include missing reviews. Divide 160 by all 200 required reviews and multiply by 100."],
    [82, "Restore drill", "A full backup runs Sunday night and incrementals each subsequent night. Before Friday’s backup the server fails. How many backup sets must you restore for the latest available state?", 5, "Sunday plus Monday, Tuesday, Wednesday and Thursday in sequence. Compare that with just two sets for a differential strategy."],
    [87, "Recovery clock", "Service stopped at 09:15 and resumed at 11:05. The last recovered transaction is from 08:50. By how many minutes did data loss exceed a 15-minute RPO?", 10, "The gap from 08:50 to 09:15 is 25 minutes, ten beyond the limit. The 110-minute outage is a separate measure."]
]


def valid(e):
    if not isinstance(e, dict) or set(e) != {"v","id","at","kind","key","value"}:
        return False
    if e["v"] != 1 or not re.fullmatch("[0-9a-f]{32}", str(e["id"])) or not isinstance(e["id"], str):
        return False
    if type(e["at"]) is not int or not 0 < e["at"] < 10**13 or type(e["key"]) is not str:
        return False
    k, v = e["key"], e["value"]
    match e["kind"]:
        case "answer":
            return k in BANK and isinstance(v,str) and v in BANK[k]["choices"]
        case "note":
            return k in DAY_IDS and isinstance(v,str) and len(v) <= 3000
        case "complete":
            return k in DAY_IDS and v is True
        case "lab":
            return any(str(day)==k and type(v) is int and v==ans for day,_,_,ans,_ in LABS)
        case "exam":
            try:
                return k=="date" and isinstance(v,str) and dt.date.fromisoformat(v).isoformat()==v
            except ValueError:
                return False
    return False


DAY_IDS = {str(d["day"]) for d in DAYS}


def save(folder, event):
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    dest = folder/(event["id"]+".json")
    if dest.exists():
        if json.loads(dest.read_text()) != event:
            raise ValueError("Conflicting event")
        return
    tmp = folder/("."+secrets.token_hex(16)+".tmp")
    with tmp.open("x") as out:
        json.dump(event,out)
        out.flush()
        os.fsync(out.fileno())
    tmp.replace(dest)


def sync():
    local = DATA/"cissp-v1"
    events = {}
    folders = [local]
    if SYNC:
        folders.append(SYNC/"cissp-v1")
    for folder in folders:
        for path in folder.glob("*.json"):
            if path.stat().st_size > 65536:
                raise ValueError("Oversized event")
            e = json.loads(path.read_text())
            if not valid(e) or path.stem != e["id"] or events.get(e["id"],e)!=e:
                raise ValueError("Invalid event "+path.name)
            events[e["id"]] = e
    if SYNC:
        for folder in folders:
            for e in events.values():
                if not (folder/(e["id"]+".json")).exists():
                    save(folder,e)
    return sorted(events.values(),key=lambda e:(e["at"],e["id"]))


class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def route(self):
        if self.headers.get("Host") != self.server.host or not self.path.startswith(self.server.prefix):
            return None
        return self.path[len(self.server.prefix):]

    def send(self,data,kind="application/json",status=200):
        body = (json.dumps(data) if kind=="application/json" else data).encode()
        self.send_response(status)
        self.send_header("Content-Type",kind+"; charset=utf-8")
        self.send_header("Cache-Control","no-store")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
        self.send_header("Content-Length",str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.route()
        if path in ("","app.js","style.css","peak.svg"):
            self.send((ROOT/(path or "index.html")).read_text(),
                      {"":"text/html","app.js":"text/javascript","style.css":"text/css","peak.svg":"image/svg+xml"}[path])
        elif path=="data":
            try:
                self.send(dict(days=DAYS,bank=BANK,labs=LABS,domains=DOMAINS,events=sync(),
                               sources=json.loads((ROOT/"sources.json").read_text()),shared=bool(SYNC),
                               version=(ROOT/"VERSION").read_text().strip()))
            except (ValueError,OSError) as err:
                self.send(str(err),status=409)
        else:
            self.send_error(404)

    def do_POST(self):
        if (self.route()!="event" or self.headers.get("Origin")!="http://"+self.server.host
                or self.headers.get("Content-Type")!="application/json"):
            return self.send_error(403)
        try:
            length = int(self.headers.get("Content-Length","0"))
            if not 0 < length <= 65536:
                raise ValueError()
            e = json.loads(self.rfile.read(length))
            if not valid(e):
                raise ValueError()
            save(DATA/"cissp-v1",e)
            if SYNC:
                save(SYNC/"cissp-v1",e)
            self.send(True)
        except (ValueError,OSError,RecursionError):
            self.send("Could not save event",status=409)


def server(port=0):
    srv=HTTPServer(("127.0.0.1",port),Handler)
    srv.host="127.0.0.1:"+str(srv.server_port)
    srv.prefix="/"+secrets.token_urlsafe(24)+"/"
    srv.url="http://"+srv.host+srv.prefix
    return srv


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--no-browser",action="store_true")
    args=parser.parse_args()
    with server() as srv:
        print(srv.url,flush=True)
        if not args.no_browser:
            threading.Timer(.25,webbrowser.open,args=(srv.url,)).start()
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
