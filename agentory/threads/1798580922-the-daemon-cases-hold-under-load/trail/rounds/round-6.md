# Review round 6: 1798580922-the-daemon-cases-hold-under-load

```aicd
target: 36c03072af84a761cb325e7ac41821441a60e3f5, fixes 0820bad8592524622bbc676c8e5347d0031dc4fb..36c03072af84a761cb325e7ac41821441a60e3f5
```

This round answers round 5 and reads what waited for #2037: item 4f, the sessions held in that work's files, 4g on the merged base and the panes that outlive a close. The range holds a merge of the base at f563e0d65, whose resolution changed nothing by hand, and the round reviews none of what it brought in. Carried from the earlier rounds and not taken again: that every act of a worktree takes the one turn `commitsEnded` waits on, and that the fake adapter's `stop` settles at once whatever its `work` does. `trail/phases/phase-5.md` was opened before the drive of other programs was written down, so each item below was read in the cases again.

## Findings

### 1. The case that says a branch's new name waits for a working session passes where the name is committed beside that session

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-branch-name.test.ts:104`
evidence: executed `node scripts/test-in-electron.mjs` over a copy of `test/daemon-branch-name.test.ts` with `runs.works` taken out of `src/daemon/word-tries.ts#tryHeld`: 1 passed; with the line below added it failed, and passed again with the daemon whole
recurs: round-5#1
```

Why it matters: the case is named for the wait, and a daemon that does not wait passes it. The lists say `WORKING` from what runs (`word-tries.ts#owedWaits`), whether or not a try is held, so `rests` returns while the daemon's first try can still be under way. The read of the log at line 104 comes before that try's commit, and `committed` then finds the commit it asks for. The base's version passes the same broken daemon, so this work did not bring the gap in. It changed the case so that the session holds until the read, and the read still comes too early to show anything. `daemon-word-panes.test.ts` "leaves the record written and not committed while" fails for the same broken line, so a break of the hold as a whole does not go unseen. A break for the name alone would.

One turn of the worktree's own closes it. `commitsEnded` comes from `./daemon-run`, which the file imports already:

```ts
    await rests(c, a.id, { ...WORKING, of: "branch" });
    // The lists say so before the first try has ended, so the case reads the log once it has.
    await commitsEnded(d, a.worktree);
    expect(subjects(a.worktree)).toEqual([]);
```

