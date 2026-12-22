# Implementation Plan: 1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The crafter runs the command in its own session, once over the tree, after its other runs and before it hands back | A session skips the run, and the broad gate finds the failure as it does today | chosen: the session that made the change repairs it, and nothing worse than today's order follows where it does not run |
| The rule stands in `skills/verify/SKILL.md`, and the crafter's definition and contract rule 2 point to it | A role that opens the pointer's file at another step misses the rule | chosen: a crafter opens that section for the set it runs before a hand-back, and one home keeps the texts from parting |
| A key that does not read stops no stage | A typing error in the key passes unseen | chosen: the prompt names it, the hand-back repeats it, and the broad gate runs the checks all the same |
| The words of the prompt's line, and how the reader shares code with `testsReadingOf` | none: S1 to S3 hold on either way | left to the build: no other person, program or later phase breaks on either way |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A repository names its fast whole-tree checks, and each crafter the daemon starts is told to run them before it hands back and what to do with a failure. *Scope* items 1 to 4; H1 | The files `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the changed paths, under `pnpm --filter @owlery/desktop run test` and, for the built-app files among them, `test:app`; the typecheck; `node scripts/documents-check.mjs`. S7 by a case that reads this repository's own file. S8 by a run of the built app that starts an agent, which the orchestrator takes | dbda2caab |

## Overlap with the release

As their branches stood on 2026-12-22.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1790 | `apps/desktop/src/daemon/chain/prompts.ts` (another function), `docs/architecture.md` (another paragraph) | whichever is cleared first | The two touch no common unit; the later one merges the base |
| #1794 | `apps/desktop/src/daemon/build-stages.ts` (another function) | whichever is cleared first | The same |
| #1793 | `apps/desktop/role-bundle/skills/verify/SKILL.md`, where its branch changes it | #1793 | It is in its last round, and this work's row in the table is one line to place again |
| #1795, part two | `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` *2* and `skills/verify/SKILL.md`: who runs the broad gate where a repository names a check | this work | Part two waits for #1790 and #1793, and its text then says what this run is beside the named check |

## Operational impact

One optional key of `agentory/config.json`. No migration: a repository without the key keeps its behaviour, and an Owlery older than this work ignores the key.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | Which prefix the pull request's title takes: `feat:` | A repository can name something it could not, and the issue's title is one | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-22 | Whether a person has a question to answer before the build: no | The issue holds what #1795's frame settled and leaves one alternative, which the frame drops with its grounds | `docs/architecture.md` *Code runs the order, the orchestrator judges* |
