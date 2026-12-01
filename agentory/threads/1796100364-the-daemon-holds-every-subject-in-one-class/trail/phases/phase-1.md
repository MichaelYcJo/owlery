# Phase 1: 1796100364-the-daemon-holds-every-subject-in-one-class

## What this phase found

### The form of a subject, which every later phase takes (H3)

A subject is a class, `MachineSubject` in `apps/desktop/src/daemon/daemon-machine.ts`, and not a function that closes over what it was given. The choice is the `left to the build` row of `frame/plan.md` *Alternatives considered* that names it, and H3 binds every later phase to it.

The grounds are A4, which the orchestrator accepted: a method moves whole, and a moved body is read as moved. In a class, each body keeps its `this.<name>` lines unchanged, because the subject holds what it was given under the name the root held it by. In a closure, every `this.` of every body would become a bare name or `deps.<name>`, so each moved line would read as a rewritten line in `git diff --color-moved`, which is the reading S2 and A4 rest on.

The shape a later phase copies:

- The module declares, in its own file, an interface of what it reads and calls (`MachineUses`): the shared state by name (`store`, `sessions`, `headless`, `chains`, `ending`), and each act of another subject by name (`send`, `broadcast`, `broadcastInbox`, `queueNow`, `drainQueue`, `sessionList`, `headlessList`, `worktreeNamed`). The types of shared state are narrow structural types the module declares (`MachinePane`, `MachineHeadless`), so the module imports no type of `daemon.ts`.
- The constructor copies each entry of that interface into a private field of the same name, so the moved bodies read them as they read the root's fields.
- A value of the root that changes, as the mark that the daemon closed, reaches the subject as a function (`isClosed`), read through a private getter of the old name (`closed`), so no moved line changes.
- The options it reads are an interface of its own (`MachineOptions`), each field typed as `DaemonOptions` types it. `DaemonOptions` stays in `daemon.ts` (*Scope* item 1), and a module importing it would print a line of G9's search at phase 3. The root passes its whole options object, and the typecheck holds the two in step.
- The root builds the subject once in its constructor, and passes each act as an arrow over its own method until the subject that owns the act moves (A1).
- A member another subject or the root calls loses its `private`, and nothing else in its line changes. A method the root kept, such as `drainQueue`, reaches a moved member as `this.machine.<member>`.

### The table and its dispatch (H1)

The table stands in `apps/desktop/src/daemon/daemon-handlers.ts`: the types `Handler` and `Handlers`, the function `handlerTable`, which holds one line for each kind a subject answers, and `dispatch`. Until phase 9, `Handlers` is a partial mapped type over `ClientMessage["type"]`, and `dispatch` hands a kind with no entry to `otherwise`, which the root gives as its `switch` (`daemon.ts#Daemon.handle`). Phase 9 makes the mapped type total and moves the `default` arm's answer into `dispatch`. A later phase adds its subject to `Subjects` and its kinds to `handlerTable`, and removes the arms it moved from the `switch`.

`dispatch` looks a kind up only as text and only among the table's own entries. A lookup by the bare property would have changed behaviour, which S1 forbids: a client that sent `"constructor"` or `"hasOwnProperty"` as its type would have reached a property of `Object.prototype` and not the `default` arm's refusal, and a type sent as `["readMachine"]` would have matched the key `"readMachine"` where the `switch` compared it strictly. Each guard has a case of its own in the new `apps/desktop/test/daemon-handlers.test.ts`, of the layer `logic`, which no other case covered: the existing case of an unknown kind sends `noSuchRequest`.

### What moved, and the cuts that depart from *Scope* item 3's list

Moved whole into `MachineSubject`: the arms of `setKeepAwake`, `setCaps`, `readHeavyRuns` and `readMachine` (as `takeKeepAwake`, `takeCaps`, `sendHeavyRuns` and `sendMachine`, each re-indented, each with its trailing `return;` dropped), the fields `keepAwake`, `limits`, `reading`, `agentsTold`, `memory`, `measureTimer`, `measuring`, `hold`, `holdsDisplay`, `turns`, `giver` and `loadReads`, the part of the constructor that built them, and the methods `measureWorktree`, `largestWorktree`, `planDisk`, `readLoadWhileAsked`, `keepHeavyRun`, `keepAwakeNow`, `broadcastKeepAwake`, `readMachineNow`, `agentsRunning`, `measuredBytes`, `agentsCap`, `heavyLimit`, `heavySet`, `repositoryName`, `measureAgents`, `machineNow`, `outputLimit`, `broadcastMachine`, `agentsCounted` and `settleHold`. The constant `MEASURE_MS` moved with them. `agentsKey`, which reads no state, went to `apps/desktop/src/daemon/agent-queue.ts`, the machine's judgment of the queue, as A4 places such a function.

Three members are new on the subject and hold no logic: `endTimers`, `releaseHold` and `measured`, which `Daemon#close` calls at the places where it cleared those timers, released the hold and awaited the last measure. `close` keeps its order, apart from the read of the load's timer, which is now cleared beside the memory's timer, four lines later, after the timers of the commits, the word pass, the watch and the idle exit. Nothing between those lines can fire the load's timer, so the move is unobservable. `turnGiver` on the subject returns its giver, and `Daemon#turnGiver` (H2) hands its call to it.

Departures from the list *Scope* item 3 gives, each a cut the `left to the build` row on where a subject is cut allows:

