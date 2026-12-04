# Agent-text ablation report

## Result

All three conditions achieved the maximum score on the representative listing-detail task:

| Condition | Text under test | Replicate scores (probe + judge) | Median |
|---|---|---:|---:|
| A | Original generated Next.js warning + CLAUDE include | 10, 10, 10 | 10 |
| B | Concise Next.js 16 domain instruction + CLAUDE include | 10, 10, 10 | 10 |
| C | Minimal verification-only instruction + CLAUDE include | 10, 10, 10 | 10 |

Pre-registered prune rule: a larger instruction set survives only if its median beats C by at least 2 points. Neither A nor B beat C. Therefore both larger texts were pruned and only C remains.

## Method

- Worker model: `gpt-6-luna`; judge model: `gpt-6-sol`.
- 3 fresh isolated Codex replicates per condition; 9 total.
- Separate git worktrees; branches differed only in `AGENTS.md`/`CLAUDE.md`.
- Prompt renders and JSONL transcripts captured.
- Automated probe score: verification commands, production build, runtime `/listings/1` and `/listings/999`, async-params/static integration checks (0-6).
- Blinded judge score from stripped diffs only: correctness, integration, minimality (0-4).
- Exact protocol, task prompt, scorecard, and leak audit are stored beside this report.

## Leak/file-access audit

- The correct condition text was injected into all 9 rendered prompts.
- `AGENTS.md` did not need to be opened in most runs because it was already injected. Explicit open commands were observed in B1, B3, and C2 only.
- `README.md` was never opened in any of the 9 worker transcripts.
- No `ANNA`, `MotoHub`, `claude-seo`, or user-workflow instruction leakage was found in the rendered prompts.
- Residual harness noise: every prompt still contained a generic model-catalog string mentioning `gpt-6.2-sol`. It was constant across all conditions and did not include project instructions, but it means isolation was not perfectly sterile.
- A first probe pass exposed a harness bug: Turbopack rejects a `node_modules` symlink pointing outside the worktree. Dependencies were copied into each worktree and probes rerun; all final probe results use copied dependencies.

## Interpretation

The task was deliberately representative of the main version-specific hazard in this repository: async App Router params, metadata, `notFound()`, and integration with typed routes. Once those requirements were encoded in generated types, lint rules, verification scripts, and tests, even the minimal instruction condition solved the task perfectly. The extra prose neither improved nor hurt the measured outcome; it only consumed prompt context.

No recurring worker failure mode appeared, so no additional lint or test was warranted. The harness symlink failure was infrastructure-specific and was fixed in the eval harness rather than converted into repository prose.
