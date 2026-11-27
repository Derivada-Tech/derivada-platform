# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `pnpm dev` — start Next.js dev server (Turbopack)
- `pnpm build` — production build (also runs TypeScript via Next)
- `pnpm start` — serve the production build
- `pnpm lint` — run ESLint (`eslint-config-next` core-web-vitals + TypeScript rules)
- `npx tsc --noEmit` — type-check only (the repo has no `typecheck` script)

There is no test runner configured. Both `pnpm-lock.yaml` and `package-lock.json` are checked in — pnpm is preferred (per scripts and recent commits) but be careful not to introduce drift between the two.

Required env: `NEXT_PUBLIC_API_URL` (see `.env.example`). The dev locale is **pt-BR** — most user-facing strings are Portuguese.

## Architecture

### App Router with auth-gated route groups

Routing lives entirely under `app/` (Next.js App Router). Two route groups split the auth boundary:

- `app/(public)/` — `/login`, `/signup`, `/403`, `/404`. Uses `(public)/layout.tsx` (top bar + footer).
- `app/(private)/` — `/dashboard`, `/customers`, `/users`, `/services`, `/works`, `/works/[id]`. Uses `(private)/layout.tsx` (TopNav shell).

`lib/utils/is-public-page.ts` is the single source of truth for which paths are public — it uses `url-pattern` and is consulted by the API 401 handler. Keep that list in sync when adding public routes.

Folders prefixed with `_` (e.g. `app/_components`, `app/(private)/_components`) are non-routable per Next.js convention. Shared UI primitives live in `app/_components/ui/<Name>/{Name.tsx, Name.module.scss, index.ts}` and are re-exported from `app/_components/ui/index.ts`. Follow this folder-per-component shape when adding new primitives.

Route-specific components should live beside their route in `components/`, for example `app/(private)/customers/components/...`. Prefer extracting substantial local UI such as chained modals, forms, and confirmation dialogs into these local components instead of keeping all JSX in `page.tsx`. Component-specific SCSS should be split with the component as `ComponentName.module.scss`; keep the route-level SCSS for page/list layout only.

### Auth & API layer

- `lib/api/index.ts` exports a configured axios instance plus `storageToken`/`storageRefreshToken`/`getToken`/`clearTokens`. Tokens live in `localStorage` under `userToken` / `userRefreshToken`.
- A request interceptor injects `Authorization: Bearer <token>`. A response interceptor on **401** clears tokens and redirects to `/login` — but only when the current path is not public (per `isPublicPage`). When adding new fetchers, throw rather than swallow errors so this interceptor sees them.
- All endpoints belong in `API_ROUTES` (`lib/api/routes.ts`); fetchers in `lib/fetchers/` should reference them by name, not hardcode paths.
- `lib/utils/jwt.ts` decodes the JWT client-side. It deliberately handles **.NET XML claim URIs** (`http://schemas.xmlsoap.org/...`) in addition to the short claim names — preserve both when adding new claim reads.
- React Query is configured globally in `app/providers.tsx` with `retry: 1` and `refetchOnWindowFocus: false`. Mutations follow the `lib/hooks/<entity>.ts` → `lib/fetchers/<entity>.ts` split (see `useLogin`/`useLogout` for the pattern).

### Toasts

`sonner` is mounted once in `Providers` (top-right, dark theme). Import `toast` from `sonner` directly in features.

### Styling system

- SCSS Modules (`*.module.scss`) for components; one global stylesheet at `app/globals.scss` defines CSS custom properties (`--surface-*`, `--on-surface*`, `--outline*`, `--primary`, `--radius*`, `--space-*`, font variables). **New components should consume these tokens rather than hardcoding hex values** — the codebase still has legacy inline-style/hex usage in older pages, but the `_components/ui/*` primitives are the target style.
- Prefer `rem` units for new fixed sizing values in styles. Use existing spacing/radius/font tokens when they fit; otherwise use `rem` instead of raw `px`.
- Fonts: `Inter` (body, `--font-inter`) and `Manrope` (headlines, `--font-display`), loaded via `next/font` in `app/layout.tsx`.
- `DESIGN.md` documents the visual language (palette, typography, spacing scale, component patterns) and is the canonical reference when judging visual decisions.

### Generic Table component

`app/_components/ui/Table` is the standard data table for list pages. It bundles search, optional per-column sort/filter (icons in the header), row actions, pagination (default `pageSize={10}`), and skeleton rows when `isLoading`. List pages (`/customers`, `/users`, `/services`, `/works`, `/works/[id]`, `/dashboard`) are migrated to it — prefer extending this component over hand-rolling new `<table>` markup.

### TypeScript / ESLint quirks

- `@/*` path alias maps to repo root (configured in `tsconfig.json`). Imports like `@/lib/api` and `@/app/_components/ui` are the convention.
- `strict: true` is on. The lint config includes the React Hooks rule **`react-hooks/set-state-in-effect`** — calling `setState` synchronously inside `useEffect` is a build-breaking error. Use the React-recommended "adjust state during render" pattern (compare a derived key, call setState in the body) or move the update to event handlers.
