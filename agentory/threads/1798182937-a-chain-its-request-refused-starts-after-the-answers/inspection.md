# Inspection: 1798182937-a-chain-its-request-refused-starts-after-the-answers

## Claims re-run

Each ran in a clone of the audited commit in the inspection's scratch directory, from `apps/desktop`. `T` stands for `node scripts/test-in-electron.mjs`. Each break was restored before the next, and the clone's status was clean after the last.

| Claim | Source | Command | Result |
|---|---|---|---|
| The four cases of #1987 fail with the sources as they stood before the phase | `trail/phases/phase-1.md`, "The cases fail without the change" | `git restore --source=b4143d85c -- src`, then `T test/chain-handover-cut.test.ts -t 1987` | holds: 4 failed, each on the wait for the first chain at rest on its request |
| The same cases, and the other cases of the six test files the change touches, pass with the base merged in | the same place, "exit 0 at HEAD", taken before the merge | `T test/chain-handover-cut.test.ts test/chain-restart.test.ts test/prerequisites-turn.test.ts test/usage-hold-turns.test.ts test/request-hold.test.ts test/chain-start-refusal.test.ts` | holds: 84 passed |
| The start after a parked chain's answers is held by a case | the same record, "Each caller of the one decision is held" | `apps/desktop/src/daemon/daemon-chain-start.ts` hands on `new Error(String(error))` where `resumeChain` gives what was thrown; `T test/chain-handover-cut.test.ts -t "S1, S8"` | holds: red, on the wait for the rest on the request |
| The start after the daemon's end is held by a case | the same place | the same break in `resumeCut`; `T test/chain-handover-cut.test.ts -t "S2, S5"` | holds: red, on the same wait |
| The start at the request's turn is held by a case | the same place | the same break in `startRequest`; `T test/chain-handover-cut.test.ts -t "S4"` | holds: red in the case whose own answer comes after the batch's, on the wait for the parked chain. The case that sends both answers at once passes under this break |
| The starts after the usage limit and after the work a build is built after are held by a case each | the same place | the same break in `daemon-prerequisites.ts` and `daemon-usage-hold.ts`; `T test/prerequisites-turn.test.ts test/usage-hold-turns.test.ts -t 1987` | holds: both red, on the chain stored |
| The one decision tells the request's wait from the work item's own questions | the same place | `waits === "questions" ?` in place of `waits === "request" ?` in `chain-restart.ts`; `T test/chain-restart.test.ts` | holds: 12 failed, the two cases of each of the six ways |
| #1258's wait for disk space refuses no start, and a chain the answers start may wait for it while it reads `running` | the same record, "Where this meets #1258", read there on that work's branch | a probe in a second clone of the audited commit: the S2 case with a disk that has 3 GB free when the batch is answered; the daemon ends during the wait and another starts; the disk is then freed. `T --project daemon test/test_tmp_disk.test.ts -t "PROBE disk"` | holds: the first work item's chain runs with no build session under the wait. After the daemon's end it runs again by itself, still with none. Once the disk is freed, it builds once and ends its route |
| The run on the real path started each first work item after the answers, within a second, and stopped every session, in 11 seconds | `gaps.md` *Not verified*, row 1 | not run again: the run's log was read | holds: the log lists the cut chain at rest on its request and the parked one `parked`, then the parked one at rest after its own answer, then both with their build running about a second after that, then all four stopped; 1 case passed in 11.04 s |
| The three rows of `## Removes` are gone | `frame/design.md` *Removes* | `git grep -n turnStopped -- apps docs scripts`, and the diff of `request-hold.test.ts` and `chain-restart.test.ts` read | holds: no line printed, and both old cases are gone. No sentence of the sources or documents searched still has a wait stop such a chain; that search is a sample |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when*: a chain whose start again its request refuses, because another work item of the request waits for answers, starts once those answers are given | `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart`, `chain-restart.ts#restartStopped`, and `daemon-chain-start.ts#ChainStartSubject.startRequest`, which starts each chain that rests with `waits: "request"` | holds |
| *Done when*: a case with two work items holds it for a chain that was parked | `apps/desktop/test/chain-handover-cut.test.ts`, the case of S1 and S8 | holds: red against the old code and against its break |
| *Done when*: a case with two work items holds it for a chain the daemon's end cut | the same file, the case of S2 and S5 | holds: red against the old code and against its break |
| The refusal is told apart from others, and the chain is stored as the request's hold stores one, `rested` with `waits: "request"` | `chain-start-refusal.ts#StartWaits` carries the kind of the wait, and `restartStopped` reads it and not the sentence | holds |
| `changelog.md`, the release note | each caller of `restartStopped`: the parked chain, the change of the route, the daemon's end, the usage limit, the work it is built after, the request's turn | holds: each start the note names asks the one decision, and any refusal but a wait still stops the chain with its reason |
| The sentences the diff writes in `docs/architecture.md` and `docs/architecture.ko.md`, and in the comments | the code at the audited commit | holds: the two editions say one thing |
| The merge of the base after round 1 | the merge's own diff against git's automatic merge, which is empty, and the base's changes to the daemon | holds: the queue of headless sessions alone asks for disk space, after the start has stored the chain `running`, so no new refusal reaches the decision this work makes |

## Notes

No note.

```aicd
target: 2d9f8c6073aac96c0185d5f4b311d2c7081514ce against origin/release/next
Verdict: cleared
```
