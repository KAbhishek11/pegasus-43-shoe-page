# Trace findings: size grid movement

Recorded on 2026-12-26 with Chrome DevTools MCP, from first paint to fully loaded.

**Result: the size grid moves 0 px, and nothing moves it.** Its top edge stays at 531 px in every trace, before and after the fixes.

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
| `performance_score_min` | 90 | Not measured yet; it needs a Lighthouse run on the live page |

## Still to check

- The page has no real shoe photo yet. Trace again once it's added, and keep the file small: the heavy test photo pushed the largest paint to 7.5 s, compared with 1.4 s without a photo.
- The "before" page had no test IDs, so those traces measured the grid container directly.
