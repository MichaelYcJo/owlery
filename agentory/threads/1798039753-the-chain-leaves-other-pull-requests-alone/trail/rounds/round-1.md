# Review round 1: 1798039753-the-chain-leaves-other-pull-requests-alone

```aicd
target: 202585e31 against 5ef761397
```

A turn is one pass of the loop in `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain`. The new read stands at the top of a turn, and finding 1 follows from stages that start later in the same turn.

## Findings

### 1. A chain whose pull request merged during a stage still starts another stage where that stage asked a question or handed over a failed check

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-chain-run.ts:426`, `apps/desktop/src/daemon/daemon-chain-run.ts:431`, `apps/desktop/src/daemon/daemon-chain-run.ts:438`, `apps/desktop/src/daemon/daemon-chain-run.ts:445`, `apps/desktop/src/daemon/daemon-chain-run.ts:461`, `apps/desktop/src/daemon/daemon-chain-run.ts:533`, `apps/desktop/src/daemon/daemon-chain-run.ts:414`, `apps/desktop/src/daemon/daemon-chain-run.ts:870`, `apps/desktop/src/daemon/merged-meanwhile.ts`, `apps/desktop/test/chain-merged-meanwhile.test.ts`, `docs/architecture.md:469`, `docs/architecture.ko.md:469`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_ruling.test.ts` in the clone's `apps/desktop`, the first row of *Probes*; executed `git grep -n -F -e 'before each stage' -e 'runs no further stage' -e 'no later stage' -e '단계마다 그 앞에서' -e '단계를 더 돌리지' -e 'before that stage' -e 'the first after a start among them' -- docs apps/desktop/src apps/desktop/test 'agentory/threads/1798039753*'`; read `apps/desktop/src/daemon/daemon-gate.ts:304`, `apps/desktop/src/shared/protocol-chain.ts:22`
```

Why it matters: #1892 asks that a chain whose pull request merged while it ran "stops at its next stage", and S1 of `frame/design.md` says that "no later stage starts". In the probe the merge came during a round whose answer held a question. The round ended, then a second session started for the orchestrator's ruling on that question. It finished and committed `chore: record the orchestrator's judgment after round 1` on the merged branch, and only then did the chain stop. The chain listed the stages `round` and `ruling`, so the ruling is a stage by the chain's own list (`protocol-chain.ts:22`).

The class was listed from `runChain`: each act that starts a stage after another stage of the same turn ended.

- The ruling on the questions of a build, a round, a pass of line comments, a fix pass, a pass on a failed check, or a pass on a merge of the base. Each reaches `runRuling`.
- The crafter's pass on a failed check, where `runGate` ran the check in place of a lost output and handed the failure back in the same turn (`daemon-gate.ts:326`). This one was read and not run. It costs a whole crafter's session and commits code.
- The second run of a check that failed while the machine was over its load (`daemon-gate.ts:319`), which is listed as a stage of its own. It repeats the same step, so the snippet leaves it out, and the documents then have to name it.

The other stages start at a turn of their own and are covered. The ruling on an inspector's question is the first stage of its turn (`daemon-chain-run.ts:979`), so it owes no second read.

The fix reads again before a stage that starts inside a turn. A read that fails lets the chain go on there too. What is lost is the ruling on a question of a merged work item, whose route has no step left to use it.

```ts
// apps/desktop/src/daemon/merged-meanwhile.ts, in MergedMeanwhile, after stopsMerged
  /** The read before a stage that starts after another stage of the same turn ended, as the ruling on that stage's questions: the read of a turn (`atTurn`), and then the stop where the stored pull request merged (`stopsMerged`). */
  async beforeStage(workItemId: number): Promise<void> {
    await this.atTurn(workItemId);
    this.stopsMerged(workItemId);
  }

// apps/desktop/src/daemon/daemon-chain-run.ts, the first line of runRuling
    // The ruling on an inspector's question is its turn's first stage, which the turn read the pull request before.
    if (asked !== "inspection") await this.pullRequest.mergedMeanwhile.beforeStage(item.id);

// apps/desktop/src/daemon/daemon-chain-run.ts, the first line of runFailurePass after `const { item } = held;`
    await this.pullRequest.mergedMeanwhile.beforeStage(item.id);

// apps/desktop/test/chain-merged-meanwhile.test.ts, a case beside S1's: the proofer answers
// `${askBlock({ asks: "Is the greeting's language in scope?", grounds: "The frame names no language." })}\n${clean(given)}`
// and the stand-in for gh answers merged from inside the round. It expects the stages [["round", "finished"]],
// one session, the newest commit "chore: record review round 1" and the sentence STOPPED.
// A second case holds the pass on a failed check, with the merge set while the check that stands in for the lost output runs.
```

In both editions the sentence at line 469 then holds for each stage but the second run of a check. English: "so the chain reads the one the work item stores from GitHub again before each stage, the first after a start among them, but for a check it runs a second time in the same stage of the gate". Korean: "체인이 단계마다 그 앞에서, 시작한 뒤 첫 단계 앞에서도, 작업에 저장된 PR을 GitHub에서 다시 읽습니다. 같은 검사를 한 번 더 돌릴 때만 그 앞에서 읽지 않습니다."

