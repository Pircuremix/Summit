"""Report reading assignments. Network probes only run on explicit request."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import education
import summit


def assignments(days):
    for d in days:
        k = d["knowledge"]
        yield dict(day=d["day"], topic=d["title"], objectives=d["obj"].split(","),
                   revision=education.revision(d), linked_day=k["related"],
                   reading=k["reference"], locator=k["section"],
                   guide=dict(isbn="9781394254699", chapter=k["chapter"], page=k["page"],
                              evidence="print heading" if "books" in k else "contents only", url=k["contents"]),
                   books=k.get("books"), checked=k["accessed"], terms=k["terms"],
                   cases=[str(d["day"]) + suffix for suffix in (".10", ".11", ".12", ".13", ".14")],
                   status="Independent verification pending")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def probe(url):
    """No credentials, redirects, document storage or automatic approval."""
    host = urlsplit(url)
    if (host.scheme != "https" or host.netloc not in {
        "catalogimages.wiley.com", "csrc.nist.gov", "nvlpubs.nist.gov", "pages.nist.gov",
        "www.nist.gov", "www.isc2.org", "www.rfc-editor.org", "www.postgresql.org",
        "www.aicpa-cima.com", "cheatsheetseries.owasp.org",
    }):
        return dict(url=url, status="Review origin")
    try:
        with build_opener(NoRedirect()).open(
            Request(url, headers={"User-Agent": "Summit-publication-review/1.0"}), timeout=20
        ) as response:
            data = response.read(16000001)
            if not data or len(data) > 16000000:
                return dict(url=url, status="Review size")
            pdf = url.endswith(".pdf")
            if pdf and not data.startswith(b"%PDF"):
                return dict(url=url, status="Unexpected document")
            return dict(url=url, status="Retrieved", sha256=sha256(data).hexdigest(),
                        media=response.headers.get_content_type())
    except (OSError, ValueError) as error:
        return dict(url=url, status="Check manually", reason=type(error).__name__)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("day", type=int, nargs="?")
    parser.add_argument("--check", action="store_true", help="Probe public links without credentials")
    args = parser.parse_args()
    days = [d for d in summit.DAYS if args.day is None or d["day"] == args.day]
    if not days:
        parser.error("Day outside the course")
    library = days[0]["knowledge"]
    links = sorted({d["knowledge"]["reference"]["url"] for d in days}
                   | {library["contents"], library["sample"], library["practice"]})
    result = dict(assignments=list(assignments(days)), links=links)
    if args.check:
        with ThreadPoolExecutor(max_workers=3) as pool:
            result["observations"] = list(pool.map(probe, links))
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
