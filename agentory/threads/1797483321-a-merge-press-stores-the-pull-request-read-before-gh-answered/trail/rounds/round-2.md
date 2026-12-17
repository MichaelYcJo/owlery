# Review round 2: 1797483321-a-merge-press-stores-the-pull-request-read-before-gh-answered

```iadd
target: 50a466a98, fixes 1aca74113..50a466a98
```

This round verifies the fix pass of round 1: commit `abe3b8d7e` and the record of round 1 with its three closes, committed in `50a466a98`. Each of the three closes holds. Finding 1's break, run again at the target, turns the new case of S4 red on the failed check's output. The watch's doc comment names the press of "Merge" again, and the changelog's sentence states what the press now keeps.

One part of S4 still has no case that can fail. S4 of `frame/design.md` says the pull request stored after a failed read "holds no `held`". The case of S4 never has `held` in the store when the press writes, so a press that keeps `held` on that arm passes every case of the file (finding 1).

Facts carried from round 1 and not established again: where the press's two writes and their `store` stand (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:168`, `:207`, `:255-262`), and that the breaks of the first write and of the answered arm of the second write turned S1 and S2 red. The fix diff does not touch those arms, so this round ran neither break again. Every verdict below was reached at the target.

## Findings

### 1. A failed read after the merge that keeps `held` in the stored pull request fails no case

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-merge-pull-request.test.ts:143-162`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:207`, `agentory/threads/1797483321-a-merge-press-stores-the-pull-request-read-before-gh-answered/gaps.md`
evidence: executed `agentic mutate src/daemon/daemon-merge-pull-request.ts --replace '{ ...withoutHeld(current), state: "merged" }' '{ ...current, state: "merged" }' --tests "node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts"` in `apps/desktop` of a clone at the target: SURVIVED, 20 passed of 20; the same mutant with the tests `node scripts/test-in-electron.mjs test/watch-merge.test.ts test/daemon-merge-pull-request-pane.test.ts`: SURVIVED, 10 passed of 10; read `apps/desktop/test/daemon-merge-pull-request.test.ts:143-162`, `apps/desktop/src/daemon/daemon-pull-request.ts:565-582`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:168`
recurs: round-1#1
```

Why it matters: S4 of `frame/design.md` promises three things for a read after the merge that fails. The stored pull request reads `merged`, it holds no `held`, and every other field stays as the store held it at the write. The code keeps all three: the failed-read arm at `daemon-merge-pull-request.ts:207` writes `{ ...withoutHeld(current), state: "merged" }`. The case of S4 now holds the first and the third, which closes round 1's finding 1. No case holds the second.

The case compares the stored pull request with `{ ...before, state: "merged" }`, where `before` is the store at the second write. `before` never carries `held`. The press's first write takes `held` out (`afterRead`, `daemon-merge-pull-request.ts:168`). The only writer that stores `held` is the watch's merge read of a work item whose merge is delegated (`daemon-pull-request.ts:565-582`). The read of the failed check's output, the writer this case uses, does not store it. So the comparison cannot tell an arm that removes `held` from one that keeps it. The break above shows this: with `withoutHeld` taken out of the arm, all 20 cases of the file passed. The two other daemon files whose cases press "Merge", `test/watch-merge.test.ts` and `test/daemon-merge-pull-request-pane.test.ts`, passed under the same break, 10 of 10. That run is a probe of the files that drive the press, not a proof over the suite. `test/merge-pull-request.test.ts` drives the renderer's control and reaches no daemon.

The two findings share a unit: the case of S4, which round 1's finding 1 located at `daemon-merge-pull-request.test.ts:143-158`, and the failed-read arm of `MergePullRequestSubject`'s press at `daemon-merge-pull-request.ts:207`. The close of round 1's finding 1 still holds. That finding asked whether the arm reads the store, and this one asks whether the arm removes `held`, which no case of the file stores in this window.

