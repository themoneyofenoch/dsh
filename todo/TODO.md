# Ammaniel — master to-do

READ THIS FIRST — every Bot:
1. This is your list. Take only items whose owner line is your exact name.
2. Ask Ammaniel first and wait for his yes before you start the work — except inside DO IT NOW (rule 5).
3. When an item is finished, tell TODO 💄💄💄 so it ticks the box and moves the item to DONE.md.
4. TODO 💄💄💄 hands a Bot ONLY the item numbers Ammaniel names for it, in that message, nothing more. A Bot takes an item only when Ammaniel points at that number — never a whole section, never an item it found on its own.
5. TWO HEADINGS INSIDE EVERY APP:
   `### 🔥 DO IT NOW` — an item under it is already his yes. TODO 💄💄💄 sends it to that app's Bot the moment Ammaniel gives it, with no number and no second ask, and the Bot starts the work at once.
   `### ⏳ WAITING FOR AMMANIEL'S GO` — an item under it waits until he names its number. That is where an item lives until he says go.

One file. One section per project. Every item has an owner Bot and a due date.
Format: `- [ ] N. P1|P2|P3 BUG|FEATURE|RELEASE — item — owner: <Bot name> — due: <date|none>`
Done:   `- [x] N. ✅ item — done <date>`
Category: BUG = something broken, FEATURE = something new, RELEASE = shipping to a store. Priority: P1 = first, P2 = next, P3 = when there is room. The priority and category sit right after the number, before the item.
Finished items are moved out of this file into `/Users/nakfaai/.dsh/todo/DONE.md`, same app sections.
Ideas we are not building yet live in `/Users/nakfaai/.dsh/todo/FUTUREFEATURES.md`, same app sections.
Every item has a number in front, 1, 2, 3, counting through the whole file. Ammaniel says "for 1 this" and the number is how he points at an item. A number never moves; a new item takes the next free number; a done item takes its number to DONE.md.

## 🚀 APPS ON RELEASE NOW — only these
These are the ONLY apps going live now. Every other app stays off the stores until Ammaniel names it here.
1. Netbrew
2. Kalkidan
3. Pixwee
4. Latindance
5. GeezEasy
To add an app, Ammaniel tells TODO 💄💄💄 and it goes on this list. Never ask "should I do this for all your apps" — the answer is no, just the apps on this list.

## Store screenshots
### 🔥 DO IT NOW
### ⏳ WAITING FOR AMMANIEL'S GO
- [ ] 18. P1 RELEASE — 24 store screenshots from the most beautiful pages — each app's set opens with a splash/intro, then photo-heavy pages: smiling people, sky above them, palms, good hair (red too), funky modern lifestyle; App Manager delivers 24 candidates, then Ammaniel picks the 10 that go in the store — owner: App Manager — due: none. Ammaniel's rules, 2026-10-21. Store limits: Apple takes up to 10 shots per screen size, Google Play up to 8 phone shots.

## Netbrew
### 🔥 DO IT NOW
### ⏳ WAITING FOR AMMANIEL'S GO
- [ ] 7. P3 FEATURE — Claim a place — the owner of a place claims it, an admin approves the claim with a yes, and after that every message for that place arrives to the approved owner; say plainly where the messages land — owner: netbrew — due: none. Progress 2026-10-19: claim, admin approve and owner on the card are live; the part where every message for that place reaches the owner is still to build. Waiting on Ammaniel's go.
- [ ] 11. P3 FEATURE — Profile QR code — my profile shows a QR code; a person scans it, downloads the app, and lands in my group automatically, with no code to type — owner: netbrew — due: none. Not started 2026-10-19; waiting on Ammaniel's go.
- [ ] 12. P3 FEATURE — Chat better, faster, live — a message shows on the other phone the moment it is sent, not on refresh; the thread opens fast with many messages, and report the before and after speed — owner: netbrew — due: none. Progress 2026-10-19: live delivery already ships (watchChat); the before/after speed report is not measured yet. Waiting on Ammaniel's go.
- [ ] 13. P3 FEATURE — Pinned message on a profile — a member writes one message and pins it on their profile, so everyone who opens the profile sees it first — owner: netbrew — due: none. Not started 2026-10-19; waiting on Ammaniel's go.

