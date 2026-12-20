"""Export the portfolio pages from a local Jekyll build for file:// browsing."""

import argparse
import os
from pathlib import Path
import re
import shutil
from urllib.parse import urlsplit


def export(build, output):
    # Only include the new pages and their assets. Old CVs aren't preview content.
    pages = ("index.html", "research/index.html", "bio/index.html",
             "mentees/index.html", "404.html")
    files = ("files/kiran_resume.pdf", "files/fpvbev.pdf")
    assets = Path("assets/portfolio")

    output.mkdir(parents=True, exist_ok=False)
    for page in map(Path, pages):
        def relative_link(match):
            url = urlsplit(match[2])
            path = Path(url.path.lstrip("/"))
            if url.path.endswith("/"):
                path /= "index.html"
            if ".." in path.parts or not (build / path).is_file():
                raise ValueError(f"Invalid link in {page} to {url.path}")
            href = os.path.relpath(path, page.parent).replace(os.sep, "/")
            if url.fragment:
                href = ("" if page == path else href) + "#" + url.fragment
            return match[1] + href + '"'

        html = (build / page).read_text(encoding="utf-8")
        html = re.sub(r'((?:href|src|poster)=")(/[^"]*)"', relative_link, html)
        (output / page).parent.mkdir(parents=True, exist_ok=True)
        (output / page).write_text(html, encoding="utf-8")

    # Include only the figures referenced by the current publications.
    figures = set(re.findall(r'<img class="thumbnail" src="(images/[a-zA-Z0-9_.-]+)"',
                             (output / "index.html").read_text(encoding="utf-8")))
    for item in (*files, *sorted(figures)):
        (output / item).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(build / item, output / item)
    shutil.copytree(build / assets, output / assets)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("build", type=Path, help="Path to the rendered Jekyll site")
    parser.add_argument("output", type=Path, help="New directory for the offline preview")
    args = parser.parse_args()
    export(args.build, args.output)
    print((args.output / "index.html").resolve())
