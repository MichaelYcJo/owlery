# Phase 2: 1795922980-a-stage-has-a-default-model-and-routing-recommends-one

## What this phase found

The phase was built on `2bd57ed6`, the merge of `release/v0.3.0` at `5467eda3`, which holds #372 (pull request #423). Its build is in `98ad8d0f`, `6dd6739f`, `677fc246` and `78977cc3`. Its record was committed at `511b8f61`. The read of the range after it made its corrections at `7f73ebeb`. It wrote the `Models` row into the head comment of `decision-record.ts` and the record into the head comments of `test/decision-record.test.ts` and `test/stage-models.test.ts`. It rewrapped a paragraph of `stage-records.ts` and one of `skills/inspection/SKILL.md`, and gave a sentence of that skill its verb. It also named in `gaps.md` the run of `test/chain.test.ts`.

### The merge that took #372

`git merge --no-ff origin/release/v0.3.0` stopped on two files, and each resolution keeps both works' facts:

- `src/daemon/daemon.ts`, the imports: phase 1's line that imports `shared/stage-models.ts` stands, and the import of `shared/protocol.ts` is #372's, with `RouteChoice`, `PERSON_MERGES_DEFAULT`, `isRouteChoice`, `matchesBranch`, `mergesInto` and `unreadPattern`.
- `test/daemon-work-items.test.ts`, the case that lists the keys of `ready`: `ready` holds phase 1's `stageModels`, and a repository holds #372's `personMerges`.

Phase 1 expected conflicts in `src/shared/protocol.ts`, `docs/design.md` and `test/screenshots.test.ts`. Git merged all three without one, since the two works add lines at different places. The merge commit took the message the spawn gave, and an amend removed the `# Conflicts:` lines git had left above its trailers. `test/daemon-work-items.test.ts` ran whole after the merge and passed: 119 cases.

### The frame, judged before the build

The frame holds for *Scope* items 6 to 10. #372's code stands where `plan.md` *Technical context* says the work builds on it: `decision-record.ts#routeRows` reads the route's rows, `chain.ts#routingText` takes a route answer, and `chain-command.ts#start` reads `OWLERY_ROUTE`. The phase departs from the frame in the places below, each judged against the document named.

- **`RouteRows.models` is a value, and `chosenModels` throws.** *Data & interfaces* *The `Models` row* gives `models: ReadonlyMap<StageName, ModelChoice>`, with "a refused row makes the reading of `models` throw `ModelsRowRefusal`". A field that throws when it is read is also read by each spread, comparison and serialization of the route. `test/decision-record.test.ts` and `test/chain.test.ts` compare a whole route with `toEqual`, which reads every field. So `models` holds `{ reads: true, choice }` or `{ reads: false, says }` (`decision-record.ts#ModelsRow`). `chosenModels(row)` gives the choice of a row that reads and throws `ModelsRowRefusal` with the sentence for one that does not. The row is still refused whole, as *Scope* item 8 and `plan.md` row 8a ask. A reader cannot take a refused row's choice without that throw, because the refused value holds no choice. This was judged against `plan.md` row 8b, the failure this rule prevents.
- **The daemon reads the row before `beginHeadless`, in `runStage` and in `startRoleSession`.** *Scope* item 6 says that `beginHeadless` reads it. `beginHeadless` returns the session in the same turn of the event loop. Its two callers are already asynchronous, and a read of the routing as the head holds it waits on git (`worktrees.ts#fileAt`). Each caller reads the row through `Daemon#routedModel` and passes it to `beginHeadless` as `routed`. `startRoleSession` reads nothing where the work item has no directory. A role session in such a work item still starts in the turn it was asked in, which the cases of `test/daemon.test.ts` that read the order of messages rest on. After the read it asks `whyNoRun` again, since the work item can have gone while git ran.
- **A refused row stops the daemon's chain with the row's sentence alone.** `runStage` throws a `StageStopped` with the sentence, and the chain then rests `stopped` with that sentence as its `says` and no stage listed. A `ChainStop` would have said "The chain stopped: The routing's row …", which repeats a capital after the colon. `startRoleSession` rejects with the same sentence.
- **The chain command reads the row in `stepHere`, before any prompt is written, and passes it to `handed`.** *Scope* item 6 says that `handed` reads it. A refused row then leaves no prompt in the run folder, which `test/chain-command.test.ts` holds.
- **`start --models` refuses a value that a routing which stands does not hold.** The frame says what `start` does with a value that does not read, and nothing of a routing that stands. `start` refuses `--automation` with an answer the standing routing does not hold, since it writes no routing that stands (`chain-command.ts#start`, its comment). `--models` follows that rule, so a person's choice is never dropped without a word. The refusal names the row the routing holds, or says that it holds none.
- **The words of the part the refusal names.** *Data & interfaces* gives the sentence with `<the part>` and no words for each kind. They are: "it holds no stage" for an empty value, "it is written twice" for the label twice, the part in backticks for a part that does not read, and "`<part>` names <stage> a second time" for a stage named twice. `test/decision-record.test.ts` pins each one.
- **`routingText` writes the row from `decision-record.ts#modelsValue`, and does not call `withModels`.** The text then holds the row even for a branch name the `Branch` row cannot hold, where `withModels` would throw. So `decision-record.ts` holds the one reader of the row and the one way its value is written. `withModels` has no caller in `src/` yet: phase 3's submit of the batch calls it (*Scope* item 11).
- **The record `models` prints, where the frame names no rule.** *Data & interfaces* *What `models` prints* gives the fields. The phase settled these:
  - A line counts an entry of a pair of `ROLE_STAGES` alone. The broad gate's entries, and entries with no stage, are no stage's, and `unnamed` does not count them either.
  - `stopped` counts the entries that failed or were stopped.
  - `meanCostUsd` is the mean of the entries whose usage carried a cost, to four places, and `converted` is true where one of those costs was converted.
  - `meanRounds` is given to two places.
  - The lines stand in the order of `ROLE_STAGES`, and each stage's models in the order the entries first name them.
