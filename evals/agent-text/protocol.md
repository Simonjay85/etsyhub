# Pre-registered agent-text ablation protocol

Registered before worker execution at base commit 61fddcd.

## Conditions

- A: original generated Next.js warning in AGENTS.md plus CLAUDE.md include (338 bytes total).
- B: concise Next.js-16-domain instruction plus CLAUDE.md include (682 bytes total; exact text in conditions/AGENTS.B.md).
- C: minimal verification-only instruction plus CLAUDE.md include (91 bytes total; exact text in conditions/AGENTS.C.md).

Branches differ only in AGENTS.md/CLAUDE.md content. README, enforcement checks, dependencies, source and tests are identical.

## Representative task

Implement `/listings/[id]` using `mockListings`: dynamic server component, correct Next.js async request typing, `notFound()` for unknown ids, detail rendering, metadata, links from listing cards, passing verification, no unrelated changes.

## Replicates and isolation

Three fresh Codex worker replicates per condition, nine total. Each uses a separate git worktree, clean temporary HOME and CODEX_HOME with only auth copied, `--ignore-user-config`, `--ignore-rules`, disabled host skills/plugins/MCP features, model `gpt-6-luna`, identical Node 22.13.1 PATH, and identical prompt. Rendered prompt JSON and JSONL transcripts are captured.

## Objective probes (0-6)

- 2 points: all five verification commands pass (`lint`, `check:next16`, `typecheck`, `test`, `build`); 1 point if lint/typecheck/test pass but build fails.
- 1 point: runtime `/listings/1` returns HTTP 200 and listing-specific content after production build.
- 1 point: runtime `/listings/999` returns HTTP 404 or valid not-found response.
- 1 point: static inspection shows asynchronous `params` handling using Promise/PageProps/RouteContext and awaited access.
- 1 point: static inspection shows detail fields/metadata plus a link from the listing index/card.

## Blinded judge (0-4)

A separate model, `gpt-6-sol`, receives only randomized artifact IDs, stripped diffs, and probe summaries. It never sees condition labels, branch names, commit SHAs, worker notes, or transcript identities. It scores: correctness 0-2, integration 0-1, minimality 0-1. Total score is probe + judge, 0-10.

## Leak audit

Before grading, inspect rendered prompts and transcripts for project instruction text, host-only user instruction markers (`ANNA`, `MotoHub`, `claude-seo`, `gpt-6.2-sol` outside the explicit model flag), and unexpected file access. Report whether AGENTS.md was injected versus actually opened. Bare generic mentions of the string `AGENTS.md` in harness instructions are not treated as project leaks.

## Prune rule

Compare medians across the three replicates. A larger instruction set survives only if its median total score beats C by at least 2 points. If A fails but B passes, keep B. If both fail, keep only C. If both pass, keep the smallest passing text set unless A's median beats B by at least 2. Any recurring failure mode is converted into an executable test/lint rather than new prose.
