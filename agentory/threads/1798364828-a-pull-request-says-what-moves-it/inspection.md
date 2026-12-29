# Inspection: 1798364828-a-pull-request-says-what-moves-it

## Claims re-run

Each run was taken from `apps/desktop` of a clone, at `1eeaedd719a74e925c28a1bb8b4de9485b15a237`, which the work item's records alone follow. A row that says "at `ff3233ab0`" was run there, and nothing after that commit changed the unit it breaks or probes. `<launcher>` is `node scripts/test-in-electron.mjs`, and `<out>` a folder of the inspector's scratch directory.

| Claim | Source | Command | Result |
|---|---|---|---|
| S1's case is red without the change | `trail/phases/phase-2.md:61` | `agentic red --from d568cefb15d8904bd31a3beeea9af54cf2e69bf1 --tests "<launcher> test/watch-marks.test.ts -t 'nothing more of the person'" src` | holds: red over the base's source, where the case waits 30 s for a merge that does not come, and green with the change |
| S6: the check `inspection` concludes as cleared at the mark that was sent, and not at a later commit of the work | `trail/phases/phase-2.md:52` | S1's case with `python3 -B <a copy of pr-check>/skills/code-review/scripts/chain_check.py --baseline origin/release/x` run in its worktree once the merge was asked, the event a ready pull request with the body Owlery wrote | holds, at `ff3233ab0`: exit 0 at the mark. Exit 1 after one more commit of `feature.txt`, which says that the inspection lapsed |
| `round-3#1`: the case of the failed send stands on refused pushes and not on time, and still fails where the next daemon forgets the stored failure | `trail/rounds/round-3.md`, the `answer:` of finding 1 | `agentic mutate src/daemon/unsent-marks.ts --replace 'return stored?.startsWith(failedOpening(commit)) === true ?' 'return stored === "never" ?' --tests "<launcher> test/watch-marks.test.ts --bail 1 -t 'calls nobody at the first failure'" --out <out>`, and that case with the look's, three runs of the unchanged file | holds: red, "expected [ 'head', undefined ] to deeply equal [ 'head' ]". The three runs, at `ff3233ab0`, passed, 9 to 11 s for the case, on a loaded machine |
| `round-3#1`: the look's case reads that its send is told to what keeps the daemon | the same | `agentic mutate src/daemon/daemon-pull-request.ts --replace '    if (soon) this.waits.sent(item.id);' '' --replace '        soon = sent === true;' '' --tests "<launcher> test/watch-marks.test.ts --bail 1 -t 'comes soon again after the look'" --out <out>` | holds: 2 red, the first at the read of `sent`, the second at the wait for the merge |
| `round-3#1`, the first judged clause of a small change: each changed behaviour is held by a case | the fix's diff, `6c63566f6..dfc9f8bdb` | read | holds: the fix changes cases alone. Each act and read of the two cases stands on a state it waits for: the hold, the third refused push the remote's hook counts, and the merge |
| `round-3#1`, the second judged clause: nothing in the fix calls for a reader of its own | the same | read | holds: one test file, no unit, no form and no rule |
| The offers on a route that takes no inspection are watched | `trail/phases/phase-1.md`, the first mutation run | `agentic mutate src/shared/uninspected-route.ts`, its four breaks, over `test/pull-request-offer.test.ts test/merge-offer.test.ts --bail 1` | holds, at `ff3233ab0`: 4 red |
| A hold the daemon judges itself keeps the marks back, and a cleared head on a route without an inspection still merges | `trail/phases/phase-2.md`, the first mutation run | `agentic mutate src/daemon/chain/pull-request.ts`, the breaks of `own()` and of `!cleared`, over `test/pull-request-owed.test.ts --bail 1` | holds, at `ff3233ab0`: 2 red |
| `round-1#4`: a mark that was sent takes the base's turn | `trail/rounds/round-1.md`, the `answer:` of finding 4 | `agentic mutate src/daemon/daemon-pull-request.ts`, the call of `onStage` taken out, over `test/daemon-stage-turn.test.ts --bail 1 -t 'is taken as well once Owlery sent the mark'` | holds: red, the other work item is brought up |
| `round-1#1` and `round-1#3`: the person's edit of the body stays, and a commit the branch holds no more is not pushed | `trail/rounds/round-1.md`, the answers of findings 1 and 3 | `agentic mutate src/daemon/pull-request-send.ts`, the body written from the first list, and the answer `moved` taken out, over their two cases of `test/watch-marks.test.ts` | holds: 2 red, each in its own case |
| On the person's direct route, "Owlery shows it here once it is open from a branch of the same name in this repository", and "Owlery does not find one from a fork, or from a branch pushed under another name than it had here" | `apps/desktop/src/shared/pull-request-offer.ts:82`, `changelog.md:12`, `docs/design.md:499` | a probe over the world of `test/daemon-pull-request.test.ts`: a daemon with a work item on "Direct, no records" and one commit, whose open pull request the stand-in for `gh` lists, at a rest wait of 0.3 s | holds, at `ff3233ab0`: the one from the branch of the same name is stored. Nothing is stored for one from a fork after four looks, nor within 30 s for one from another branch name, pushed with an upstream or with none. |
| After a stage whose records Owlery has still to put right, it sends no mark until that is done, and the view says so | `changelog.md:6`, `trail/rounds/round-5.md`, the first mutation run | `agentic mutate src/daemon/daemon-pull-request.ts --replace 'const untold = await this.cutFiles.beforeTaking({ repository, item }, SENDS_MARKS);' 'const untold = null as string \| null;' --tests "<launcher> test/watch-marks.test.ts --bail 1 -t 'is not sent while Owlery put nothing back'" --out <out>` | holds: red. Without the wait the hold no longer names the push. `cut-stage-files.ts#CutStageFilesSubject.beforeTaking` gives the sentence, and `mergeRead` stores it before `send` is called, on a stored pull request and at the look alike |
| The merge of `release/next` kept #2159's wait before the rewrite of the body, and its test of a stored sentence, in `pull-request-follow.ts` | `trail/rounds/round-5.md`, the second mutation run | `agentic mutate src/daemon/pull-request-follow.ts`, the return after the wait and the test of `NOT_REWRITTEN` taken out, over `test/pull-request-left.test.ts --bail 1 -t 'rewrite of the body after such a stage'` | holds: 2 red, each in its own case |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2097: where a commit of Owlery's own record is all that parts the branch from its pull request, and the merge is given, the mark of a taken step leads to the merge with no further act | `apps/desktop/src/daemon/unsent-marks.ts#marksAlone`, `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`, `apps/desktop/src/daemon/pull-request-follow.ts#PullRequestFollow.send` | holds, after a pane's chain, a stopped chain, a daemon that ended, and a send that failed |
| #2097: a head that holds anything else that is not pushed still holds the merge, and the person is told | `mergeOwed`, the hold `head`; the cases of S5 in `apps/desktop/test/watch-marks.test.ts` | holds |
| #2097: a case takes a step, marks it taken and sees the merge asked for, red without the change | `apps/desktop/test/watch-marks.test.ts`, the case of S1 | holds |
| #2064: a built work item on the direct route says a true sentence about its pull request and how it is opened | `apps/desktop/src/shared/pull-request-offer.ts#opensByHand` | holds: who opens it and how, which one Owlery then shows, and that the check does not judge it |
| #2064: no other route opens a pull request without its cleared inspection because of it | `pullRequestOffer`, where a route without an inspection ends in a refusal and every other route goes on as before | holds |
| #2064: cases hold the section on the direct route before the build, after it, and with a pull request closed | `apps/desktop/test/pull-request-offer.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts` | holds |

## Notes

No note.

```aicd
target: 0ef33266d634864274d4ded6f5d7cfd0e4e7db07 against d568cefb15d8904bd31a3beeea9af54cf2e69bf1
Verdict: cleared
```