Neither the release nor a person meets a defect here: the code removes `held`. What the release lacks is a case that would fail where a later edit of the arm dropped `withoutHeld`. Such an edit would leave the line saying why the merge was held on a pull request that has merged.

The fix takes one of two forms, and the fix pass chooses. A case can store `held` while `gh pr merge` is held, so that `before` carries it. That needs a work item whose route delegates the merge, so that the watch's read takes the merge read between the press's first write and its failed read, as `test/watch-merge.test.ts` builds its world. Such a case asserts `expect(before).toHaveProperty("held")` before the merge is released, and keeps the comparison with `{ ...withoutHeld(before), state: "merged" }`. Where no world of the press's file reaches such a store, the closing memo names this part of S4 as read and not run, as it already names the `current == null` arm of `store`:

```markdown
- The removal of `held` where the read after the merge fails (S4 of `frame/design.md`) has no case that can fail: only the watch's merge read of a work item whose merge is delegated stores `held`, and no world of `test/daemon-merge-pull-request.test.ts` has that read store between the press's first write and its failed read. The mutant that keeps `held` on that arm (`{ ...current, state: "merged" }` at `daemon-merge-pull-request.ts:207`) survived the file, 20 of 20. The arm is read and not run.
```

```iadd
verdict: fixed c1d04807b
answer: The first fix of the record: a world with a delegated merge does exist in the press's cases. The new case "stores the pull request merged with no hold where the read after the merge fails, though the watch's merge read stored a hold while gh pr merge was asked (S4 of #1342)" gives `pressing` a hotfix branch whose committed routing answers Merge Owlery with its Branch row naming that branch, and a stored route that chose the merge. A `readLists` sent while `gh pr merge` is held makes the watch's merge read store `held`; the case asserts `before` has `held`, fails the read after the merge, and expects the stored pull request to equal `before` without `held` and with `state: "merged"`. Two things the world needed, which the first tries missed: the routing's Branch row must name the renamed branch (else `workItemDirectory` is null and the watch returns before it holds), and the stored route must choose the merge. Seen red with `agentic mutate` on `daemon-merge-pull-request.ts`, replacing `{ ...withoutHeld(current), state: "merged" }` with `{ ...current, state: "merged" }` over `test/daemon-merge-pull-request.test.ts`: `red: the cases failed against the mutation (exit 1)`, only the new case failing, the other 20 passing. The file ran 21 of 21 at HEAD. The case replaces no unit: it adds a test-only closure in a case, so no frame unit waits for the fold. The `gaps.md` row was not taken.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the case of S4 (`apps/desktop/test/daemon-merge-pull-request.test.ts:143-162`) now lets the read of a failed check's output store `kept` while `gh pr merge` is held, before the failed read. It compares the stored pull request with the store at the second write, under a clock that moves. Executed: the finding's break, run at the target with `agentic mutate` over the whole file, was red at line 161 with `output` `unread` received and `kept` expected, 1 failed and 19 passed. The `readAt` mutant of the phase record, which the close left as read, was also run, over the case of S4 alone. It was red at line 161 with `readAt` 5 ms past the store's. That run also shows that `failing(more)` hands the clock to the daemon (`## Probes`). The case opens the window the finding named: another writer stores between the press's first write and its failed read. The second crafter's run of the same break in the fix pass's scratch directory gave the same line.

```iadd
confirms: round-1#2
```
What holds: the doc comment of `readPullRequest` at `apps/desktop/src/daemon/daemon-pull-request.ts:426-427` names "a stage, the press that opens a pull request or the press of "Merge"" among the stores that make the watch keep what it holds. That agrees with the comparison at `:462-464` and the comment at `:461`. Read. `git grep -n -F "the press that opens a pull request" -- apps/desktop/src/daemon/daemon-pull-request.ts` at the target printed lines 426, 459 and 461, as the close says. Line 459 speaks of the next read's time, which the press of "Merge" does not set, so it stays. Executed.

