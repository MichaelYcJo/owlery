# Review round 2: 1798691977-the-suites-waits-cost-no-machine-time

```aicd
target: f48578d90, fixes 7bfc82e4d..f48578d90
```

Phases 1 and 2, #2221. The round leaves no finding open.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the four waits of the finding count their bound at each step, at `apps/desktop/test/chain-start.test.ts:258`, `apps/desktop/test/daemon-prerequisites.test.ts:283` and `:337`, and `apps/desktop/test/chain-merged-by-hand.test.ts:87`. The seven cases that failed there at a bound of 2 s in round 1 pass at that bound now, with the case of `daemon-issue-done.test.ts` that has no client. The class of the close was sampled with a count of the stages under each direct wait and of the steps under each wait that counts them. In 17 files, 15 of them not among the 35 round 1 counted, no stage began under a direct call of `until`, and `untilStored` saw the steps in the store wherever its case took some: 10 of them at `apps/desktop/test/daemon-notices-run.test.ts:297`, 5 at each row of `apps/desktop/test/daemon-issue-done.test.ts:79`, 3 at `apps/desktop/test/daemon-release-hold.test.ts:274`. The waits the close leaves with one bound were read: `usage-hold-view.test.ts:185` and `:209` and `wait-app.test.ts:163` each stand over one stage whose session fails at once, and `release-dialog.test.ts:186` over the setup of two work items. So were the direct waits of the test helpers, and the client of `accounts-cases.ts`, whose six files start no chain.

```aicd
confirms: round-1#2
```
What holds: the case at `apps/desktop/test/chain-run-steps.test.ts:141` fails with `read` left out of `acrossSteps`, on the new assertion, for a chain that stands still and for one that stopped. It holds the assertion for both clients, `chainEnds` and `untilStored` over a daemon and over a run folder.

What matched: whether what worked before still works, for the waits of `apps/desktop/test/daemon-run.ts`'s client in a file that runs no chain. The end is the same: the find is read first and then after the same rest. The message is the same to the last character, compared at a bound that ran out. The cost: a read now looks for the newest lists too, from the newest message back. Over 1.5 s of waiting, with the lists behind 100, 5,000 and 100,000 other messages, both forms read 69 to 72 times, and the new one took 10, 16 and 35 ms of the processor where the old one took 9, 7 and 18.

What matched: whether `untilStored` can fail or pass for the wrong reason.

- A store that is being written: the daemon writes a partial file and renames it (`apps/desktop/src/daemon/whole-file.ts:25`), so a read finds the old text or the new one. A half-written file would end the wait at once with the parser's error, and no daemon leaves one.
- A store that does not stand yet: the wait ends at once with the name of the missing file. The one caller that gives a run folder, `apps/desktop/test/cut-daemon-run.ts:104`, gives the folder of a daemon that had run and closed, so its file stands before the call.
- A daemon that another one replaces: each caller gives the daemon that runs as the wait begins, through `daemon()` in `daemon-prerequisites`, the last started one in `daemon-issue-done`, and the run's own in the `daemon-stay-*` files. None starts another one during the wait. A caller that did would get one bound over the whole wait, as before this work.
- A chain that hangs: it takes no step, so the wait fails 30 s after the last one and names it. Where another work item's chain steps meanwhile, it fails later, at the case's 60 s at the latest, as the client's waits do and as `changelog.md` says.

What matched: whether each fact the three shortened cases held is still held.

- `daemon-merge-pass-limit.test.ts`: the push of the merged head and the route to its end stand in the case of one limit, and the second reset with the file named to the third pass in the case of two. Both compare the commit that holds the file. How often the limit came decides nothing of the push.
- `chain-failed-questions.test.ts`: the two turns of the loop are two rows with the same reads.
- `daemon-bring-up.test.ts`: with the hold on an unread merge taken out of `BringUp.onTip`, the shortened case and its old form fail at the same assertion, which is what the title promises. With the taking of the base's turn left out, the old form fails and the new one passes. The old one fails there at its first wait, for the second work item held behind the first, and that wait opens the case beginning "merges the base into the work item made first alone" (A11) and stands in seven others, so the fact is held there. The turn that a failed check frees is A12's own case.

