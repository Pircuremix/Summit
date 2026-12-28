"""Private, offline structure check for the Wiley EPUB editions. No book output."""
import argparse
from html import unescape
from pathlib import Path
import re
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import summit


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(book, name):
    info = book.getinfo("OPS/" + name + ".xhtml")
    require(info.file_size < 12_000_000, "Unexpected chapter size")
    return book.read(info).decode("utf-8")


def inspect(book, counts, isbn):
    require(isbn in read(book, "f02"), "Unexpected edition")
    appendix = read(book, "b01").split("<h2")[1:]
    require(len(appendix) == len(counts), "Unexpected answer chapters")
    headings = set()
    for n, count in enumerate(counts, 1):
        chapter = f"c{n:02}"
        body = read(book, chapter)
        questions = re.findall(f'<li id="{chapter}-ex-([0-9]+)"', body)
        answers = re.findall('<li id="[^"]+-ex-[0-9]+"', appendix[n-1])
        require(len(set(questions)) == len(questions) == len(answers) == count,
                f"Review question or answer count in chapter {n}")
        page = None
        for match in re.finditer(r'id="Page_(\d+)"|<h[2345][^>]*>(.*?)</h[2345]>', body, re.S):
            if match[1]:
                page = int(match[1])
            elif page:
                heading = unescape(re.sub("<[^>]+>", " ", match[2]))
                headings.add((n, page, " ".join(heading.split())))
    return headings


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("guide", type=Path)
    parser.add_argument("practice", type=Path)
    args = parser.parse_args()
    with ZipFile(args.guide) as guide, ZipFile(args.practice) as practice:
        headings = inspect(guide, [20]*21, "9781394254699")
        require(read(guide, "f07").count('class="upper-alpha"') == 40,
                "Check assessment count")
        inspect(practice, [100,105,101,101,100,100,100,100]+[125]*4, "9781394255078")
        for d in summit.DAYS:
            k = d["knowledge"]
            require((k["chapter"], k["page"], k["books"]["heading"]) in headings,
                    f"Check guide locator for day {d['day']}")
    print("Matched 100 print headings, assessment format and chapter counts. No answer certification.")


if __name__ == "__main__":
    main()
