#!/usr/bin/env python3
"""Colourful to-do page for Ammaniel. Tap a line -> item moves to DONE.md.

Run:  python3 /Users/nakfaai/.dsh/todo/server.py [port]
Files it reads and writes:
  /Users/nakfaai/.dsh/todo/TODO.md
  /Users/nakfaai/.dsh/todo/DONE.md
"""
import html
import json
import re
import sys
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE = Path("/Users/nakfaai/.dsh/todo")
TODO = BASE / "TODO.md"
DONE = BASE / "DONE.md"
OUTBOX = BASE / "outbox.jsonl"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8899

ITEM_RE = re.compile(r"^- \[ \] (\d+)\. (P\d) (BUG|FEATURE|RELEASE) — (.*)$")


def today():
    return datetime.now().strftime("%Y-%m-%d")


def parse():
    """Return list of (project, number, prio, kind, text, owner)."""
    items, project = [], "Unsorted"
    for line in TODO.read_text(encoding="utf-8").splitlines():
        if line.startswith("## "):
            project = line[3:].strip()
            continue
        m = ITEM_RE.match(line.strip())
        if not m:
            continue
        num, prio, kind, rest = m.group(1), m.group(2), m.group(3), m.group(4)
        owner, note = "", ""
        if " — owner: " in rest:
            rest, tail = rest.split(" — owner: ", 1)
            owner = tail.split(" — due: ")[0].strip()
            due_part = tail.split(" — due: ", 1)[1] if " — due: " in tail else ""
            if "." in due_part:
                note = due_part.split(".", 1)[1].strip()
        items.append({"project": project, "num": num, "prio": prio, "kind": kind,
                      "text": rest.strip(), "owner": owner, "note": note})
    return items


PRIOS = ["P1", "P2", "P3"]


def set_prio(num, prio):
    if prio not in PRIOS:
        return False
    lines = TODO.read_text(encoding="utf-8").splitlines()
    out, hit = [], False
    for line in lines:
        m = ITEM_RE.match(line.strip())
        if m and m.group(1) == num:
            line = line.replace(". %s " % m.group(2), ". %s " % prio, 1)
            hit = True
        out.append(line)
    if hit:
        TODO.write_text("\n".join(out) + "\n", encoding="utf-8")
    return hit


def tick(num):
    lines = TODO.read_text(encoding="utf-8").splitlines()
    out, project, found = [], "Unsorted", None
    for line in lines:
        if line.startswith("## "):
            project = line[3:].strip()
        m = ITEM_RE.match(line.strip())
        if m and m.group(1) == num:
            found = {"project": project, "prio": m.group(2), "kind": m.group(3), "rest": m.group(4)}
            continue
        out.append(line)
    if not found:
        return False
    TODO.write_text("\n".join(out) + "\n", encoding="utf-8")

    text = found["rest"]
    owner = ""
    if " — owner: " in text:
        text, tail = text.split(" — owner: ", 1)
        owner = tail.split(" — due: ")[0].strip()
    entry = "- [x] %s. %s %s ✅ %s%s — done %s" % (
        num, found["prio"], found["kind"], text.strip(),
        (" — owner: " + owner) if owner else "", today())
    dlines = DONE.read_text(encoding="utf-8").splitlines()
    head = "## " + found["project"]
    if head in dlines:
        i = dlines.index(head) + 1
        while i < len(dlines) and not dlines[i].startswith("## "):
            i += 1
        # insert after the last non-blank line of that section
        while i > 0 and dlines[i - 1].strip() == "" and dlines[i - 2:i] and dlines[i - 2].startswith("## "):
            i -= 1
        dlines.insert(i, entry)
    else:
        dlines += ["", head, entry]
    DONE.write_text("\n".join(dlines) + "\n", encoding="utf-8")
    return True


def sent_map():
    """Number -> time it was handed to the owning Bot, from outbox.jsonl."""
    out = {}
    if OUTBOX.exists():
        for line in OUTBOX.read_text(encoding="utf-8").splitlines():
            try:
                e = json.loads(line)
            except Exception:
                continue
            out[str(e.get("num"))] = e.get("at", "")
    return out


