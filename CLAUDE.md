# Project Instructions

## Technology Stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- Payload CMS
- PostgreSQL

## Architecture
- Use reusable components.
- Keep frontend and backend logic organized.
- Use Payload for content management.
- Implement role-based access control.
- Keep client data isolated.

## Development Rules
- Use responsive layouts.
- Follow modern UI/UX principles.
- Write maintainable TypeScript.
- Validate all inputs.
- Write tests for important functionality.
- Never expose secrets or API keys.

## How this codebase applies these rules

- **Where things live**
  - `src/collections`, `src/globals`, `src/blocks`, `src/fields`: Payload content model (backend).
  - `src/access`: all RBAC logic. Roles are `admin`, `editor`, `client`. Reuse these helpers; do not write inline access checks.
  - `src/actions`: server actions (form handling). `src/lib`: shared server utilities, queries and Zod validation.
  - `src/components`: reusable UI. `components/blocks` renders CMS blocks, one component per block type.
  - `src/app/(frontend)`: public site and client portal. `src/app/(payload)`: generated admin/API routes; do not edit by hand.
- **Client data isolation**: any collection holding client data must have a `client` relationship and use `staffOrOwnClient()` for read access. Frontend queries must pass `user` and `overrideAccess: false`.
- **Validation**: put shared rules in `src/lib/validation.ts` (Zod) and reuse them in both server actions and Payload field `validate` functions. Links must pass `isSafeHref`.
- **Secrets**: only in `.env` (git-ignored). Add new variables to `.env.example` with placeholder values.
- **After changing the content model**: run `pnpm generate:types`, then `pnpm payload migrate:create <name>` and commit the migration.
- **Before committing**: `pnpm lint && pnpm typecheck && pnpm test` (plus `pnpm test:e2e` for UI changes).