- **The ledger reads an empty `model` as no entry.** A line whose `model` is no name, the empty text among them, is counted unread, as a line whose `account` does not read is (`ledger.ts#launchedOf`). `Ledger#readRepository` gives a repository's entries of every work item, for `models`.
- **`models` stands second among the subcommands, after `owed`.** `SUBCOMMANDS` is in the order the usage names them, and a session runs `models` before `start`.
- **The recommendation is the "one question you ask before `start`".** *Scope* item 10 says that it is "the one question it asks before `start`". `skills/inspection/SKILL.md` names no other question before `start`, so the section says it in those words and does not point to another section.

### Decisions made while building

- **Cases that compare a route or a ledger entry whole take the new field.** These cases are `test/decision-record.test.ts` *a work item's route*, `test/chain.test.ts` *the routing a first start writes*, the gate's entry in `test/chain-gate.test.ts`, and `ENTRY_FIELDS` with the entries of `test/daemon.test.ts` *the ledger*. A routing that holds no `Models` row reads as choosing none, and an entry launched on the CLI's own default, or of the broad gate, names `model: null`. The case of `test/decision-record.test.ts` that reads the routes alike through the pull request check compares the route without `models`, since the check reads no such row.

### Seen red

Each new or changed case below ran against the tree before the code it holds, and failed:

- `test/decision-record.test.ts`, `test/stage-models.test.ts` and `test/ledger.test.ts` in one command, before `decision-record.ts`, `stage-models.ts` and `ledger.ts` changed: 39 failed. These were the 25 cases of the route and of the `Models` row, the 2 cases of `modelRecord`, which did not exist yet, and 12 of the ledger, whose helper now writes `model` and whose reader dropped it.
- `test/chain-command.test.ts`, its four new cases, before `chain-command.ts` took `--models` and `models`: 4 failed, 32 passed. The command answered "The subcommand takes no option --models." and "The chain command has no subcommand models."
- `test/chain.test.ts`, the case of scenarios 7 and 4, with `src/daemon/daemon.ts` stashed back to its text at `2bd57ed6`: the chain ran round 1 on the row `round: gpt` and rested, and the case timed out at its wait for `stopped`.
- `test/daemon.test.ts`, the case of scenario 4, with `daemon.ts` stashed the same way: the four entries of the ledger named no model, `undefined` against `opus`, `sonnet`, `opus` and `opus`.
- `test/role-bundle.test.ts`, its new case and the changed one, before `skills/inspection/SKILL.md` and `README.md` changed: both failed, on `models` missing from the skill and on the heading *The models of the stages*.
- Two cases were written after their code and shown red with only their guard removed, by `agentic mutate`. The first is the part of the chain case that starts a role session through `startRoleSession`, by its `routed` set to null. The second is the assertion that `withModels` replaces a row where it stands, by its branch for one row turned off.
- Two existing cases failed at the phase boundary's first run, on the new field, and were then changed. `test/chain.test.ts` *writes the rows of the route and the destination the person chose* got `models` in the route. `test/chain-gate.test.ts`'s first case got `model: null` on the gate's entry.
- Not seen red: `ENTRY_FIELDS` and the `kept` entries of `test/daemon.test.ts` *the ledger*. The ledger's reader gives `model` on every entry it reads, so against the old daemon these stay green. They hold the reader's field, which the cases of `test/ledger.test.ts` pin, and those were seen red.

### Mutation

One `agentic mutate` command for each file, each mutant red but the one named:

