# Implementation Plan: a stand-in for gh spins for ever once its case's folder is gone (#491)

## Technical context

The tree as read at `ab8999a9`.

- `apps/desktop/test/chain-run.ts`, the unit `writeGhStandIn`, which writes the stand-in for `gh` for both `ghStandIn` and `standingWorld` (`frame/design.md` G8). Its lock's wait is the defect (G1).
- `apps/desktop/test/stand-ins.ts` and `apps/desktop/scripts/test-in-electron.mjs`, which make every stand-in a link whose `$0` is its own path (G3). This work changes neither.
- The eight test files of `frame/design.md` *Scope* item 3, each holding the waits G2 lists.
- `docs/testing.md` *Stand-ins*, *Waits*, *The layers* and *The runs of a work item*, as `frame/design.md` *Grounding* cites them.

## Alternatives considered

| # | Approach | Failure scenario | Verdict |
|---|---|---|---|
| A1 | End the lock's wait inside the stand-in once its script is gone, as H2 states, with the test the held call's wait two lines below already makes. | None found: G1 ends the call within one poll, and a call whose folder stands waits as before (S2, S6). | chosen: the wait itself is what spins, so the stand-in is the one place that ends it in every way a case can end, a test worker that died among them. |
| A2 | Give the lock's wait a time limit, after which the call gives up. | Under a whole run's load a call can wait at the lock longer than any limit, and would then fail where the case expected an answer (`docs/testing.md` *Stand-ins*: no limit ends a stand-in before the case read that it started). A limit also measures time where a state, the script's presence, can be read (`docs/testing.md` *Waits*). | rejected |
| A3 | Have the case's cleanup kill each call of `gh` by its process id. | The orphans of the issue had parent 1: their daemon and test worker were gone, so no cleanup ran for them. A cleanup ends only what a living case reaches. | rejected |
| A4 | Replace the lock with a structure that needs no wait: each call writes its notes under a name of its own, such as its process id, and the case numbers the calls when it reads them. | `GhStandIn#calls` lists the calls in the order they came, and `GhStandIn#heldBy` names a call by that number. Calls the watch makes at once would be ordered by file times, which tie for calls in the same instant, so a case could read the order wrong. | rejected: the premise that keeps the lock is that the cases read calls by their order of arrival, which needs one point that orders them. Checked in `apps/desktop/test/chain-run.ts` *GhStandIn*. |
| A5 | Bar each other wait of G2, as H1 states. | None found: a bar on a folder the case removes only at its cleanup leaves the wait as it was while the case runs (S5). | chosen |
| A6 | Leave a wait without a bar, with a comment that says why the case's cleanup ends it, which Done when 3 also allows. | The comment states a fact of another part of the code, the cleanup, which a later change can make false without editing the comment. A test worker that dies runs no cleanup, so such a wait outlives it. The bar costs no line where the comment costs one. | rejected |
| A7 | A bar on `$0` in every wait. | In a command handed to `/bin/sh -c`, `$0` is `/bin/sh`, which always exists, so the wait would never end (G4). | rejected |
| A8 | A bar on a folder in every wait, stand-in scripts among them. | No reader breaks, but the four waits that hold a bar in a script already test `$0` (G2), and two spellings would then stand for one case. | rejected: H1 keeps one spelling for each kind of loop. |
| A9 | The case in a new file `apps/desktop/test/gh-stand-in.test.ts` of the layer `process`. | None found: the file holds one subject, the harness's stand-in for `gh`, and #572 may later move that stand-in into a module whose name it matches. | chosen: `docs/architecture.md` *Overall layout* places a new subject in a file of its own. |
| A10 | The case in `apps/desktop/test/stand-ins.test.ts`. | That file's subject is `standIn` itself, and it imports nothing of the chain. Importing `chain-run.ts` would bring the daemon's modules into it for one case of another subject. | rejected |
| A11 | The case in `apps/desktop/test/chain-pull-request.test.ts`, beside the cases that use the stand-in. | The file is of the layer `pty`, holds 791 lines against the notice at 800, and is past its layer's time budget (#572). A case that starts no daemon needs none of that. | rejected |
| A12 | The case parks its call at the lock by leaving the lock standing, reads that the call waits, and then takes the folder away (S1). | None found: the red run, with the bar removed, spins and fails the case's 1-second bound, and the case then stops the call by its process id (S3). | chosen |
| A13 | The case makes its call after the folder is removed, as the issue's Done when 2 reads word for word. | The stand-in's script is gone with the folder, so the call cannot start, and it fails at once on the old code too. The case would pass against the defect it is written for and pin nothing (contract rule 15). The call that spins is one that read its script before the removal and waits after it, which A12 makes. | rejected |
| A14 | Remove the folder a fixed time after the call starts, with no lock standing. | A call that has not yet read its script fails at once and passes on the old code, and one that has read it races the removal. The case would measure time where a state can be read (`docs/testing.md` *Waits*). | rejected |
| A15 | State the rule in `docs/testing.md` *Stand-ins* through `## Rule changes`. | None found: one paragraph in each edition. | chosen: four waits held a bar with a comment, and 15 still lacked one (G2), so a convention held in comments did not reach the next writer of a stand-in. |
| A16 | A case that reads the test tree and refuses a wait with no bar. | A pattern finds only the spellings of a wait it names, and would refuse a correct bar written on another line. Whether a loop waits for a file is a reading of the text, which `skills/core/SKILL.md` keeps out of a script's gate. | rejected: the search of S4 checks this work's own close, and the round reads each later stand-in against the rule. |
| A17 | The exit code the stand-in gives where its script is gone (H2). | No reader breaks on the number: the case reads a code other than 0, and a daemon reads any such code as a failed `gh`. | left to the build: H2 fixes only that the code is not 0. |
| A18 | How the case reads that its call waits at the lock (S1). | No reader breaks on the means, provided it is a state the case reads and not a time. | left to the build |
| A19 | Which folder each bar of a command handed to `/bin/sh -c` tests, within H1. | No reader breaks on which, provided the case removes it only at its cleanup or with its temporary folder (H1, S5). | left to the build |
| A20 | Whether the case of *Scope* item 2 also runs the stand-in written whole, with no wrapper named. | No reader breaks: S7 holds by G3 either way. | left to the build |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | `frame/design.md` *Scope* items 1, 2 and 3; H1, H2 | The suites the change falls in are the desktop suite, `pnpm --filter @owlery/desktop run test`, and its built-app layer, `pnpm --filter @owlery/desktop run test:app`. Their whole runs are the broad gate's. The phase runs, in `apps/desktop`, each file `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints (from the repository's top), as `node scripts/test-in-electron.mjs test/<file>`, and each file of the layer `app` among them as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>`. It runs `pnpm run typecheck` in `apps/desktop` once. Runs on the real path: Done when 1 and 2 by the case of `test/gh-stand-in.test.ts`, which runs the stand-in as `ghStandIn` makes it under the launcher, with the arguments the daemon gives `pr view`, shown red with the bar removed from the lock's wait; Done when 3 by the search of S4 over the tree, which prints nothing and exits 1. | 490c43fd |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #564 `refactor/564-importers-and-comments-still-name-the-old-paths` | It re-points the imports of every file under `apps/desktop/test`, the eight files of *Scope* item 3 and `chain-run.ts` among them, and adds `apps/desktop/test/citations.test.ts`, which reads every `path#unit` citation of the tree, those of this work's new file and comments among them. Its branch held its frame and phase 1 at `50ce3ad9` on 2026-12-01. | #564 | It is further along, and this work's edits stand on loop lines and not on import lines, so the merge of the base into this branch should be textual. This work's gate then runs #564's citation case over this work's citations inside rounds it spends anyway. |
| #572 (no branch on 2026-12-01) | It splits `apps/desktop/test/chain-run.ts` by subject, `writeGhStandIn` and `ghStandIn` among what it moves, and re-points each importer, this work's new file among them. | #491 | This work changes one line inside `writeGhStandIn`, which #572 then moves whole. The other order would have this work find its line in a moved unit after #572's larger diff. #572 also follows #564 by its issue. |
| #441, #443, #444, #448 `test/441-443-444-448-flaky-cases-under-load` | #441's case of the daemon's stop line stands in `apps/desktop/test/daemon-restart.test.ts`, whose hook wait this work bars. The branch held its routing alone at `92536634` on 2026-12-01. | #441 | The two changes stand in different cases of the file. That item is ordered before this one in the milestone, and this work's one line in the file merges with the base it brings. |
| #496 `test/496-the-built-app-layer-times-out-with-the-lid-closed` | It may change `apps/desktop/scripts/test-in-electron.mjs`, which writes the wrapper whose `$0` H1 and the case read (G3). The branch held its routing alone at `f48cf93d` on 2026-12-01, and its issue names the app's drawing with the display off, not the wrapper. | #491 | This work is the smaller diff. A later change to the wrapper's `$0` would then meet the case of *Scope* item 2 in #496's own runs. |