The search is a sample on the words of the fact. It printed these further statements, which the fix pass or the orchestrator owes: the two items of `frame/design.md` *Rule changes* that quote line 469, *Scope* item 1 and S1 of that file, the `chosen` row of `frame/plan.md` that says one place serves every stage, its *Operational impact* ("asks GitHub once before each stage"), and the first item of `changelog.md` *What changes*. The changelog's sentence holds as it stands once the ruling and the pass are covered, since a person reads the second run as the same check. The header of `merged-meanwhile.ts` names only the read "at the top of each turn", and the doc comment of `runChain` does too, so both have to name the new call. `daemon-chain-run.ts` stands at 991 lines of 1,000 and takes the three added lines.

```aicd
verdict: fixed fba99f01bc200869b11e664c088c5ccc3dc5af48
answer: The snippet's two calls were not taken. The starts were listed by `git grep -n -E 'runStage|beginHeadless\(|withNewestStage\(|startGate\(|\.runPullRequest\('` over the desktop's `src`. Every session of the chain starts through `ChainStageSubject.runStage`, the frame, build, round, route, judgment, ruling, reframe, inspection and each fix pass among them, and every run of a check through `GateSubject.gateRun`, so both now make the read and the stop, and the second run of a check is covered too. The turn's read serves the first stage of its turn, so no stage asks GitHub twice, by `MergedMeanwhile.atTurn`, whose body changed and which gained the argument `before`; no unit was added. Two starts need no read of their own: the pull request stage is always the first and the last stage of its turn, and `chain-command-stages.ts` runs a pane's chain, which *Scope* leaves out. Since `runStage` now waits for GitHub, it also starts nothing where the daemon closed or the work item was archived meanwhile. The merge comes inside the stage before it in each case of `chain-merged-meanwhile.test.ts`: the ruling after a round, the ruling after a fix pass that committed, the second run of a check, and the crafter's pass on a failed check, each its own case since a21805741cf00b09cd8c12016c1eb020ee73c1f0, and each red on the sources of c88b52874. The other rulings, after a build, line comments, a failure's pass and a merge's pass, go through the same line of `runStage` and have no case of their own. One mutant survived, the check of the daemon's close in `runStage`; the case of the closed daemon now reads the stored stages and is red on it. The search of `evidence:` still prints line 469 of both editions of `docs/architecture.md`, the first item of `changelog.md`, S1 of `frame/design.md` and the items of its *Rule changes*, and *Operational impact* of `frame/plan.md`, which the code now meets as written, and the titles of the frame's files and the cases' own words. Its other lines state other facts: the read of the step in `daemon-chain-run.ts`, the reads of git and of the usage limit in `chain-start.test.ts`, `daemon-usage-hold.test.ts` and `usage-hold.test.ts`, the merge of the base at line 583 of `docs/architecture.md`, and the 0.9.0 row of both editions of `docs/roadmap.md`. *Scope* item 1 of `frame/design.md` and the first `chosen` row of `frame/plan.md` still say that one place serves every stage, where three do, and are the orchestrator's to fold.
location: `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/daemon-gate.ts`, `apps/desktop/src/daemon/daemon-wiring-chain.ts`, `apps/desktop/src/daemon/pull-request-watch.ts`
```

### 2. No case holds that a chain with a session of its work item at work stops on a merge without waiting for that session

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-run.ts:352`, `apps/desktop/test/chain-merged-meanwhile.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/chain-merged-meanwhile.test.ts test/chain-turn.test.ts test/chain-handover-pane.test.ts test/chain-handover.test.ts test/chain-pane.test.ts` in the clone's `apps/desktop` with the stop moved behind the wait, the second row of *Probes*
```

Why it matters: the change makes a chain stop at a merge before it waits for a session of its work item or for the setup command. Before the change such a chain waited. With the stop taken only where the turn does not wait, all five files passed. The wait has no bound, as the comment of `runChain` says of a setup command that never ends. So an edit that moves the stop below the wait would leave a chain `running` behind an idle pane on work that already merged, and no run would show it. The behaviour itself is right, since no stage is left to wait for. The phase record names it as a gap the build filled.

The case belongs in `chain-merged-meanwhile.test.ts`, in the first group. `chain-pane.test.ts` starts a working session of a work item with `startRoleSession`, which a case of the layer `daemon` can use with no pane.

```ts
  // From inside the round, start a session of the same work item that the fake adapter holds open, and set the merge:
  //   during.act = async () => { await d.startRoleSession(a.id, "Still there?", { role: "proofer", stage: "round" }); gh.answer("view", viewed("MERGED", at)); };
  // The adapter's `work` tells the two sessions apart by their prompt and keeps the second one open until the case ends.
  // Then, with that session still working:
  //   const chain = await c.chain(a.id, "stopped");
  //   expect(chain.says).toBe(STOPPED);
  //   expect the second session to be listed as working still, so the chain did not wait for it.
  // It is seen red with `stopsMerged` moved below the `if (opened.is === "waits")` block.
```

