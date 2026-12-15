# SESSION — current
- 2026-12-04 15:35: Photo days (Photo Days Bot, first live test): rebuilt 3 events per day for Fri 4 / Sat 5 / Sun 6, Saturday flagged for severe storms; live 200, tabs Today · Fri 04 Dec / Tomorrow · Sat 05 Dec / Sun 06 Dec; Telegram sent. Builder backup /tmp/photo-days-build-20261204-prephoto.py.
- 2026-12-04 12:05: KALKIDAN App room drew "The group replies could not be shown". Content read fine by Hintza copy (34 msgs, last from Kalkidan asking about a TestFlight step). No log line names the cause; one unrelated session log is corrupt (session-5bf046d9, 12 MB, seq gap). Kalkidan session files backed up to /Users/nakfaai/backups/dsbot-sessions-20261204 (42 MB). Ammaniel chose a NEW SESSION for the room, no quit, no repair.
- Updated: 2026-12-05 07:15
- Morning job 2026-12-05: refresh closed the old test item (hintza 0 open, his list 1 open: Orominia Xcode step); photo page rebuilt for Sat 5 / Sun 6 / Mon 7 (parade today, Farmers Market Santa photos tomorrow); /tmp image cache was empty so only 4 cards carry a picture; four pages 200; Telegram sent. Builder backup /tmp/photo-days-build-20261205.py.
- Updated: 2026-12-04 07:05 (America/Chicago) · Bot: Hintza copy (morning job ran)
- Morning job 2026-12-04: refresh 0 new (1 open each list); photo days rebuilt for Fri 4 / Sat 5 / Sun 6 (Village Holiday Market Fri, Breakfast with Santa + parade Sat, Farmers Market Santa photos Sun); where to add 17 open; four pages 200; Telegram sent. Builder backup /tmp/photo-days-build-20261204.py.
- 2026-12-03 10:16: watcher com.ammaniel.todocheck StartInterval 300 -> 60 (Ammaniel said 'ok a'), plist backed up /Users/nakfaai/backups/launchagents/com.ammaniel.todocheck.plist.2026-12-03-300; pending.json stamps 10:17 and 10:18 prove the minute. Added /Users/nakfaai/scripts/todo-look (0.9 s read, no tokens).
- Photo days 2026-12-03 10:05: Ammaniel said events and picks were not changing. Rebuilt with fresh events each day (Deck the District Thu, Village Holiday Market Fri, Dallas Holiday Parade + Breakfast with Santa Sat) and a per-day pick box. Live checked.
- Morning job 2026-12-03: ran; photo-days data was a day stale, so I moved DAYS to real dates (builder now computes Today/Tomorrow/weekday labels itself and the picks line gets the weekday too). Backup of the old builder: /tmp/photo-days-build-20261203.py. Deployed; four pages 200; Telegram sent. Marked "test reply hi on telegram" done.
- Status: The four phone pages are finished, tested live, and deployed; nothing is open on them.
- Done:
  - Both to-do lists rebuilt: white cards, soft grey borders, pill buttons, no green.
  - Add is now a popup with a "Where to add it?" picker; a new job shows at once with working Done / Do it / Send buttons.
  - One command does everything: `python3 /Users/nakfaai/Developer/projects/todo-page/refresh.py` (sync → build both lists + done page → deploy → tidy markers).
  - Bugs fixed and proven in Safari: add not showing; Done presses thrown away by a stale write; old jobs returning (read URL was built as `?pageSize=100?key=…`); sent jobs resurrecting; the same job added twice; the phone serving a cached page (no-cache headers added in builds/firebase.json).
  - The 7 AM job now runs refresh.py as STEP A instead of the old manual sequence.
  - The done page shows readable words (no line-through) and a green "Put back on the list" on every job; pressing it returns the job open with edited words.
  - Mac heat: closed the two YouTube tabs and quit Adobe Creative Cloud Helper on his word. Safari's 123% page and Adobe's 69% are gone.
- In flight: nothing half-done. This chat is still part 14 (~640 messages), which is why DeepSeek Harness sits at ~150% CPU and the Mac stays warm.
- Next: let the 5-minute watcher (launchd `com.ammaniel.todocheck` → todo-page/check.py) also run refresh.py, so a press becomes permanent within 5 minutes with no Bot turn and no tokens.
- Blocked: His word for the watcher change. Also waiting on him: Netbrew 1.0.4 release press; app-room question cards unread 16–47 days (Pixwee 35d, Go Live 45d, Health 45d, publisher king ezana 47d, Monarchy 47d).

## Today's to-do page facts
- Pages: /photo-days · /todo (Hintza) · /todo-a (Amman) · /done · /wheretoadd on builds.nakfaai.com.
- Files: /Users/nakfaai/Developer/projects/todo-page/{build.py, build_done.py, sync.py, refresh.py, check.py}, data/{todo.json,todo-a.json,pending.json}, deployed from /Users/nakfaai/Developer/projects/builds/public.
- Firestore project netbrew-b3fdc, collections: todo_new (jobs), todo_done (Done/Send markers), todo_do (Do it), todo_restore (Put back).
- A job's id is its Firestore document id, so its buttons work before any rebuild.
- Markers stay until a rebuild drops the row; refresh.py prunes them after the deploy.
