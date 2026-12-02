# Changelog: three test files that no split of #532 touched stand between 900 and 1,000 lines

Issue #572. On 2026-12-01, `apps/desktop/test/chain-judgments.test.ts`, `apps/desktop/test/repositories.test.ts` and `apps/desktop/test/chain-run.ts` each stood between 900 and 1,000 lines, past the guide of 800 lines of `docs/architecture.md` *Overall layout*, and no split of issue #532 had touched them.

- **`chain-judgments.test.ts` is cut in two.** `chain-judgments.test.ts` keeps the groups on a round's record, a fix pass held to its record and the orchestrator's judgments. The new `chain-judgments-route.test.ts` holds the groups on a route left to the orchestrator and builds its own world.
- **`repositories.test.ts` is cut in two.** `repositories.test.ts` keeps the cases on what the store keeps of a work item and a repository and runs in the `logic` layer. The new `repositories-file.test.ts` holds the cases on the store's file, and `repositories-cases.ts` holds the helpers both read.
- **`chain-run.ts` is cut into three modules that import in one direction.** `chain-work-item.ts` holds the work item and the clock the cases name and what a case writes and commits in a worktree. `chain-roles.ts` holds what the fake roles answer with and the records a case commits itself, and imports `chain-work-item.ts` alone. `chain-run.ts` keeps the daemon a case runs on, its client, the stand-in for `gh` and the worlds, and imports both. Each test file that imported from `chain-run.ts` names the module that defines each name it imports, and no module exports a name another defines.
- **Each case keeps its full name.** The suite lists the same case names, with the same repeats, before and after the cuts.
- **The `check:` lines of `docs/` that name the cut files name the files that now hold their cases**, which the settle writes from `frame/design.md` `## Rule changes`.

Nothing a person sees in the app changes.
