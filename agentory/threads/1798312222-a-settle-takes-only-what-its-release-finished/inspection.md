# Inspection: 1798312222-a-settle-takes-only-what-its-release-finished

`<clone>` is a clone of the audited commit, `<scratch>` the inspection's scratch directory, and each command on a test ran in `<clone>/apps/desktop`. `T` stands for `node scripts/test-in-electron.mjs`. `test_tmp_probe.cjs` calls the settle's readers of the audited commit, and of the base where a row says so, over repositories git made for each case. The rows down to the one on `newestTag` ran at `76081aa24`, and the rows below it at `515a943b4`, where the two scripts called the bundled source in node and no command of the suite ran.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases on #1744 are red on the settle before the change | `trail/phases/phase-1.md`, *The cases shown able to fail* | `agentic red --from eb14653ca --tests "T test/settle.test.ts test/release-settle-judgment-git.test.ts --testNamePattern=1744" src/daemon/settle.ts src/daemon/release-settle-judgment-git.ts src/daemon/earlier-releases.ts src/daemon/plan-parts.ts` | holds: 11 cases red, the earlier release's `1-kept` standing in each list of the second release's work, and green at the audited commit |
| Each break of what closes a phase, of the count from the row's end and of the memo's rows is red | `trail/rounds/round-1.md`, finding 2's `answer:`, and `trail/phases/phase-3.md` | `agentic mutate src/daemon/plan-parts.ts` with six breaks: no `done`, no `deferred`, no commit's id, the count from the row's start, a closed row of the memo, a plan with every cell empty; under `test/plan-parts.test.ts` | holds: 6 red, none survived |
| The plan's row and a `frame` that is a link keep a directory from the removal | `trail/phases/phase-3.md` | `agentic mutate src/daemon/settle.ts` with `, ...plan]` and the link at `frame` taken out, under the cases on #2010 of `test/settle-removal.test.ts` | holds: 2 red, none survived |
| A release that shipped a directory whole is told by the plan it shipped | `trail/rounds/round-1.md`, finding 4's `answer:` | `agentic mutate src/daemon/settle.ts --replace ' \|\| held.files[PLAN_PATH].get(id) !== plan' ''`, under the cases on #2010 of `test/release-settle-judgment-git.test.ts` | holds: red |
| Only a settlement of the part under review ends its rounds | `trail/phases/phase-4.md` | `agentic mutate src/daemon/chain/part-bounds.ts` with either half of `settledBefore` taken out, under the cases on #2010 of `test/chain-settlement.test.ts` | holds: 2 red, none survived |
| The opening `a later part` is watched | `trail/phases/phase-2.md` | `agentic mutate src/daemon/memo-openings.ts` with the spelling changed and with the kind left out, under `test/memo-openings.test.ts` | holds: 2 red, none survived |
| The cases on the inspector's text are red on its definition before the change | `trail/phases/phase-2.md` | `agentic red --from eac920574` on `role-bundle/agents/inspector.md`, the command of the record | holds: red there, green at the audited commit |
| `newestTag` is gone | `frame/design.md`, `## Removes` | `git grep -n -E "newestTag\|describe --tags" -- apps/desktop/src apps/desktop/test docs apps/desktop/role-bundle` | holds: no line of the settle is printed, and no sentence of it still bounds a release by a tag its branch reaches |
| Each break of what closes a phase is red | `trail/rounds/round-3.md`, *What matched* | the cases of `apps/desktop/test/plan-parts.test.ts` at the audited commit, bundled and run in node with a stand-in for vitest, once with no break and once for each of 14 breaks of the pattern (`python3 <scratch>/breaks.py`) | holds: 15 pass with no break, and each break fails one case or more |
| What a `Status` cell must hold to close its phase | `changelog.md:6` | `node <scratch>/test_tmp_probe.cjs`, P1: `readRemoval` over 25 cells | holds: `deferred`, `deferred to the next release`, `not deferred`, `in progress since 20261227` and a work item's directory name leave the phase open and the directory kept; `deferred #7`, `done`, a commit's id and a run's number close it |
| "while the plan of a directory an earlier release finished and kept stands as that release shipped it, the directory is not handed to the settler again" | `changelog.md:5` | the same probe, P3 | holds: with its memo alone changed it is neither handed on nor waited for; with its plan edited it is handed on |
| "the release of a work item's first part lists it, and the release that finishes it lists it again, judges it" | `apps/desktop/src/daemon/settle.ts:29` | the same probe, P3 | holds |
| "A branch you cut for one release reads as before" | `changelog.md:5` at `76081aa24` | read at the audited commit | the sentence is gone |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1744: the settle of a second release on `release/next` reads none of the directories the earlier release kept as its own, and a case holds it with two releases on one branch | `earlier-releases.ts`, `settle.ts#readCommit`, `daemon-release-close.ts`; the cases on S1 of `settle.test.ts`, `release-settle-judgment-git.test.ts` and `daemon-release-settle-judgment.test.ts` | holds, for a merge commit, a squash and a rebase, and for a tag on the remote alone |
| #1744: a branch cut for one release keeps the bound it has today | `earlier-releases.ts#earlierReleases`; the case on S4 of `settle.test.ts` | holds for a branch cut from a tag. A directory a later tag of the default branch shipped itself is no longer the branch's, the bound "by what the release holds" the issue asks for |
| #1744: say the bound in `docs/architecture.md`, both editions, and read the settle command's rule too | `docs/architecture.md:637` and Korean; `settle.ts#readSettle` | holds |
| #2010: a settle keeps the directory of a work item with a part still to merge, and names why, and a case holds it | `plan-parts.ts`, `settle.ts`, `settle-removal.ts`; the cases on S7, S9 and S22 | holds |
| #2010: the ceiling counts the rounds of the part under review, and a case holds it | `chain/part-bounds.ts`, `merged-rounds.ts#earlierRound`, `daemon-chain-run.ts`, `chain-command-stages.ts`; the cases on S15 to S17 | holds, in the daemon's chain and in a pane's, after the merge of #2106 too |

