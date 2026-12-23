# Review round 2: 1798039753-the-chain-leaves-other-pull-requests-alone

```aicd
target: 260a244be, fixes 202585e31..260a244be
```

A turn is one pass of the loop in `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain`. Both findings of round 1 are answered by the code. The round opens two new ones, neither of them a `must`.

## Findings

### 1. A stage that waits for its turn on the machine starts its session after the pull request merged, and no text says so

```aicd
severity: should
kind: unforeseen defect
location: `agentory/threads/1798039753-the-chain-leaves-other-pull-requests-alone/changelog.md`, `docs/architecture.md:469`, `docs/architecture.ko.md:469`, `agentory/threads/1798039753-the-chain-leaves-other-pull-requests-alone/frame/design.md`, `apps/desktop/src/daemon/daemon-chain-stage.ts:242`, `apps/desktop/src/daemon/daemon-gate.ts:364`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_queue.test.ts` in the clone's `apps/desktop`, the first row of *Probes*; executed `git grep -n -F -e 'runs when you merge' -e 'A stage that runs when the merge comes' -e 'before each stage, the first' -e '단계마다 그 앞에서' -e 'before that stage' -- docs/architecture.md docs/architecture.ko.md apps/desktop/src 'agentory/threads/1798039753*' ':!*round-1.md'`; read `apps/desktop/src/daemon/daemon-role-sessions.ts:682`, `apps/desktop/src/daemon/daemon-role-sessions.ts:813`, `apps/desktop/src/daemon/daemon-gate.ts:400`
```

Why it matters: the pull request is read before the chain lists a stage, and the stage can then wait. A session waits for a place under the person's cap on agents (`daemon-role-sessions.ts:682`), and a check waits for its turn on the machine (`daemon-gate.ts:400`). Neither wait has a bound, and nothing reads the pull request when it ends. In the probe the cap was 1 and another work item held the place. The merge came while the chain's round was `queued`. Once the place freed, the proofer's session started, ran and committed its record on the merged branch, and the chain stopped only at its next turn. The gate was read and not run.

No second pull request opens, and the chain stops at the stage after the one it had listed, so both *Done when* items of #1892 hold. What does not hold is the reader's picture. The changelog says that the chain "stops before that stage" and that "a stage that runs when you merge still runs to its end". A person who merges while the window shows the round waiting expects that no session is spent on it.

The search is a sample on the words of the fact. It printed the changelog's first item, line 469 of both editions, the two items of *Rule changes* in `frame/design.md` that quote that line, and *Scope*, Out 3 of that file. The wording below makes each true of the code as it stands.

```text
changelog.md, the last sentence of the first item of *What changes*:
A stage that runs when you merge still runs to its end, and so does one that the chain has already listed and that waits for its turn on the machine.

docs/architecture.md:469, after "runs no further stage and stops with a sentence that says so.":
A stage that the chain listed before that read, and that waits for its turn on the machine, still runs.

docs/architecture.ko.md:469, after "단계를 더 돌리지 않고 까닭을 말하며 멈춥니다.":
그 읽기 전에 체인이 목록에 올려 컴퓨터에서 차례를 기다리던 단계는 그대로 돕니다.

frame/design.md, *Scope*, Out 3, its last sentence:
A stage that runs when the merge comes, or that the chain has listed and that waits for its turn on the machine, runs to its end.
The two items of *Rule changes* take the sentence of their edition.
```

The other answer is a read at the end of the wait. The queue starts a session from a function that awaits nothing (`daemon-role-sessions.ts#RoleSessionsSubject.drainQueue`), so that read needs a state between queued and started. It is a change of its own, and an issue can hold it.

```aicd
verdict: fixed 4bd3b3448
answer: each text named takes the round's wording: the changelog's first item, the rule in both editions with its two items of *Rule changes*, and *Scope*, Out 3
```

### 2. The comment on the field that holds the reads names two callers and leaves out the two the fix added

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:142`
evidence: executed `git grep -n -i "mergedMeanwhile\|merged-meanwhile" -- apps/desktop/src`
regression: round-1#1
```

Why it matters: the unit is the read of a merge, whose callers the fix of round 1 changed. The frame places the read where every session and every run of a check starts, and the fix put it there. It named the new callers in the header of `merged-meanwhile.ts` and left this list as the build wrote it. The comment says that "the chain's run and the sending call" the reads. `ChainStageSubject.runStage` and `GateSubject.gateRun` call them too. An agent that changes the reads and takes the list as whole misses the two callers that depend on the argument `before` of `atTurn`.

