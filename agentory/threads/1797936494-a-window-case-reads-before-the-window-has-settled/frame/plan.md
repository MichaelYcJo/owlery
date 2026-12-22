# Implementation Plan: a window case reads before the window has settled

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A probe names the order of events first, then the window or the case is changed | The order does not come up in the probe. | chosen: both issues ask for it, and a wait put into the case first would hide a press the window loses. Where the order does not come up, the phase record says so with the count of runs and what was recorded. |
| The case of the press is run again where it fails | A person's lost press stays unseen. | rejected: it answers the symptom. |
| Each case waits longer | The reads are single reads and no waits, so a limit changes nothing. | rejected. |
| How the window keeps a press | A guard at the wrong place holds a drawing for ever. | left to the build: the window already holds the drawing of lists while a button is down, and the build finds which path goes past that. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | What the window does between the two messages and under a press is named, a press a person makes is kept, and each of the three cases waits for what it reads. *Scope* items 1 to 4; S1 to S5. | In `apps/desktop`: `pnpm --filter @owlery/desktop run typecheck`, and `node scripts/test-in-electron.mjs` with `test/gate-line-view.test.ts`, `test/inspection-sheet-view.test.ts`, `test/daemon-open-pull-request.test.ts` and each file `node scripts/tests-reading.mjs <the changed paths>` prints for a changed source. `node scripts/documents-check.mjs` at the top. Each of the three cases passes in ten runs, and its order of events is shown by a delay put into the page or the daemon, since other work already loaded the machine. | af6110043 |

## Overlap with the release

Read on 2026-12-22: the frames of #1739, #1760 and #1786 on their branches. #1739 calls the delegated merge of `apps/desktop/src/daemon/release-merge.ts` and does not change it, and the test files its phases name are none of those this work changes. Both works change `docs/architecture.md` and its Korean edition, in different paragraphs. #1760 fixes #1801. No order is owed: the one that merges second merges the base.

## Operational impact

The work adds no migration, no environment variable, no configuration key and no dependency.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | Which prefix the pull request's title takes: `fix:`. | The issues' titles | the titles merged into the release branch |
| 2026-12-22 | Does the window hold a press for ten seconds after it lost the focus? Yes: the cost is that the lists are drawn up to ten seconds late where a release never reaches the page, and a shorter hold loses the click of a press held past it. The number is a judgment and no measurement. | `trail/phases/phase-1.md` | `docs/architecture.md`, the rule that a press outlasts the lists |
