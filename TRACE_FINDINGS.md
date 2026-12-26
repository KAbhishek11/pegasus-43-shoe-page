# Trace findings: size grid movement

Recorded on 2026-12-26 with Chrome DevTools MCP, from first paint to fully loaded.

**Result: the size grid moves 0 px, and nothing moves it.** Its top edge stays at 531 px in every trace below, before and after the fixes. The site header added later moved its starting point to 591 px, and it still moves 0 px.

## Settings

- Screen: 375 x 812 CSS px, 3x pixel density, mobile and touch on
- Network: the tool's "Slow 4G" preset, which downloads at 1,440 Kbps. The check profile lists 1,474.56 Kbps for DevTools traces.
- CPU: 4x slowdown
- Cache: empty (new browser profile for each run)

## Results

| Trace | Grid moves | Layout shifts recorded | First paint | Font arrives |
|---|---|---|---|---|
| Before: dev server, run 1 | 0 px | 1 | 1.59 s | 4.68 s |
| Before: dev server, run 2 | 0 px | 1 | 1.32 s | 4.63 s |
| Before: production build | 0 px | 1 | 1.35 s | 2.55 s |
| After: dev server | 0 px | 0 | 1.49 s | 2.93 s |
| After: production build | 0 px | 0 | 1.42 s | 2.54 s |
| After: production build with a test photo | 0 px | 0 | 1.59 s | 3.08 s |

The test photo was 867 KB and arrived at 7.5 s, long after first paint. It didn't move the grid.

As a control, a 10 px block was inserted above the grid after each trace. The grid's reading moved from 531 to 541 px, so the measurement does catch movement.

## Elements above the grid

| Element | Moves the grid by |
|---|---|
| Photo box | 0 px |
| Shoe name | 0 px |
| Colorway | 0 px |
| Price | 0 px |
| "Select size" heading | 0 px |

## The one shift found, now gone

Before the fixes, some size labels shifted inside their buttons when Archivo replaced the fallback font. They didn't move vertically, and the layout shift score was 0.0004. It happened at about 4.7 s on the dev server and 2.6 s in the production build.

## What changed

- **Photo:** already in a fixed 375 px high box. It now also uses `preload`, which replaces `priority` in Next.js 16.
- **Font:** Archivo is preloaded, with an Arial fallback resized to match it.
- **Price:** fixed 24 px height, and it can't wrap.
- **Test IDs:** added `main-photo`, `price`, `size-grid`, `size-button` and `size-button-sold-out`.

## Against speed-budget.json

| Key | Budget | Measured |
|---|---|---|
| `size_grid_shift_px_max` | 0 | 0 px |
| `size_button_min_px` | 44 | 56 px |
| `performance_score_min` | 90 | 100 on the live page (median of 5, 2026-12-26) |

## Live Lighthouse score

Run on 2026-12-26 against https://pegasus-43-shoe-page-pied.vercel.app/ with the prompt in PROMPT_NOTES.md: Lighthouse 13.9.1, mobile, Slow 4G, 4x CPU slowdown. The live page had the 25 KB photo. The full report of the middle run is in [reports/lighthouse-live-2026-12-26.html](reports/lighthouse-live-2026-12-26.html).

| Run | Score | Largest paint | Blocking time |
|---|---|---|---|
| 1 | 99 | 1.9 s | 20 ms |
| 2 | 100 | 1.3 s | 0 ms |
| 3 | 100 | 1.3 s | 0 ms |
| 4 | 100 | 1.3 s | 0 ms |
| 5 | 100 | 1.6 s | 10 ms |

Before the photo was made smaller (56 KB), five runs all scored 100. An earlier set of three runs gave 100, 69 and 100. The 69 came with 910 ms of blocking time that no other live run had, so judge the page by the median, not by one run.

Lighthouse estimates the slow network, so its paint times are lower than the ones in the traces.

## Photo size limit

The page was traced on Slow 4G with photos of different sizes. Each size ran twice, except 120 and 200 KB, which ran once.

| Photo sent to the phone | Largest paint |
|---|---|
| No photo | 1.48 to 1.57 s |
| 22 KB | 1.75 to 1.76 s |
| 26 KB | 1.84 to 1.88 s |
| **30 KB** | **1.96 to 1.99 s** |
| 34 KB | 2.08 to 2.10 s |
| 40 KB | 2.25 s |
| 56 KB (the photo before this change) | 2.56 to 2.60 s |
| 80 KB | 2.97 to 3.03 s |
| 120 KB | 3.28 s |
| 200 KB | 3.74 s |
| 867 KB (earlier test) | 7.5 s |

**The limit is 30 KB**, the largest size tested that keeps the largest paint under 2 s. No photo size reaches 1.4 s, because the page takes about 1.5 s even without one.

The limit counts the compressed file the phone downloads, not the original in `public/`. The stand-in photo is now sent as a 25 KB AVIF, with a largest paint of 1.86 s. Browsers without AVIF get a larger WebP, which the check does not measure.

It is in `photo-budget.json`, because the Slow 4G profile fails any `speed-budget.json` that has more than its three keys.

## Still to check

- The photo is a stand-in. The deploy check will measure the real one when it is added.
- The "before" page had no test IDs, so those traces measured the grid container directly.
