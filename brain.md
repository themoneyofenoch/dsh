# brain.md — how the four-app system thinks

The model behind the store work. State lives in `PIPELINE.md`, movement in `apps-log.md`,
rules in `AGENTS.md`, memory in team memory. This file is the thinking: the loop, the
gate, and the line that does not move.

## The loop, one pass

1. **Read** — `~/.dsh/bin/apps-status`: Apple, Google Play, Xcode Cloud, the four folders.
2. **Judge** — red blocks the store; amber is one thing short; the rest is in place.
3. **Log** — same command appends one line to `~/.dsh/state/apps-log.md` with `fixed …` / `new …`.
4. **Page** — same command rewrites `/Users/nakfaai/output/apps/status.html` from the JSON.
5. **Report** — six lines, one action for Ammaniel, the page path last.
6. **Twice a day** — 09:00 and 20:00 America/Chicago, one command each.

Nobody redraws the page by hand, and no report is written from memory.

## The machine

- `~/.dsh/bin/apps-status` — the only command: read, log, page, gates, writes through `storeship`.
- `~/.dsh/state/apps-status.json` — the read, per app, timestamped.
- `~/.dsh/state/apps-log.md` — what moved, one line per run, never rewritten.
- `~/.dsh/state/apps-gates.json` — Ammaniel's yes on one exact number, with its time.
- `/Users/nakfaai/output/apps/status.html` — the one page he opens.
- `/Users/nakfaai/output/apps/PIPELINE.md` — the definition of ready and the dated log.

## Division, held

- App Bots (Kalkidan, Pixwee, netbrew, GeezEsay) code and make the artwork; each pushes its own repo.
- Go Live does the live presses. Tester and Tester 2 run the app on device.
- App Manager owns the store side: App Store Connect, Play Console, the page, the twice-daily read.
- Marketing Geezeasy owns social.

## Three hard stops — in the file, not in anyone's memory

1. `version` — a version or build number moves only when the exact number is in the gates file.
2. `submit` — never from this tool; Submit stays Ammaniel's click.
3. `spend` — no money-moving path exists.

Uploads are a fourth gate kept by me: nothing goes to Apple or Play without his yes in that message.

## What we took from the Qwen "Productivity Engine" page (2026-10-20)

- **If it is not written down, it does not exist** → the page is generated from the data, not drawn.
- **Report the change, not only the state** → the run log with `fixed` and `new` per app.
- **One sentence per release** → the same field both stores call "What's New". Not built yet.
- **Skip:** the dark theme, P0/P1 labels, the weekly triage ritual, PR review theatre. A Bot reads
  every app in one command; none of it fixes a red.

## The line that does not move

- Checked or silent: every number comes from the API, the file or the folder, or the line says "not checked".
- Submit is his click. Uploads and version numbers wait for his yes on that exact thing.
- Short answers, plain words, the one next action last.

## Still missing from the machine

- A release note per version ("What's New") carried into Play notes and App Store text — each app Bot writes it, the command should carry it.
- Branch-per-change — **now a rule** in `~/.dsh/AGENTS.md` (2026-10-21): app code on a branch, one merge
  into `main` when it works, docs and config lines straight to `main`. Measured before writing it: git
  output is 8,833 tokens of 12.6B, 0.002% — a branch is free in tokens and keeps `main` runnable.
  One-line pull requests in the four repos stay each app Bot's own work.
- Tester names and emails — he has not given them.
- Play content rating and data safety — not readable by any API, Play Console only.

## What we did to cut the DeepSeek bill (2026-10-21)

The bill was $103.44 on the account panel. Measured split of the $103.89 base, over 66,441 steps:
re-reading the chat back to the model $42.50 (41%), new text coming in $33.28 (32%), the Bot's own
words out $28.10 (27%). One read token is cheap; the volume is what costs.

**1. A lower part cut line.** `checkRatio: 0.269` at line 67 of
`/Users/nakfaai/.dsh/profiles/desktop/cordis.patch.yml`, which gives
`(1,000,000 − 256,000) × 0.269 = 200,136`. He named 200,000 himself. Live since the 00:30 restart
on 2026-10-21. Measured at every line, same 66,441 requests: 595,200 → $118.18 · 250,000 → $106.20 ·
**200,000 → $102.67** · 150,000 → $98.09. So about $15.51 off, 13%. An 80,352 line sits under the
82–86K fixed floor, so it cannot work on its own.

**2. The context plugin now counts the real window.** `/Users/nakfaai/.config/billion-context/billion-context.json`:
`compress.modelContextLimit: 256000` (it was counting 1,000,000 and waiting for 750,000, so it never
folded), `autoUpdate: false`, `compress.ccr.enabled: true` (a tool result of 4,000 tokens or more
becomes a short placeholder, full text kept on disk and fetched only when needed). Loads at the next
app start; `acp_status` then shows the real bytes saved on its STORE line.

**3. Shorter Bot replies and off-peak work.** Rule lines in `~/.dsh/AGENTS.md`: prose near 250 tokens a
step, the long part goes to a file; builds, batch runs and research start 11 PM–1 AM, after 5 AM, or at
the weekend. Measured before the change: $14.93 of the $104 base fell in double-price hours — $10.85 at
1–5 AM (Bot runs), $8.73 at 8–11 PM (his own chat).

**Still on the table:** the google-play tool server — 150 tools, about 18,000 tokens in every request,
about $3.6; the 82–86K fixed floor (`AGENTS.md` 30,070 chars, `MEMORY.md` 15,313); 556 MB of old
sessions with garbage collection off (disk only).

**The rule we keep:** never claim a saving without the measured number. Two earlier claims were wrong
and were corrected out loud — "a third off each step" (really 3%), and "the plugin saves money" (it
does not; it fixes when folding happens).
