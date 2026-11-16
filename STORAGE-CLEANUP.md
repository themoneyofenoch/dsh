# Mac Storage Cleanup — template and log

One file for every future "clean my Mac" job. Measure first, ask Ammaniel, delete, then write the numbers here.

## The five steps (never skip 1 and 2)

1. **Measure before.** `du -sm <folder>` and `df -h /`. Show him real numbers, not an impression.
2. **Ask first.** One question card, each option with its measured size and what it costs him.
3. **Delete only what is on the safe list below**, with the app closed.
4. **Measure after.** Freed = before − after. Check the keep list still exists.
5. **Write the run in the log at the bottom**, with the date and the freed MB.

## Safe to delete — it rebuilds on its own

| What | Path | Rebuilds how |
|---|---|---|
| All user caches | `~/Library/Caches/*` (contents only) | on next app run |
| Homebrew downloads | `~/Library/Caches/Homebrew` | on next `brew install` |
| pnpm / npm / node-gyp store | `~/Library/Caches/pnpm`, `node-gyp` | on next install |
| Playwright browsers | `~/Library/Caches/ms-playwright` | on next Playwright run (needs re-download) |
| CocoaPods cache | `~/Library/Caches/CocoaPods` | on next pod install |
| Xcode build output | `~/Library/Developer/Xcode/DerivedData/*` | on next build |
| Old phone symbols | `~/Library/Developer/Xcode/iOS DeviceSupport/*` | on next device connect |
| Simulators | `xcrun simctl shutdown all` → `xcrun simctl delete all` → `rm -rf ~/Library/Developer/CoreSimulator/Caches/*` | Xcode recreates them |
| Lightroom previews | `~/Pictures/Lightroom Library.lrlibrary/<hex>/previews`, `previews.db`, `~/Pictures/Lightroom Library.lrlibrary/FolderSourcePreviews` | Lightroom rebuilds while you browse; first session is slow |
| Trash, Downloads installers | `~/.Trash`, old `.dmg` / `.pkg` files | gone for good, ask first |

## Never delete

- `~/Library/Developer/Xcode/Archives` — signed app archives for the store.
- `~/Pictures/Lightroom Library.lrlibrary/<hex>/Managed Catalog.mcat*` — the catalog itself (photos metadata).
- `.../originals` — the imported photos.
- `/Library/Developer/CoreSimulator/Profiles/Runtimes` — iOS system images, big re-download.
- `~/Library/Application Support/Adobe/Creative Cloud Libraries` — his real cloud files, not cache.
- `~/.dsh` anything, `~/Developer`, `~/Backups`, project folders, `~/.ssh`, keychains.

## Commands used

```bash
du -sm ~/Library/Caches/* | sort -rn | head -20
find ~/Library/Caches -mindepth 1 -maxdepth 1 -exec rm -rf {} +
rm -rf ~/Library/Developer/Xcode/DerivedData/*
xcrun simctl shutdown all; xcrun simctl delete all
rm -rf ~/Library/Developer/CoreSimulator/Caches/*
df -h /
```

## Log

| Date | What | Freed MB | Free after |
|---|---|---|---|
| 2026-10-24 | `~/Library/Caches/*` contents | 10,760 | 115 GB |
| 2026-10-24 | Xcode DerivedData | 6,163 | 117 GB |
| 2026-10-24 | Xcode iOS DeviceSupport | 5,706 | 127 GB |
| 2026-10-24 | All simulators + CoreSimulator caches | 52,841 | 128 GB |
| 2026-10-24 | Lightroom previews + FolderSourcePreviews | 17,094 | 195 GB |
| **Total 2026-10-24** | | **92,564 MB (≈90 GB)** | **195 GB free** |
| 2026-10-26 | `~/Library/Caches/*` contents | 3,864 | 56 GB |
| 2026-10-26 | Xcode DerivedData | 4,683 | 60 GB |
| 2026-10-26 | Xcode iOS DeviceSupport | 5,706 | 62 GB |
| 2026-10-26 | Simulators (2 booted: Netbrew67, Netbrew ChipA) + CoreSimulator caches | 7,518 | 62 GB |
| 2026-10-26 | Lightroom previews + FolderSourcePreviews | 10,159 | 54 GB |
| **Total 2026-10-26** | | **31,930 MB (≈31 GB)** | **54 GB free** |
| 2026-10-26 | `~/Developer` node_modules — 79 folders removed, 4 live projects kept | 23,492 on paper · 9,645 real | 70 GB |
| 2026-10-26 | Adobe: `~/Library/Caches/Adobe` + `~/Library/Logs/Adobe` (Photoshop was open, left alone) | 172 | 70 GB |
| 2026-10-26 | `/private/tmp` — 1,719 items untouched for 24 h, files in use kept | 29,859 | 101 GB |
| **Total day 2 2026-10-26** | | **39,676 MB (≈39 GB)** | **101 GB free** |
| 2026-11-02 | `~/Developer/dev-tools/clean-caches.sh` run on a copy with the Xcode Archives line removed (Xcode + Adobe caches, `simctl delete unavailable`) | 0 — every listed cache already empty | 59 GB |

## Notes

- Adobe media cache folders do not exist on this Mac; there is no Photoshop cache to clear.
- Xcode Archives does not exist on this Mac — nothing lost when cleaning Xcode folders.
- This Mac's disk is 926 GB total.
- node_modules: pnpm hardlinks every package to `~/Library/pnpm/store`, so `du` counts the same blocks again in each project. 23,492 MB of folders removed gave 9,645 MB of real disk. The store itself is 7,929 MB at `~/Library/pnpm/store` (`pnpm store prune` is the real reclaim, needs a yes).
- node_modules kept on purpose, their servers are live: netbrew 10,613 MB (expo :8082), habeshamarketing 1,387 MB (next :3111), pixwee 168 + 921 MB (api :2025, vite :2027), dev-dashboard 1 MB. All four still answered 200 after the delete.
- Photoshop 2026 has almost no cache on this Mac: `~/Library/Caches/Adobe` was 77 MB (CCX Welcome only), `~/Library/Logs/Adobe` 95 MB, there is no `Adobe Camera Raw` cache folder, and its temp folder under `/private/var/folders/.../T` is 0 MB. It was running during the clean, so the app itself was not touched.
- `/Library/Application Support/Adobe` holds 5,104 MB of install data (CameraRaw 2,200, Photoshop 687, Plug-Ins 502) — never deleted, the apps need it. `~/Library/Application Support/Adobe/Creative Cloud Libraries` 1,405 MB is his own cloud files.
- Biggest space still available: `/private/tmp` was 62,549 MB when measured. 1,719 items untouched for 24 h were deleted (29,859 MB, old build and simulator copies: `ctl4-build` 4,813, `nb-sim-wifi` 3,049, `nb-sim` 3,020, `nb-sim-place` 1,731, `nb-device` 1,359, `pixwee-live` 1,140 and the pixwee-ctlB trees 1,131 each), leaving 31,298 MB of today's files and live logs. Rule used: never deleted an item with anything inside modified in the last 24 h, and every open file under `/private/tmp` (178 handles, from `lsof`) was kept. Three root-owned files refused and were left alone: `/private/tmp/AlTest1.out`, `/private/tmp/AlTest1.err`, `/private/tmp/powerlog`. All four live servers (pixwee api :2025 and web :2027, habeshamarketing :3111, expo :8082) still answer 200.
