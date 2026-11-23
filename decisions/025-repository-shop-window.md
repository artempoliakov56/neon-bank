# 025 — The repository as a shop window: README, CI, lint in the apps, three Vercel projects

**Date:** 2026-11-23 · **Status:** built on a branch; CI and Vercel wait for the owner's push and accounts. First numbered 023; renumbered on 2026-11-24, because the bank after verification took 023 and 024 on `main` meanwhile.

## Question

The owner, 2026-11-23: the one GitHub repository should be «a case to be proud of». What does a visitor need to see and run, which checks run without this machine, and what has to happen before it goes public?

## Decision

1. **README at the root:** what it is (a made-up bank, the KYC flow and the back-office reviewing it, one design system), the three apps and the kit playground with their commands and ports, the architecture as a diagram (tokens → kit, case model → apps → demo), how it is checked, the decisions as the design record, five pictures, and a plain note that everything is synthetic. The pictures are copies of the browser checks' own captures (`tools/check/out`, 2026-11-23, build `c8d34bc`), tracked in `docs/images`; the client's is the phone cut out of the demo's first capture. Every name in them is from the examples, every e-mail at `example.com`, every document says SPECIMEN.
2. **CI in GitHub Actions** (`.github/workflows/check.yml`), on every push and pull request:
   - **check:** Node from `.nvmrc`, pnpm from `packageManager` through Corepack (as on Vercel, 010), a frozen lockfile, `pnpm check --concurrency=1` (one task at a time for the reason of 010, point 2).
   - **browser:** after it, `pnpm check:browser` with the runner's own Chrome (`CHROME_PATH=/usr/bin/google-chrome`); the pictures are kept as the run's artifact for 14 days. Ubuntu 24.04 limits the user namespaces Chrome's sandbox needs, so the job lifts the limit on its throwaway VM rather than starting Chrome with `--no-sandbox`. **Not a gate yet** (`continue-on-error`): the checks were only ever run on Windows; geometry with another font rasteriser, timing on a slower machine and Linux paths are unproven. After its first green run on GitHub, `continue-on-error` is removed.
3. **Lint in the three apps, as in the kit:** each app has the kit's `eslint.config.js` (JS and TypeScript recommended, the rules of hooks, Vite's fast refresh) and `lint` = `eslint . --max-warnings 0`; the kit's script got `--max-warnings 0` too. A `lint` task in Turborepo; `pnpm check` is now `turbo run check lint`, and every Vercel build runs it.
   - ESLint and its plugins are the apps' own dev dependencies, not the root's: typescript-eslint 8 wants TypeScript below 6.1, the apps and the kit have 6.0, the root has 7.
   - **Four findings, all on purpose in the code, are switched off in those files only, with the reason in the config:** `apps/client/src/app.tsx` hands its prototype controls to the page after every render, an effect with no dependency list (`exhaustive-deps`); `apps/backoffice/src/prototype.tsx` resets the screen to its skeleton when the States switch changes (`set-state-in-effect`); `apps/backoffice/src/queue/queue-screen.tsx` judges the queue's rows once a minute, `now.slice(0, 16)` in the dependency list (`use-memo`, `exhaustive-deps`). Not fixed here: another session was building in `apps/*/src` at the same time. Whoever next changes one of those files rewrites it so the rule holds and deletes its line from the config.
