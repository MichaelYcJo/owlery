# Review round 7: 1798580922-the-daemon-cases-hold-under-load

```aicd
target: e27da82012af5ec77292afbf1b38d63044904878, fixes 3d715b939a211ccc0b9323a1fdb20bc1ec327c8b..e27da82012af5ec77292afbf1b38d63044904878
```

The fixes stand in c1736d60d and b9ea8499a, and the records in fd6a8cbc9 and e27da8201. The merge of the base below them, 3d715b939, has no resolution by hand. Carried and not taken again: that every act of a worktree takes the one turn `commitsEnded` waits on.

## Findings

### 1. Where the clean-up of a case fails before it reaches the held timer, the next case that holds one dies of a stack overflow

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/held-silence.ts:32`
evidence: executed `node scripts/test-in-electron.mjs` over a scratch file whose first case calls `heldSilence` with clean-ups that never run and whose third calls it again: "RangeError: Maximum call stack size exceeded" at `held-silence.ts:22`
```

Why it matters: `daemon-run.ts` takes its list of clean-ups out whole and runs it from the last to the first, so the first that throws leaves the rest undone. The helper's clean-up is pushed before the daemon's, the client's and the folder's, so it comes last and is the first to be lost. The timers then stay replaced. A timer of another length still runs as it should. The next `heldSilence` takes the replaced function for the real one, gets the same mock back from `vi.spyOn`, and gives it a body that calls itself. So a removal that fails under load, which is what #1644 is about, would turn the next case that holds a silence red too, with an error that names nothing of the cause. Where every clean-up runs, nothing is left for the case after it.

Vitest's own end of a case runs whatever the clean-ups did, and after them:

```ts
import { onTestFinished, vi } from "vitest";
// … in place of `cleanups.push(() => (setting.mockRestore(), clearing.mockRestore()));`
  onTestFinished(() => void (setting.mockRestore(), clearing.mockRestore()));
```

The parameter `cleanups` then goes, with it the words "until the cleanup given to `cleanups` runs", which become "until the case has ended", and the four callers read `heldSilence()`. With these two lines the scratch file passes and its second case finds the timers restored. The four cases themselves were not run with it.

