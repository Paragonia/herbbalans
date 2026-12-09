#!/usr/bin/env python3
"""Checks the built site for internal links, images and anchors that point nowhere.

Usage: python3 tools/check-links.py public https://herbbalans.nl/

Checks every page's href, src and srcset, links to a section (#id), and url(...) in the stylesheets.
External links, mailto: and tel: are not checked: other sites sometimes refuse automated visits.
Exits with status 1 when something is broken, so the build stops before deploying.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

LINK_ATTRIBUTES = {"href", "src", "srcset", "poster"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if value is None:
                continue
            if name in ("id", "name") and (name == "id" or tag == "a"):
                self.ids.add(value)
            elif name == "srcset":
                self.links += [part.strip().split(" ")[0] for part in value.split(",") if part.strip()]
            elif name in LINK_ATTRIBUTES:
                self.links.append(value)


def main(root, base):
    root = Path(root).resolve()
    site = urlsplit(base)
    pages, problems = {}, []

    def target_of(url, source):
        """The file and anchor a link points to, or None for links outside the site."""
        url = url.strip()
        if not url or url.startswith(("mailto:", "tel:", "data:", "javascript:")):
            return None
        absolute = urljoin(base + str(source.relative_to(root)).replace("\\", "/"), url)
        parts = urlsplit(absolute)
        if (parts.scheme, parts.netloc) != (site.scheme, site.netloc):
            return None
        path = root / unquote(parts.path).lstrip("/")
        if parts.path.endswith("/") or path.is_dir():
            path = path / "index.html"
        return path, parts.fragment

    def page(path):
        if path not in pages:
            parser = Page()
            parser.feed(path.read_text(encoding="utf-8"))
            pages[path] = parser
        return pages[path]

    for html in sorted(root.rglob("*.html")):
        for link in page(html).links:
            target = target_of(link, html)
            if target is None:
                continue
            path, fragment = target
            if not path.is_file():
                problems.append(f"{html.relative_to(root)}: {link} -> missing {path.relative_to(root)}")
            elif fragment and path.suffix == ".html" and fragment not in page(path).ids:
                problems.append(f"{html.relative_to(root)}: {link} -> no element with id \"{fragment}\"")

    for css in sorted(root.rglob("*.css")):
        for url in re.findall(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", css.read_text(encoding="utf-8")):
            target = target_of(url, css)
            if target and not target[0].is_file():
                problems.append(f"{css.relative_to(root)}: url({url}) -> missing {target[0].relative_to(root)}")

    checked = len(pages)
    if problems:
        print(f"Broken links in the built site ({len(problems)}):")
        print("\n".join("  " + p for p in problems))
        return 1
    print(f"Checked {checked} pages and their stylesheets: no broken internal links, images or anchors.")
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1], sys.argv[2].rstrip("/") + "/"))
