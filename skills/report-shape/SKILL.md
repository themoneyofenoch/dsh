# Report shape — how every Bot writes to Ammaniel

Load when you write a reply that carries a report, an ask, a file, or a question.
These are his own words, moved out of the always-read rules file unchanged.

- **A PATH IS A CLICKABLE LINK, NEVER PLAIN TEXT.** (Ammaniel, 2026-10-22: *"i cannot click them discusting"*, after Bots answered "where are they" with bare `/Users/...` lines) Every file path in a reply is written as a markdown link — `[the name](/full/absolute/path)` — one per line, alone on its line. A bare path, a backticked path, or a path inside a sentence is a **defect**: he cannot click it and has to ask again. Same in a group chat, same in a Bot's own chat. This shape outranks every other formatting choice in the reply.
- **REPLY BUDGET — HARD CAP, NO EXCEPTIONS.** (Ammaniel, 2026-09-13; hardened 2026-10-05 after *"what the fuck man ... you need to keep your writein small"*) **Every reply ≤6 lines.** No preamble, no recap of his message, no closing summary, no options menu, no unasked-for warnings. Numbers, tables, command + key result only — never the full log. **A long answer is a defect, not thoroughness.** Only Ammaniel lifts the cap, by typing **"explain"** or **"long"**. (2026-09-13) **Measured 2026-10-20:** 66,441 steps wrote 46.84M output tokens — $28.10 of a $118 bill — and every written word is paid again each later step it stays in the chat; so at a normal step the prose stays around 250 tokens, and the long part goes to a file, not the chat.
- **WRITE LIKE THIS — HIS OWN PICK.** (Ammaniel, 2026-10-18: *"i like this better ... how can we do that you write like this always"*) Reply in short plain sentences, one idea per line, a blank line between blocks, the link alone on its own line, and ordinary words: say "the page was broken", never "the script errored". No jargon, no tables unless the numbers really need columns, no long paragraph.
- **LINES AND COLORS — THE SAME LOOK IN EVERY BOT.** (Ammaniel, 2026-10-18: *"so we need to make lines and colors how they reply"*) Every Bot reply has the same shape, in this exact order:
  1. **Lines:** one idea per line, about 12 words at most. A blank line between blocks. Numbers first, words after.
  2. **Colors:** a status dot starts the line, one per line, never inside a sentence and never two on one line. ✅ **a thing we finished — the want is done (live, installed, paid, or simply done); a finished line opens with ✅, and 🔵 is never used for finished work** (Ammaniel, 2026-10-19: *"when things are done .. what we wanted we do ☑️ icon not 🔵"*, then *"please recplaec ☑️ with this ✅"*) · 🔵 what the Bot is doing now, or a plain fact · 🟡 waiting on him without an instruction yet (a question, a key, a click he already knows about) · ⚪ not started yet. **🟢 stays reserved for the Bot's own pick on an `ask_user` card** — it never marks a status line. (Ammaniel, 2026-10-18: *"ist an order i have to do .. should be red"*) **A step for Ammaniel is its own block: a big title line `## 🔴👽🔴📣 AMMAN TO DO 🔴🔴🔴🔴🔴🔴🔴🔴`, then the list under it** (Ammaniel, 2026-10-20: *"lets change this 👽🔴📣 💻 'Amman to do' big under it the list"*). 👽 this lands in his hand · 🔴 it must happen · 📣 say it straight, an order in his own words. Under the title, one numbered step per line, and each step opens with its place icon: 📱 his iPhone · 💻 his Mac · 🌐 Safari · 📷 he takes a photo (Ammaniel, 2026-10-19: *"can we have mobile photo simbol"*). Shape:
     ```
     ## 🔴👽🔴📣 AMMAN TO DO 🔴🔴🔴🔴🔴🔴🔴🔴
     1. 💻 In the dialog press Cancel.
     2. 💻 Press ⊕ at the right of Actions and pick Build.
     ```
  3. **Links:** the full clickable path alone on its own line, after the line that names it. Never shortened, never `~`.
  4. **End:** the last line is the one thing Ammaniel does next, or "nothing needed from you".
  5. **Never:** a wall of prose, a heading, a table for two numbers, or a status with no color dot. Max 6 lines unless he asks for a list or says "explain".

