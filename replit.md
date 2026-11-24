# QazaqTrip

QazaqTrip helps travelers discover Kazakhstan, plan itineraries, estimate trip budgets, and save favorite destinations.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/qazaqtrip run dev` — frontend, started through its managed workflow
- The travel demo does not require database credentials or AI API keys.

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
- Favorites and itineraries stay in the visitor's browser using localStorage, as requested. They are not synchronized across devices.
- The AI assistant may use an explicitly labeled demonstration provider; never present its recommendations or estimated prices as verified current facts.
- Future real AI providers must connect through the server. Never embed provider credentials in browser code.

## Product

Discovery catalog, destination details, Leaflet/OpenStreetMap map, itinerary builder, budget calculator, favorites, and a demonstration travel assistant.

## User preferences

- Russian, Kazakh, and English interfaces; Russian by default.
- White, dark green, sand, and beige visual identity with real Kazakhstan photographs.
- All main interactions must work; no static-only mockup, dead buttons, or empty sections.
- The project must be suitable for presenting to a teacher as a finished demonstration.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
