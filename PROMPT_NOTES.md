# Prompt notes

The request this page was built from, saved on 2026-12-26:

> Build a Next.js shoe page with Tailwind CSS from my page plan in this folder and "Pegasus 43 size and stock list".
>
> Rules:
> - Fit a 375-pixel phone screen with no pinching and no sideways scrolling.
> - Use the first-screen order from my page plan.
> - Show price $140 and colorway Black/White-Volt once, above the sizes.
> - Show all 26 sizes in display_order as a grid of large tap buttons, labelled with size_label, like M 9 / W 10.5.
> - Grey out the sold-out sizes M 3.5, M 10, M 15.5 and M 16, and make them not tappable.
> - Add a small "Only a few left" note on every size whose stock_status is low_stock.
> - Put the photo in a fixed-size box so the sizes never jump while it loads.
>
> Hand back a working Next.js page with Tailwind CSS that I can run locally and open at phone size. Also save this request in a file called PROMPT_NOTES.md.

## Vercel launch and Lighthouse prompt

> Put the Pegasus 43 page live on my Vercel account, run a mobile Lighthouse check on the live vercel.app URL (not localhost), save the report in the repo, and give me the live URL back.
>
> 1. The GitHub repo KAbhishek11/pegasus-43-shoe-page is connected to Vercel, so merging to `main` deploys it. Confirm the latest commit on `main` has deployed, and that https://pegasus-43-shoe-page-pied.vercel.app/ opens without signing in and shows that version.
> 2. Run Lighthouse on the live URL. Performance only, mobile, 375 x 812 at 3x, simulated Slow 4G (150 ms, 1638.4 Kbps) and 4x CPU slowdown.
> 3. Run it five times and use the median. List every score, and explain any run that is far from the others.
> 4. Put the median in the speed-budget table in TRACE_FINDINGS.md, with the date, the link, the largest paint and the blocking time.
> 5. Save the full HTML report of the middle run in `reports/`, named with the date, and link it from TRACE_FINDINGS.md.
> 6. If the median is below 90, do not change the budget. Tell me what cost the most points and the smallest fix.
> 7. Reply with the live URL, the median score and the report file.

Expected performance score: 95 or higher (the budget needs at least 90).

Result on 2026-12-26: median 100, from 99, 100, 100, 100 and 100. Live page: https://pegasus-43-shoe-page-pied.vercel.app/
