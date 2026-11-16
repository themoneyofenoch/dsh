#!/usr/bin/env python3
"""Build the baked kingezana.com snapshot into client.js.

Why a baked snapshot at all: the page is on a different origin and its CDN does
not send `Access-Control-Allow-Origin` for the HTML document, so a browser fetch
from the Harness page is refused by CORS. The plugin therefore ships the page
structure and small local copies of its images, and still tries the live fetch on
open (with a paste-HTML fallback in the UI).

Usage:
    python3 tools/build-snapshot.py [--images DIR]

`DIR` must hold the seven cover images downloaded from kingezana.com:

    four-books-shelf.jpg  cover-king-ezana-v2.jpg  cover-eritrea-v2.jpg
    cover-monarchy-v2.jpg cover-million-nakfa-v3.jpg cover-red-book.png
    cover-solomonic-claim-v2.jpg

The script writes `client.js` from `client.template.js`, replacing the tokens
`__SNAPSHOT__` and `__META__`. Re-running is safe: the template is the source.
"""

from __future__ import annotations

import argparse
import base64
import io
import json
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
TEMPLATE = os.path.join(PKG, "client.template.js")
CLIENT = os.path.join(PKG, "client.js")

SITE = "https://kingezana.com/"
FETCHED_AT = "2026-11-02"
FETCHED_LABEL = "2 November 2026"

THUMB_WIDTH = 300
JPEG_QUALITY = 76

COVERS = {
    "shelf": ("four-books-shelf.jpg", "Four book covers on a shelf"),
    "ezana": ("cover-king-ezana-v2.jpg", "The King Who Gave Us the Cross — front cover"),
    "eritrea": ("cover-eritrea-v2.jpg", "Eritrea: The Name Italy Chose — front cover"),
    "monarchy": ("cover-monarchy-v2.jpg", "Monarchy? Ethiopia? Again? — front cover"),
    "nakfa": ("cover-million-nakfa-v3.jpg", "The Million Nakfa Question — front cover"),
    "redbook": ("cover-red-book.png", "The Red Book of the People's Republic of Eritrea — front cover"),
    "solomonic": (
        "cover-solomonic-claim-v2.jpg",
        "The Solomonic Claim: The Missing Bloodline — front cover, by Haile Okbasion",
    ),
}

# The gallery, in walking order. One list item = one room.
SECTIONS = [
    {
        "id": "hero",
        "title": "He gave Axum its cross — and Ethiopia its name.",
        "subtitle": "Six books on the king who made Ethiopia and Eritrea Christian, and on the arguments that followed him.",
        "images": ["shelf", "ezana"],
        "links": [
            ("The books", "#books"),
            ("Free resources", "#resources"),
            ("About the author", "#author"),
        ],
    },
    {
        "id": "book-one",
        "title": "The King Who Gave Us the Cross",
        "subtitle": "Ezana and the Fourth Century That Made Ethiopia and Eritrea Christian",
        "images": ["ezana"],
        "links": [("Read this section on the site", "#book-one"), ("Free resources", "#resources")],
    },
    {
        "id": "book-two",
        "title": "Eritrea: The Name Italy Chose",
        "subtitle": "How a Greek word for the Red Sea was given to an African land.",
        "images": ["eritrea"],
        "links": [("Read this section on the site", "#book-two"), ("Free resources", "#resources")],
    },
    {
        "id": "book-three",
        "title": "Monarchy? Ethiopia? Again?",
        "subtitle": "The Alternative That Held Ethiopia for Fourteen Hundred Years — A King Above the Tribes",
        "images": ["monarchy"],
        "links": [("Read this section on the site", "#book-three"), ("Free resources", "#resources")],
    },
    {
        "id": "book-four",
        "title": "The Million Nakfa Question",
        "subtitle": "Two ways, and only two: stand and fight, or live on your knees.",
        "images": ["nakfa"],
        "links": [("Read this section on the site", "#book-four"), ("Free resources", "#resources")],
    },
    {
        "id": "book-five",
        "title": "The Red Book of the People's Republic of Eritrea",
        "subtitle": "Prosper for All — the structure of the Republic, in eleven Books",
        "images": ["redbook"],
        "links": [("Read this section on the site", "#book-five"), ("Free resources", "#resources")],
    },
    {
        "id": "book-six",
        "title": "The Solomonic Claim: The Missing Bloodline",
        "subtitle": "Ethiopia's Dynasty and the Coup of 1270 — written as Haile Okbasion",
        "images": ["solomonic"],
        "links": [("Read this section on the site", "#book-six"), ("Free resources", "#resources")],
    },
    {
        "id": "resources",
        "title": "Teaching and sharing resources",
        "subtitle": "Made to be printed, shared, or handed to a class. All of it is free.",
        "images": [],
        "links": [
            ("Classroom sheet (PDF)", "classroom-sheet.pdf"),
            ("Timeline poster (PDF)", "timeline-poster.pdf"),
            ("Who was King Ezana? (PDF)", "who-was-king-ezana.pdf"),
        ],
    },
    {
        "id": "author",
        "title": "About the author",
        "subtitle": "Books for the reader who wants the whole argument, not a slogan.",
        "images": ["shelf"],
        "links": [
            ("Open the author section", "#author"),
            ("Email the author", "mailto:contact@kingezana.com"),
            ("Support address", "mailto:support@kingezana.com"),
        ],
    },
]


