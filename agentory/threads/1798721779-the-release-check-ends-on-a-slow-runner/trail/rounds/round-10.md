# Review round 10: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: 1e8be32dd against origin/release/next
```

The round reads phase 5, the one phase of this branch, against its base ab20ec7ac. Rounds 1 to 9 read phases 1 to 4, which are in the base. `<scratch>` is the round's scratch directory, with a clone at the target and a second clone that holds the fix of finding 1.

## Findings

### 1. A chain that stops because its pull request merged still comes to the window without the question its last stage asked

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:945`, `apps/desktop/src/daemon/daemon-chain-start.ts:934`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/changelog.md:8`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:60`
evidence: executed `node scripts/test-in-electron.mjs --project daemon test/test_tmp_merged-end.test.ts` from `apps/desktop` of the clone, the first row of `## Probes`; `git grep -n "Now they come together\|right before it stores" -- agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner`; read `apps/desktop/src/daemon/unruled-questions.ts`, `tellable` and `shownWithoutFiles`
```

Why it matters: a person merges the pull request on GitHub while a round runs, and that round asks a question. The chain then stops, and nothing rules on the question any more, so Owlery owes the person a step over it. `daemon-record.ts#take` shows that step only where the store holds the work item as merged with no chain running (`unruled-questions.ts#tellable`). `chainSet` reads the record before it stores the stopped chain. At that moment the store still says `running`, so the read gives no step, and the lists that carry the stop carry none.

In the probe the first lists of the stop held no step at either pace of the timer, and the first read after them held "Answer a question nothing ruled on: Is the greeting's language in scope?". In the app that read comes up to about three seconds later, as at the base, so nothing got worse and nothing stays hidden. But the changelog says of a decision, a question or a step that now "they come together", in the title "asked" and "stopped" among them, and the comment of `chainSet` says the same. In this case both are false.

The fix takes the read after the write of the chain. Nothing is awaited between the write, the read and the send, so the end and the records still go out in one send. It also leaves the order of the request as the base had it: `leavesAtStop` judges the work item before `givesRequest` can give it a request. And it stores the end before any record is read. With the fix the probe passes, and so do the seven other files of the last two rows of `## Probes`.

The `git grep` prints the changelog's sentence, which the fix makes true, and the row of `frame/plan.md` that says when the read comes. `trail/phases/phase-5.md:7` says "before it stores" too, and no later step acts on it. The search goes by words, so a statement in other words escapes it.

```
apps/desktop/src/daemon/daemon-chain-start.ts, chainSet: take out the two lines of `ends` above the `try`, and put these between the end of the `catch` and `this.broadcastInbox();`

    // Read after the write: what the record owes a merged work item's person shows only where the store holds no running chain (`unruled-questions.ts`).
    const ended = chain.state === "running" ? undefined : this.store.workItem(workItemId);
    if (ended !== undefined) this.readsRecord(ended);

the comment of chainSet, in place of "A chain that does not run has the work item's records read first, so the lists"
A chain that does not run has the work item's records read once it is stored, so the lists

frame/plan.md:60, in place of "right before it stores a chain's end"
right after it stores a chain's end, before the lists go out
```