#570, #546, #535, #553 and #529/#541 were read from the paths their issues and the spawn name, and none meets this work.

## Operational impact

None. The work changes the suite's harness and its cases. It adds no dependency, no variable of the environment and no migration, and it does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-01 | What did the reading at the spawn propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject. *Scope* items 1 and 3 with H1 and H2 hold the issue's first and third *Done when* items. The second item's case holds a call that waits on the lock while the folder is removed, where the issue's words remove the folder before the call; A12 gives why the literal reading would pass on the old code, so the frame meets the item's intent, and `pr.md` quotes A12. The crafter runs on Opus: the build reaches nine files and a rule of `docs/testing.md`, past what the owner's words on Sonnet cover. | The frame at `d14cb6ec`, read against `gh issue view 491` on 2026-12-01 | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*, of the AgenticSeal plugin 0.45.0 |
| 2026-12-01 | Fold after phase 1, sent as two decisions: the *Verified by* cell of row 1 names every `app`-layer file the listing prints, not `daemon-restart.test.ts` alone; and S1's case takes the folder away in one step with its lock, where the frame said it removes the folder. The framer agreed with the first and agreed with a change to the second, in `3453fed3`. | `trail/phases/phase-1.md`, its *Departures*; `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths | `skills/implement/orchestration.md` *A decision made after the frame is committed is folded*, of the AgenticSeal plugin 0.45.0 |
| 2026-12-01 | Which prefix the pull request's title takes: `test:`, since the work changes the suite's stand-ins and adds a case, and no shipped code; `fix:` came closest, for the defect of a stand-in that spun for ever, but that defect is the suite's own. | `frame/design.md` *Scope* | `skills/commit-pr-convention/SKILL.md` of the AgenticSeal plugin 0.45.0 |