```aicd
verdict: fixed d53b78db5
answer: ran `node scripts/test-in-electron.mjs test/daemon-panes-agent-state.test.ts test/test_tmp_silence.test.ts` over the tree that `d53b78db5ca6981c8fba27aa605566dbae5571bb` holds, with a scratch file of the round's shape beside it: the 27 cases of the first passed, and in the scratch file the helper gave the timers back and held again with its clean-ups lost, where the helper as the round read it failed both, the second with "Maximum call stack size exceeded". The helper takes the round's lines, and its parameter is gone at each caller. The class is each mock of the two timers under `apps/desktop/test`, listed by `spyOn(globalThis, "setTimeout"` and `"clearTimeout"`. The others, in `signals-sent.ts`, `daemon-drafts.test.ts`, `daemon-failing-cases.test.ts` and `daemon-release-milestones.test.ts`, note the calls and give the mock no body, so none can call itself. The same commit has "lists a pane that sent no event in the time after its start as waiting" let the time pass itself once it has set its clock. It is red, by `agentic mutate` of `daemon-panes.ts#silentStartOver`, where the silence gives no state, where it sends a second inbox and where it sets a timer anew (3 mutants, 3 red). Cases that drive another program: `apps/desktop/test/daemon-panes-agent-state.test.ts` "lists a pane that sent no event in the time after its start": the time passes, at line 264, on the pane having started, shown reached by the wait for `started`; the count of the inboxes stands on the daemon having sent what the second pass of the time asked for, shown reached by `settled` at line 269; its other changed cases changed in the call of the helper alone; none in `apps/desktop/test/held-silence.ts`: the timers of the case's own process
location: `apps/desktop/test/held-silence.ts`, `apps/desktop/test/daemon-panes-agent-state.test.ts`
```

## Confirmations

```aicd
confirms: round-6#1
```
What holds: the case fails where a try no longer waits for a session. It fails at line 103, one line before the new wait, since the commit then came before the lists could say that it waits; round 6 saw the new line itself fail. The reads mended beside it are red for the same break in each of their files, and the one of `daemon-word.test.ts` for a break of the hold for a chain.

What matched: the held timer shows the daemon's own behaviour. The daemon sets the timer, calls it off and holds what it does; the helper decides alone when it is due. Each of the four cases fails for its own break and for no other: an event, an exit, a client's close and the daemon's close that do not call the time off. Where the daemon sets no such timer, each fails with "no pane waited for its first event". What no longer runs here is a real clock reaching the time, and other cases of the file still take that with a time of 60 ms, such as the one at line 251.

What matched: `chain-route-change.test.ts:80` is right as it stands. The read there is early and shows nothing by itself. The order of the commits at the case's end does: a try made beside the round takes the worktree's turn before the round's record is committed, so its commit would stand before that record, and the case asks for it after. This was read. With the hold for a chain alone taken out the case passes, because the round's session holds the change too, and that is the daemon behaving rightly.

What matched: the merge of #2204. `signing-program.ts` now goes to the worktree before a case's text runs, so the programs of this work's cases run where they ran before, and `hanging-hook.ts` gained a helper and changed none. No text of this work rests on what changed.

What matched: the changelog's two new items, and `gaps.md`, whose bullet on the two pane cases is gone since both hold their time now.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

One subject: `apps/desktop/test/held-silence.ts` holds the time of a silent pane.

Cases that drive another program:
- `apps/desktop/test/daemon-branch-name.test.ts` "waits for a session that works in the work item": the read of the log stands on the first try having ended, shown reached by the wait at line 105
- `apps/desktop/test/daemon-route-commit-panes.test.ts` "commits nothing while a pane's session of the work item works" and "commits the change over the routing a batch's answer rewrote": the reads of the log stand on the first tries having ended, shown reached by the waits at lines 74 and 155
- `apps/desktop/test/daemon-route-work-item-panes.test.ts` "sends the stored answer as the work item's route": the read of the head's routing stands on the first try having ended, shown reached by the wait at line 110
- `apps/desktop/test/daemon-word-panes.test.ts` "leaves the record written and not committed while", "commits a word left while the work item's pane worked" and "commits a word left for a working pane once the pane's process exits": the reads of the log stand on the first try having ended, shown reached by the waits at lines 58, 73, 119 and 143
- `apps/desktop/test/daemon-word.test.ts` "leaves the record written and not committed while the work item's chain is running": the read of the log stands on the first try having ended, shown reached by the wait at line 346
- `apps/desktop/test/daemon-panes-agent-state.test.ts` "never calls a pane waiting whose process exited" and "sends nothing for the silence of a pane a client closed": the time passes on the exit and on the close, shown reached by the waits at lines 340 and 358; "calls no pane waiting after the daemon closed" stands on the awaited close at line 377, and "never calls a pane waiting by silence once an event arrived" on a call in the case's own process
- none in `daemon-run.ts`, whose comment alone changed, and `held-silence.ts`, which holds no case

## Nits

| What differs | Location |
|---|---|
| "Two of them still have a limit, which `gaps.md` *Not done* names." Neither holds now. Text that holds: "Two of them read the time of a silent pane too, which the case now lets pass itself (`apps/desktop/test/held-silence.ts`)." | `trail/phases/phase-5.md:32` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck over phase 5 | `gaps.md` *Not verified*, row 7 | the orchestrator, from the first broad gate of this pull request |

## Probes

Each stood in a clone outside the repository, in one turn of the launcher.

| Command | Result |
|---|---|
| `daemon-branch-name.test.ts`, `daemon-route-commit-panes.test.ts`, `daemon-route-work-item-panes.test.ts` and `daemon-word-panes.test.ts`, their mended cases, with no try held for a session | 7 failed of 7 |
| `daemon-word.test.ts` and `chain-route-change.test.ts`, their cases of a running chain, with no try held for a chain | "leaves the record written and not committed while" failed, and "commits nothing during the round" passed |
| `daemon-panes-agent-state.test.ts`, its four cases of a pane never called waiting, with the time not called off at an event | 2 failed, the two rows of the event, and 3 passed |
| The same at an exit, at a client's close and at the daemon's close | 1 failed each time, the case of that act |
| The same with a daemon that sets no such time | 5 failed: "no pane waited for its first event" |
| A scratch file of three cases, the first with clean-ups that never run | The second passed and the third failed: "Maximum call stack size exceeded" |
| The same with the change of finding 1 | 3 passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No file and no line |
| `node scripts/documents-check.mjs` | Passed: 8 documents, each with its Korean twin |
