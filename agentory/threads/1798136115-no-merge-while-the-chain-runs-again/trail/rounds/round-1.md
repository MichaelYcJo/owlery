# Review round 1: 1798136115-no-merge-while-the-chain-runs-again

```aicd
target: 0b31f1fc3 against origin/release/next
```

## Findings

### 1. No case holds that a press queued behind an earlier press is judged by the route from the moment it came

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-merge-pull-request.ts:111`, `apps/desktop/test/merge-ask.test.ts:160`
evidence: executed `node scripts/test-in-electron.mjs test/merge-ask.test.ts test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts` with the read of the route moved into the queued act; executed `node scripts/test-in-electron.mjs test/test_tmp_queued.test.ts` with the case below
```

Why it matters: the code is right, and nothing keeps it right. The change has the press read the stored route when its message comes, before it waits for an earlier press of the same work item (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:111`), and says so in a comment. With that read moved into the queued act, the three files of the press pass, 34 cases of 34. A second press then takes a change of the route made after it for the route it was pressed at. Where a hook refused the change's commit, the head has not moved either, so Owlery merges what the person had just changed the route of, which is the defect this work item closes. The button of one window is disabled while a press is under way (`apps/desktop/src/renderer/merge-pull-request.ts:37`), so this takes a press from a second window.

The case of M3 and M6 already holds the state that shows it. In `apps/desktop/test/merge-ask.test.ts`, the case "refuses the press where a hook refused the commit of a change made after it" gains the two statements marked below. Its name can stay, since the second press is one more press the change came after.

```ts
    // A second press, as from another window, waits for the first and came before the change too.
    const behind = w.c.asked({ type: "mergePullRequest", requestId: 4, workItemId: w.first.id }); // new
    await changeRoute(w, w.first, 2);
    await w.c.until(() => (w.c.workItem(w.first.id)?.routeOwed?.why?.includes("git commit failed") === true ? true : undefined));
    w.gh.set("merge-released");
    expect(await answer).toEqual({ type: "error", requestId: 1, message: changedSays(w.first) });
    expect(await behind).toEqual({ type: "error", requestId: 4, message: changedSays(w.first) }); // new
```

```aicd
verdict: fixed d306377cd
answer: The case of M3 and M6 in `apps/desktop/test/merge-ask.test.ts` gains the round's two statements: a second press waits behind the first, the person changes the route, and both presses are refused with the sentence that names the change. With the read of the stored route moved into the queued act, the case fails, since the second press is answered `pullRequestMerged`. The source is unchanged.
```

## Confirmations

What matched: the change does what the issue asks, but for the ten hosted jobs, which are open in `gaps.md` as the orchestrator's. Both merges of a work item's pull request go through `apps/desktop/src/daemon/merge-ask.ts:49`. That act runs in the worktree's turn, which every commit of a route change (`apps/desktop/src/daemon/daemon-route.ts:321`) and every chain's start takes. Each change of the route that is committed moves the head, since the direct route, the one that writes nothing, is refused where the work item has records (`apps/desktop/src/daemon/route-change.ts`, `changeTaken`), and a delegated merge needs those records.

What matched: what worked before still works. The base is still the last read of GitHub before the merge and the head is read after it, the release's hold is asked again, and a refused merge is noted while one that was not asked is judged again at the next read (`apps/desktop/src/daemon/daemon-pull-request.ts:726`). `branchHead` gives null and does not throw where git fails, so leaving out the watch's `.catch` changes nothing. No act inside a worktree's turn asks for a base's turn: `MergeTurns.take` is called by the watch, the press and `apps/desktop/src/daemon/release-merge.ts:55` alone.

What matched: the tests protect the change, but for finding 1. The two callers' wirings to the worktree's turn were broken one at a time, and each break failed on the cases of its own caller (`## Probes`). The build's mutants hold the act itself, the free turn, the comparison of the routes and what stands in the watch's way.

One subject: `apps/desktop/src/daemon/daemon-word.ts` it still holds the person's word and the turn of a worktree's commits, which its header names together, and the 16 lines it gained are the one read of whether that turn is free.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so there is no case of its to judge.

## Nits

| What differs | Location |
|---|---|
| The scope says that both cases which race their setup are corrected here. The moved-head case came corrected with #1984, as the third row of *Judgments of the run* in `frame/plan.md` says, and this work's diff holds the case of #393 scenario 32 alone. | `agentory/threads/1798136115-no-merge-while-the-chain-runs-again/frame/design.md` *Scope* |
| The last item of the list names the seventh row of *Alternatives considered* for how the ten hosted jobs are made. The row on T3 is the eighth, since a row was added before it. | `agentory/threads/1798136115-no-merge-while-the-chain-runs-again/frame/questions.md:9` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether ten hosted `unit` jobs in a row pass `chain-pull-request.test.ts` | `agentory/threads/1798136115-no-merge-while-the-chain-runs-again/gaps.md`, row 2 | the orchestrator, once the rounds settle |
| The suite's other files, the repository-wide lint and the typecheck at the branch's head | `agentory/threads/1798136115-no-merge-while-the-chain-runs-again/gaps.md`, row 1 | the broad run |

## Probes

Each ran from `apps/desktop` of a clone at the target, and each break was taken back after its run.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/merge-ask.test.ts test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts`, with the read of the stored route in `daemon-merge-pull-request.ts#mergePullRequest` moved into the queued act | exit 0, 34 of 34 passed: no case failed |
| `node scripts/test-in-electron.mjs test/merge-ask.test.ts`, with the watch's `inFreeWorktree` replaced by `(_worktree, act) => act()` | exit 1: the cases of M1 and M4 failed, 7 of 9 passed |
| `node scripts/test-in-electron.mjs test/test_tmp_queued.test.ts`, a copy of `merge-ask.test.ts` with the lines of finding 1, with the press's `inFreeWorktree` in `daemon-wiring-pull-request.ts` replaced the same way | exit 1: the case of M3 and M5 failed, 8 of 9 passed, the case with the lines of finding 1 among them |
| `node scripts/test-in-electron.mjs test/test_tmp_queued.test.ts -t "M3, M6"`, with the read of the stored route moved as in the first row | exit 1: the second press was answered `pullRequestMerged` where the lines of finding 1 expect the refusal |
