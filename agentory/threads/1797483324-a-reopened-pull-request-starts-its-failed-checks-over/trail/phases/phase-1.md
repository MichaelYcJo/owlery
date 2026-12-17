# Phase 1: 1797483324-a-reopened-pull-request-starts-its-failed-checks-over

## What this phase found

**The frame holds as written.** G1 to G9 of `frame/design.md` read true at HEAD for the three places, `check-failures.ts`, `comment-events.ts` and `check-output.ts`, and `frame/plan.md` *Judgments of the run* holds no correction row. Judged against `frame/design.md` *Grounding* and `frame/plan.md` *Alternatives considered*.

**Built as chosen: A1, A5 and A6.** `daemon-pull-request.ts#PullRequestSubject.storeRead` is the one store path. It judges the stored failed-check events against the read through the unchanged `failuresAfter` of `check-failures.ts` where the stored pull request has the read's address, carries the comment events as before, stores, then settles the texts and the owed reads. The stage, the look's adoption and the press call it, the press through `OpenPullRequestUses.pullRequest`, whose `Pick` gained `storeRead`. The path reads the stored pull request at the write, after `gh` answered (row R10). `check-failures.ts` gained no unit, only its header and the doc of `failuresAfter` said what now calls it.

**Choices taken from `left to the build` rows.** The path is named `storeRead(workItemId, read)` and answers the pull request it stored; the stage, the adoption and the press settle texts inside it, which gives the press a settling it did not make before: it now removes the text of an event that no longer stands, as the stage's store did through the next watch read. Read by the proofer. Further places that state the carry beyond G8's search: none found in the files the diff touches; the header of `check-failures.ts`, the doc of `check-output.ts#KeptOutputs.keepOnly` and the doc of `comment-events.ts#commentsCarried` were rewritten, and `apps/desktop/test` states the carry only in the cases this phase added. Read by the proofer.

**A gap of the frame filled: the stage's `comments.replaced`.** The frame's item 2 names no call of `this.comments.replaced(item.id)` after the stage's store. It stays in the stage after `storeRead`, as at the base. Read by the proofer.

**The run on the real path is not taken.** No open pull request of this repository had a check failed at its head when the build looked (`gh pr list --state open` listed one, with no failed check), and a probe pull request is an act that leaves the machine, which `frame/questions.md` Q1 leaves to a person with its default taken. `gaps.md` holds the row.

**Cases.** Four cases of the look, one of the stage and one of the press carry `#1346` in their titles, over rows R1 to R5, R7 and R9; R8 holds through the look's cases that stood (the found pull request of a work item that stored none). R6 rests on the cases of `failuresAfter` in `check-failures.test.ts` (the moved head lets an event go, a new head makes a new one), which the path calls unchanged, and no case of the stage or the press moves the head. R10 and R11 have no case of their own: the path reads the stored pull request in the call that stores it, with no wait between, and the stage's and the press's refusal of a closed daemon stand before the call as at the base. R12 and R13 are read at review.

Seen red against the code before the change, with `agentic red` over the two files that changed, four of the six cases failed there (R1 and R4, R9, R2, R3) and the cases of R5 and R7 passed there, since they hold what the base already did:

```
agentic red --from cb01b7fa2 --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/daemon-open-pull-request.test.ts test/chain-pull-request.test.ts -t 1346" src/daemon/daemon-open-pull-request.ts src/daemon/daemon-pull-request.ts
agentic red: red (exit 1 with the paths as cb01b7fa2 holds them, exit 0 at HEAD a2ab81efc; 0 of 2 paths did not stand at cb01b7fa2, and 0 files of HEAD's were taken out; 282.8s)
```

The cases of R5 and R7 are shown red by breaks of the unit `storeRead` adds, and the same run breaks the seam between the three places and the comment carry. Four mutants of `daemon-pull-request.ts` in one call: the address test of the carry removed (R7), the stored events carried unjudged (R5), the settling of texts removed (R5), and the comment carry removed (the #71 cases of the look and the stage):

```
agentic mutate src/daemon/daemon-pull-request.ts --replace <four pairs> --tests 'node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/chain-pull-request.test.ts -t "1346|#71" --bail=1' --out <scratch>/mutants-dpr
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (232.0s)
```

The seam of the press's store (`daemon-open-pull-request.ts` calling `storeRead`) is held by its #1346 case, which `agentic red` showed red against the press that did not carry.

**The suites.** `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed printed 232 files, and `node scripts/test-in-electron.mjs` over them ended with 224 files passed, 7 skipped and 1 failed: `test/daemon-pull-request.test.ts` "reads the pull request from the daemon's start and again while its checks run" (P1, P2) timed out in `until` for "the read of the checks passed", in a run of 232 files in which the daemon layer's 73 files ran 8 at once. The same file alone then ran 35 of 35 cases green, so the case is a failure in one run of two.
`pnpm run typecheck` in `apps/desktop` exited 0. `agentory/config.json` holds no `Fast checks` key, so no command ran over the tree for it. `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs` over `test/daemon-pull-request.test.ts`, `test/daemon-open-pull-request.test.ts` and `test/chain-pull-request.test.ts` passed 75 of 75 cases. `OWLERY_BACKGROUND=1 pnpm run test:app` ended with 51 files passed, 7 skipped and 1 failed: `test/pane-links.test.ts` "shows a card under a link the pointer rests on" ("the window never showed the card of the address, again"), a case of a terminal pane's link card that reads no file this work changed, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-links.test.ts` alone then passed 9 of 9, so it is a failure in one run of two.
