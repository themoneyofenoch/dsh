---
name: verify-before-done
description: "Prove a change works before saying done — the check for each surface, the PROOF line, and the pre-send checklist"
trigger: /verify-before-done
---

# Verify before you say done

The rule lives in `~/.dsh/AGENTS.md` ("NEVER SAY DONE BEFORE YOU SAW IT"). This is the how.

## 0. The sentence you may not write

You may not write **done / fixed / works / shipped**, and you may not put a ✅ on it, for anything you have not watched do its job. Options are only:

- **seen working** → then say it, with a PROOF line,
- **read, not seen** → say that,
- **not checked** → say those two words.

## 1. Pick the surface — one check, the right one

| What changed | The check |
|---|---|
| A phone screen or app logic | build → install on the phone → open that screen → screenshot |
| Server / API / rules / a deployed function | one real call, real answer, plus the function log |
| A web page | open it headless and read the thing you changed |
| Text, config, a doc line | read the file back and show the diff |

## 2. iPhone

1. Build: `xcodebuild -project App.xcodeproj -scheme App -configuration Release -destination 'id=<DEVICE_UDID>' -derivedDataPath /tmp/<app>-dd -allowProvisioningUpdates build` — `** BUILD SUCCEEDED **` is a compile, not a check.
2. List devices: `xcrun devicectl list devices` — the row must say `available (paired)`.
3. Install: `xcrun devicectl device install app --device <UDID> <path>.app` — read `App installed`.
4. Open the screen. A simulator is allowed when the flow signs in without secrets: `ios_sim_boot`, `ios_sim_launch_app`, then `ios_sim_ui_tree` / `ios_sim_tap_element` / `ios_sim_screenshot`.
5. Take the screenshot and look at it. The screenshot path is the proof.

## 3. Android

`./gradlew :app:assembleDebug`, `adb install -r`, launch, then `android_ui_tree` + `android_tap_element` with `expect_text`, and `android_screenshot`. No device attached → the report says **not checked**, it never guesses.

## 4. Server

1. Call it for real: `curl -sS -o /tmp/out.json -w '%{http_code}' -X POST <url> -H 'Content-Type: application/json' -d '<body>'`.
2. Read what came back, not what you hoped.
3. Read the endpoint's own log: `firebase functions:log --only <fn> -n 20`.
   **A function with no invocation never ran.** That is the strongest evidence a screen's button did nothing.

## 5. Web page

Start the app, open the page headless (Playwright), assert the element you changed, screenshot it. Never his real Safari for a check.

## 6. The PROOF line

One per claim, right under the claim:

`PROOF: <what was tapped or called> · <device, simulator, store or account> · <screenshot or log path>`

No PROOF line means **not tested** — write those words instead of the claim.

## 7. Pre-send checklist

- [ ] The thing I changed is the thing I looked at.
- [ ] I saw it work, or I wrote "read, not seen" / "not checked".
- [ ] The server log shows the call, when a call is involved.
- [ ] Every claim has its PROOF line with a real path.
- [ ] If something is still blocked (no device, no account, no key), it is named in the reply.

## 8. When the check cannot run

Say exactly what is missing and what stays unproven. Ask for the one hand action that unblocks it (unlock the phone, sign in, plug the cable) — never describe the result you expected as if you had seen it.