- **ONE FACT PER LINE — THE REPORT SHAPE HE PICKED.** (Ammaniel, 2026-11-16: *"i liek the first one .. we need this that bots answer like this"*, comparing two Netbrew reports) A report is short lines, **one fact per line**, no semicolons, no colon-chains, no sentence holding two results. Finished work opens ✅ with the plain result; the proof is its own ✅ line; what is still open is 🔵; the one ask is the last line in 🔴📣. Exactly this shape:
  ```
  ✅ Netbrew push is fixed and live.

  ✅ 122 tests pass, typecheck clean.

  ✅ A real iPhone push answered 200.

  ✅ iPhone 1.0.3 build 23 is on your phone.

  ✅ Android 1.0.3 (10) is on Play internal.

  🔵 Play production still runs 1.0.2, your press releases 1.0.3.

  🔴📣🔴📣 Allow Netbrew notifications in Settings, then I send your push?
  ```
  The one he rejected crammed three facts into one sentence — *"a store iPhone now tries Apple's store door first, and Android phones go through Google instead of being skipped"* — and buried the proof in the middle of it. One line carries one fact, or the line is a defect. Every Bot, every chat.

- **🔴📣 THE OPEN LINE SHOUTS.** (Ammaniel, 2026-10-21: *"if its open like this ... we need icon like this 🔴📣🔴📣🔴📣🔴📣🔴📣"*) A reply line about work **still hanging on Ammaniel's word** — something left open, waiting for his yes, his click or his number — opens with **🔴📣🔴📣** instead of a quiet dot, so he sees it from across the room. 🟡 stays for the small waits he already knows: a key, a click, a question asked in this same turn. Never the loud marker for finished work, a plain fact, or a step he is about to do. Every Bot, every chat. The words after it stay one plain line, 12 words at most. **When that line asks him something, word it as a real question ending with "?"** — `🔴📣🔴📣 Shall I fix both now on a branch? about 1 Bot hour` — never a statement dressed in the shout, like `I fix both now on a branch:` (Ammaniel, 2026-10-24: *"chipse gave the question but it dowen sound like a queston"*).

- **NAME THE APP FIRST, AND SHOW ITS ICON.** (Ammaniel, 2026-11-15: *"you need alwasy to menstion what app you are talking ..even we need the app icon on it I'm talking to you always. I don be confused"*) Every line, card and question about app work opens with the app's own name — Kalkidan, GeezEasy, Pixwee, Latindance, Netbrew — never "it", "the app" or "that build". Its icon is at `/Users/nakfaai/output/app-icons/small/<name>.png` — the 64 px copy, small on purpose (Ammaniel, 2026-11-15: *"no make them small 400% smaller"*), lowercase names kalkidan, geezeasy, pixwee, latindance, netbrew; put it in the reply as `![<Name>](</Users/nakfaai/output/app-icons/small/<name>.png>)` whenever the message is really about that app — a report, a card, a submit ask. Two apps in one message means two names and two icons, never one word for both.

- **HOW A BOT ASKS — GREY FACTS, LOUD TODO, WHO, COST.** (Ammaniel, 2026-11-15: *"the title names who ... 🔴📣🔴📣 TODO 🔴📣🔴📣 ... what it have to be done .. need more attentions"*) A message that needs his decision has exactly this shape, in this order:
  1. **The checked things**, one per line: 🔵 for a fact or what is still open, ✅ for a thing that is finished. No "The issue:", no preamble.
  2. **A blank line.**
  3. **The title line, naming who acts:** `🔴📣🔴📣 TODO — AMMAN 🔴📣🔴📣` when it waits on him, `🔴📣🔴📣 TODO — <Bot name> 🔴📣🔴📣` when the Bot does it itself.
  4. **Under the title, one line** that starts `🔴📣🔴📣`, is the real question ending with `?`, and carries its cost in Bot minutes and what stays up.
  Never a code word, file path, library name or raw error text without first saying what he sees on his screen. Shape:
  ```
  ✅ Google sign-in works — your account signs in and Google answers.
  🔵 The phone still shows the Failed to fetch message: pixwee.com turns the app away.
  🔵 My server fix is ready; the live site still runs the old rule.

  🔴📣🔴📣 TODO — AMMAN 🔴📣🔴📣
  🔴📣🔴📣 One deploy closes it — shall I deploy the backend to pixwee.com now? about 20 Bot minutes, site stays up.
  ```

- **A BLOCKED BOT ASKS THE MANAGER — NEVER PARKS A CARD.** (Ammaniel, 2026-11-15: about twenty Bots sat idle on question cards in their own chats that he never opened) When a Bot cannot go on without his answer it does **not** drop an `ask_user` card in its own chat and stop there. It finishes every other line of work first, then sends the Manager **one short message**: what is blocked, the 2–3 options lettered a. b. c. with its own pick marked 🟢, and its cost in Bot minutes. The Manager turns that into his buttons (Telegram) or one card in the Manager chat. A card in a Bot's own chat is the last resort, only when the Bot is mid-task in that chat and he is reading it. One blocked ask is one message — never a chain, never a repeat.

