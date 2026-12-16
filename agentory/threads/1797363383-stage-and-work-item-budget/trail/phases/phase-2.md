# Phase 2: 1797363383-stage-and-work-item-budget

## What this phase found

**The frame held for this phase.** Each path of `frame/plan.md` *Technical context* that this phase touches stands as the framer read it, and `frame/design.md` handovers H4 and H5 were built as stated. The plan's *Overlap with the release* row for #74 holds: #74's branch had not merged when this phase ran, and the phase's names, `budgets`, `setBudgets`, `BudgetsStore` and `BudgetsSubject`, stand apart from it. Judged against `frame/design.md` *Data & interfaces* and `docs/architecture.md` *Overall layout*.

**No operation of `frame/design.md` `## Rule changes` is assigned to this phase.** The *Delivers* cell of phase 2 in `frame/plan.md` *Phases* names none, so this phase writes none into the policy root. The operations of *Agent adapters* and *State lives in three places* are phase 3's, and the Settings dialog's are phases 4 and 5.

**What was built where the frame left room, and who reads it.** Each choice stands in the code, and phase 3's and phase 4's builders read it.

- The subject builds the store. `BudgetsSubject` in `apps/desktop/src/daemon/daemon-budgets.ts` makes the `BudgetsStore` from `options.runDir` and exposes it as `store`, so the root holds one field and one construction for the budgets. The frame has the root build the subject (*Scope* item 3) and leaves the root's wiring to the build (`frame/plan.md` *Alternatives considered* row 12). Phase 3 reads the budgets as `this.budgets.store.get()` in the root, which returns a copy. `apps/desktop/src/daemon/daemon.ts` stands at 999 lines, one under the limit of `scripts/file-sizes.mjs`, so phase 3 cannot add a line there without moving wiring out of the root first.
- The request is read whole. `askedBudgets` in `apps/desktop/src/shared/budgets.ts` refuses a request in which `stages` or `workItem` is no object, a key of `stages` that names no stage of `ROLE_STAGES`, and a unit that does not read. A stage the request leaves out, a unit it leaves out and a unit at null each hold no budget, since the request replaces every budget at once (H5). The refusal names its row by the window's words (`STAGE_WORDS`, and "Each work item") and its unit by "Tokens" or "Dollars", as the frame's design of the dialog names them. Phase 4's dialog can take these words from the same module.
- A file is read leniently and a request strictly. `budgetsOf` reads each unit of a file by itself, so a value that does not read takes no other value with it (S13). `budgets.json` is written with every stage that holds a budget and the work item's budget always, each with both units and null where it holds none, and a stage that holds none is left out. A field of a later build that this build does not read is lost at the next write, as `frame/plan.md` *Alternatives considered* row 8 names.
- A file that stands and cannot be read, one that is no JSON and one that holds no object are each named in the daemon's log with the file's path, through `console.error`, as the other stores name a write that failed. A file that is absent names nothing.
- A dollar budget's two-decimal rule reads `Math.round(value * 100) / 100 === value`. The first form of it also held `cents >= 1`, and `agentic mutate` showed that check and the `value <= 0` check each hide behind the other, so the second one was removed.
- The window holds the budgets. `Handlers` of `apps/desktop/src/renderer/renderer.ts` has a handler for each kind of server message, so the new `budgets` message needed one for the tree to typecheck. `held.budgets` in `apps/desktop/src/renderer/shared.ts` is set from `ready` and from each `budgets` message, null against a daemon that sends none. The frame gives the window's part to phase 4 (*Scope* item 6), which draws from `held.budgets` and keeps what stands here. This is a departure from the phase's row: three lines of the window stand in this phase.
- Two cases that list the keys of `ready` (`apps/desktop/test/daemon-machine-awake.test.ts` and `apps/desktop/test/daemon-creation-panes.test.ts`) failed in the wide run, because `ready` now carries `budgets`. Each list gained `budgets`. #74 adds to `ready` too, so whichever of the two merges second merges these two lists.

**No `chosen` row or handover the build could not keep, and no statement of `routing.md` or of a frame line HEAD contradicts.** One reading of the frame: `plan.md` *Phases* gives phase 2 "a daemon-layer case that sends `setBudgets` ... and starts the daemon again on the run folder", and names that case the real path of S1's daemon part and S13 as "the daemon's own entry point". The case starts the `Daemon` class of `apps/desktop/src/daemon/daemon.ts` twice in the suite's own process on one run folder, as the daemon layer's other cases do. It does not start the built daemon script `apps/desktop/src/daemon/main.ts`, which only the app layer's built app starts. Phase 4's app-layer case starts that script through the built app and reads the same `ready`, so the built daemon's part of S1 and S13 is phase 4's, and `gaps.md` says so.