The search printed each other statement of the callers, in `merged-meanwhile.ts`, `daemon-chain-run.ts`, `daemon-chain-stage.ts`, `daemon-gate.ts`, `pull-request-send.ts` and `pull-request-watch.ts`. Those agree with the code.

```ts
  /** The reads that find a merge a person made on GitHub since the daemon last read the stored pull request, which the chain's run, its stage, its gate and the sending call (`merged-meanwhile.ts`). */
```

```aicd
verdict: fixed 4bd3b3448
answer: the comment names the chain's run, its stage, its gate and the sending
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: no session of the chain and no run of a check starts after an earlier stage of its turn without a read. The starts were listed again from the code. `runStage` is the only caller of `beginHeadless` for a chain, and each stage of `daemon-chain-run.ts` and the pass of `daemon-merge-pass.ts` go through it. `runGate` starts a command through `gateRun` alone. The pull request stage goes through neither, and it is the first and the last stage of its turn, with the turn's read before it and `beforeCreate` before a create. `chain-command-stages.ts` runs a pane's chain, which *Scope* leaves out, and `daemon-role-sessions.ts` starts the sessions a person or a release asks, which are no stage of a chain. With the read taken out of `gateRun`, the cases of the second run and of the crafter's pass failed. The cases of the ruling passed at the target's `runStage` in that run.

```aicd
confirms: round-1#2
```
What holds: the case that opens "stops on the merge while a session of the work item still works" failed once `stopsMerged` was called only where the turn does not wait, and no other case of the file did.

What matched: whether a stage starts wrongly after the new wait of `runStage`. Read `daemon-chain-stage.ts:241` to `:293`, `daemon-gate.ts:361` to `:383` and the acts they call. The wait falls only on a later stage of a turn, since the turn's read serves the first.

- A stop by the person: no session and no gate stands during the wait, so there is nothing to stop, as between any two stages, and a stop of a gate is refused with its own sentence.
- An archive or a delete: `whyNoRun` is asked after the wait, and the chain stops with nothing listed. `gateRun` asks it before it lists a run.
- A close of the daemon: the call is ended, nothing is listed or stored, and the next daemon reads the chain as cut.
- The cap on agents: `beginHeadless` counts the agents after the wait.
- The usage limit: the hold is read after the wait, and a ruling reads none, as before.
- A merge pressed in Owlery meanwhile: `stopsMerged` reads the store after the wait and stops the chain.
- The merge of the base a pass was to take: a stop thrown there is caught by `daemon-merge-pass.ts`, which takes the merge back.

What matched: the questions of a stage are held in memory alone, so an archive or a close during the wait loses the ruling. A stage of the ruling that was cut lost them before the fix too, so the fix adds a longer moment and no new loss.

What matched: a turn whose first stage starts long after the turn's read. Between the two stand reads and commits of git, a fetch of the base and the merge of the base, each with a bound. The wait for the machine is the one with none, which finding 1 names. A wait for a session of the work item is followed by a new turn and a new read.

What matched: the mark of the turn's read (`merged-meanwhile.ts#MergedMeanwhile.unstaged`) goes stale nowhere. A turn that runs no session leaves it set, and the next turn, or the next start, reads at its top and sets it again.

Each sentence of `changelog.md`, of the two rules in both editions and of the changed comments was read against the target. The new sentence of the changelog on the push before the last read holds, since `sendHead` pushes before `beforeCreate`. The sentences that fail are those of the two findings.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names the files of round 1, and none of them gained a line in this range. `case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the repository-wide lint and the typecheck | the whole tree | the broad run |
| How the change meets the commits the base took after 5ef761397, which this branch does not hold yet | the whole tree | the orchestrator, at the merge of the base |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_queue.test.ts`, one case of two work items under a cap of 1 agent, where the second one's session holds the place, the first one's chain starts with its pull request stored closed, and the stand-in for `gh` answers merged while the round's session is `queued` | While queued, the chain listed the round as `working`. Sessions started: 1 before the merge and 2 after the place freed. The round finished, `chore: record review round 1` was committed, and the chain stopped with the merge's sentence. `gh pr view` was called twice. |
| The call of `atTurn` taken out of `daemon-gate.ts#GateSubject.gateRun`, then `node scripts/test-in-electron.mjs test/chain-merged-meanwhile.test.ts` | 2 cases failed, the second run of a check and the crafter's pass, and 16 passed. The break was taken back. |
| `stopsMerged` called in `runChain` only where `opened.is` is not `waits`, then the same command | 1 case failed, the one of a session that still works, and 17 passed. The break was taken back. |