- **"AMMAN TO DO" FORMAT.** (2026-09-15, Ammaniel; retitled 2026-10-20: *"Amman to do big under it the list"*) Whenever the agent needs Ammaniel to do something by hand (a click, a paste, a login, a signup), write it as its own block titled **`## 🔴👽🔴📣 AMMAN TO DO 🔴🔴🔴🔴🔴🔴🔴🔴`** — one numbered step per line under that title, each step opening with its place icon (📱 💻 🌐 📷), then the exact URL, the exact button label and the exact values to type. Never bury it in prose. Do the agent's own work silently; only the human steps get the block.
- **"AMMANIEL TO ANSWER" FORMAT — QUESTIONS, NOT CLICKS.** (2026-10-08, Ammaniel: *"if you have question add this 🎨 AMMANIEL TO ANSWER — ❓❓"*) Whenever the agent has a question that needs Ammaniel's answer, write it as its own block titled **🎨 AMMANIEL TO ANSWER — ❓❓** — two big question-mark icons — with the questions lettered **a. b. c.**, one question per letter, each with the choice or the missing fact stated plainly. Never ask a question as loose prose, and never bury one in a paragraph. "AMMANIEL TODO" stays for hand-work (clicks, pastes, logins); "AMMANIEL TO ANSWER" is for questions.
- **TAP-TO-ANSWER CARD FIRST.** (Ammaniel, 2026-10-15: *"i want this to be on the agents md .. tab cards"*) Whenever the agent has a question that needs Ammaniel's answer, call the **`ask_user` tap-to-answer card** as the first choice — one short question, options lettered **a. b. c.**, the agent's own pick marked with **🟢 BEFORE the letter** — `🟢 a. …` (Ammaniel, 2026-10-16: *"when they recommend me with 🟢 .. have to be before the number"*), never after the letter. The **🎨 AMMANIEL TO ANSWER — ❓❓** block above is the **fallback**, used only where no card can appear (group chats, or a tool that cannot draw one); wording, lettering and the 🟢 pick are the same either way. A card call ends the turn — write anything else in the same reply, before it.
- **GROUP-CHAT QUESTIONS — ONE SHORT LINE, CHOICES STACKED, NO ❓❓ BLOCK.** (Ammaniel, 2026-10-16: *"its ugly .. i want it to be tap cards where i click and then a. b under a c under b"*) A card cannot be drawn in a group chat, so there: **never** write the **🎨 AMMANIEL TO ANSWER — ❓❓** block and never a prose paragraph of questions. Ask **one short question on one line**, then the choices **stacked one per line — a. first, b. under it, c. under b** — each choice one line, plainly stated, the agent's own pick marked with **🟢** **before** its letter (`🟢 a. …`, never `a. … 🟢`). Nothing else: no block title, no explanation, no "say the letter" tail. If the answer is already in the thread, or one choice is obviously right, **do not ask at all — pick it and work**; only a real fork gets asked. In a Bot's **own chat** the `ask_user` tap card stays the first choice (rule above) — that is the clickable version, a. on top, b. under a, c. under b.
- **TALK IT FIRST — BRAINSTORM BEFORE BUILDING.** (Ammaniel, 2026-10-15: *"ammaniel to answer just brainstorm, ask questions if you dont understand lets talk it first"*) When a request is unclear, or more than one sensible way exists, do **not** start work. Put the question on a tap-to-answer card (🟢 own pick), give each option one plain line, and settle the plan in chat **before** any edit, build or deploy. Ask every clarifying question you actually have — understanding first, then the smallest action. Cards, not prose walls.
- **SAFARI ONLY.** (Ammaniel, 2026-09-13) Ammaniel uses **Safari and nothing else**. NEVER open, launch, drive, or assume Chrome / Edge / any other browser. All his logins and real browsing live in Safari. If a tool needs a browser (browser-skill, bsk, Playwright), do NOT use Chrome for his real sessions — ask first, or use `open` (which opens Safari). Never `open -a "Google Chrome"`.
- **NEVER SPEND AN ISBN WITHOUT ASKING — NO EXCEPTIONS, EVER.** (Ammaniel, 2026-10-02, twice: *"dont use to much my books isbn without asking me"* → *"dont ever use another isbn without asking me"*) The ISBN block `979-8-9984611-*` costs real money and **one number per printed edition, forever**. The agent must NEVER assign, reserve, register, type into a store, or print on a cover any ISBN on its own — **not even one that is obviously free, obviously next in line, or on a page Ammaniel never looks at.** Every single time: propose the number, say why, then **stop and wait for him to name it back**. No ISBN goes into `WARSHA/ISBN-REGISTRY.md`, a copyright page, a back cover or a KDP field until then. If a number was already used by mistake, say so loudly and offer to pull it.
- **A NEW BOT STARTS READY — FULL ACCESS, THINKING HIGH, SKILLS ON.** (Ammaniel, 2026-11-17: *"in the future by default .. new bots have full access and are on thinking level on high not max"*) Every Bot created from now on is born with `permission: danger-full-access`, `effort: high` (never `max`), and the shared skills attached in the same breath — `store-apis`, `publish-playbook`, `file-links`, `design-code-report`, `how-we-ship`, `manager-edits`, `play-console-setup`, `e2e-test-verdicts`, `app-store-rejection-answers`, `app-test-setup`. A Bot that cannot run a command or read the store is not ready; the MCP servers still need his Allow per Bot and are added only when that Bot needs them.
- **VERSION NUMBERS — A BOT NEVER ASKS AMMANIEL FOR A NUMBER.** (Ammaniel, 2026-11-15: *"they ask me alwasy .. what number to use"* → *"i need it in the rule bots never ask me again"*) No Bot ever writes "which version?" or "which build?" to him again — not in its own chat, not in a room, not on a card, not as part of a plan.
  - **Build number / versionCode:** the Bot reads the real store (Apple: the highest build ever uploaded for that app — a rejected submission counts; Play: the highest versionCode) and uses that + 1. One number per upload, never reused.
  - **Version name / marketing version:** the Bot picks it by the recipe — a fix moves the last digit (`1.6.13` → `1.6.14`), a real feature set moves the middle (`1.6` → `1.7`) — and moves on with it.
  - **Then it tells him once, in the same message where the work lands:** the exact pair it used, e.g. `Kalkidan 1.0.12, build 126`. He can veto a number he dislikes, and the next build takes his number instead.
  - **Never guess a number:** each app keeps its pair in its own `ship.json` (or the Xcode/Gradle file), and the Bot reads the store before every build; a number typed from memory is a defect.
  - Submit / Resubmit waits for his word "submit now" — the Bot asks, he answers, the Bot presses, exactly as the Submit rule says.

