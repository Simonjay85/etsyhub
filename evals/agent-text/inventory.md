# Agent-facing prose inventory

Inventory baseline: commit `6d130c7` (before enforcement work). The repository contained no `.cursor/rules`, `.agents/skills`, `.devin/skills`, architecture docs, or spec docs. Total agent-facing/prose surface found: 1,788 bytes in three Markdown files.

| File | Size | Classification | Disposition |
|---|---:|---|---|
| `AGENTS.md` | 327 B | Mostly a process warning. Breaking API details were mechanically enforceable; “read versioned docs” is a judgment/process instruction. | Converted concrete Next.js 16 requirements into lint, type generation, package-script checks, tests, and CI. Original text ablated and failed the prune rule. |
| `CLAUDE.md` | 11 B | Include/pointer only; no independent claim. | Kept as the exact `@AGENTS.md` compatibility shim because it is tiny and mechanically validated. |
| `README.md` | 1,450 B | Stock create-next-app boilerplate; largely restated scripts/framework facts. Contained stale `app/page.tsx` and Geist-font claims. | Deleted boilerplate and replaced with a concise project README. Never opened by any ablation worker. |

## Claim-level conversion

| Original claim | Executable replacement |
|---|---|
| Next.js 16 has breaking async request APIs | `typedRoutes`, `next typegen && tsc --noEmit`, generated `PageProps`/`LayoutProps`/`RouteContext` types, custom `next16/no-sync-request-types` lint rule |
| Middleware conventions changed | `next16/no-deprecated-middleware` lint rule plus `scripts/check-next16.mjs` file check |
| `next lint` removed | direct `eslint` script plus package-script check in `scripts/check-next16.mjs` |
| Heed deprecation notices | `next16/no-removed-apis` lint rule for removed/renamed imports, config keys, `experimental_ppr`, `images.domains`, and related Next.js 16 deprecations |
| TypeScript/generated types must be part of verification | `typecheck` script, `tsconfig.json` `.next/types` inclusion, CI workflow |
| Verification expectations | `lint`, `check:next16`, `typecheck`, `test`, `build`, and combined `verify` scripts; CI runs `npm run verify` |