```aicd
verdict: fixed 3b60aadc1
answer: The read stands after the write of the chain and before the lists go out, in the same act. The write's ways out: a work item that is gone gives `undefined`, so `chainSet` returns with no read and no send, as it did; a write of the file that fails throws after the store took the chain, and the code goes on to the read and the send, which a run with that write made to throw showed, both forms of the case of finding 2 passing; a chain equal to the stored one is read and sent all the same. That case fails with `chainSet` as it stood at the target. The comment of `chainSet`, `frame/plan.md`, `frame/design.md` *Scope* and *User flow* say what is built, and the changelog says that what a finished stage wrote, while its chain goes on, and a pane's check can still come later. The `git grep` of the evidence still prints the changelog's sentence, which now ends "when a chain ends, stops or waits" and holds, and this record. `trail/phases/phase-5.md` says that the read stands before the chain is stored, which was so at the commit its Status cell names, and HEAD reads after. "says once that the pass did not carry a reversal out" holds the read of the pass's commit again: with no read on the timer, the last lists that show the chain running hold the answer, and it fails with `daemon-chain-run.ts#readsRecord`'s read taken out. Cases that drive another program: none in `apps/desktop/test/chain-stage-cut-worktree.test.ts`, whose changed case drives a daemon the test makes in its own process
location: `apps/desktop/src/daemon/daemon-chain-start.ts:945`, `apps/desktop/test/chain-stage-cut-worktree.test.ts:71`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/changelog.md:8`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:60`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/design.md`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/gaps.md`
```

### 2. No case fails where the read comes at a chain's rest alone, though the change promises it for a stop too

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-merged-meanwhile.test.ts:114`, `apps/desktop/src/daemon/daemon-chain-start.ts:945`
evidence: executed `node scripts/test-in-electron.mjs --project daemon test/chain-stage-refused.test.ts test/chain-no-request.test.ts test/chain-start-stopped.test.ts test/chain-merged-meanwhile.test.ts` and `node scripts/test-in-electron.mjs --project daemon test/daemon-wait-stop.test.ts test/chain-stage-questions.test.ts test/daemon-unruled-questions.test.ts` in the clone, with `chain.state === "running"` of `chainSet` replaced by `chain.state !== "rested"`
```

Why it matters: both cases that hold the read end `rested`. With the read taken from every chain that stops or is parked, seven files whose chains stop, are parked or are refused pass whole, 111 cases. A stop is where the person is most likely to look for what the last stage said, and a later change could lose the read there with no case red.

The case that fails today by finding 1 holds both. It was run in the clone with the fix, where both of its forms pass. The probe, which is its first form, fails at the target.

```
apps/desktop/test/chain-merged-meanwhile.test.ts, the case "starts no ruling on the questions of a %s where the merge comes during that stage"

the options of its `storing`:
    const { c, a, gh, at, calls } = await storing("open", { world: builtWork, roleAdapter: adapter, commitPollMs: 600_000 });

and after the assertion on the last commit's subject:
    // No read on the timer comes while the chain runs, so the lists of the stop hold what the stop itself read (#2281).
    expect(c.workItem(a.id)?.steps).toMatchObject([{ does: "Answer a question nothing ruled on: Is the greeting's language in scope?", state: "left", by: "owlery" }]);
```

```aicd
verdict: fixed 3b60aadc1
answer: The case "starts no ruling on the questions of a %s where the merge comes during that stage" runs with no read on the timer and asserts the step over the question in the lists of the stop, as the record gave it. Both of its forms fail where the read comes at a rest alone, by `agentic mutate` with `chain.state !== "rested"`, and where the read stands before the write. Cases that drive another program: none in `apps/desktop/test/chain-merged-meanwhile.test.ts`, whose changed case drives a daemon the test makes in its own process and a stand-in for `gh`
```

## Confirmations

What matched: whether the change does what the issue asks. The *Done when* of the issue's second comment is that the lists carry what a check decided with the chain's end. `daemon-chain-run.ts`'s `rest` is the one end of a run, each of its states passes `chainSet`, and the read and the send stand in one act with nothing awaited between them. It was answered for a check's decision, a stage's own decision and step, a question that parks the chain, a stop, a wait for a request, for other work and for the usage limit, a refused start and a person's stop of a wait. Finding 1 is the one case where the lists lack what a stage left. A pane's check is told in the changelog as a limit.

What matched: whether what worked before still works, over each caller of `chainSet` in `apps/desktop/src/daemon`.

- *Can the read throw, so an end is not stored?* Each read of a file below `readRecord` is caught where it is made: the routing, the record, the `route` blocks, the gate's record, the inspection and the issue. The write of the times and that of a request are caught and logged. No path was found that throws, and with the fix of finding 1 a throw would come after the chain is stored.
- *Can it start something before the chain is stored?* `judgeAgain` notes the pull request as due, and only the send of the lists arranges the watch. `givesRequest` writes the store and starts nothing. A parked work item that stood in no request now has one in the same lists as its question, where it had none until the next read. Neither sends, queues or calls `chainSet`.
- *Can it run before what it reads is wired?* No. The constructor of the chain's start writes the store directly. `resumeCuts` runs once every subject is built, and through the queue of changes, where the read of the archives' stores stands first (`change-queue.ts#first`), so a cut chain's refusal is stored after the stores are known.
- *What a caller held before the read:* each caller hands over a chain it made from the store, with nothing awaited since, and the read changes no chain. The batch of a request's turn is read from the files and not from what the read replaces.
- *A folder that is gone* gives what the daemon held, and the times stay. *An archived work item* is read from its store's copy, or from its folder where the archive kept it. *A record over the bound, a link, or one that does not read* is one unread line, as at a read on the timer. The cost at 300 KB is the phase's figure, 3.4 ms at the median, and was not taken again.