def data_uri(path: str, ext: str) -> str:
    with open(path, "rb") as handle:
        raw = handle.read()
    mime = "image/png" if ext.lower() == ".png" else "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(raw).decode("ascii")


def build_thumbs(images_dir: str) -> dict:
    from PIL import Image

    thumbs = {}
    for key, (filename, _alt) in COVERS.items():
        source = os.path.join(images_dir, filename)
        if not os.path.exists(source):
            raise SystemExit(f"missing cover image: {source}")
        with Image.open(source) as im:
            width, height = im.size
            target_w = THUMB_WIDTH
            target_h = max(1, round(height * target_w / width))
            resized = im.convert("RGB").resize((target_w, target_h), Image.LANCZOS)
            buffer = io.BytesIO()
            resized.save(buffer, "JPEG", quality=JPEG_QUALITY, optimize=True)
        thumbs[key] = {
            "uri": "data:image/jpeg;base64," + base64.b64encode(buffer.getvalue()).decode("ascii"),
            "bytes": len(buffer.getvalue()),
            "width": target_w,
            "height": target_h,
        }
    return thumbs


def absolute(href: str) -> str:
    if href.startswith("mailto:"):
        return href
    return SITE + href if not href.startswith("http") else href


def build_snapshot(thumbs: dict) -> dict:
    sections = []
    for section in SECTIONS:
        images = []
        for key in section["images"]:
            filename, alt = COVERS[key]
            images.append({"src": thumbs[key]["uri"], "alt": alt, "file": filename})
        links = [{"label": label, "href": absolute(href)} for label, href in section["links"]]
        sections.append(
            {
                "id": section["id"],
                "title": section["title"],
                "subtitle": section["subtitle"],
                "images": images,
                "links": links,
            }
        )
    return {"sections": sections}


def main() -> int:
    parser = argparse.ArgumentParser(description="Bake the kingezana.com snapshot into client.js")
    parser.add_argument(
        "--images",
        default=os.environ.get("KZ3D_IMAGES", "/tmp/kz3d/img"),
        help="directory holding the seven cover images (default: /tmp/kz3d/img)",
    )
    args = parser.parse_args()

    if not os.path.exists(TEMPLATE):
        if not os.path.exists(CLIENT):
            raise SystemExit("neither client.template.js nor client.js exists")
        shutil.copyfile(CLIENT, TEMPLATE)
        print(f"created template from client.js: {TEMPLATE}")

    template = open(TEMPLATE, encoding="utf-8").read()
    for token in ("__SNAPSHOT__", "__META__"):
        if token not in template:
            raise SystemExit(f"template lacks {token}: {TEMPLATE}")

    thumbs = build_thumbs(args.images)
    snapshot = build_snapshot(thumbs)
    meta = {
        "source": SITE,
        "fetchedAt": FETCHED_AT,
        "fetchedLabel": FETCHED_LABEL,
        "rooms": len(SECTIONS),
    }

    out = template.replace("__SNAPSHOT__", json.dumps(snapshot, separators=(",", ":")))
    out = out.replace("__META__", json.dumps(meta, separators=(",", ":")))
    with open(CLIENT, "w", encoding="utf-8") as handle:
        handle.write(out)

    total = sum(item["bytes"] for item in thumbs.values())
    print(f"wrote {CLIENT}")
    print(f"  rooms:      {len(SECTIONS)}")
    print(f"  thumbnails: {len(thumbs)} ({total / 1024:.0f} KiB embedded)")
    print(f"  client.js:  {os.path.getsize(CLIENT) / 1024:.0f} KiB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