**Seen red.** Each new unit of this phase is shown by `agentic mutate`, since a case of a unit that did not stand fails at its import whatever the unit does. The cases of the two existing files that list the keys of `ready` were red in the phase's wide run before the lists gained `budgets`: `AssertionError: expected [ 'accounts', 'agentNotice', …(15) ] to deeply equal [ 'accounts', 'agentNotice', …(14) ]` at `test/daemon-machine-awake.test.ts:141` and `test/daemon-creation-panes.test.ts:99`.

**Mutation claims.** The first batch broke fourteen units of `apps/desktop/src/shared/budgets.ts`: the minimum of a token budget, its integer check, the zero of a dollar budget, the two-decimal check, the second guard of it, the unit a file reads for dollars, the check that `stages` is an object, the check of a stage's name, the null of a unit, the default of a stage the request leaves out, the work item's read, the check that `workItem` is an object, the words of a unit and the stage each read is written to. Two survived: the zero check and the cents check each held the other. The cents check was removed, and a second batch broke the zero check and the two-decimal check again.

```
agentic mutate apps/desktop/src/shared/budgets.ts <fourteen --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/budgets.test.ts --bail 1" --out <scratch>
agentic mutate: 14 mutants, 12 red, 2 SURVIVED, 0 with no verdict (295.3s)
```

```
agentic mutate apps/desktop/src/shared/budgets.ts <two --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/budgets.test.ts --bail 1" --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (1.5s)
```

The nine mutants of `apps/desktop/src/daemon/budgets.ts` break the log of an unreadable file both ways, the log of a file that holds no object, the copy `get` gives, the copy `set` keeps, the leaving out of a stage that holds none, the memory-only branch, the log of a file that is no JSON and the work item's written budget. The six of `apps/desktop/src/daemon/daemon-budgets.ts` break the refusal, the `budgets` message, the `done` answer, the store's write, the budgets `budgetsNow` gives and the read of the request.

```
agentic mutate apps/desktop/src/daemon/budgets.ts <nine --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/budgets-store.test.ts test/daemon-budgets.test.ts --bail 1" --out <scratch>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (11.6s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-budgets.ts <six --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-budgets.test.ts --bail 1" --out <scratch>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (33.5s)
```

**The seams the diff touches** are the handler table's `setBudgets` entry, the clients' `ready` carrying `budgets`, and the root's wiring of the subject. The cases of `test/daemon-budgets.test.ts` hold each of them. The sentence of each break is the line the mutant took out or turned off: the `setBudgets` line of `apps/desktop/src/daemon/daemon-handlers.ts`, the `budgets: this.budgets.budgetsNow(), ` of the `ready` in `apps/desktop/src/daemon/daemon-clients.ts`, and in `apps/desktop/src/daemon/daemon.ts` the subject's `send` and its `broadcast` turned into no-ops and its options emptied.

```
agentic mutate apps/desktop/src/daemon/daemon-handlers.ts --replace '    setBudgets: (socket, message) => budgets.setBudgets(socket, message),' '' --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-budgets.test.ts --bail 1" --out <scratch>
red: the cases failed against the mutation (exit 1) (7.6s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --replace 'budgets: this.budgets.budgetsNow(), ' '' --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-budgets.test.ts --bail 1" --out <scratch>
red: the cases failed against the mutation (exit 1) (2.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon.ts <three --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-budgets.test.ts --bail 1" --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (14.5s)
```

The lines of `apps/desktop/src/renderer/renderer.ts` that keep `held.budgets` were not broken: no case of the suite reads `held`, so a break there fails nothing, and the lines stand until phase 4's app-layer case reads them.

**Suites and census.** The *Phase boundary* set is the 176 files that `node apps/desktop/scripts/tests-reading.mjs` names for the paths the phase changed, run under one launcher command with `OWLERY_BACKGROUND=1`, since phase 3 builds on this phase and every file is a test file of the desktop app's own suite. The first run failed two cases, named above, and the two files passed in a run of their own after the lists gained `budgets`.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 176 files of the listing> (in apps/desktop)
Test Files  2 failed | 167 passed | 7 skipped (176)
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-machine-awake.test.ts test/daemon-creation-panes.test.ts (in apps/desktop)
Test Files  2 passed (2)
```

The seven skipped files each skip themselves where a variable of their own is not set, `test/role-session.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/pane-session.test.ts` and `test/screenshots.test.ts` among them, so this run measured none of their cases. The run named `test/chain-judgments.test.ts` and `test/chain-pull-request.test.ts` as past the daemon layer's file budget while the machine held other worktrees' runs, and no file of this phase's own. `test/file-sizes.test.ts` stands in the set and passed. `pnpm run typecheck` in `apps/desktop`: exit 0. The `Fast checks` key of `agentory/config.json` is not declared, so the run it asks for was not taken.