What matched: whether the range raised a limit. The list of `apps/desktop/scripts/limits.mjs` differs from the one before the range by the clock reads of `chain-run-steps.test.ts` and by the two defaults of `STATE_MS` that `daemon-run.ts` no longer writes.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` each of its three groups holds the bring-up of a delegated work item's branch to its base, and the one the range grew holds which work item's turn it is.

The two lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, neither of them a case:

- `unreached export apps/desktop/test/chain-stages.ts:72 standsAt`: the one statement of a step, which the comments of the module and `docs/testing.md` lean on. The `export` serves no other file, and taking it off changes nothing anyone meets, so it stands.
- `unreached export apps/desktop/test/waits.ts:43 Wait`: as round 1 judged it.

Cases that drive another program:

- `apps/desktop/test/daemon-merge-pass-limit.test.ts`, the two cases of `limited`: the reads of each rest stand on the chain at rest on the limit with its count of stages, shown reached by `restsOnLimit`, and on the pull request's sentence, shown reached by `reads`; the clock moves after them, and the change of the share is answered before the next wait; the last reads stand on the chain at its end, or at rest on the round's limit, each shown reached by `chainEnds`
- `apps/desktop/test/chain-failed-questions.test.ts`, the two rows of S6: the reads of the worktree stand on the chain stopped, shown reached by `c.chain`; the build's refused start is awaited by its own sentence, which the stop before it does not carry; the last reads stand on what `next` waited for
- `apps/desktop/test/daemon-bring-up.test.ts` "starts no second bring-up of the work item that holds the base's turn itself": the store and the stand-in for `gh` are set before the daemon starts; the check that runs is set once the merge stands in git and before the chain rests, in the order of the old form; each read of the watch is awaited by its `done`, and the last merge by the head that moved
- none in `apps/desktop/test/chain-run-steps.test.ts`: both clients talk to a server of the case's own process
- none in `apps/desktop/test/chain-failed-steps.test.ts`, `apps/desktop/test/chain-gate.test.ts`, `apps/desktop/test/chain-judgment-cut.test.ts`, `apps/desktop/test/chain-merged-by-hand.test.ts`, `apps/desktop/test/chain-merged-meanwhile.test.ts`, `apps/desktop/test/chain-resume.test.ts`, `apps/desktop/test/chain-session-records.test.ts`, `apps/desktop/test/chain-stage-cut.test.ts`, `apps/desktop/test/chain-stage-refused.test.ts`, `apps/desktop/test/chain-start.test.ts`, `apps/desktop/test/chain-word-during-build.test.ts`, `apps/desktop/test/daemon-gate.test.ts`, `apps/desktop/test/daemon-issue-done.test.ts`, `apps/desktop/test/daemon-notices-run.test.ts`, `apps/desktop/test/daemon-prerequisites.test.ts`, `apps/desktop/test/daemon-pull-request-chain-run.test.ts`, `apps/desktop/test/daemon-release-hold.test.ts`, `apps/desktop/test/daemon-releases.test.ts`, `apps/desktop/test/daemon-stay-answered.test.ts`, `apps/desktop/test/daemon-stay-limit.test.ts`, `apps/desktop/test/daemon-stay-merge.test.ts`, `apps/desktop/test/daemon-stay-offline.test.ts`, `apps/desktop/test/daemon-stay-persons.test.ts`: each changed line waits for the same find as before through another wait, so the acts and the reads after it stand on the state they stood on; `chain-resume`'s waits for the last round where it waited for each in turn, and the case then waits for the rest
- none in `apps/desktop/test/chain-run.ts`, `apps/desktop/test/chain-stages.ts`, `apps/desktop/test/cut-daemon-run.ts`, `apps/desktop/test/daemon-run.ts`, `apps/desktop/test/stay-merges.ts`: helpers that wait, and send no act the range changes

Both editions of the rule in `docs/testing.md` say one thing and hold against the code: the two clients, `untilStored`, and one bound for a direct `until`, for what comes within one stage. *Scope* 1 and 2 of the frame and the rule's row say the same, but for the nit below.

The list `Left` of `gaps.md` row 2 names each of the 29 test files whose waits or cases the range changed, by itself or through `cut-daemon-run.ts` and `stay-merges.ts`. The other files of `daemon-run.ts`'s client are row 1's, the broad run's.

The branch `fix/2173-a-background-process-that-does-not-answer-is-named` and `origin/release/next` each merge with this one with no conflict.

## Nits

| What differs | Location |
|---|---|
| "each other wait of the suite that a count of the steps found over more than one step of a chain" says more than the tree holds: `usage-hold-view.test.ts:185` and `:209` and `wait-app.test.ts:163` keep one bound over the begin and the end of one stage, which are two steps, and ask the daemon and not the page. "over more than one stage of a chain" is what stands, and what `docs/testing.md` asks | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/frame/design.md:10` |
| "The tests that called the plain wait `until` over more than one step now use one of these": the same three waits, by the same definition of a step two lines above. "over more than one stage" holds | `agentory/threads/1798691977-the-suites-waits-cost-no-machine-time/changelog.md`, the third point of its first section |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the 29 files pass slowed beside other work, the five new cases among them | `gaps.md`, row 2 | the orchestrator, whose slowed run goes on beside this round |
| Whether each file of `daemon-run.ts`'s client passes with its new waits; the round ran four of them | `gaps.md`, row 1 | the broad run |
| The count over the 29 files of the layer `app`: the round read the direct waits of nine and ran none, since the count needs a build of the app that notes its stages | the close of round 1's finding 1 | the broad run, where such a wait that runs out names itself |