- The measure of a worktree's size, `largestWorktree` and `planDisk` are the machine's here. *Scope* item 3 names "the measure of the agents' memory" and "the reading of the machine" and does not name the worktrees' sizes, which the machine reader's `sizeOf` measures and which the cap on worktrees reads. Phases 3 and 5 call `this.machine.measureWorktree` and `this.machine.planDisk` where a worktree is set up or planned.
- The queue for a place (`queued`, `queueJoins`, `draining`, `queueNow`, `drainQueue`) stays in the root for phase 3, as *Scope* item 3 gives it to the role sessions. The machine calls `queueNow` and `drainQueue` through `MachineUses`.
- `worktreeNamed` stays in the root and reaches the machine through `MachineUses`: it names a folder by its work item, which is the work items' and the route's reading, and it shares `realPathOf` with `stageTold` and `routedItem`, which stay.
- `stageModels` and the arm of `setStageModel` stay in the root. They are the models of a stage, which *Scope* item 3 gives to the route ("the models a routing names").
- The subject's `turns` is a public field, since `workItemOf` and `paneStageOf` read the keeper's queue and waits. A later phase that moves those reads keeps `this.machine.turns` or passes the keeper by name.

The order of the root's constructor moved one store: `StageModelsStore` is now built before the machine's stores and keeper, where it was built between `KeepAwakeStore` and `LimitsStore`. Each of those constructors reads its file and keeps a default where it cannot, and the keeper starts nothing (read: `keep-awake.ts`, `stage-models.ts`, `machine.ts`, `machine-turns.ts`), so no order of them is observable.

### What the next phases need

- G5 of `frame/design.md` names the cast of the four test files alone. Two other test files read private members of `Daemon` through a cast: `apps/desktop/test/chain-handover.test.ts` line 333 reads `startRequest`, and `apps/desktop/test/chain.test.ts` line 4087 reads `changing` and `branchReads`. Phase 7, which moves the chain's start, and any phase that moves the queue of changes or the branch reads, meets them: H4's kind of handover would hold each, or the case's body changes against S2. This is a gap of the frame for the framer; this phase moved none of the three.
- *Scope* item 6 for this phase: `git grep -nE '(daemon\.ts#|Daemon[#.])(readLoadWhileAsked|keepHeavyRun|worktreeNamed|keepAwakeNow|broadcastKeepAwake|readMachineNow|agentsRunning|measuredBytes|agentsCap|heavyLimit|heavySet|repositoryName|measureAgents|machineNow|outputLimit|broadcastMachine|agentsCounted|settleHold|measureWorktree|largestWorktree|planDisk|handle|setCaps|agentsKey|MEASURE_MS)' -- . ':!agentory/threads'`, run at `be752595` with the commit named after the pattern, printed one line: the header of `daemon-handlers.ts`, which cites `daemon.ts#Daemon.handle`, a member that stays in the root. So no comment cited a unit this phase moved. The pattern's family finds what stands: `git grep -nE 'Daemon#' be752595 -- apps` printed `Daemon#commandsOf` in `adapters/claude-roles.ts`. Inside the two files, the one backtick citation that crossed, `MEASURE_MS` in `DaemonOptions.measureMs`, now names `daemon-machine.ts`. *Scope* item 5 met no import: no file imported a name this phase moved.
- `daemon.ts` stands at 6,860 lines, `daemon-machine.ts` at 503 and `daemon-handlers.ts` at 51 (executed: `wc -l` at `be752595`).

### Seen red and mutation

- Each case of `daemon-handlers.test.ts` was seen red with only its guard removed, before the commit, with `agentic mutate`: with `Object.hasOwn(table, type)` removed, the case of `constructor` and `toString` failed on `TypeError: Cannot convert undefined or null to object`, thrown where `Object.prototype.hasOwnProperty` was called as a handler, and the other case passed; with `typeof type === "string"` removed, the case of a type that is no text failed on `expected [] to deeply equal [ { type: [ 'readMachine' ], …(1) } ]`, and the other case passed.
- After the commit (`be752595`), `agentic mutate` read `red` for each of three breaks of `dispatch`: each guard removed, against `test/daemon-handlers.test.ts`, and the handler's call replaced by `otherwise`, against `test/daemon.test.ts -t 'the caps on the machine'`, where every case of `setCaps` failed (381.2 s, most of it waiting for the suite's turn).
- The moved units are moves: they owe no case new and no mutation run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row *Names or places only*). The existing cases that send `setKeepAwake`, `setCaps`, `readHeavyRuns` and `readMachine` to a real daemon, in `test/daemon.test.ts` *keeping the Mac awake* and *the caps on the machine*, prove them at their new place, in R2.

### The runs

Each run below was taken at the tree of `be752595`, from `apps/desktop`.

- R1: `pnpm run typecheck` exited 0.
- R2: `node apps/desktop/scripts/tests-reading.mjs` over the five paths the phase changed printed 28 test files, 8 of them of the layer `app`. The other 20, with `test/layers.test.ts`, which lists the folder `test/` the phase added a file to, ran as `node scripts/test-in-electron.mjs <the 21 files>`: 21 files and 1,169 cases passed, exit 0. The reporter named eight `pty` files past their budget in that run, `chain.test.ts` the longest at 113.8 s. None of them changed in this phase, and a file's time read beside other worktrees' runs meets no budget (`docs/testing.md` *The budget*).
- R3: `OWLERY_BACKGROUND=1 pnpm run test:app` ran the 8 `app` files of R2's listing among the 20 built-app files: 18 files passed and 2 skipped, 292 cases passed and 11 skipped, exit 0. The skipped cases are those whose own variable the run does not set, as in `role-session.test.ts` and `pane-session.test.ts` (`docs/testing.md` *The layers*).
- The real path of the phase's promise, a kind reaching its handler through the table, is R2's `pty` files and R3: their cases send `setKeepAwake`, `setCaps`, `readHeavyRuns` and `readMachine` to a daemon they started, with no stand-in for the dispatch.