```iadd
confirms: round-1#3
```
What holds: line 5 of `changelog.md` now names a failed check's text, a failed check the person handed to the crafter and the commit the daemon pushed as what now stays, and says the review and comment events already stayed. A hand stores the `taken` of the events handed (`frame/design.md` G2), and before the change the press wrote `failedChecks` from its copy, so a hand was lost. The comment events came from the store at the write since #71. Read.

What matched: whether the change does what the issue asks. The fix diff changes a case, a doc comment and a sentence of the changelog, and no code the press runs. The issue's second *Done when* item, a case that holds the store's other fields while the press waits on a stand-in `gh`, now holds on the failed-read arm as well as on the two arms S1 and S2 hold. Executed by the break above.

What matched: whether what worked before still works. `failing` takes the daemon's options with `{}` as its default and passes them to `pressing(() => ({}), more)`, which is what `pressing()` gave before, so the cases of S1 and S2 that call `failing()` start the same world. Read at `apps/desktop/test/daemon-merge-pull-request.test.ts:66-67` and `apps/desktop/test/merge-pull-request-cases.ts:34`. Executed: the cases of S1 and S2 passed in the two runs of `## Probes` that ran the whole file.

What matched: whether the tests protect the change. The fix diff touches one seam: the options that `failing` now hands to the daemon of the case of S4. The `readAt` mutant turned the case red only because the clock the case gives reached the daemon. Executed.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.1." and exited 0, so it names no file to judge. Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no line and exited 0, so it names no case to judge. Executed.

The case of S4 is the one case the fix diff changes. Read against the other cases of `daemon-merge-pull-request.test.ts`, it is the only one that reaches the failed read after the merge, so it holds a fact no other case holds.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target. The fix pass ran the press's file alone and hands the broad gate on, and that label is honest. Two of its four runs of the file failed the case "refuses, with the daemon's sentence and no gh, a work item with no branch (scenario 8)", on a `gh pr view` of the watch that landed inside it. #1407 names that case failing in one broad run of two before this work. The fix diff does not reach that case: it changes `failing`, which that case does not call. The case passed in both of this round's runs of the whole file. | `apps/desktop/test/daemon-merge-pull-request.test.ts`, the case of scenario 8 with no branch | the orchestrator, by its broad run |
| Whether a store that holds no pull request at the first write refuses as S6 asks. Round 1 left this to the closing memo's row, and the fix diff does not touch it. | `apps/desktop/src/daemon/daemon-merge-pull-request.ts:258` | the orchestrator, from the closing memo's row |

## Probes

`<clone>` below is a `git clone --no-local` of the branch at `50a466a98` in this round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in. Each command ran in `<clone>/apps/desktop`, and `agentic mutate` restored the file after each run.

| Command | Result |
|---|---|
| `agentic mutate src/daemon/daemon-merge-pull-request.ts --replace '{ ...withoutHeld(current), state: "merged" }' '{ ...withoutHeld({ ...read, comments: current.comments }), state: "merged" }' --tests "node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts"`, the `evidence: executed` line of round 1's finding 1 | red: 1 failed and 19 passed. The case of S4 failed at line 161, with `failedChecks[0].output` `unread` received and `kept` expected. |
| The same, with the replacement `{ ...withoutHeld(current), state: "merged", readAt: now() }` and the tests `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts -t S4` | red: 1 failed and 19 skipped. The case of S4 failed at line 161, with `readAt` 1795388700005 received and 1795388700000 expected. |
| The same, with the replacement `{ ...current, state: "merged" }` over the whole file | SURVIVED: 20 passed of 20 (finding 1). |
| The same replacement, with the tests `node scripts/test-in-electron.mjs test/watch-merge.test.ts test/daemon-merge-pull-request-pane.test.ts` | SURVIVED: 10 passed of 10 (finding 1). |
