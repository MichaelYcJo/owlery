# Implementation Plan: the runs a change needs are told from their words

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One reading of the launcher's words, by vitest's own reader, in `apps/desktop/scripts/launcher-words.mjs`, which both the launcher and the count of slots stand on | vitest's reader changes its answer in an upgrade | chosen: the run itself would change with it, since vitest reads the same words. This replaces the second reading in `suite-turn.mjs`, and nothing kept that one: its only premise was that a value cannot be told from a file. |
| Every slot where the words do not say which files run: refused words, no filter beside `--all`, or another root, configuration or folder of tests, in either spelling | A run with `--config=<file>` and one `logic` file now waits, where it asked none | chosen: such words can run files the count does not see, and one rule for both spellings is the issue's own ask. No script of `apps/desktop/package.json` uses them. |
| An empty list of the patterns that rerun every file, in the listing's call of vitest | A changed dependency lists its readers alone | chosen: the listing answers which files read a path. `frame/design.md` *What each narrowing could miss* names what answers for a dependency. |
| A `package.json` whose parsed object differs in its top-level string `version` alone is no change of the harness | A formatting change passes with it | chosen: every reader of the file parses it, and a file that reads it at all is in the listing |
| The built-app files still run after a moved version | Such a gate keeps most of a built-app run's time | chosen: they read the version through the build (`frame/grounding.md` *Facts*) |
| When the launcher loads vitest's reader for words that hold `--all` | A tree without vitest fails at the import, or each whole run pays the load | left to the build: S4 states the result, and no one else breaks on how it is reached |
| The names and arguments of what the two new modules export, and the words of the gate's sentence for a moved version | A later reader looks for a name the frame gave | left to the build: S8 states what the sentence says, no program reads it, and each caller is in the same phase |
| Each further comment or docstring that states an old reading, outside the policy root | A comment says that a word without `=` names no file | left to the build: the proofer reads which ones the build found and changed, in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The files fall in the suite `pnpm --filter @owlery/desktop run test:unit`. No path that `test:app` takes as its input changes.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A run of one test file with a filter or a bail takes the slots of that file alone, however the option is written. *Scope* items 1 and 2, and item 5 for the slots; S1 to S5. | The narrow runs. The rows for `--bail 1` and `-t <name>` are seen red against the old reading. For #581's *Done when*, on the real path: in `apps/desktop`, `node scripts/test-in-electron.mjs test/<a logic file> --bail 1` and the same with `-t <name>` run while another process holds the machine's turn, and neither prints a line that it waits. The case that starts the launcher holds the same on a port of its own. | `babbb2273` |
| 2 | nothing | A changed `package.json` runs the files that read it: the listing names them, and a later broad gate stops running every file for a moved version. *Scope* items 3 and 4, and item 5 for the listing and the gate; S6 to S10. | The narrow runs. The case of the listing and the case of S8 are seen red against the old code. For #561's first *Done when*, on the real path: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` from the repository's top prints fewer files than the suite holds, each test file that `scripts/suite-reads.mjs` declares for that path among them. For its last comment: a case runs the real `scripts/gate.mjs` in a temporary repository with the version moved, with a stand-in for `pnpm` alone, and reads which files it was asked to run. The run with the real `pnpm` is the orchestrator's, since no agent runs the broad gate: after this work item's broad gate has passed, in a clone of the branch that holds its record, with the `version` of `apps/desktop/package.json` changed and not committed, `node scripts/gate.mjs` says that the version alone differs and runs the listed files. | `704f69b04` |

The phases stand apart, and either can merge alone: phase 1 closes `#581` and phase 2 closes `#561`. Phase 1 goes first, since the runs of phase 2 with a filter then stop waiting. No phase spawns an agent, and none needs a platform the build lacks.

## Overlap with the release

Read on 2026-12-23: the issues below, #1773's branch, and the branches of #139 and #1277, whose frames were being written.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1277, with #1757, #1155 and #1479 | `docs/testing.md` and its Korean edition where that work changes a rule: its subject is *Waits*, and this work's is *The runs of a work item*. None of the test files this work grows holds a fixed wait that #1479 lists. | either | They would meet in text alone, and the later one merges the base |

#1773 changes the chain command's signals, its cases and `docs/architecture.md`, and #139 the settle. Neither #1773's diff nor the issue of #139 names a file of this work. Each of them gains from this work when it merges: its later gate no longer runs every file for a moved version. A merge of this work itself changes `apps/desktop/scripts/`, a path of the harness, so the next gate of each open work item that takes it runs every file once.

## Operational impact

No migration, environment variable, configuration key or dependency is added. A listing of a `package.json` now reads the import graph and takes as long as any other listing. A run of the launcher that names another root, configuration or folder of tests with `=` now takes the slots of a whole run. The version is not moved by this work item.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | What did the reading of the frame against the issues propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, in the commit that holds this row. #581's *Done when* items stand in S1 to S3, #561's in S6 and S8. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-23 | Which prefix the pull request's title takes: `fix:`. | A run of one file waited for the whole machine's turn, and a change of a `package.json` asked for every test file. Both are defects of the repository's own tools. | `docs/roadmap.md` *Releases and the tracker*; AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-23 | Which release does this work ship in? Release 0.18.0, in place of 0.19.0. | Its round ended with nothing open, it stands on no other work item, and each later work item's runs are shorter once it merges. | `CLAUDE.md` *Work items across sessions and machines*, the rule on a unit of work that stays small enough to merge before what it stands on moves |
