# QazaqTrip

QazaqTrip helps travelers discover Kazakhstan, plan itineraries, estimate trip budgets, and save favorite destinations.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/qazaqtrip run dev` — frontend, started through its managed workflow
- Supabase Auth and personal data require `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and the Supabase migration described below. The AI demo requires no AI API key.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/qazaqtrip/` — React, TypeScript, Tailwind travel application.
- `artifacts/api-server/` — shared server scaffold, available for future server-side integrations.

## Architecture decisions

- This first release is a working educational demonstration, not a booking service.
- Supabase Auth now protects the application. Configure `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (only `sb_publishable_` keys are accepted) before building. Never use a service role or secret key in the frontend.
- Apply `supabase/migrations/202611280001_auth_and_travel.sql` in Supabase first. See `SUPABASE_SETUP.md` for email/SMTP, Google OAuth/manual identity linking and production checks.
- Authentication offers only email/password and Google. Phone/SMS sign-in is intentionally removed. **Why:** the user requested removal from the app only, without changing Supabase authentication settings, existing accounts or stored data. Do not delete legacy phone-linked accounts or reintroduce phone authentication without an explicit request.
- Favorites, routes, draft, budgets, the last 40 chat messages and profile now load/save to RLS-protected Supabase rows. Personal stores are memory-only; SDK manages persistent auth sessions. Old guest localStorage data is preserved for explicit profile import, never assigned automatically.
- Writes are debounced, transactional and version-checked. Do not remove sync errors, conflict handling, or the pending-write guard on logout.
- The AI assistant may use an explicitly labeled demonstration provider; never present its recommendations or estimated prices as verified current facts.
- Future real AI providers must connect through the server. Never embed provider credentials in browser code.
- PWA caches only the public static shell and catalog photos, never Supabase/auth/API responses or personal data. Offline restarts intentionally require a network connection to hydrate private data; do not add a personal offline store without a separate privacy decision.
- Service Worker runs in production only to avoid stale Vite/HMR modules. Updates require an explicit action and must not bypass pending-write protection. See `PWA_SETUP.md` for installation and verification.
- Production auth callbacks must use the verified published origin, not the initiating Preview origin. **Why:** PKCE verifiers are origin-bound; moving only the callback can break login. A wrong-origin production page must move to the canonical login before initializing Supabase, without forwarding codes/tokens. Development and isolated test builds stay local.
- Auth diagnostics must allowlist error metadata and never log payloads, headers, arbitrary provider messages or personal data. Public Auth settings cannot prove SMTP credentials or configured quotas; do not present default limits as inspected project values. See `AUTH_DIAGNOSTICS.md`.

## Product

Discovery catalog, destination details, Leaflet/OpenStreetMap map, itinerary builder, budget calculator, favorites, and a demonstration travel assistant.

## User preferences

- Russian, Kazakh, and English interfaces; Russian by default.
- White, dark green, sand, and beige visual identity with real Kazakhstan photographs.
- All main interactions must work; no static-only mockup, dead buttons, or empty sections.
- The project must be suitable for presenting to a teacher as a finished demonstration.
- Extend the existing app incrementally: preserve its design, pages, Supabase connection and real features. PWA does not mean a rewrite, native-store submission, or replacing real functions with mocks.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
