# Phase 2: 1795924378-the-daemon-runs-design-and-implementation-before-review

## What this phase found

### The frame read against the commit the phase began at

The phase began at `54ef08c1`, the judgment of the fold after phase 1. The coordinates the phase builds on hold there: `daemon.ts#runChain` read the request's hold (`batchHeld`) only right after it wrote `batch: none`, `answerBatch` started no chain, `Daemon#works` reads the panes and the headless sessions of a work item, and `chain.ts#chainOf` kept `atEnd` alone of a chain's marks.

Three statements of the frame do not hold against the tree or against what the phase built. None stands in a file this phase writes, so the hand-back names each for the fold:

1. `frame/design.md` *Scope*, the table *What the release already built of the first frame's scope*, says of "The cost by stage, design and build included" that #52 and #54 built "the sheet's frame and build lines before the rounds" and that "nothing" stays this work's. The window's sheet holds them (`shared/inspection-sheet.ts#composeBack`, `Back.before`, drawn by `renderer/shared.ts`), and the pull request body did not: `github.ts#backSection` wrote the table from the rounds' stages and `Back.after` alone, though its docstring said "one table of every stage that ran". *User scenarios* row 1 asks for the frame's and each phase's lines in the inspection sheet's section, so this phase writes `Back.before` first in the body's table. Judged against *User scenarios* row 1 and the issue's *Done when* ("the cost is split by stage on the inspection sheet, design and implementation included").
2. *Scope* item 4 says `Daemon#startRequest` runs "after `answerBatch` has written, and at the end of each run of a chain of a work item of a request". With those two alone, where the last work item of a request frames with no question and goes on to its build, the others that rested on the hold wait until that work item's whole run ends, its rounds and inspection included. The build adds a third call: the first time in a run that the hold passes for a work item of a request, which is where the request's last batch is known to stand with nothing open. Judged against *Scope* item 4's aim, that the batch's answer, and nothing later, is what a request's work items wait for.
3. *User scenarios* row 3 says the first chain "says it waits for its request's answers" once the second leaves a question. Nothing in *Scope* item 4 writes a resting chain's sentence again. The build has `startRequest`, where the batch still holds the request, write each chain resting on the hold with the sentence `batchHeld` now gives. Judged against row 3.

`frame/plan.md` *Phases* row 2 names `test/question-screen.test.ts` as the built-app file "whose answer now starts the request's chains". Its world stores no chain for any work item, so its answer starts none, and the file is a run of the screen against the changed `answerBatch` path, not a proof of the start. The start is proved in `test/chain-handover.test.ts`. The same row names `test/view.test.ts` "for `chainNotifications`": the phase changed no line of `chainNotifications`, and the existing case "notifies of a chain that stopped since the window's lists were held" holds row 12's notification (read). A case of a second work item whose chain keeps running would cover nothing that case's group does not, so none was added.

### Decisions settled while building

- **`Chain.waits` is `"request"` or absent, kept by the store as `atEnd` is.** `chainOf` keeps it where it is `request` and reads any other value as none. A run's start drops it, as it drops `atEnd`, since `beginChain` stores a chain with neither. `rest` in `runChain` takes the marks as one object, `{ atEnd: true }` or `{ waits: "request" }`. Judged against *Data & interfaces* (`Chain gains: waits?: "request"`).
- **`startRequest` starts only a chain resting on the hold or `parked` with no open question in its record.** A chain parked on a question the orchestrator parked stays parked though the request's batch is answered, since a start of it would be refused ("The work item waits for the answers to its open questions") and stop it. A start the answer cannot make stops the chain with `notResumedSays`, the sentence a parked chain's refused start already takes, with no `waits` kept on the stopped chain. Judged against *Scope* item 4 and `frame/plan.md`'s failure scenario ("`startRequest` starts only a chain stored `parked` or holding `waits: "request"`").
- **The end of a run asks `startRequest` for the request the work item was in when the run began.** A stop before the batch gives the work item a request of its own (`chainSet`), so the request read at the end would be the new one, and the others of the request it left would not be asked. Judged against *Scope* item 4 and `frame/plan.md` *Alternatives considered* row 3f.
- **The wait for a working session is `Daemon#works`, as *Scope* item 6 names it, so a headless session of the work item outside the chain holds the stage too.** The chain's own stage's session ends `finished` or `failed` before the loop reads `works` again (`runStage`), so the chain does not wait on itself. The wait ends on each `broadcastInbox`, where every change of a pane's `alive` or `state` ends, and on the daemon's close (`closes`); after it the loop reads the records again from the top. The chain keeps `running` with `chain.ts#paneWorksSays`, a function with no argument, as `framedSays` is. Judged against *Scope* item 6 and *The words*.
- **A start through `startRequest` is refused by `whyNoChain` while a session of the work item works,** as every start is. *Scope* item 6 changes the wait before a stage within a run, and keeps the refusal at a start.
- **The case of `test/chain.test.ts` that wrote a work item's batch before its round changed with the rule**: the first work item, which rested on the hold, now starts by itself once the second writes its batch, so the case waits for its round 1 in place of a second `startChain`, which the daemon now refuses as "already running".
- **The case of two starts at once calls `startRequest` through a cast to the daemon's private method**, as `test/chain.test.ts` reads the daemon's `changing` that way, since no message reaches it. The answer is committed by hand under the subject `chore: record the person's answers`, which the build's reading of the phase's commits passes over as a record's commit (`stage-records.ts#isRecordSubject`).

