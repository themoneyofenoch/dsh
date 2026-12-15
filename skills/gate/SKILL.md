---
name: gate
description: "Use the shared Gate before any push, build, deploy or store send: run it, read the queue, take the top item, prove the fix red-then-green"
trigger: use the gate
---

# The Gate

Repo `github:themoneyofenoch/gate` (public). One tool that tries an app's buttons and rules on the live seam, prints one verdict, and refuses a red ship. It never fixes, deploys, submits or spends.

Rule 26: before any push, deploy, build or store send, run the gate and quote its verdict. And the first thing a Bot does when it starts work on an app is take the top line of that app's `gate/QUEUE.md` — it does not wait to be told which fault to fix.

## Install (once per app)

1. `pnpm add -D github:themoneyofenoch/gate` — the app then holds the tool at `node_modules/gate/` with the `gate` and `gate-page` commands. Or copy `src/`, `checks/`, `lists/` and `gate.config.example.json` into the app as `gate/`, or add the repo as a submodule at `gate/`.
2. `cp gate.config.example.json gate.config.json` at the app root and fill it in:
   - `app` — the app's name.
   - `checkDir` — `gate/checks`.
   - `lists` — `actions`, `rules`, `systems` (a copy in `gate/lists/`, `lists/` or beside the config is found either way).
   - `reportDir` — `gate/.runs`. That folder is throwaway; `proofs.json` and the queue sit beside it and are committed.
   - `page` — `gate/gate.html`.
   - `coverageAllow` — `gate/coverage-allow.json`, the screens known to be uncatalogued (shape in `coverage-allow.example.json`).
   - `apiBase` — the live seam. `memberMint` — in plain words, how a check mints a throwaway member.
   - optional `scan` — the source folders lint walks for controls (default `src`).
3. Write one check per family in `gate/checks/`, copied from `checks/example.mjs`.
4. Run the gate, write the page, install the push hook.

## The three lists

`gate/lists/actions.json` — every control a member can touch: `{id, name, where, calls, enforced, proven, face, verdict}`.
`gate/lists/rules.json` — every "if this, then that" the server enforces: `{id, route, status, error, line, check, face}`. `route` is required.
`gate/lists/systems.json` — the rules nobody taps: `{id, name, rule, check, face, verdict}`.

Ten faces, exact names: `action` (what she taps), `reaction` (what must come back), `system` (what runs alone), `saving` (what survives), `permission` (who may), `time` (what time changes), `money` (what is charged), `words` (what it says back), `look` (how it looks), `speed` (how fast).

Three verdicts: `REAL`, `FAKE`, `UNTESTED`. A `FAKE` row must carry `expected` — what should be true instead — and lint refuses one without it.

Every row comes from the code or from the screen. Nothing is guessed into the lists.

## The commands

Run from the app root. If the tool is installed under `node_modules/gate/`, the same paths start `node_modules/gate/src/…`; from inside the tool's own folder, drop the `gate/` prefix.

- `node gate/src/runner.mjs` — every check, one at a time, then the verdict. `node gate/src/runner.mjs money` runs only checks whose file name contains `money`; `--list` says what would run.
- `node gate/src/lint.mjs` (`--json` for a machine) — the lists and the app's screens.
- `node gate/src/queue.mjs` rebuilds `gate/queue.json` and `gate/QUEUE.md`; `node gate/src/queue.mjs top` prints the one item to take first; `--json` for a machine.
- `node gate/src/page.mjs` writes `gate/gate.html`.
- `node gate/src/hook.mjs install` (or `status`, `remove`) — the pre-push hook.

Exit codes are the point: red exits non-zero, so a push, build or store send can be refused on it.

## What the runner does

Sequential, one check at a time — checks mint sessions and write rows, and two at once fight. A check is red when it exits non-zero **or** prints a `❌` or `RED` line. The runner always names the reason.

It writes `gate/.runs/last-run.json` plus a stamped copy, folds every verdict into `gate/proofs.json`, and writes the queue at the end of every run — so the queue always matches the last run.

A filtered run **merges** into `last-run.json` by file: the checks it did not run keep their own date and verdict. A full run **replaces** it.

If the app has `tsx` in `node_modules`, the runner uses it, so a check may import the app's own `.ts` modules.

