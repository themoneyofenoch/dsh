---
name: testflight-public-link
description: The TestFlight standard — one public link and QR per app, never a manual tester list, plus the exact App Store Connect recipe in order and the join-link shape.
---

## 🔒 STANDARD — TestFlight testers = PUBLIC LINK + QR (never manual adds)

Locked 2026-09-16. Never add testers one by one, never keep an email list. Every app gets a TestFlight
PUBLIC LINK on its external beta group — testers scan the QR / tap the link → install TestFlight → Install → done (10,000 cap).
API recipe, in order: attach the newest VALID build to the external group → ensure betaAppReviewDetail +
betaAppLocalizations en-US + build `usesNonExemptEncryption` answered → submit beta review if none exists →
`PATCH /v1/betaGroups/{id} {publicLinkEnabled:true,publicLinkLimitEnabled:false}` → share
`https://testflight.apple.com/join/XXXXXXXX`. Script: `facelink/scripts/asc-public-link.js`
(key AuthKey_DASF43QDRT.p8, KEY_ID DASF43QDRT, team 0418454e-4e54-4fc7-a387-b3b2460fd5e8).
Testers can install only after Beta App Review approves the build.

## 🔒 STANDING ORDER — every app: TestFlight carries the newest build, the store is never touched

Ammaniel, 2026-12-06: this holds for EVERY app, not one.

- The TestFlight group must always carry the newest VALID build, so the public link installs the current app.
- A TestFlight step NEVER touches the App Store live version: never attach a build to a version that is in
  App Store review, never submit for App Store review, never pull or remove a version from review.
- TestFlight work is pre-approved: a Bot may attach the build, submit it for TestFlight review, and turn the
  public link on without asking. App Store submit still needs his exact word — "gogo" — and nothing else does.
- Apple takes ONE build per app in TestFlight review. If another build is already in review, the API answers
  422 `ANOTHER_BUILD_IN_REVIEW`: wait for it to clear, then submit the NEWEST build — never submit the older
  one to fill the gap, and never remove the newer build from the group in the meantime.
- Report in three lines: which build, its TestFlight review state, and whether the public link serves it.
- Newest means newest: read the build list every time (largest CFBundleVersion that is VALID and not expired),
  never a remembered number. Build ids differ per upload — take the id that belongs to that version.