4. **Three Vercel projects from the one repository** (021's recommendation): the demo, the back-office, the client. Each has a `vercel.json` like the client's (010): install and build from the root with a frozen lockfile, `turbo run check lint build` for the app and what it depends on, one task at a time, `noindex` on every response. The demo imports the client's and the back-office's sources by path, so its build also runs their checks (`--filter=@neon/client --filter=@neon/backoffice`). The back-office needs no rewrites: it moves between the queue and a case through the query string only (`?case=NB-…`); the demo has two pages, `index.html` and `phone.html`, both in `dist`.
5. **`docs/architecture.md` says what CI runs** (section 8) and how lint runs (section 4); the plans that are not built are marked as such.

## The owner's steps

**Before anything is public** (nothing of this was changed here):

1. **The Figma file key** of the mockups was in a code comment, and the file opens for guests; the mockups hold the owner's name and e-mail in field values. **Done, 2026-11-25:** the key is out of the repository and its history; the case will link a clean copy of the mockups made for showing (the owner renames the file).
2. **Commits are signed with a personal Gmail** as the author e-mail, in every commit since the first. Public, it can be read by anyone with `git log`. Options: leave it; or, before the first public push, switch the local identity to GitHub's `…@users.noreply.github.com` address for new commits (old ones keep theirs unless the history is rewritten, which changes every hash). Vercel Hobby wants the commit's author to be the account's owner (010): the noreply address of the same GitHub account counts as the account's. **Decided by the owner, 2026-11-24: the e-mail may stay public** («пусть будет мой эмэйл, ничего страшного»), in the commits and in the mockups alike; nothing to change.
3. **Licences** of the table photo and the camera picture (012): **settled, 2026-11-25:** the pictures were made for this project, with the mockups only as a reference.
4. **A licence for the repository:** there is none, so by default all rights are reserved and others may only look. For a portfolio that is a valid choice; if others may reuse the code, add one (MIT is the usual).
5. **Working notes** stay out of the repository (2026-11-25): only the code, the docs and the decisions are published.

**GitHub, after the push:**

6. After the push the first run of «check» appears under Actions. If «browser» is green, remove its `continue-on-error`; if red, its pictures are in the run's artifact «browser-check-pictures».
7. In the repository's settings, *About*: a description (e.g. «A made-up bank, built code-first: a KYC flow and the back-office that reviews it, on one design system») and, once deployed, the demo's link as the website. Optionally *Branches → main*: require the «check» job before merging.

**Vercel, three projects** (the steps of 010, once per app):

8. Sign up at vercel.com with the GitHub account `artempoliakov56`, plan Hobby; install the GitHub app for `neon-bank` only.
9. *Add New → Project → neon-bank*, three times, with **Root Directory** `apps/demo`, then `apps/backoffice`, then `apps/client`; keep «Include files outside the root directory in the Build Step» on. Names, for example: `neon-bank-demo`, `neon-bank-backoffice`, `neon-bank-client`.
10. In each, before the first deploy: the environment variable `ENABLE_EXPERIMENTAL_COREPACK` = `1` for all environments. The rest comes from each `vercel.json`.
11. Deploy; in each build log: pnpm 12.21, Node 24, the token checks and lint passed. Open each production link in a private window; in the demo, run the loop once (Jump to → Check Your Details, Submit, open the case, verify).
12. Put the three links into the README's table (a «Live» column) and the demo's into *About*.

Every push to `main` then deploys all three. If Vercel offers to skip a project whose folder and workspace dependencies did not change, leave it off for the demo: it takes the client's and the back-office's sources by path, not as dependencies, so a change there would not redeploy it.

## Checked

On 2026-11-23, on Windows, Node 24.15, pnpm 12.21:

- `pnpm check`: 12 of 12 tasks, lint clean in the three apps and the kit. Before the four lines in the configs, lint failed with exactly the four findings above; a warning fails it too (`--max-warnings 0`).
- The three `vercel.json` build commands, run from the app's folder as Vercel does, without Turborepo's cache: each passed and left its `dist` (the demo: `index.html` and `phone.html`).
- The pictures in `docs/images` looked through one by one: synthetic names, `example.com`, SPECIMEN; no real person, document or address.

## Not checked

- Either CI job on GitHub: the workflow has not run, because nothing is pushed. The action versions (`checkout@v5`, `setup-node@v5`, `cache@v4`, `upload-artifact@v4`) are the current ones as far as known here.
- The browser checks on Linux at all.
- A deploy on Vercel (010's «Not checked» holds for all three).

## What is mine

The README's wording and order, the choice of pictures, the CI's two jobs and the browser job not being a gate at first, the lint findings kept and switched off per file, the project names on Vercel.

## Not taken and why

- **One ESLint config at the root for all apps:** the root's TypeScript 7 is outside typescript-eslint's range; a shared config file would resolve its plugins from wherever it lies. Four short copies of one config, each saying where it comes from.
- **Fixing the four findings here:** the same files were being changed by the bank's work at the time; a rewrite here would have collided with it.
- **The browser checks as a gate from the start:** a red mark on the first push for an unknown Linux difference would say «broken» about a project that is not.
- **Screenshots taken anew for the README:** the checks' own captures of the same build are what the checks saw; a second capture would be another moment of the same thing.

## Cost

Six dev dependencies in three apps, a lockfile change in their importers only; one workflow; two `vercel.json`; four lines in lint configs to remove later.
