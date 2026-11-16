# kingezana-3d

A DeepSeek Harness Web plugin that adds a **King Ezana 3D** row to the left sidebar.
Clicking it opens a walkable 3D gallery of **kingezana.com** in the main panel.

```
sidebar row  →  main panel  →  canvas scene
   (icon)         (page)        rooms · headings · posters · doors
```

## What the scene is

`client.js` bakes a snapshot of the live site — the nine sections and their headings,
the book blurbs, the outbound links, and seven cover images shrunk to 300 px wide and
embedded as data URIs. Nothing is fetched at runtime for the doors and posters to exist.

**Why baked and not fetched live:** `kingezana.com`'s HTML document sends no
`Access-Control-Allow-Origin`, so a browser fetch from the Harness page is refused by
CORS. The images do send `ACAO: *`, but the HTML does not. The plugin therefore:

1. opens instantly from the baked snapshot (the default, always works);
2. still tries `https://kingezana.com/` on open — if a proxy or extension ever allows it,
   the scene is rebuilt from the live page and the footer says **live**;
3. falls back, when both the fetch and the snapshot fail, to a *paste HTML* textarea, so
   page source from View Source can be supplied by hand and parsed with `DOMParser`.

## The room

One corridor, nine bays, one bay per section. Floor, ceiling, walls, and a banner over
every bay. The section heading floats above each bay; its blurb is painted underneath.

* **Orbit mode** (default) — drag to rotate, wheel/pinch to zoom, double-click to reset.
* **Walk mode** — click the canvas to capture the pointer, then `WASD`/arrows to move,
  mouse to look, `Shift` to run, `Esc` to release.

Each bay's side walls hold its posters (the book covers) and its doors. A door is a lit
portal with a small sign; pointing at one shows its name, and clicking opens the target
in a new tab — or, for the two `mailto:` doors, the mail client.

## Overlay

`2D site` opens `kingezana.com` normally, `Orbit`/`Walk` switches the camera mode, and a
small footer reports the snapshot date, the room you are in, and whether the live fetch
succeeded. `Paste HTML` is present only when nothing else loaded.

## Install

From this directory:

```
dsh plugin install /Users/nakfaai/Developer/projects/kingezana-3d-plugin
```

or through the Harness **Plugins** page (install from a local path). The package declares
`dsh.bundle.patch` and `dsh.client`, so it registers itself as a bundle with a Web client.

## Preview without installing

Open `preview/preview.html` in Safari. It loads the same `client.js` the plugin serves,
captures the module it registers, and drives its scene directly — the same painter, the
same controls, the same overlay-free canvas.

## Rebuilding the baked snapshot

The snapshot and thumbnails come from `tools/build-snapshot.py`, which fills the
`__SNAPSHOT__` / `__META__` tokens in `client.template.js` and writes `client.js`:

```
python3 tools/build-snapshot.py --images /path/to/downloaded/covers
```

`tools/test-render.mjs` is the headless check (world, painter, hover, slot wiring):

```
node tools/test-render.mjs
```
