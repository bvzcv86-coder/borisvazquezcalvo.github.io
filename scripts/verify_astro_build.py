#!/usr/bin/env python3
"""Verify that the Astro build preserves the published site and archive."""

import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
SITE = "https://borisvazquezcalvo.com"


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.canonicals = []
        self.links = []
        self.publications = []
        self.citation_tags = []
        self.h1s = 0
        self.mains = 0
        self.feed(path.read_text())
        self.close()

    def handle_starttag(self, tag, raw_attrs):
        attrs = dict(raw_attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag in {"a", "link", "script", "img"}:
            href = attrs.get("href") or attrs.get("src")
            if href:
                self.links.append(href)
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))
        if tag == "meta" and (attrs.get("name") or "").startswith("citation_"):
            self.citation_tags.append((attrs["name"], attrs.get("content")))
        if tag == "h1":
            self.h1s += 1
        if tag == "main":
            self.mains += 1
        if tag == "article" and "data-publication" in attrs:
            self.publications.append(json.loads(attrs["data-topics"]))


def main():
    urls = {node.text for node in ElementTree.parse(ROOT / "sitemap.xml").findall(".//{*}loc")}
    expected = {Path(urlsplit(url).path.lstrip("/")) / "index.html": url for url in urls}
    actual = {path.relative_to(DIST) for path in DIST.rglob("*.html")}
    assert set(expected) == actual, f"Route mismatch: {set(expected) ^ actual}"
    documents = {}

    for path, url in expected.items():
        published = Document(ROOT / path)
        built = Document(DIST / path)
        documents[path] = built
        assert built.canonicals == [url], path
        assert built.h1s == built.mains == 1, path
        assert len(built.ids) == len(set(built.ids)), (path, "duplicate IDs")
        assert built.citation_tags == published.citation_tags, (path, "citation metadata changed")
        required = {anchor for anchor in published.ids if not anchor.startswith("home-citation-")}
        assert required <= set(built.ids), (path, required - set(built.ids))

    for path, doc in documents.items():
        for href in doc.links:
            url = urlsplit(href)
            if url.scheme or url.netloc:
                continue
            target = Path(unquote(url.path).lstrip("/")) if href.startswith("/") else path.parent / unquote(url.path)
            if not url.path:
                target = path
            elif (DIST / target).is_dir():
                target /= "index.html"
            assert (DIST / target).exists(), (path, href)
            if url.fragment and target in documents:
                assert unquote(url.fragment) in documents[target].ids, (path, href)

    data = json.loads((ROOT / "publications.json").read_text())["publications"]
    expected_topics = [publication["topics"] for publication in data]
    archive = documents[Path("publications/index.html")]
    assert archive.publications == expected_topics, "Archive records or classification changed"
    assert all(archive.publications), "A publication lost its assigned topic"

    copy_count = 0
    for directory in ("assets", "files"):
        for path in (ROOT / directory).rglob("*"):
            if path.is_file():
                target = DIST / path.relative_to(ROOT)
                assert target.read_bytes() == path.read_bytes(), (path, "asset changed")
                copy_count += 1
    print(f"Verified {len(expected)} routes, {len(data)} publications, canonical and citation metadata, anchors, and {copy_count} unchanged assets.")


if __name__ == "__main__":
    main()
