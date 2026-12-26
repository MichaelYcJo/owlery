# Review round 1: 1798182937-a-chain-its-request-refused-starts-after-the-answers

```aicd
target: c4efede04 against origin/release/next
```

## Findings

No finding stands open.

## Confirmations

What matched: the change does what issue #1987 asks. `apps/desktop/src/daemon/chain-start-refusal.ts:226` to `:230` give the two waits, `apps/desktop/src/daemon/daemon-chain-start.ts:332` throws them, and `apps/desktop/src/daemon/chain-restart.ts:75` stores the request's wait as `rested` with `waits: "request"`, which `apps/desktop/src/daemon/request-hold.ts:71` starts at the request's turn. Both halves of *Done when* have a case with two work items and a running daemon in `apps/desktop/test/chain-handover-cut.test.ts:673` and `:687`. The round read them, and it ran the second against a break, which failed it.

What matched: no way of starting a chain again now rests on a wait that nothing ends. The table is read from each caller's code, and the first row's end was also run.

| What refused the start | What the chain becomes | What ends it |
|---|---|---|
| The request, in each of the six ways | `rested` on the request | `startRequest`, which runs after the batch's answers, at a run's end, after an archive or a delete, at the daemon's start, and at each read of the commits while such a chain rests and a window is connected (`apps/desktop/src/daemon/daemon-reads.ts:261`). A daemon with no window may end while the chain rests, and the next daemon's start asks for the turn |
| The work item's own questions, in each of the six ways | `parked` | an answer outside the batch through `resumeChain`, and an answer of the batch through `startRequest`. The question is open in the record, so the list shows the line as waiting for the person |
| Anything else, in each of the six ways | `stopped`, with the way's sentence, as before; at the request's turn, a work item nothing runs in for now, as while its folder is gone, still rests | as before |

What matched: the person still sees what to act on. A line whose request waits reads as waiting for the batch, or as being framed, before anything reads its chain (`apps/desktop/src/shared/line-state.ts:161` to `:176`), and the work item that holds it back shows its own question or stop. A chain stored `stopped` before this change offered no press that would have started it, since a start on a press meets the same wait.

What matched: one chain is not started twice. The answer to its own question, the request's turn, the start after the daemon's end, the turns of the usage limit and of the merged prerequisite, and each press are steps of one queue for the repository (`apps/desktop/src/daemon/change-queue.ts:70`), and each reads the chain's state inside its step. The record is read and the refused chain is stored with no wait on git between them, so an answer that finds the chain not yet `parked` was read by the start. The round sent the work item's own answer at 10 to 400 ms after the batch's. No chain was started twice and none was left asleep. The start that merges the base takes no step of that queue, and it is reported below.

What matched: a chain stored by this build is one that an earlier build reads. `chainOf` of `v0.11.0`, `v0.15.0`, `v0.19.0` and `v0.19.7` keeps `waits: "request"` on a `rested` chain, and the marks S5 drops are absent. A chain that an earlier build stored `stopped` stays so, which the changelog and the frame say.

What matched: a merge the crafter's pass left is taken back before the wait is read (`apps/desktop/src/daemon/daemon-chain-start.ts:330`), so a chain that goes on waiting after the usage limit or the daemon's end leaves no merge under way for the request's turn, which takes none back.

What matched: both editions of `docs/architecture.md` say one thing, and the four items of `## Rule changes` stand in them as the design gives them.

What matched: the three choices the build made are sound. The kind travels as the thrown value, so a caller that hands on the error hands on the kind. The marks kept on a `stopped` chain are read on no such chain. The usage limit's turn under a value that still holds stores a merged pull request's refusal, which is no wait.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

The phase record claims that an answer written before the start read the record is seen by the start itself. The round found that the start does see it and starts the chain, and that the build then refuses the answer's text where its commit has not landed, so the chain stops. This is not of this change: the same probe stops the chain in the same way at the base `4a369364f`, and there it also stops where this build parks and goes on. It is a row of `## Probes` and goes to the orchestrator as a defect outside the work.

`docs/architecture.md` says elsewhere that a chain the daemon's end cut while its work item's questions are open rests `parked`. Where the request holds it as well, the chain rests on the request first and is parked at the request's turn, which the S4 case holds. The sentence leaves that state out, and the answers start the chain in both, so it is no finding.

## Nits

| What differs | Location |
|---|---|
| The `answerer:` line of row 1 gives the run and not its party. The plan's *Verified by* cell gives the run to the orchestrator, and the line would read `before the preflight: the orchestrator: the built app runs in the background ...` | `agentory/threads/1798182937-a-chain-its-request-refused-starts-after-the-answers/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The run on the real path, S1 and S2 in the built app | `gaps.md` *Not verified*, row 1 | the orchestrator, before the preflight |
| The suite, the repository-wide lint and the typecheck at the head, `unverified` | `gaps.md` *Not verified*, row 2 | the orchestrator, by the broad run |

## Probes

Each ran in a clone in the round's scratch directory, from `apps/desktop`. `T` stands for `node scripts/test-in-electron.mjs --project daemon`. The probe files are copies of `test/chain-handover-cut.test.ts` with the cases the row names.

| Command | Result |
|---|---|
| `T test/chain-handover-cut.test.ts -t "S2, S5"`, with `daemon-chain-start.ts:332` throwing `new Error(why.says)` in place of `new StartWaits(why)` | Red: the case waits 30 s for the chain at rest on the request and does not find it. The list reads the chain `stopped` |
| `T test/test_tmp_wait_ends_2.test.ts -t "PROBE A"`: the first work item is cut after its batch, and the second is cut while it is framed and holds a file no commit holds, so it cannot start and leaves the request | Passed: the first rests with "waits for its request's other work items to be framed", then starts with no act and builds once. This is the late start that the second row of `gaps.md` *Not done* names. A first run of the probe read the chain before the daemon had judged it, and said nothing |
| `T test/test_tmp_wait_ends_2.test.ts -t "PROBE B"`: the first rests on the request with a question of its own open, and its own answer is sent 10, 40, 60, 80, 100, 120 and 150 ms after the batch's | At 10, 80, 100, 120 and 150 ms the chain ends its route with one build session. At 40 and 60 ms it stops: "The chain stopped: the worktree holds a change no commit holds to a record the build does not write, at agentory/threads/<work item>/decisions.md." |
| The same command with `apps/desktop/src` as `4a369364f` holds it | At 40, 60 and 80 ms the same stop. At 100, 120 and 150 ms "The chain did not go on after the answers. The work item waits for the answers to its open questions.", which is the fault this work mends |
