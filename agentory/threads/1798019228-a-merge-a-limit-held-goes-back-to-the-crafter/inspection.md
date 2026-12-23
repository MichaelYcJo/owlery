# Inspection: 1798019228-a-merge-a-limit-held-goes-back-to-the-crafter

Each break below was made in a clone at the audited commit, where the unit was restored after its run. `<run>` is `node scripts/test-in-electron.mjs`, started in `apps/desktop`. `left`, `limit`, `stages` and `bring-up` are `test/daemon-merge-pass-left.test.ts`, `test/daemon-merge-pass-limit.test.ts`, `test/merge-pass-stages.test.ts` and `test/daemon-bring-up.test.ts`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The case of the refused start fails without the sentence on `git add` | `trail/rounds/round-3.md`, close of finding 1 | the sentence taken out of `daemon-chain-start.ts`, then `<run> left -t "keeps what the person"` | holds: 1 failed, on the text of the refusal |
| `git add` of each file git names makes the take-back work where git refused it | `trail/rounds/round-3.md`, finding 1 and its close | `git merge --abort` in a scratch repository, then `git add` of each file it named, one after another, then `git merge --abort` | holds with git 2.54.0 for a staged file edited again, a merged file edited, both at once, a file written again at a path the merge removed, a file added with `--intent-to-add` and a new file of the base edited: the first abort exits 128, the last leaves no merge under way |
| A lock and a refusal are told apart by the line git ends a refusal with | `trail/rounds/round-2.md`, close of finding 1 | the scratch repository of the row above, with an `index.lock` standing | holds: each refusal ended with `fatal: Could not reset index file to revision 'HEAD'.`, and the lock gave "Unable to create … index.lock" and not that line |
| First judged clause of a small change, on `297cc266e`: a case holds the changed behaviour | `skills/implement/orchestration.md` *A small change* | the break of the first row | holds |
| Second judged clause, on `297cc266e`: no format another program reads changes | `skills/implement/orchestration.md` *A small change* | `git show 297cc266e` | holds: the text of one refusal and the constant of its case |
| A start of the watch and a press take no merge back | `trail/rounds/round-2.md`, close of finding 2 | the take-back given to every start in `daemon-chain-start.ts`, then `<run> left` | holds: 2 failed, the press answered `done` in place of the refusal |
| The start after a rest takes the merge back | `trail/rounds/round-2.md`, close of finding 2 | the take-back taken from `startResting`, then `<run> left` | holds: 1 failed, the case of the lock |
| The chain stops at once where git refused the take-back | `trail/rounds/round-1.md`, finding 1, and `trail/rounds/round-2.md`, close of finding 1 | `judgment.refused` read as false in `daemon-merge-pass.ts`, then `<run> left` | holds: 3 failed, the chain rested |
| A take-back a lock held rests the chain | `trail/rounds/round-2.md`, close of finding 1 | each failed abort read as a refusal in `merge-pass-stages.ts`, then `<run> left stages` | holds: 3 failed; unbroken, the two files pass with 20 cases |
| The bring-up reads whether the chain rests on the limit | `trail/phases/phase-1.md`, mutation `m11` | `rests: false` in `daemon-bring-up.ts`, then `<run> bring-up -t "#1738"` | holds: 1 failed |
| A start after the rest forgets the attempt | `trail/phases/phase-1.md`, mutations `m4` and `m11` | `this.tried.delete(workItemId)` taken out, then `<run> bring-up limit -t "#1738"` | holds: 5 failed |
| The prompt names the paths uncommitted before the merge | `trail/phases/phase-1.md`, mutation `m6` | the read of the paths taken out of `daemon-chain-run.ts`, then `<run> limit -t A8` | holds: 1 failed, on the prompts |
| "Start now" lasts for the run that takes the merge | `trail/phases/phase-1.md`, mutation `m7` | the press stored as `next` in `daemon-usage-hold.ts`, then `<run> limit -t A10` | holds: 1 failed, the chain rested again before the merge |
| A limit that names no reset time stops the chain | `trail/phases/phase-1.md`, mutation `m10` | the stop replaced by the rest in `daemon-chain-stage.ts`, then `<run> limit -t A7` | holds: 1 failed |
| The attempt is forgotten also where the start is refused | `trail/phases/phase-1.md`, mutation `m9` | the call moved after the start in `daemon-chain-start.ts`, then `<run> limit -t A13` | holds: 1 failed, on the sentence of the pull request |
| Each item of `## Rule changes` says what the diff of `docs/` did | `frame/design.md` *Rule changes* | a script that applies each `from` and `to` to both editions at `633f055f8` and compares them with HEAD | holds: each `from` stands once, and both editions equal HEAD's |
| `personStarted` is gone | `trail/phases/phase-1.md` | `git grep -n personStarted -- apps docs` | holds: no line |

A probe of three cases on the daemon, kept in no commit, read the restarts and the ways on that no case of the branch holds. All three passed:

- A merge git refused to take back, with the person's resolution staged and edited again, stood unchanged after the daemon started again, and the watch's start was refused. The way the refusal names then worked: `git merge --abort` was refused, `git add` and a second abort took the merge back, and a later read handed it to the crafter, who made it.
- A person who finished that merge with a commit started the chain, which ran to the pushed merge with no second pass.
- A merge a lock left under way during the rest stood after one restart, was taken back by the daemon that started after the reset, and was handed over after a third daemon started between the chain's start and the hand-over.

## The change against the issue

The issue has no *Done when* list, so the rows are the points of its *What would fix it* and of its last paragraph.

| Item of the issue | Read against | Result |
|---|---|---|
| Forget the bring-up's attempt where the pass ends on a usage hold | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startResting`, `apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.forgetsStart` | holds: the attempt is forgotten at the start after the rest, and no read hands the merge over before that start. The daemon keeps the attempt in memory, so a restart forgets it too |
| While the chain rests, the pull request says that the merge goes to the crafter once the limit resets, in place of the conflict sentence | `apps/desktop/src/daemon/base-bring-up.ts#limitHoldsSays`, `#bringUpOf` | holds: it says "once the usage limit its chain waits for lets the chain go on", which is also true where the hold goes before the reset |
| The merge goes back to the crafter at the same head and commit, with no act of the person | `apps/desktop/test/daemon-merge-pass-limit.test.ts`, the cases of A2, A3 and A9 | holds |
| A case in `apps/desktop/test/daemon-merge-pass.test.ts` | `apps/desktop/test/daemon-merge-pass-limit.test.ts`, `apps/desktop/test/daemon-merge-pass-left.test.ts` | holds: the cases stand in two files beside the one named, since with them that file came near the time its layer gives a file |
| The rule in `docs/architecture.md` *Where git cannot merge the base into the branch of a work item* and its Korean twin | the diff of `docs/architecture.md` and `docs/architecture.ko.md` | holds: both editions state the same rule, and the code does what each sentence says |
| The two docstrings say that a limit with no reset time stops the chain | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain`, `apps/desktop/src/daemon/daemon-merge-pass.ts#runMergePass` | holds |

`changelog.md` was read against HEAD and the issue, and no sentence of it is contradicted.

## Notes

No note.

```aicd
target: a2e5282256900c60f1b1c98e046186cf13dfd861 against 633f055f8c603888901fa2b5a7b668c569629387
confirms: round-3#1
Verdict: cleared
```
