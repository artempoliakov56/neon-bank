# 001 — Project setup

**Date:** 2026-11-21 · **Status:** accepted

## Question

Where the project lives, how it is kept, and what it is made of, before any code is written.

## Decision

1. **Own repository, own folder.** The project is self-contained; nothing personal or unrelated lives here. It starts private and becomes public when stage 1 is deployed.
2. **Git identity is local to this repository** (`git config` without `--global`): the global identity on this machine belongs to other work and must not change.
3. **Code is the source of truth.** The Figma mockups are a reference for look and flow only; values come from the token scripts (see [docs/rules.md](../docs/rules.md), section 1).
4. **Monorepo:** pnpm workspaces + Turborepo; `packages/tokens`, `packages/ui`, `apps/client`, `apps/backoffice`, `apps/demo`, `tools/*` (see [docs/architecture.md](../docs/architecture.md)).
5. **Stack:** Vite, React, TypeScript, Tailwind v4, shadcn/ui on Base UI, Lucide icons, Storybook, Playwright + axe for checks, GitHub Actions for CI, Vercel for hosting.
6. **Tokens:** W3C DTCG format, three tiers (primitive → semantic → component), OKLCH, dark theme first (the brand is dark) and light second.
7. **Knowledge kept in the repository:** `decisions/` for decisions, `docs/` for rules and architecture. Every step ends with a commit.
8. **Built in stages**, each ending with something that can be shown.

## Mine

The stack choice beyond shadcn/ui and Base UI (Turborepo, Playwright, Vercel) is a default, not a requirement; it can change in a later decision.

## Not taken and why

- **A single app with folders instead of a monorepo:** simpler, but the point of the project is to show a design system shared by two products; separate packages make that visible.
- **Hosting on a third-party sharing page:** the link would point to a third-party domain and could not take a custom domain.

## Cost

A monorepo means more setup on day one (workspace config, shared TypeScript and Tailwind config). Accepted: it is done once.

## Open

- Remote repository and hosting accounts: set up by the owner.
- Custom domain: later.