## Probes

`<scratch>` is the round's scratch directory, and each run took place in a clone there.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_stored.test.ts test/chain-run-bounds.test.ts test/chain-run-steps.test.ts`, the first a probe of `untilStored` over a missing, a half-written and a removed file, and of the no-chain client's message and cost beside `until`'s | `Tests  11 passed`, with the results of the third and the fourth confirmation |
| `node scripts/test-in-electron.mjs test/chain-run-steps.test.ts` with `read` left out of the call of `until` in `acrossSteps` | `Tests  2 failed \| 4 passed`, both on "the last value read was undefined" |
| `node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts test/daemon-bring-up-old.test.ts -t 'starts no second bring-up'`, the second the file at `7bfc82e4d`, with `BringUp.onTip` no longer holding on an unread merge | `Tests  2 failed`, both at the assertion on the hold's sentence |
| The same with `BringUp.onTip` no longer taking the base's turn | `Tests  1 failed \| 1 passed`: the old form failed at its first wait, `held === BEHIND` |
| `node scripts/test-in-electron.mjs test/chain-start.test.ts test/daemon-prerequisites.test.ts test/chain-merged-by-hand.test.ts test/daemon-issue-done.test.ts -t <round 1's seven cases and "starts by itself, with no client connected, once a pull request merged">`, with `STATE_MS` at 2 s and the case's limit at 60 s | `Tests  8 passed` |
| `node scripts/test-in-electron.mjs <files>` in a copy that notes each stage the daemon begins under a direct wait and each step a counting wait sees, over `daemon-late-reversals`, `daemon-route-commit`, `reversal-merge`, `daemon-word`, `look-merged-by-hand`, `daemon-issue-done`, `daemon-notices-run`, `daemon-stay-merge` and `chain-stage-refused`, then over `chain-merged-meanwhile`, `daemon-gate`, `daemon-releases`, `daemon-release-hold`, `daemon-stay-limit`, `watch-merge-waits`, `role-session-stopped` and `daemon-archived-record` | `Tests  105 passed`, then `110 passed \| 6 skipped`; no stage began under a direct wait |
| `node apps/desktop/scripts/limits.mjs` before the range and at the target | As the confirmation on limits says |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `daemon-bring-up.test.ts` at 969 lines, 962 at the merge base |
| `git merge-tree --write-tree --name-only f48578d90 <each of the two branches>` | No conflict |