```aicd
verdict: fixed fba99f01bc200869b11e664c088c5ccc3dc5af48
answer: The case that opens "stops on the merge while a session of the work item still works" starts a second session of the work item from inside the round, holds it open, and expects the chain stopped with the merge's sentence while that session is still working. It is red with `stopsMerged` called only where `opened.is` is not `waits`. The code of the stop did not change.
```

## Confirmations

What matched: whether the change does what the issue asks holds for a start after a merge and for each stage that opens a turn. The first *Done when* item fails as finding 1 states. Read `daemon-chain-run.ts:343` to `:465`, `merged-meanwhile.ts` and the callers of `sendHead` and `createPullRequest`.

What matched: what worked before still works. A work item that stores no pull request asks GitHub nothing (`merged-meanwhile.ts:99`), which covers a repository with no GitHub remote. A `gh` that is missing, offline or rate limited fails the read, and `atTurn` logs it and throws nothing (`merged-meanwhile.ts:43`). A `gh` that hangs is ended after 60 seconds at each call (`github.ts:70`), so a turn can wait that long, and longer only where the first call answered and a later one hangs. That wait is the first `chosen` row of `frame/plan.md`. It holds no queue, no turn of the worktree and no place of the machine.

What matched: a chain that stops on a merge leaves nothing held. Each stage has committed or taken back before the next turn reads. A waiting change of the route is dropped uncommitted by the daemon's own pass (`daemon-route.ts:330`). Comments not handed over stay with the sentence of `comment-send.ts:119`. A turn of the base is freed by a stopped chain or a pull request that is not open (`base-bring-up.ts#turnFreed`). The store of the merge sends the lists, which starts the read of a release's close (`daemon-clients.ts:372`).

What matched: the tests protect the change at its seams, except as findings 1 and 2 state. The build's phase record names a break for each other seam, and the replaced texts are the seams, so the round broke none of them again.

What matched: the gaps the build filled are right. Reading another pull request stored meanwhile ends, since each further read needs another address. A merge that no store took opens nothing. Sending the lists before a press's refusal shows the merge the refusal names, and the answer still follows.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the chain's run, the loop and each stage it starts, and the five added lines are the calls of the read and its comments. Where a later change needs room, the orchestrator's judgments are the part to move out, `runRoute`, `runConvergence`, `recordUnconverged`, `runWeighing`, `runSettlement`, `recordSettlement`, `runFold`, `runRuling` and `recordJudgment`, since they share one way of recording and the loop calls each by name.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the stored pull request, its stage, watch and store, and the new read stands in `merged-meanwhile.ts` with one line here that builds it.

One subject: `apps/desktop/test/chain-pull-request.test.ts` holds the pull request the chain opens and the watch then follows to its merge, and the change grew it by assertions of cases that stood. Where a later change needs room, the cases of the watch's merge of a delegated pull request are the part to move out, from the case that opens "merges, with no client connected" on.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is owed a judgment by it.

A press on a stored closed pull request that merged pushes the head before it is refused, so a branch deleted at the merge stands on GitHub again. *Scope* item 2 places the read after the push, and S7 says so of the stage. No document or changelog sentence denies it.

Each sentence of `changelog.md` was read against the target. The moment between the last read and the create, and #1899, are stated as the code and that issue have them. The first item of *What changes* is the one that fails, by finding 1.

## Nits

| What differs | Location |
|---|---|
| It says that *Rule changes* of the design has no item for the sentence on `mergeable` and `mergeStateStatus`. The commit 202585e31 added one in each edition. | `agentory/threads/1798039753-the-chain-leaves-other-pull-requests-alone/trail/phases/phase-1.md` *What this phase found* |
| It says that the loop "opens each stage with a turn", which the stages of finding 1 do not follow. | `agentory/threads/1798039753-the-chain-leaves-other-pull-requests-alone/frame/grounding.md` *Facts*, G6 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the repository-wide lint and the typecheck | the whole tree | the broad run |
| How the change meets the commits the base took after 5ef761397, `repositories.ts` among them, which this branch does not hold yet | `apps/desktop/src/daemon/repositories.ts` | the orchestrator, at the merge of the base |
| The run on the real path with the machine's own `gh`, which the phase record labels as made | `trail/phases/phase-1.md` | the orchestrator, in its runs on the real path |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_ruling.test.ts`, one case on the built world with pull request #1 stored closed, a proofer whose record follows one `asks:` block, and the stand-in for `gh` answering merged from inside the round | The chain stopped with the sentence of the merge, with the stages `round` finished and `ruling` finished, 2 sessions, the commit `chore: record the orchestrator's judgment after round 1` after the round's, and 2 calls of `gh pr view`. |
| `stopsMerged` called only where `opened.is` is not `waits`, then `node scripts/test-in-electron.mjs` on `chain-merged-meanwhile`, `chain-turn`, `chain-handover-pane`, `chain-handover` and `chain-pane` | No case failed: 5 files and 80 cases passed. The break was taken back. |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root "$PWD"` at the target, before this record stood | It exited with 0. It named the missing round record, gate record and inspection, which come later. |