## Notes

- `frame/design.md` S4 says a branch cut for one release has the directories it has at the base, with or without a later tag. A directory a later tag of the default branch shipped itself is no longer the branch's; the first alternative of `frame/plan.md` says so.
- `changelog.md:6` warns of numbers. A word of seven or more digits and letters `a` to `f`, such as the first eight characters of a session's id, closes a phase too; `docs/architecture.md:470` and `gaps.md` say so.
- The gate at `515a943b4` failed first in `apps/desktop/test/dialog-headless-hold.test.ts`, with a 1-minute load of 148 at its start, and passed that file in its second run. The file drives the window's dialogs, and this work changes none of them.

```aicd
target: 76081aa24d35f52d25f428127e0dc8e173256b85 against afc6901ca97b424bd8bc26fa0ff4b9d5bcb0baa8
Verdict: withheld reason: (c) `changelog.md:6` says any text but a commit, `deferred #<issue>` or an opening `done` leaves a phase open, and `apps/desktop/src/daemon/plan-parts.ts:39` closes it at the bare word `deferred` and at any seven or more digits or letters `a` to `f` in a row, so a settle removes the directory of a part whose cell reads `deferred to the next release` or `in progress since 20261227`; (b) the same reading is said as "a commit's id ... any other text ... leaves the phase open" at `docs/architecture.md:467`, `docs/architecture.ko.md:467` and `plan-parts.ts:11`, which a date or a directory's name in the cell contradicts; (c) `changelog.md:5` says a branch cut for one release reads as before, and a directory that a tag set on the default branch after the cut shipped is no longer that branch's, and it says a directory an earlier release finished and kept is not handed to the settler again, which an edit of its plan with no part added brings back; (b) `apps/desktop/src/daemon/settle.ts:29` says the release that finishes a work item is the one that lists it, and the release of its first part lists it too
```

```aicd
target: 515a943b4fec5ee60f373f617833efae7b393cd3 against d09214f373dece83f8518ef2902777a5d9978eb4
Verdict: cleared
```