What matched: whether tests protect the change, in the cases of a chain that rests. Each changed case was read for why it fails without the read. With the read at the end and the one of `daemon-chain-run.ts#readsRecord` both taken out, the three forms of S2 fail at their line on the lists' decisions, and no other assertion of them fails. The case of `chain-left-steps` reads the first lists that show the rest, and no read on the timer comes before them. `chain-stage-questions` looks for an absence, and `readLists` answers once a read that began after the request has read the records, so the absence is of questions the daemon has read.

One case no longer pins what it pinned: `apps/desktop/test/chain-stage-cut-worktree.test.ts` "says once that the pass did not carry a reversal out" passes with the read of `daemon-chain-run.ts#readsRecord` taken out, since the read at the chain's end covers it, and fails with both taken out. What that read still gives a person is the word on a reversal up to three seconds sooner while the chain goes on. The diff did not change it, so this is no finding.

The seams of the diff are the call in `chainSet`, its condition and the two calls of the wiring. The build's mutation of the call holds, as the run above shows for S2. Taking out `flushTimes` was read and not run: the times stay changed in memory and the next read writes them, so no case owes it.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run from the top, printed no line, so no case is to be judged by it.

What matched: the documents. `docs/architecture.md` and its Korean edition say that a check's decision shows in the work item's view and that the owed steps are read in the pass, and neither says when a chain's end carries them, so no sentence of them went false. The sentences of the changelog's bullet hold but for the one of finding 1. Each sentence the branch adds to `gaps.md`, `pr.md` and `routing.md` holds.

Cases that drive another program: none in `apps/desktop/test/chain-left-steps.test.ts`, `apps/desktop/test/chain-stage-cut-worktree.test.ts`, `apps/desktop/test/chain-stage-questions.test.ts`: the changed cases drive a daemon the test itself makes in its own process, and wait for the chain's end or the answer of `readLists`

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a work item's chain, what refuses it and the one write of a chain, and the eight lines it grew by are the read that write now makes.

## Nits

| What differs | Location |
|---|---|
| *Scope* and *User scenarios & acceptance* name no item of #2281, and *User flow* says that the work changes no flow, while phase 5 changes when a person sees what a stage left | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck over this tree | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/gaps.md` *Not verified* | the orchestrator's broad run |
| Whether the case that failed on GitHub's runner passes there | `apps/desktop/test/chain-stage-cut-worktree.test.ts:66` | the orchestrator, by the release's check |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs --project daemon test/test_tmp_merged-end.test.ts`, whose work item stores an open pull request, whose round 1 asks one question with a clean record, and whose `gh pr view` answers `MERGED` from that round on, with `commitPollMs` 600,000 and 3,000 | 2 of 2 failed at the target: the first lists with the chain `stopped` held `steps: []`, and the lists after a `readLists` held the step by `owlery` over the question |
| `agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts` with the two calls in `readsRecord` replaced by `void held;`, over `test/chain-stage-cut-worktree.test.ts` and `test/chain-reversal-answers.test.ts` | no case failed, 12 passed |
| the same two files with that replaced and the call of `chainSet` taken out too | 4 failed: the three forms of S2 and "says once that the pass did not carry a reversal out" |
| `chain.state === "running"` of `chainSet` replaced by `chain.state !== "rested"`, over the two commands of finding 2 | none failed: 58 and 53 passed |
| the fix of finding 1 and the case of finding 2, with `test/test_tmp_merged-end.test.ts`, `test/chain-merged-meanwhile.test.ts`, `test/chain-left-steps.test.ts` and `test/chain-stage-cut-worktree.test.ts` | 33 passed, the probe among them |
| the fix of finding 1, with `test/chain-start-stopped.test.ts`, `test/daemon-unruled-questions.test.ts`, `test/daemon-request-without-folder.test.ts` and `test/chain-no-request.test.ts` | 62 passed |
