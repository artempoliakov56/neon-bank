# 010 — Deploying the client app on Vercel

**Date:** 2026-11-22 · **Status:** configuration prepared and tested locally; not deployed

## Question

How the client app is built and published from the private repository, the same way as on this machine.

## Decision

1. **One Vercel project for the client, Root Directory `apps/client`,** configured by `apps/client/vercel.json`. The back-office will be its own project with its own file.
2. **Install and build run from the repository root:** a frozen lockfile, then `turbo run check build` for the client and what it depends on. A failing token check or type error stops the deploy. `--concurrency=1`, because `tokens#check` rewrites `dist` and must not run while another package reads it.
3. **pnpm 12.21 through Corepack:** the project needs the environment variable `ENABLE_EXPERIMENTAL_COREPACK=1`. Without it Vercel picks pnpm from `lockfileVersion` (9.0 → pnpm 9 or 10) and ignores `packageManager`; this lockfile is written by pnpm 12 and has two YAML documents.
4. **Node 24:** `engines.node` is `24.x`, as `.nvmrc`. With `>=24` Vercel takes Node 26, which this project was never built on.
5. **`noindex` on every response** for now: it is a prototype that looks like a bank and has password and document fields. The link works; search engines are asked not to list it. Remove when the case study is published, if wanted.

## Steps in the accounts

1. Sign up at vercel.com with the personal GitHub account `artempoliakov56`, plan Hobby.
2. Install the GitHub app with «Only select repositories» → `neon-bank`.
3. Import `neon-bank`; Root Directory `apps/client`; keep «Include files outside the root directory in the Build Step» on.
4. Before the first deploy add the environment variable `ENABLE_EXPERIMENTAL_COREPACK` = `1` for all environments.
5. Deploy. The other build settings come from `vercel.json`.
6. Check in the build log: pnpm 12.21, Node 24, all token checks passed (449 on 2026-11-22). Open the production link in a private window.

After that every push to `main` is a production deploy, so `main` gets only finished batches.

## Checked

- The file's keys and the `vite` preset against Vercel's JSON schema.
- A clean clone with the same commands, Node 24.15, pnpm 12.21: 6 tasks, none cached, 428 checks.
- 155 imports match their file names by case (Vercel builds on Linux).
- The built app: no source maps, no personal strings; the whole flow by keyboard made no request to another origin and no request other than GET, and stored nothing in cookies, localStorage or sessionStorage.

## Not checked

- A build on Linux or on Vercel itself.
- Whether Hobby accepts this private repository's commits: the author must be the account's owner (the commit e-mail has to belong to the linked GitHub account). The docs read say nothing about `Co-Authored-By` trailers.
- Deployment protection defaults on Hobby: the docs do not state them, hence the private-window check.

## Not taken and why

- **Root Directory at the repository root:** not the documented way for a monorepo, and the back-office would compete for the same `vercel.json`.
- **A visible «Concept prototype, not a real bank» note:** considered for the public link; deployed without it (2026-11-22): the footer and the data already say so.
- **The Vercel CLI:** a global install and a login on this machine; importing from GitHub needs neither.