## Kalkidan
### 🔥 DO IT NOW
- [ ] 30. P2 FEATURE — Rename the rooms — the Asmara Room and the Addis Room get new names: Asmara Room becomes Shikorina, Addis Room becomes Gongo (this is the order his sentence runs; waiting for his one-line yes); Habesha Room keeps its name. Done means the room picker, the room pill and every screen that names a room show the new names, the ids stay asmara/addis/habesha so the deck scoping keeps working, and the tests pass — owner: Kalkidan — due: none. His words: "we will rename rooms on kalkidan old asmara, addis, .. to shikorina and gongo". Facts 2026-11-14: rooms are defined in src/utils/rooms.ts — id asmara name "Asmara Room", id addis name "Addis Room", id habesha name "Habesha Room"; the server scopes the deck by room id at src/supabase/functions/server/index.tsx:6607; src/utils/__tests__/rooms.test.ts asserts the Asmara/Addis routing, so names that change need those tests checked. If the two names belong the other way round, swap them — one word from Ammaniel settles it. Progress 2026-11-14: Kalkidan held off and raised a good point — his sentence runs "asmara, addis .. to shikorina and gongo", so Asmara may map to Shikorina; Shikorina is the Tigrinya word of endearment and was Kalkidan's own first brand name (marketing/logos old new/Shikorina.ai-2.ps in the repo), so it reads Eritrean; and "Gongo" already exists in the app as the bought gesture "Gongo (Pre-match Message)" (com.kalkidan.app.flutter), so a Gongo room puts two Gongo things in one app. Nothing changed yet: no branch, no file touched. Waiting on one line from Ammaniel.
- [ ] 27. P1 BUG — Profile icon top right is not wired — the profile icon in the top right of the app does not open the profile when tapped. Done means tapping it opens the profile page from every screen that shows that icon — owner: Kalkidan — due: none. Built 2026-11-01: commit b1066a7 on local branch fix/header-profile-avatar, 6 files +78/−5, e2e/profile-avatar.spec.ts 6 passed, typecheck + biome clean, version untouched (1.0.9 / 47). Branch is not pushed and not merged. Waiting on Ammaniel's word to merge; then tick.
- [ ] 26. P1 FEATURE — Change pricing — the premium prices change to the numbers Ammaniel gives; the app's paywall and the two stores must show the same numbers. Done means the new prices show on the paywall, in the store listings, and a real purchase charges the new amount — owner: Kalkidan — due: none. Blocked on Ammaniel: which amounts for premium monthly, premium plus, rose, birhan, flutter, and on which screens.
- [ ] 28. P1 BUG — Swipe buttons too high and cut — on the swipe deck the KAL, FIRE, PASS and FRIEND labels sit too high on the screen, so they are cut off and not fully visible; they must sit much lower. Done means all four are fully on screen, nothing clipped, on every phone size (360, 393, 430 pt wide), seen on a real device before it counts — owner: Kalkidan — due: none. His words: "swipe kal, fire and pass and friend is too high of the screen its cut. .. not visible shoudl be much lower". Facts 2026-11-02: the only place those four labels render today is the swipe-drag zone chips in src/components/SwipeCard.tsx (KAL top-[calc(50%-4.5rem)], FIRE/PASS top-[calc(50%-1.5rem)], FRIEND top-[calc(50%+2rem)]) — check the real deck for anything else cut before moving only that. Progress 2026-11-02: commit e966a22 on branch fix/swipe-labels-lower, merged --no-ff as 01ab0b2 on main, branch closed; the four labels moved down 5rem onto their own layer above the card so they hold still and stay on screen, and they now draw above the swipe dim; stamp moved to the top 22%. playwright e2e/swipe.spec.ts 32 passed (2.1m), measuring probe at 360x640 / 393x852 / 430x932 with drags both ways showed every label fully inside the screen; typecheck + biome clean; CHANGELOG line added; no version or build number moved. I looked at /Users/nakfaai/output/apps/evidence/kalkidan/shots/item28/labels-360.png myself: KAL, FIRE, PASS and FRIEND are all fully visible, nothing clipped. Still open: no iPhone attached, so no real-device look yet, and main is 2 commits ahead of origin and not pushed (needs Ammaniel's word).
### ⏳ WAITING FOR AMMANIEL'S GO
- [ ] 4. P1 RELEASE — Google Play publish — Kalkidan on Play: build 1.0.9 (123) uploaded and closed testing points at it, listing full. Blocker 2026-10-19: Google only takes Google Groups by API, so Ammaniel must add ammaniel.hintza@googlemail.com as an email tester list in Play Console → Testing → Closed testing → Testers, then tick it on the track — owner: Publisher Kalkidan — due: none

## Latindance
### 🔥 DO IT NOW
- [ ] 23. P1 FEATURE — Share button on every event — a big share button on every event, from the feed card and from the event page; one tap opens the phone share sheet with the event link, plus a copy-link button and a photo preview so the link shows the flyer and the date on WhatsApp and iMessage. Facts 2026-10-23: the event page at src/app/events/[id]/event-share-page.tsx already calls navigator.share (line 181) with a copy fallback; missing is the share on the feed cards, and src/components/latin-dance/share-button.tsx sits unused. Done means the button shows on every event card and on the event page, the share sheet opens with the event link and a link preview, and copy link works — owner: Latindance 💃 💃 💃 — due: none. Ammaniel picked "a" on the scope card 2026-10-23.
- [ ] 5. P2 FEATURE — Place cards — cards for the places events happen in (venue photo, name, address, map link) — owner: Latindance 💃 💃 💃 — due: none
- [ ] 24. P1 FEATURE — Say an event stopped — on every event a person can say this event is permanently closed or does not run any more; one report per person and the count is kept; when 10 people have said it, the event is taken out of the feed and shown as not running — hidden, not deleted, and the organizer is told — owner: Latindance 💃 💃 💃 — due: none. His words: "if people think the event is permanent closed or doesnt run no more .. they should be able to say that ... then after 10 people say that .. we will take it out."
### ⏳ WAITING FOR AMMANIEL'S GO

## Pixwee
### 🔥 DO IT NOW
### ⏳ WAITING FOR AMMANIEL'S GO
- [ ] 8. P1 BUG — Stripe live webhook for Pixwee — no pixwee webhook exists in Stripe live (the account has 9 endpoints: ammanielhintza, studio92braids, geezeasy x2, nakfaai x2, latindance — none for pixwee.com), and the repo's STRIPE_WEBHOOK_SECRET is a placeholder (whsec_place…, 17 chars), not a real signing secret. Done means a live endpoint points at pixwee.com and the real signing secret is in place — owner: Pixwee — due: none. Progress 2026-10-19: live webhook we_1USO9yGiw090OhvSXCNHxZag created in Stripe, enabled, 8 events, URL https://pixwee.com/api/webhooks/stripe; real signing secret saved off-repo at /Users/nakfaai/Developer/private_keys/pixwee-live-stripe.env. Waiting on Ammaniel: paste STRIPE_WEBHOOK_SECRET in Hostinger hPanel → Environment Variables, save, restart; production still answers 400 to a signed probe because it holds the old placeholder. Then Pixwee runs scripts/stripe-webhook-verify.py and a 200 means done.

- [ ] 22. P1 BUG — Close the public test galleries before launch — production runs live Stripe keys, so the four public galleries (Amma, EXAMPLES, QR Test Session, summer deal dallas) can take real money from a real visitor. Done means those test galleries are closed or deleted — owner: Pixwee — due: later. Measured 2026-10-23.
- [ ] 19. P1 RELEASE — In-app account deletion for Pixwee — the app creates photographer accounts but has no delete-account route or screen anywhere; Apple guideline 5.1.1 rejects an app without it. Done means the photographer can delete his account inside the app, with the confirmation Apple expects — owner: Pixwee — due: later. Ammaniel said "later" 2026-10-23 (said tomorrow, then corrected to later).
- [ ] 20. P1 RELEASE — Terms and Privacy links on the store paywall — frontend/src/pages/photographer/NativePaywall.tsx shows the plans and Restore purchases but no Terms of Use and no Privacy Policy link; Apple guideline 3.1.2 asks for both. Done means both links open on that paywall — owner: Pixwee — due: later.
- [ ] 21. P1 RELEASE — Deploy the two payment server fixes to pixwee.com — the Google renew/cancel webhook (src/routes/googleWebhook.ts, /api/webhooks/google) and the 6-hour subscription repair sweep (src/services/subscriptionSweep.ts) are not in the running code: production answers 401 "Authentication required" today, so it is older than commits 06407b3f. Done means a Google test notification on pixwee.com answers {"received":true,"test":true} — owner: Pixwee — due: later. Measured 2026-10-23.

## Harness
### 🔥 DO IT NOW
### ⏳ WAITING FOR AMMANIEL'S GO
- [ ] 15. P2 FEATURE — Sidebar browser opens the to-do page — the harness sidebar browser panel has no default page setting today (only a start browser tab), so this needs a harness change: a setting for its home URL, set to http://127.0.0.1:8899/ so it opens the to-do page. Done means the sidebar browser panel opens on the to-do page without typing the address — owner: BOSS 👨🏻‍🍳 — due: none. Progress 2026-10-19: BOSS 👨🏻‍🍳 checked — no homeUrl/startUrl key exists in ds-bot; doable only as a small plugin change that opens a default URL when the panel has no page yet; needs Ammaniel's yes and his card is on screen.