def send(num):
    """Queue one item for TODO to hand to its owner Bot."""
    for it in parse():
        if it["num"] != num:
            continue
        rec = {"num": num, "project": it["project"], "owner": it["owner"],
               "prio": it["prio"], "kind": it["kind"], "text": it["text"],
               "at": datetime.now().strftime("%Y-%m-%d %H:%M"), "picked": False}
        with OUTBOX.open("a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        return rec
    return None


def page():
    items = parse()
    groups = {}
    for it in items:
        groups.setdefault(it["project"], []).append(it)

    cards = []
    sent = sent_map()
    KIND_ORDER = ["BUG", "RELEASE", "FEATURE"]
    KIND_LABEL = {"BUG": "Bugs — fix these first", "RELEASE": "Shipping",
                  "FEATURE": "Features"}
    for proj, rows in groups.items():
        rows.sort(key=lambda r: (KIND_ORDER.index(r["kind"]), r["prio"], int(r["num"])))
        rows_html = []
        last_kind = None
        for r in rows:
            if r["kind"] != last_kind:
                rows_html.append('<div class="kindlabel %s">%s</div>'
                                 % (r["kind"].lower(), html.escape(KIND_LABEL[r["kind"]])))
                last_kind = r["kind"]
            cls = {"P1": "p1", "P2": "p2", "P3": "p3"}[r["prio"]]
            kind = r["kind"].lower()
            when = sent.get(r["num"])
            sent_html = ('<div class="sent">🟢 sent to %s at %s</div>'
                         % (html.escape(r["owner"] or "the owner"), html.escape(when))) if when else ""
            rows_html.append(
                '<div class="row %s" data-num="%s">'
                '<div class="badge">%s</div>'
                '<div class="body"><div class="line">'
                '<button class="chip prio %s" onclick="cyclePrio(\'%s\', this)">%s</button>'
                '<span class="chip k-%s">%s</span></div>'
                '<div class="text">%s</div>'
                '<div class="owner">%s</div>%s%s</div>'
                '<div class="acts">'
                '<button class="go" onclick="sendItem(\'%s\', this)">%s</button>'
                '<button class="tick" onclick="tick(\'%s\', this)">done</button></div>'
                '</div>' % (
                    cls, r["num"], html.escape(r["num"]),
                    cls, r["num"], r["prio"], kind, r["kind"],
                    html.escape(r["text"]), html.escape(r["owner"] or ""),
                    sent_html,
                    ('<details class="note"><summary>Progress</summary><div>%s</div></details>' % html.escape(r["note"])) if r["note"] else "",
                    r["num"], "send again" if when else "go",
                    r["num"])
            )
        cards.append(
            '<details class="card" data-proj="%s" open>'
            '<summary class="hd"><span class="name">%s</span>'
            '<span class="count">%d</span><span class="arrow">▾</span></summary>'
            '<div class="rows">%s</div></details>'
            % (html.escape(proj), html.escape(proj), len(rows), "".join(rows_html))
        )

    return """<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ammaniel — to-do</title>
<style>
:root{--ink:#f5f5f7;--muted:#8e93a0;--line:#1e1f26;--bg:#000000;
--p1:#ff3d6e;--p2:#ff9e3d;--p3:#9aa3b2;--ok:#2ee6a8;--accent:#22d3ee}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);
font:19px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;
padding:28px 28px 80px}
header{max-width:980px;margin:0 auto 22px}
h1{margin:0 0 8px;font-size:38px;letter-spacing:-.02em}
.sub{color:var(--muted);font-size:17px}
.legend{margin-top:14px;display:flex;gap:18px;flex-wrap:wrap;font-size:16px;color:var(--muted)}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}
main{max-width:980px;margin:0 auto;display:grid;gap:18px}
.card{background:#0b0b0f;border-radius:18px;padding:18px 18px 8px;
box-shadow:inset 0 0 0 1px var(--line)}
h2{margin:0 0 14px;font-size:19px;letter-spacing:.08em;text-transform:uppercase;
color:#22d3ee}
.card{padding:0}
.hd{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;
padding:18px;font-size:21px;letter-spacing:.06em;text-transform:uppercase;
color:#22d3ee;font-weight:800;user-select:none}
.hd::-webkit-details-marker{display:none}
.hd .name{flex:1}
.hd .count{color:var(--muted);font-weight:500;letter-spacing:0;font-size:17px}
.hd .arrow{color:#22d3ee;transition:transform .15s}
details:not([open]) .hd .arrow{transform:rotate(-90deg)}
.rows{padding:0 18px 8px}
.topbar{max-width:980px;margin:0 auto 16px;display:flex;gap:10px}
.topbar button{border:0;background:#15161c;color:#c9ced8;font-weight:700;font-size:15px;
border-radius:999px;padding:9px 16px;cursor:pointer}
.topbar button:hover{background:#22d3ee;color:#04231c}
h2 .count{float:right;color:var(--muted);font-weight:500;letter-spacing:0}
.row{display:flex;gap:14px;align-items:flex-start;padding:14px 0;border-top:1px solid var(--line)}
.row:first-of-type{border-top:0}
.kindlabel{margin:18px 0 4px;font-size:14px;letter-spacing:.12em;text-transform:uppercase;
font-weight:700;color:#8e93a0}
.kindlabel.bug{color:#ff6f92}
.kindlabel.release{color:#22d3ee}
.kindlabel.feature{color:#2ee6a8}
.kindlabel:first-child{margin-top:0}
.badge{min-width:52px;text-align:center;font-weight:700;font-size:24px;
border-radius:10px;padding:4px 6px;background:#15161c;color:#e6e6ec}
.row.p1 .badge{background:rgba(255,61,110,.16);color:#ff6f92}
.row.p2 .badge{background:rgba(255,158,61,.16);color:#ffb163}
.row.p3 .badge{background:#15161c;color:#9aa3b2}
.body{flex:1;min-width:0}
.line{margin-bottom:5px;display:flex;gap:6px;flex-wrap:wrap}
.chip{font-size:14px;border:0;cursor:pointer;font-family:inherit;font-weight:700;letter-spacing:.06em;text-transform:uppercase;
padding:2px 8px;border-radius:999px;background:#15161c;color:#a7acb8}
.chip.p1{background:#ff3d6e;color:#fff}
.chip.p2{background:#ff9e3d;color:#3a2400}
.chip.p3{background:#22242c;color:#c9cdd6}
.k-bug{background:rgba(255,61,110,.14);color:#ff6f92}
.k-feature{background:rgba(46,230,168,.14);color:#2ee6a8}
.k-release{background:rgba(34,211,238,.14);color:#22d3ee}
.text{font-size:20px;line-height:1.45}
.owner{color:var(--muted);font-size:15px;margin-top:4px}
.note{margin-top:8px;border-radius:12px;background:#101116;border:1px solid #1e1f26}
.note summary{cursor:pointer;list-style:none;padding:9px 12px;font-size:14px;font-weight:700;
letter-spacing:.06em;text-transform:uppercase;color:#8e93a0}
.note summary::-webkit-details-marker{display:none}
.note summary:before{content:'▸ ';color:#22d3ee}
.note[open] summary:before{content:'▾ '}
.note div{padding:0 12px 11px;color:#b9bec9;font-size:15px}
.tick{border:0;background:#1b1c23;color:#f5f5f7;font-weight:700;font-size:16px;
border-radius:999px;padding:12px 20px;cursor:pointer}
.tick:hover{background:#2ee6a8;color:#062b1e}
.acts{display:flex;flex-direction:column;gap:8px;flex:0 0 auto}
.go{border:0;background:linear-gradient(135deg,#22d3ee,#2ee6a8);color:#04231c;
font-weight:800;font-size:16px;border-radius:999px;padding:12px 20px;cursor:pointer}
.go:hover{filter:brightness(1.12)}
.sent{margin-top:6px;color:#2ee6a8;font-size:14px;font-weight:700}
.go.sentbtn{background:#12351f;color:#2ee6a8}
.row.done{opacity:0;transition:opacity .5s}
.row.done{opacity:.35;text-decoration:line-through}
.empty{max-width:980px;margin:40px auto;text-align:center;color:var(--muted)}
@media(max-width:560px){body{padding:16px 14px 60px}h1{font-size:30px}.text{font-size:18px}}
</style></head><body>
<header>
<h1>Ammaniel — to-do</h1>
<div class="sub">Tap <b>done</b> on a line and it moves to the finished list by itself. <b id="open-count">__OPEN__</b> open.</div>
<div class="legend">
<span><span class="dot" style="background:#ff3d6e"></span>P1 first</span>
<span><span class="dot" style="background:#ff9e3d"></span>P2 next</span>
<span><span class="dot" style="background:#9aa3b2"></span>P3 when there is room</span>
<span><span class="dot" style="background:#2ee6a8"></span>done</span>
</div>
</header>
<div class="topbar">
<button onclick="setAll(true)">open all</button>
<button onclick="setAll(false)">close all</button>
</div>
<main>__CARDS__</main>
__EMPTY__
<script>
function store(proj){ return 'todo-open:' + proj; }
function setAll(open){
  document.querySelectorAll('details.card').forEach(d => {
    d.open = open;
    localStorage.setItem(store(d.dataset.proj), open ? '1' : '0');
  });
}
document.querySelectorAll('details.card').forEach(d => {
  const saved = localStorage.getItem(store(d.dataset.proj));
  if (saved !== null) d.open = saved === '1';
  d.addEventListener('toggle', () => localStorage.setItem(store(d.dataset.proj), d.open ? '1' : '0'));
});
const ORDER = ['P1','P2','P3'];
async function post(url, body, ms){
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms || 6000);
  try {
    return await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify(body), signal: c.signal, cache:'no-store'});
  } finally { clearTimeout(t); }
}
async function cyclePrio(num, el){
  const cur = el.textContent.trim();
  const next = ORDER[(ORDER.indexOf(cur)+1) % 3];
  const before = el.textContent;
  el.textContent = next;
  el.className = el.className.replace(/p[123]/g,'').trim() + ' ' + next.toLowerCase();
  try {
    const r = await post('/prio', {num, prio: next});
    if(!r.ok) throw new Error('bad');
  } catch(e) {
    el.textContent = before;
    el.className = el.className.replace(/p[123]/g,'').trim() + ' ' + before.toLowerCase();
    alert('The priority did not save. Tap it again.');
  }
}
async function sendItem(num, el){
  el.disabled = true; el.textContent = '…';
  try {
    const r = await post('/send', {num});
    if(!r.ok) throw new Error('bad');
    el.textContent = '✓ sent';
    el.classList.add('sentbtn');
    const row = el.closest('.row');
    if(row && !row.querySelector('.sent')){
      const d = document.createElement('div');
      d.className = 'sent';
      d.textContent = '🟢 sent — heading to its Bot';
      row.querySelector('.body').appendChild(d);
    }
  } catch(e) {
    el.disabled = false; el.textContent = 'go';
    alert('That did not send. Tap go again.');
  }
}
async function tick(num, el){
  const row = el.closest('.row');
  el.disabled = true; el.textContent = '…';
  try {
    const r = await post('/tick', {num});
    if(!r.ok) throw new Error('bad');
    row.classList.add('done');
    el.textContent = '✓ done';
    setTimeout(() => { row.remove(); const open = document.querySelectorAll('.row').length;
      const c = document.getElementById('open-count'); if(c) c.textContent = open; }, 700);
  } catch(e) {
    el.disabled = false; el.textContent = 'done';
    alert('That did not save. Tap done again.');
  }
}
</script>
</body></html>""".replace("__OPEN__", str(len(items))) \
      .replace("__CARDS__", "".join(cards)) \
      .replace("__EMPTY__", "" if items else '<div class="empty">Nothing open. Every item is done.</div>')


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.0"
    timeout = 15

    def _send(self, code, body, ctype="text/html; charset=utf-8"):
        data = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(data)
            self.wfile.flush()
        except Exception:
            pass

    def do_GET(self):
        if self.path in ("/", "/index.html"):
            self._send(200, page())
        else:
            self._send(404, "not found", "text/plain")

    def do_POST(self):
        if self.path == "/prio":
            n = int(self.headers.get("Content-Length") or 0)
            body = json.loads(self.rfile.read(n) or b"{}")
            ok = set_prio(str(body.get("num", "")).strip(), str(body.get("prio", "")).strip())
            self._send(200 if ok else 404, json.dumps({"ok": ok}), "application/json")
            return
        if self.path == "/send":
            n = int(self.headers.get("Content-Length") or 0)
            body = json.loads(self.rfile.read(n) or b"{}")
            rec = send(str(body.get("num", "")).strip())
            self._send(200 if rec else 404, json.dumps({"ok": bool(rec), "item": rec}), "application/json")
            return
        if self.path != "/tick":
            self._send(404, "not found", "text/plain")
            return
        n = int(self.headers.get("Content-Length") or 0)
        body = json.loads(self.rfile.read(n) or b"{}")
        ok = tick(str(body.get("num", "")).strip())
        self._send(200 if ok else 404, json.dumps({"ok": ok}), "application/json")

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    print("to-do page on http://127.0.0.1:%d" % PORT, flush=True)
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    srv.daemon_threads = True
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
