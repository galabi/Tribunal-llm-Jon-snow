# Hosting options (task 6.1)

Read on 2026-12-16 by a web-reading subagent. Not verified by signing up. The host is the student's decision.

Needed: one always-running Node process (a trial continues after the request returns) and a persistent disk for SQLite. That rules out serverless hosting.

| Option | Monthly cost | Disk | Sleeps | Card | Source |
|---|---|---|---|---|---|
| Railway Free | $0 (the page states $5 of usage credit) | 0.5 GB | After 5–10 minutes without outbound traffic; wakes on request | No | [pricing](https://railway.com/pricing), [volumes](https://docs.railway.com/reference/volumes) |
| Railway Hobby | $5, includes $5 of usage | up to 5 GB | No | Yes | same |
| Fly.io, 256 MB + 1 GB | about $2.34 | yes | Optional | Yes | [pricing](https://docs.fly.io/about/pricing) |
| Render, paid + 1 GB disk | about $7.25 | yes | Not stated | Not stated | [pricing](https://render.com/pricing), [disks](https://render.com/docs/disks) |
| Hetzner server | from €5.49 plus VAT | server disk | No | Not stated | [cloud](https://www.hetzner.com/cloud/); you manage the server yourself |

- Render's free tier has no persistent disk.
- Oracle's free tier page could not be read.
- The GitHub Student Pack page lists $100 of Azure credit for students.
- Deploying from a GitHub repo and choosing the Node version were not described on the pages read.

## Decision

2026-12-16: the student chose Render ("i prefer render"), over the agent's recommendation. `render.yaml` uses the paid `0.5c-512mb` plan with a 1 GB disk.

## Agent's recommendation

Railway Free: no cost, no card, and it has a disk. The first visit after a quiet spell is slower. If it proves too small or the free terms differ at signup, move to Hobby ($5).