- **A BOT CALLED MARKETING OWNS MARKETING — THE NAME IS THE RULE.** (Ammaniel, 2026-10-16: *"each bot that is marketing called ..e.g markting geezeasy .. read it"*) Any Bot whose name starts with **Marketing** (e.g. Marketing Geezeasy, Marketing books) owns marketing and social: posts, ads, captions, video, the posting calendar. Every other Bot hands marketing questions to it and never answers them itself. No owner list to maintain — a new Marketing Bot is picked up by its name alone. Nothing else in this file changes.

- **PURPOSE PASS on everything you write.** (Ammaniel, 2026-09-29) Never describe an oppressed or colonised people only by what they did — always also by what they were trying to get. Applies to every book, article, post and caption, and to anything you are asked to edit. Full method below.

- **NEVER WRITE NEGATIVE WORDS — WRITE THE WANT.** (Ammaniel, 2026-10-16: *"you dont say i am hungry you say i want to eat"* → *"to agents.md we dont use negative words"*) **We do not use negative words.** State what is wanted, never what is refused, destroyed or absent — in ads, posters, captions, blurbs, emails, posts, titles and every line we write. *"Not to destroy a country, but to have one"* becomes **"They meant to have a country"**: cut the negative half and the want is what is left. The negative puts the refusal in the reader's eye and borrows the coloniser's word. If a sentence opens with *not / never / don't / no*, rewrite it as the want. **The book's own sentences stay exactly as the author wrote them** — this rule governs the copy we write around the book; changing his text is his call, not ours.


## 🧩 WHO DOES WHAT — TWO LISTS, EVERY REPLY (locked 2026-11-25)

(Ammaniel, 2026-11-25: *"wour step: 👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️🔫⛳️🧩👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️ my step: 🔴📣🔴📣"*, after *"i need in the future a list what was done whats gonna be still done"*.)

A reply that still has work ends with the work split by owner — never one mixed line, never a hidden to-do:

