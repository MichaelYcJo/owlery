# Phase 1: 1795922980-a-stage-has-a-default-model-and-routing-recommends-one

## What this phase found

The phase was built on `cc8f6390`, the committed frame, in four commits: `690b041f`, `6c02502a`, `72b7ddee` and `cddb9826`. Its record was committed at `fe01fb04`, and the read of the range after it corrected three comments of `src/daemon/` at `8e65d6f3`.

### The frame, judged before the build

The frame holds for *Scope* items 1 to 5, and for item 6 without the `Models` row. The tree at `cc8f6390` matched each coordinate of *Technical context* that phase 1 builds on: the three `"model": null` of `role-bundle/workflows/owl-chain.json`, the one call of `roleAdapter.start` in `daemon.ts#startHeadless`, which `beginHeadless` reaches for a chain's stage and for `startRoleSession`, `claude.ts#launchOf`, `chain-command.ts#handed` and `#stageFolder`, `KeepAwakeStore`, and the Settings dialog of `src/renderer/app-settings.ts`. The phase departs from the frame in the places below, each judged against the document named.

- **The daemon is given the bundle, as `DaemonOptions.bundleDir`.** *Technical context* says the launch reads the stage in the adapter, and `StageModels.workflow` (*Data & interfaces*) needs the stage's model in the daemon too, for `ready` and for `modelFor`. The daemon held no workflow at `cc8f6390`. `src/daemon/main.ts` gives it the same bundle it gives the Claude adapter, and the daemon reads the workflow again at each launch and each `ready`, as the adapter does (`workflow.ts`, its head comment). A daemon given no bundle names no workflow model to a client.
- **The daemon gives the adapter no `model` where the rung is `cli`.** *Scope* item 6 says `beginHeadless` passes the model in `RoleStart.model`. Where `modelFor` gives the CLI's own default, the start carries no `model`, and the adapter reads its stage's, which is null there too. A daemon given no bundle then launches a stage with no default on the stage's model the adapter reads, rather than on none. `adapter.ts#RoleStart` states both readings.
- **`modelFor` takes `Pick<Stage, "model">`.** *Data & interfaces* gives `modelFor(stage: Stage, …)`. It reads the stage's model alone, and the daemon without a bundle calls it with `{ model: null }`. Every `Stage` is still taken.
- **The case of *User scenarios* row 4 starts its sessions through `startRoleSession`, not through a chain.** Both reach `beginHeadless`, which is where the model is read. The ledger's part of the row is phase 2's, with *Scope* item 7 (`gaps.md` *Not done*).
- **`chosenOf` passes a value that is no choice through to the daemon.** The design names no client-side check. The daemon refuses such a value with its sentence, and the Settings dialog's case reaches that refusal by adding an option the menu does not offer.
- **`skills/inspection/SKILL.md` *A role is a subagent of the bundle* names `from`.** *Scope* item 10, the bundle's section on the recommendation, is phase 2's. `owed` now prints `from` beside `model`, so the paragraph that lists what `owed` prints changed in this phase, and `test/role-bundle.test.ts` pins its new text. It names the rungs `person`, `workflow` and `cli`. Phase 2 adds `routing` with the `Models` row.
- **The sentence under the stage rows says that a work item's routing can choose another model.** *Data & interfaces* *The window's words* gives it. The `Models` row that makes it true is phase 2's, in the same pull request.
- **`plan.md` phase 1's *Verified by* cell names `OWLERY_BACKGROUND=1 pnpm run screenshots`, which captures Night watch's two appearances alone.** *Scope* item 13 asks for six shots. The run here set `OWLERY_SCREENSHOT_THEMES=all`, as `docs/design.md` *A pull request that changes the window carries its screenshots* says a run adds themes.

### Decisions made while building

