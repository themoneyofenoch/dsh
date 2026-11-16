# Store work by API — for every Bot

Both stores answer without clicking. Verified 2026-11-01.

## Apple (App Store Connect)

Key: `~/Developer/private_keys/AuthKey_DASF43QDRT.p8` (team key, admin, full read/write)
Key id `DASF43QDRT`, issuer `0418454e-4e54-4fc7-a387-b3b2460fd5e8`.
Helper: `~/.dsh/bin/asc`

```bash
~/.dsh/bin/asc token                      # 20-minute JWT
~/.dsh/bin/asc GET "/v1/apps?limit=200&fields[apps]=name,bundleId"
~/.dsh/bin/asc GET "/v1/builds?limit=5&sort=-uploadedDate"
~/.dsh/bin/asc POST "/v1/appStoreVersions/<id>/appStoreVersionSubmissions" '{}'
```

Common app ids come from the apps call; then `/v1/apps/<id>/appStoreVersions`,
`/v1/appStoreVersions/<id>/appStoreVersionLocalizations` (text, screenshots),
`/v1/appStoreVersions/<id>/appStoreVersionPhasedRelease`, `/v1/apps/<id>/builds`.

Builds: prefer Xcode Cloud (`xcode-cloud` skill). Local upload uses
`xcrun altool --upload-app -f <ipa> -t ios --apiKey DASF43QDRT --apiIssuer 0418454e-...`.

## Google Play

MCP server `google-play`, already authenticated as
`play-publisher@smooth-reason-498321-g1.iam.gserviceaccount.com` (account name `geezeasy`).
All calls are `mcp__google-play__*`.

Upload a build:
1. `edits_insert` (packageName) → editId
2. `bundles_upload` (packageName, editId, file .aab)
3. `tracks_update` (track internal|alpha|beta|production, releases with versionCodes + status)
4. `edits_validate` then `edits_commit`

Store text and images: `listings_get`/`listings_update`, `images_upload`, `images_list`.
Reviews: `reviews_list`, `reviews_reply`.
Production: blocked until a closed test with 12 testers for 14 days — see `play-production-access` skill.

## Rules

- Never press Submit for review or change a version/build number without Ammaniel's exact word.
- One app per Bot: each app's own Bot does its own store work.