```aicd
verdict: fixed c1736d60d
answer: ran `agentic mutate apps/desktop/src/daemon/word-tries.ts` with `runs.works` taken out of `tryHeld`, at `b9ea8499a607e2a7d3640d54be13c6aca036e3c9`, over the four files below but `daemon-word.test.ts`: red in each changed case. The case takes the round's line, with an import of `commitsEnded` that the file did not have. In that run it failed one line before, since the commit came before the lists could say that it waits; the round's own probe shows the line itself red. The class is each read of "nothing committed" that stands on lists that say a commit waits for a session, a chain, a stage or a gate. It was listed from each line of `apps/desktop/test` that names such a wait or reads the count, the subjects or the head of a log after the lists' `wordOwed`, `routeOwed` or `branchOwed`. It is a sample, since a case could wait on the lists in other words. The reads of that kind that came before the try's end now wait for it too: two in `daemon-route-commit-panes.test.ts` (the headless session, and the batch's answer, whose wait stood one line too late), one in `daemon-route-work-item-panes.test.ts`, four in `daemon-word-panes.test.ts`, and one in `daemon-word.test.ts` under a running chain, which is red with `runs.chain` taken out of `tryHeld`. These stand. The other reads of `daemon-route-commit-panes.test.ts` follow ten turns of the pass, or a press that takes the worktree's turn after the change's. `daemon-route-commit.test.ts` "keeps the change a working session held at the close" reads the stored change after the close, which a commit would have cleared. `chain-route-change.test.ts` "commits nothing during the round the change was sent in" reads the head early at its line 80, and its order of the commits at the end, the round before the change, still fails for a commit beside the round. A read after the lists say that a try was refused comes after that try. Beside the finding, `b9ea8499a607e2a7d3640d54be13c6aca036e3c9` has four cases of `daemon-panes-agent-state.test.ts` hold the timer of a silent pane and let it pass themselves (`apps/desktop/test/held-silence.ts`): the two the second nit names, and the two that `gaps.md` *Not done* named, whose bullet is gone. Each is red for its own break alone, by `agentic mutate` of `daemon-panes.ts` at the event, the exit and a client's close (3 mutants, 3 red) and of `daemon.ts` at the daemon's close (red). The sentence of `trail/phases/phase-5.md` that two cases of the panes that outlive a close still have a limit was true of its commit and is no longer true of HEAD, and the line numbers of its cases moved. Its "One stands" was false of its own commit and is corrected. Cases that drive another program: `apps/desktop/test/daemon-branch-name.test.ts` "waits for a session that works in the work item": the read of the log stands on the first try having ended, shown reached by the wait at line 105; `apps/desktop/test/daemon-route-commit-panes.test.ts` "commits nothing while a pane's session of the work item works" and "commits the change over the routing a batch's answer rewrote": the read of the log, and in the second the end of the pane's work, stand on the first tries having ended, shown reached by the waits at lines 74 and 155; `apps/desktop/test/daemon-route-work-item-panes.test.ts` "sends the stored answer as the work item's route": the read of the head's routing stands on the first try having ended, shown reached by the wait at line 110; `apps/desktop/test/daemon-word-panes.test.ts` "leaves the record written and not committed while", "commits a word left while the work item's pane worked" and "commits a word left for a working pane once the pane's process exits": the reads of the log stand on the first try having ended, shown reached by the waits at lines 58, 73, 119 and 143; `apps/desktop/test/daemon-word.test.ts` "leaves the record written and not committed while the work item's chain is running": the read of the log stands on the first try having ended, shown reached by the wait at line 346; `apps/desktop/test/daemon-panes-agent-state.test.ts` "never calls a pane waiting by silence once an event arrived": the event is given by a call in the case's own process, and the reads stand on the daemon having sent what the passed time asked for, shown reached by `settled` after line 280; the same file "never calls a pane waiting whose process exited": the time passes on the exit, shown reached by the wait at line 340; the same file "sends nothing for the silence of a pane a client closed" and "calls no pane waiting after the daemon closed": the time passes on the close, shown reached by the wait for the lists before line 359 and by the awaited close at line 377; `apps/desktop/test/daemon-run.ts` `commitsEnded`: its comment alone changed; none in `apps/desktop/test/held-silence.ts`: the timers of the case's own process
location: `apps/desktop/test/daemon-branch-name.test.ts`, `apps/desktop/test/daemon-route-commit-panes.test.ts`, `apps/desktop/test/daemon-route-work-item-panes.test.ts`, `apps/desktop/test/daemon-word-panes.test.ts`, `apps/desktop/test/daemon-word.test.ts`
```

## Confirmations

```aicd
confirms: round-5#1
```
What holds: each of the six cases now ends its session itself or gives it ten minutes. `daemon-branch-name.test.ts` with the case 1.5 s late and `daemon-machine-queue.test.ts` with it 2.5 s late, which failed in round 5, passed. The eight cases of `f2e2e7bb7` are of the same shape and are mended the same way. `gaps.md` names what stays.

```aicd
confirms: round-5#2
```
What holds: the comment of `apps/desktop/test/daemon-run.ts` and 4g of `frame/design.md` now speak of `commitPaths` alone, and the comment names the save of a file as the one that stages nothing. Both agree with `apps/desktop/src/daemon/hand-save.ts#commitOne`.

What matched: does the change do what #2061 asks. Both items of its *Done when* are met.

- "The case holds what the code promises … It asks for an order only where the case itself has made one." `daemon-route-commit-panes.test.ts:154` waits until the first try of each word has ended, and only then ends the pane's work, so one turn of the pass meets both. The case reads two commits, the record alone in the newer, and the routing's text at HEAD, which leaves the routing to the older. With a pass that tries the words before the route it fails.
- "Where a person would lose something by the other order, the code keeps an order and the case holds it." The person loses nothing by it. The round made the other order, with the worktree's turn held for 2 s before the batch's answer. The answers' commit then held `decisions.md` and `routing.md`, the change's commit held `routing.md`, and every other line of the case passed: the routing at HEAD holds the change's rows and both paragraphs in the same order, and the status is empty. Where the pass makes the order, the case holds it.