### Seen red, and each unit broken

Each new case of `test/chain-handover.test.ts` was run against the daemon of `54ef08c1` with the cases in place and only `paneWorksSays` added to `chain.ts`, so the file loads (executed): the end-to-end case, the route left to the orchestrator with its `startChain` removed, and the case of a pane that works timed out, the chain staying parked or building with the pane at work; the case of a request read "The inspector cleared 472e820, with no review round." where it expected the hold's sentence, the first work item built while the second framed; and the case of two starts at once failed with `daemon.startRequest is not a function`. The case of the stops with no broad gate and the case of a failed build passed there, since they hold phase 1's behaviour and #53's leave; their red is the breaks below. `test/chain.test.ts`'s and `test/repositories.test.ts`'s lines of `waits` failed on `waits: "request"` missing from the chain read back. `test/pull-request.test.ts`'s case of the body's table failed with "expected [ '| Round 1', '| Inspector' ] to deeply equal [ '| Framer', …(4) ]".

The three guard cases added at `c06f7937`, the others' start while the last work item builds, the parked chain left parked and the refused start, were written after their code, and their red is the breaks below.

`agentic mutate` ran each break with the phase committed (executed). Against `node scripts/test-in-electron.mjs test/chain-handover.test.ts`, at `c06f7937`, one batch of 14 mutants:

| Unit (`daemon.ts`) | Break | Verdict |
|---|---|---|
| `runChain`, the rest on the hold | never rests | red |
| `runChain`, the rest's mark | `{}` in place of `{ waits: "request" }` | red |
| `runChain`, the start of the others once the hold passes | removed | red |
| `runChain`'s end, the start of the request | never called | red |
| the `answerBatch` message, the start of the request | removed | red |
| `startRequest`, the hold of a request still framing | framing not read | red |
| `startRequest`, the sentence written again | removed | red |
| `startRequest`, a parked chain | parked or no open question | red |
| `startRequest`, a parked chain | any chain with no open question | red |
| `startRequest`, a chain resting on the hold | any `rested` chain | survived |
| `startRequest`, a refused start | the chain not stopped | red |
| `runChain`, the wait for a working session | another work item's sessions read | red |
| `broadcastInbox`, the end of the wait | removed | red |
| `runChain`, the wait's sentence | not written | red |

The surviving mutant restarted a chain that cleared at the end of each of its runs, with no stage to run, and no case looked after the rest. `a148473b` makes the case of two starts at once wait 500 ms after the chain rests and find no inbox that lists it in another state; the same mutant, run again against `-t twice`, is red ("expected [ 'running', 'running', …(4) ] to deeply equal []").

| Unit | Break | Cases | Verdict |
|---|---|---|---|
| `chain.ts#chainOf`, `waits` kept | removed | `test/repositories.test.ts -t chain` | red |
| `chainOf`, `waits` kept | removed; and kept for any value | `test/chain.test.ts -t rests` | red, red |
| `github.ts#backSection`, `Back.before` in the table | removed | `test/pull-request.test.ts -t frame` | red |

### The runs of the phase's set

Each by the command the *Verified by* cell names, from `apps/desktop` (executed):

| Command | At | Result |
|---|---|---|
| `node scripts/test-in-electron.mjs test/chain-handover.test.ts` | `a148473b`, and again at `46aa59ca`, which changed that file's comments alone | 13 passed each time |
| `node scripts/test-in-electron.mjs test/chain.test.ts` | `a148473b` | 186 passed |
| `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts` | `a148473b` | 145 passed |
| `node scripts/test-in-electron.mjs test/repositories.test.ts test/view.test.ts` | `a148473b` | 743 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/question-screen.test.ts`, after `pnpm run build` | `a148473b` | 3 passed |
| `OWLERY_BACKGROUND=1 pnpm run test:app`, after the same build | `a148473b` | 283 passed, 9 skipped, 20 files |

`test/pull-request.test.ts` is outside the cell. The phase added a case to it, for `github.ts#backSection`, so it ran under its suite's command, `node scripts/test-in-electron.mjs test/pull-request.test.ts`, at `a148473b`: 42 passed. The cell names no command for it. The built-app runs took the shared lock and ran under `caffeinate -s -i` with the lid open. The files outside the cell that read a path the phase changed were not run, under the spawn's narrowing of the runs to the cell's files; `gaps.md` names them for the broad gate.
