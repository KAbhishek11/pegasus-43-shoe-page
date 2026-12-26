# Nike Pegasus 43 shoe page

**Live site: https://pegasus-43-shoe-page-pied.vercel.app/**

A phone-first product page for the Nike Pegasus 43, built with Next.js and Tailwind CSS. It is a design demo, not an official Nike page.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Speed limits

Every push builds on Vercel, which then runs `scripts/check-budget.mjs`. It loads the page as a phone on Slow 4G, slowing the CPU 4 times (less on a slower build machine, so the imitated phone stays the same), and stops the deploy if the size grid moves, a size button is too small, the photo is too heavy or the Lighthouse score is too low. To run it yourself, with Chrome installed:

```bash
npm run build && npm run check:budget
```

## What is real and what is not

- Stock counts are fixed at the 8 December 2026 snapshot.
- The photo is a stand-in showing an older Pegasus. See [PHOTO_CREDITS.md](PHOTO_CREDITS.md).
- The reviews are samples, and the preliminary specs are not confirmed by Nike.
- Add to Bag, Favorite and the header icons are not connected to anything yet.

## Files

- [Stock snapshot](<Pegasus Size and Stock Snapshot, 8 December 2026.json>): the sizes and stock the page uses
- [speed-budget.json](speed-budget.json): speed and layout limits
- [photo-budget.json](photo-budget.json): the largest photo the phone may download, in KB
- [TRACE_FINDINGS.md](TRACE_FINDINGS.md): Slow 4G trace results
- [PROMPT_NOTES.md](PROMPT_NOTES.md): the original build request