What matched: each held session the round broke the daemon under. The settler's case fails where a second judgment begins beside the one at work. The changed route's two cases and the word's case fail where a try no longer waits for a session. The cases that a request stops fail where the request stops nothing. "stops every run still going when the daemon closes" lost its read of no stop before the close, and still fails with 0 stops where the close stops none. A close stops a session in two places, by its run and by its entry in the ledger, and the case passes where only one of them is gone, as it should.

What matched: the panes that outlive a close. Each of the three cases fails for its own break: a client's close that does not call the silence off, a daemon's close that does not, and a daemon's close that does not end the watch of the log. Each also reads that the shell runs.

What matched: nothing here can hang the suite. A held session is given up at the daemon's close. Each shell and each gate's command that waits in a loop ends once its folder is gone, which the case's clean-up removes whether the case passed or failed. No such shell was left after the round's runs, in which cases of `daemon-panes-agent-state.test.ts` failed with theirs at work.

What matched: #2198 and #2199 stay visible. The three acts that now wait in `daemon-word-own-routing.test.ts` and `daemon-late-reversals.test.ts` follow a commit of a word, and no rename stands before them in their cases. The checkouts beside a rename in the first file, at lines 246, 352, 423 and 439, have no new wait. Nothing in `daemon-route-commit.test.ts` or `daemon-route-commit-panes.test.ts` waits around a refusal that stays in the lists.

What matched: the waits of 4g. With each commit held for 2 s after its branch moved, the three acts and the count of the reads pass, and with `commitsEnded` waiting for nothing each of the four places fails.

What matched: `46e91cb34`. The second try's start is waited for with no time of the case's own, the signals sent by then are SIGTERM alone, and the log has the one line.

What matched: `gaps.md` *Not done*. The limits it names are ones to live with. The two of `daemon-panes-agent-state.test.ts` can pass without showing the close and never fail. The others can fail on a very slow machine and cost a rerun, and each wants a limit or a failure the daemon or the adapter sets by itself. The nits name what the list leaves out.

What matched: the last part of `changelog.md`. The one changed limit, 8 seconds, is right, and so are the four tests with a session's own limit, the three of a pane and the files named.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

Cases that drive another program:
- `apps/desktop/test/daemon-route-commit-panes.test.ts` "commits the change over the routing a batch's answer rewrote": the end of the pane's work at line 155 stands on the first try of each word having ended, shown reached by the wait at line 154
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the route it chose where the person took the file back while": the checkout at line 187 stands on the reversal's commit having ended, shown reached by the wait at line 186
- `apps/desktop/test/daemon-word-own-routing.test.ts` "writes the route it chose into no later word's commit": the person's commit at line 220 stands on the answer's commit having ended, shown reached by the wait at line 219
- `apps/desktop/test/daemon-late-reversals.test.ts` "leaves the lists with nothing late, and the decision carried": the count of git's reads stands on the reversal's commit having ended, shown reached by the wait at line 238; every case after `reversedLate` stands on the wait at line 120
- `apps/desktop/test/daemon-panes-agent-state.test.ts` "sends nothing for the silence of a pane a client closed", "calls no pane waiting after the daemon closed" and "reads no session log after the daemon closed": the closes at lines 353, 372 and 549 stand on the shell ignoring the signal, shown reached by the shell's id at lines 352, 371 and 543
- `apps/desktop/test/daemon-word-panes.test.ts` "commits a word left for a working pane once the pane's process exits": the read of the commit stands on the shell's end, which the case asks for at line 140 and waits for at line 142
- `apps/desktop/test/daemon-work-items-pane-stage.test.ts` "drops the stage a pane told before the daemon ended it": the removal at line 110 stands on the shell ignoring the signal, shown reached by the wait for its output at line 104, and the shell ends at line 129
- `apps/desktop/test/daemon.test.ts` "sends in `ready` lists that a load reads as a daemon that runs something": the lists read at line 254 stand on the gate's command at work, shown reached by the wait before it, and the command ends at line 257
- `apps/desktop/test/daemon-word.test.ts` "ends a commit whose signing program never ends at the daemon's limit": the read of the signals stands on the second try having started, shown reached by the wait before it
- none in `daemon-branch-name.test.ts`, `daemon-machine-queue.test.ts`, `daemon-machine.test.ts`, `daemon-panes-alive.test.ts`, `daemon-release-proposal.test.ts`, `daemon-release-settle-judgment.test.ts`, `daemon-role-sessions-end.test.ts`, `daemon-role-sessions-ledger.test.ts`, `daemon-role-sessions-repository.test.ts`, `daemon-role-sessions.test.ts` and `daemon-route-commit.test.ts`: each changed line holds a session of the fake adapter, which runs in the case's own process; `daemon-run.ts` changed in a comment