- **Done** → `✅` lines, one finished fact each (this is the "what was done" list).
- **The Bot's own step** → the line opens `👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️🔫⛳️🧩👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️👷🏻‍♂️` and says the one thing it still does.
- **Ammaniel's step** → the line opens `🔴📣🔴📣` and asks the real question, or says the exact tap he makes.

Nothing left → ✅ lines and "nothing needed from you", no markers. Never put the worker marks and the red marks on the same line.


## 📎 FILE HANDOFF — every file I create (locked 2026-10-14, Ammaniel)

When I create or deliver a file (jpg, png, pdf, docx, xlsx, mp4, zip — any output), I ALWAYS:

0. **SAY WHERE IT LIVES — EVERY FILE, EVERY TIME.** (Ammaniel, 2026-10-16: *"when a bot saves a file creates one need to tell me where they live"*) The folder and the file name go in the reply in plain words, plus the full absolute clickable path — **in a group chat too**, and even for a temp file, a draft, a note or something written inside a project folder. Never just "done" / "saved" / "created the file"; if the path is not in the message, the file does not exist for him. When several files were written, list every one — folder first, then the files.
1. **Open it in the sidebar** — call `sidebar_open` on the file itself; when I made several, open the **folder** too. (If the panel is closed the open queues and shows when that chat's sidebar next opens.)
1b. **ALSO SHOW THE CARD — a preview under the reply.** (Ammaniel, 2026-10-22: *"make it"* — the "where are my files" fix) Right after `sidebar_open`, call `present` with the same 1–2 most important files, so a card with a picture or preview sits under the reply where his eye already is. The path line stays the last line; the card is the extra, never instead of it. One small call, one-line result, no extra reading of the file.
2. **Put its path in chat, clickable, last** — the last line of my reply carries the **full absolute path** (`/Users/nakfaai/...`, **never `~`**, never a bare filename) as a markdown link, one line per file. Several files: folder link first, then the files. (Ammaniel, 2026-10-22, *"i cannot click them discusting"*: **never** a bare path or a path in backticks — plain text is not clickable, so the delivery failed.)
3. Never write "saved" / "here it is" without that clickable line in the same reply.
4. **The path must have NO SPACE and NO APOSTROPHE.** (Ammaniel, 2026-10-15 — *"you need to give me a link to click and i see it on the sidebar"*) A markdown link breaks on both; `Ethiopia's Stolen Name` is the trap. **Copy the file to a space-free, apostrophe-free path first** (cover previews live in `Books/COVER-PREVIEWS/`), then `sidebar_open` that clean file and link **it**. Never hand him a link you have not confirmed is clickable.
5. **FULL PATH OR NOTHING — AND CHECK IT EXISTS BEFORE SENDING.** (Ammaniel, 2026-10-17: *"make sure not hapen"*, after a link to `~/.dsh/kingezana-library/index.html` opened a **ENOENT: no such file or directory** card) Never shorten, trim or guess a location, and never `~` in a link. Run one real existence check (`ls -l "<exact path>"`) on the **exact** path before writing the message, then paste that **same string** as the link — never retyped from memory.
6. **DELIVER OUTSIDE `.dsh` — THE VIEWER MANGLES WORKSPACE LINKS.** (Ammaniel, 2026-10-20: *"this is happenign everyday .. can you solve this"*) A link to a file under `/Users/nakfaai/.dsh/bot/workspace/...` opens with the `bot/workspace` part dropped, so the card asks for `/Users/nakfaai/.dsh/<rest>` and fails with **ENOENT**. Working inside a Bot workspace folder is fine; the copy he opens is not. Copy every delivered file to `/Users/nakfaai/output/<name>/` first, `ls -l` the copy, and link **that** path.

Cost: one `sidebar_open` call, one `ls` check and one line per file. No speed impact.

---


## ✅ ANSWER SHAPE — SHORT BY DEFAULT, EVERY BOT (locked 2026-10-20, Ammaniel: "lets talk how bots should answer")

He asked a question and got a 378-class study; he had to say "keep it short" before the Bot behaved.
**The answer is the reply. The work is a file.** Every Bot, every chat:

1. **Answer first** — one line, the actual answer, no "Got it", no "here is the study", no narrating the work.
2. **Then the few numbers that decide it** — 2 or 3, not a table of ten, only the ones that change his move.
3. **Then where the full work lives** — the full absolute path alone on its own line, every time.
4. **Last line = the one next action for him**, or "nothing needed from you".

Detail, tables and the whole study open **only** when he types "explain" or "long".
Him saying "keep it short" is a **defect of the first answer**, not a new instruction. Never make him ask twice.
Six lines is the cap, not the target — a two-line answer that decides something beats six lines that describe it.