- `src/daemon/decision-record.ts`, 9 mutants against `test/decision-record.test.ts`:
  - the refusal of an empty value, the refusal of a stage named twice, and the refusal of the label written twice;
  - the reading of the row's value, and the check of the stage;
  - the throw of `chosenModels`;
  - the replace in place, and the guard of the empty choice in the insert;
  - the stages a written value leaves out.
- `src/daemon/stage-models.ts`, 8 mutants against `test/stage-models.test.ts` and `test/chain-command.test.ts`: the count of `stopped`, the filter of the work items, `converted`, `unnamed`, the filter of the role stages, the read of `routedModels`, the highest round, and the rounding of the mean cost. That last mutant rounded to twelve places, which gives the same values for the case's entries, and it survived. A second command took the rounding out, and it went red.
- `src/daemon/ledger.ts`, 4 mutants against `test/ledger.test.ts` and `test/chain-command.test.ts`: the refusal of an empty `model`, `model` in the entry, the filter of `readRepository`, and null as no model.
- `src/daemon/chain-command.ts`, 8 mutants against `test/chain-command.test.ts`:
  - the routed rung in `handed`, and the work item's choice in `stepHere`;
  - the refusal of a value that does not read, and the check of a routing that stands;
  - the choice given to `declaredDirectory`, and the routed rung of `models`;
  - the refusal from `routedHere`, and the repository of the record.
- `src/daemon/chain.ts`: the `Models` row of `routingText`. `src/daemon/stage-records.ts`: the choice passed to `routingText`. Each was one mutant against `test/chain-command.test.ts`.
- `src/daemon/daemon.ts`, 5 mutants against `test/chain.test.ts -t Models`: the `StageStopped` of a refused row, the read in `runStage`, the read in `startRoleSession`, the routed rung of `beginHeadless`, and the model of the ledger's entry. The last was also run against `test/daemon.test.ts -t "launches a stage on the person's default"`, where it went red.
- `role-bundle/skills/inspection/SKILL.md`, 3 mutants against the two cases of `test/role-bundle.test.ts`: the sentence that nothing moves a stage after `start`, `routing` among the rungs, and the row `start`'s pointer to the section.

### The phase boundary

At `78977cc3`, from `apps/desktop`, each line one command:

- `node scripts/test-in-electron.mjs test/decision-record.test.ts test/stage-models.test.ts test/ledger.test.ts`: 118 passed. It ran at `6dd6739f`, and no later commit changed these files or the modules they import.
- `node scripts/test-in-electron.mjs test/chain-command.test.ts test/inspection-sheet.test.ts test/inspection-sheet-records.test.ts`: 53 passed, at `6dd6739f`.
- `node scripts/test-in-electron.mjs test/chain.test.ts`: 110 passed, at `677fc246`.
- `node scripts/test-in-electron.mjs test/daemon.test.ts`: 173 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`: 27 passed.

The cell's files are not the whole set of files that read a changed path, so these also ran, each under the command of its layer:

- `test/daemon-work-items.test.ts`: 119 passed.
- `test/pane-chain.test.ts`, `test/workflow.test.ts` and `test/claude-adapter.test.ts`: 126 passed.
- `test/inspection-state.test.ts`, `test/pull-request.test.ts` and `test/record-blocks.test.ts`: 68 passed.
- `test/record-writer.test.ts` and `test/records-migration.test.ts`: 19 passed.
- `test/chain-inspection.test.ts`, `test/chain-judgments.test.ts` and `test/chain-pull-request.test.ts`, one at a time: 20, 23 and 21 passed.
- `test/chain-gate.test.ts`: at its first run its first case failed on the gate's `model: null`, which `78977cc3` gave the case. *runs a broad gate that failed while the machine was over its load once more* also failed, on a `peakMemory` of null where a number stands. The rerun at `78977cc3` passed all 19. The phase changed nothing of the reading of a gate's memory (`heavy-runs.ts#watchMemory`), so that one failure reads as a run the machine's load decided. Nobody ran that case at the base.

After the read's corrections, `test/decision-record.test.ts`, `test/stage-models.test.ts` and `test/chain-command.test.ts` ran in one command at `7f73ebeb`, and 140 passed. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` failed once there, in *the built app's notice of an old CLI*: one process stood after the app stopped (`expected [ 91027 ] to deeply equal []`), and no process of that id stood when it was looked for. The file's next run passed all 27. The corrections changed the wrap of a paragraph of the skill and nothing the built app runs.

`OWLERY_BACKGROUND=1 pnpm run test:app`, which the cell names, did not run: the spawn kept it from the crafter (`gaps.md` *Not verified*).

### For phase 3

`decision-record.ts#withModels` and `modelsOf` are what the batch's submit writes and reads the row with. `shared/stage-models.ts#ModelRecommendation` (*Data & interfaces*) is not built: it is the form of *Scope* item 11 alone. `modelRecord` gives what a recommendation cites.