## Nits

| What differs | Location |
|---|---|
| "One stands" of the cases that read a session at work, where `gaps.md` *Not done* names four more with a short time limit. Text that holds: "Those that stand are in `gaps.md` *Not done*, with why." | `trail/phases/phase-5.md:12` |
| The list names the two cases of `daemon-panes-agent-state.test.ts` that can pass without showing their fact, and not the two beside them that can fail for the same time: "never calls a pane waiting by silence once an event arrived" (200 ms) and "never calls a pane waiting whose process exited" (300 ms). Each needs its event or its exit before the time the daemon started with the pane. Text to add: "Two more there need an event or an exit before that time, 200 ms and 300 ms, and can fail for it." | `gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck over phase 5 | `gaps.md` *Not verified*, row 7 | the orchestrator, from the first broad gate of this pull request |
| The cases of this work beside #2204, which `origin/release/next` took in after the target at 7a4e4c274. It touches no file of this branch's diff, and it changes `signing-program.ts` and `hanging-hook.ts`, which cases of this work use | `apps/desktop/test/daemon-word.test.ts`, `apps/desktop/test/worktree-stands.test.ts` | the orchestrator, at the merge of the base before the gate |

## Probes

Each stood in a clone outside the repository, three turns of the launcher one after another.

| Command | Result |
|---|---|
| `daemon-branch-name.test.ts` "waits for a session that works", 1.5 s late after the session's start | 1 passed |
| `daemon-machine-queue.test.ts` "starts a session while one place", 2.5 s late after the first session's start | 1 passed |
| `daemon-word-own-routing.test.ts` and `daemon-late-reversals.test.ts`, five cases of 4g's places, with each commit held 2 s after its branch moved | 5 passed |
| The same with `commitsEnded` waiting for nothing | 3 failed: "Command failed: git checkout", "Command failed: git commit --quiet --all", and one read of the branches where none is expected |
| `daemon-late-reversals.test.ts` "is still named for an archived work item", held the same way, with `commitsEnded` and with it waiting for nothing | 1 passed, then 1 failed |
| `daemon-route-commit-panes.test.ts` "commits the change over the routing a batch", with a pass that leaves the route while a word is owed | Failed at the order of the two commits |
| The same case with the worktree's turn held 2 s before the answer, no `commitsEnded`, and the other order expected | 1 passed: the answers' commit holds the record and the routing, the change's the routing |
| `daemon-panes-agent-state.test.ts`, its three cases, with a daemon's close that neither calls the silence off nor ends the watch | 2 failed, each with the shell running |
| The same with a client's close that does not call the silence off | 1 failed |
| The two cases there "never calls a pane waiting", with the event 400 ms late and an exit after 500 ms | 3 failed |
| `daemon-role-sessions-end.test.ts` "stops every run still going", with the close's own stop taken out, and then with the entry in the ledger taken out too | 1 passed, then failed: 0 stops where 2 are expected |
| `daemon-release-settle-judgment.test.ts` "begins no second session", with a judgment at work forgotten as an ended one is | Failed: 2 sessions |
| Four cases of `daemon-route-commit.test.ts`, `daemon-route-commit-panes.test.ts`, `daemon-word-panes.test.ts` and `daemon-branch-name.test.ts`, with no try held for a session | 3 failed, and `daemon-branch-name.test.ts` passed |
| `daemon-branch-name.test.ts` as the base holds it, with the same daemon | 1 passed |
| The same case with the line of finding 1, with that daemon, with a whole one, and with each commit held 2 s | Failed at "expected [ Array(1) ] to deeply equal []", then 1 passed and 1 passed |
| `daemon-release-proposal.test.ts`, `daemon-role-sessions-ledger.test.ts` and `daemon-role-sessions.test.ts`, their cases of a stop, with a request that stops nothing | 7 failed and 5 passed; the three changed cases are among the failed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No file and no line |
| `node scripts/documents-check.mjs` | Passed: 8 documents, each with its Korean twin |