## What a check looks like

```js
import { say } from '../src/say.mjs'   // the tool's own src/say.mjs
say(ok, 'block ends the pair for both', '403 blocked and chat gone', status + ' ' + gone)
```

Green: `✅ block ends the pair for both`.
Red: `❌ block ends the pair for both — expected 403 blocked and chat gone, got 201 chat still there`.

The red line must keep that exact shape — `❌ <rule> — expected <x>, got <y>` — because the queue copies it word for word. A red line that only says what happened is noise, and the runner nudges it.

Every check: live seam only, throwaway members only, delete every row you write and say how many, one line per rule, exit non-zero when one is red. `cannot trigger` is never green.

## The queue is the to-do list

`node gate/src/queue.mjs top`, or the top line of `gate/QUEUE.md`, is the work. One item per red line and one per dead row:

```
1. <rule> — expected <x>, got <y>
   check <file> · rows <id, id>
   prove: <the one command to run>
   since 2026-12-13 · red in 4 run(s)
```

Priority: 1 when a row that claims `REAL` rides on it, 2 when any row does, 3 when nothing names the check. A `FAKE` row is queued first, with the target from its own `expected` and the check file to write — that check must fail before the fix.

An item leaves only when its check is green again. It remembers the day it first went red and how many runs it has stayed red.

## What counts as proof

`gate/proofs.json` holds, per check, its first red, the first green after that red, and its last verdict. It sits beside `.runs` so it is committed and survives a fresh clone. If it is missing it is rebuilt from the stamped runs on disk; a check file that is gone loses its proof.

- `REAL` = green in the last run **and** the check has been seen red once in `proofs.json`.
- Green today but never seen red is 🟡 "never tried". It proves nothing.
- A later red does not erase the proof, but the page refuses `REAL` while the last run is red.
- A filled box in a list can never make a row real. Only a run the tool saved does.

## The four marks

🔴 broken — a button, rule or system that does not do what it says.
📣 the gate just ran.
✅ ✅ ✅ ✅ proved — seen red once, then green.
🟡 never tried.

## Lint, and the screen scan

`node gate/src/lint.mjs` refuses: a row with no id, a duplicate id, a face outside the ten, a verdict that is not `REAL` / `FAKE` / `UNTESTED`, a `check` naming a file that is not there, a `FAKE` row with no `expected`, a `rules` row with no `route`, and a row that says `REAL` while its check has no proof.

It also walks the source (`scan`, default `src`) for controls — `onClick`, `onPress`, `<button`, `<Pressable` in `.tsx` / `.jsx` files — and fails a file that has controls and no row naming it in a list's `where`. Screens already known to be uncatalogued go in `gate/coverage-allow.json` under `known`; they are counted in the verdict (`69 known screen(s) still uncovered`) and never fail the lint. A new screen must be named.

## The page

`node gate/src/page.mjs` writes `gate/gate.html` from the three lists, the last run, the proofs and the queue: search, verdict filters, the ten faces, tabs for buttons / to do / done, a ⟳ refresh button that bypasses the browser cache, and a "built <date>" stamp. Each row carries its evidence — `seen red 2026-12-13, green since 2026-12-13` or `green today, never seen red`.

Rebuild it at the end of every change. Never report a stale page.

## Refuse the push

`node gate/src/hook.mjs install` writes `.git/hooks/pre-push`, which runs the gate from the repo root and stops a push while anything is red. `status` says whether it is there; `remove` takes it out. It never touches another hook that was already there. `GATE_SKIP=1 git push` skips it once, out loud.

## The job, in order

1. `node gate/src/queue.mjs top` — take the top line.
2. Open the app in Ammaniel's sidebar first.
3. Write the plan in the app's `SESSION.md`: item, expected, check, where, prove.
4. Make the expected true. One item at a time. A risky fix starts on a branch named for the job; a small fix goes on `main`.
5. Run that one check until it is green, then the whole gate.
6. Leave `node gate/src/lint.mjs` green and rebuild the page.
7. Report the before line and the after line. Watched, not inferred — if it was not watched, say `not checked` and leave the row 🟡.
8. A fail that needs a person goes on the app's to-do page in the same turn (rule 19).