- **A write of `stage-models.json` that throws is answered with `done`.** The store holds the value before it writes (*Scope* item 3), so the daemon runs the stage on it until it ends, and logs the failed write. This follows `setKeepAwake`, which logs and keeps its choice in memory (`daemon.ts`, its case of `setKeepAwake`).
- **The store reads the four stages' own keys, and no key of the file otherwise.** The first build checked each key of the file against `isStageName`. `agentic mutate` showed that removing that check changed nothing a case could see: `get` and `set` read and write the four stages alone, so a key such as `frame` never reached anything. `6c02502a` reads the stages' keys alone, and the case of *User scenarios* row 2 that names `frame` holds that no such key is read by construction.
- **The Settings dialog draws its rows from `shared/stage-models.ts#settingsRows`**, a function the window's module calls, so the words, the options and the sentence are held by a `logic` case and the built app's case holds the flow.
- **The cases that pin the keys of `ready` take `stageModels`.** `test/daemon.test.ts` and `test/daemon-work-items.test.ts` each list them. `git grep -n '"answersUnknown"' apps/desktop/test apps/desktop/src` printed those two lines and no other.

### Seen red

Each new or changed case was run against the tree before the code it holds, and failed:

- `test/workflow.test.ts`, the two cases of scenario 1, and `test/claude-adapter.test.ts`, the launch on `--model opus` and the case of scenario 5, before `owl-chain.json` and `launchOf` changed. `test/stage-models.test.ts` failed to import `src/daemon/stage-models.ts`, which did not stand yet. Five failed, 112 passed.
- `test/chain-command.test.ts`, four cases on `model` and `from`, before `handed` read the store. Four failed, 25 passed.
- `test/daemon.test.ts`, the two cases of scenario 4, before the daemon sent `stageModels`: `ready` carried none.
- `test/terminal-basics.test.ts`, the case of scenario 10, before the dialog drew a row: "the window never showed the Settings dialog with a row for each stage".
- `test/role-bundle.test.ts`, its three changed cases on the stages' model, with the round's `"model": "opus"` put back to `null` by `agentic mutate`, and its case that pins what `owed` prints, with `from` taken out of `skills/inspection/SKILL.md` the same way.
- `test/daemon.test.ts`, the case that lists the keys of `ready`, failed at the phase boundary's first run of the file, before it took `stageModels`. The same line of `test/daemon-work-items.test.ts` was changed with it and not run before the change.

### Mutation

`agentic mutate`, one command for each file, each mutant red but the one named:

- `src/daemon/stage-models.ts`: the rungs `routing` and `person` of `modelFor`, the check of each value, the null guard of the file, the order of hold and write in `set`, the workflow's model in `stageModelsOf`, and both refusals' lists of names. The `isStageName` check survived, and `6c02502a` removed it (*Decisions made while building*).
- `src/shared/stage-models.ts`: the option before the four, its name, the menu's value, `followsDefault`, the sentence's naming of one model, and `chosenOf`.
- `src/daemon/adapters/claude.ts`: the start's model over the stage's, and null kept as null.
- `src/daemon/chain-command.ts`: the person's default in `handed`.
- `src/daemon/daemon.ts`: both checks of `setStageModel`, the `stageModels` after a change, the launch's `model`, the person's default in `beginHeadless`, `stageModels` in `ready`, and the reading of the workflow. A first mutant of the launch's `model` left the file unparsable, and a second command with two mutants that parse went red.
- `src/renderer/app-settings.ts`: a row returned to the default sends nothing, "Use the default" moves no menu, a refusal shows nothing, and "Use the default" stays enabled on a row that follows the workflow.
- `role-bundle/workflows/owl-chain.json`: the round's model.
- `role-bundle/skills/inspection/SKILL.md`: `from` among what `owed` prints.

### For phase 2

`HeadlessSession.launchedOn` holds the model and the rung each headless session was launched on, from `beginHeadless`, for `LedgerEntry.model` (*Scope* item 7). `modelFor` takes `routed` already, and both callers pass null. `handed` prints `from`, which phase 2's `routing` rung joins.
