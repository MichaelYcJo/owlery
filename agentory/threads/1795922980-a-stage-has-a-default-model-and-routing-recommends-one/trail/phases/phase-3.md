# Phase 3: 1795922980-a-stage-has-a-default-model-and-routing-recommends-one

## What this phase found

The phase was built on `9775f704`, the reframe on the merge `84c9d624`. Its build is in `05abf60f`, `2f4e4eb9`, `896d88e8` and `5a16ad42`, and `ae36b0e3` holds the screenshot run's two fixes and the shots. The changelog fragment, the closing memo and this record follow in a commit of their own.

### The frame, judged before the build

The frame holds for *Scope* items 10 to 14. #53's batch and #51's judgment stand where `plan.md` *Technical context* says, at `84c9d624`: `record-blocks.ts#QUESTION_BLOCK` with `sets:`, `#ROUTE_BLOCK` and `#ROUTE_ANSWER_BLOCK`, `chain.ts#routeQuestion`, `#routeJudgmentOf`, `#judgedRoutingText` and `#routePrompt`, `stage-records.ts#recordRouteJudgment` and `#batchAtFrame`, `Daemon#answerBatch`, and `view.ts`, which gives a question whose `sets` is not null no "Another answer". The phase departs from the frame in the places below. Each was judged against the document named.

- **The caller decides whether the prompt lists the models.** *Scope* item 11 says that `routePrompt` lists the models "where the head holds the directory's `issue.md` and the record holds no batch". `routePrompt` takes `models: RouteModels | null` and lists them where it is given them. `stage-records.ts#modelsAsked` reads the two facts at the head, and both `routeStage` and `recordRouteJudgment` call it. So the prompt and the judged block cannot disagree on whether the models were asked. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*: a fact has one source.
- **`judgedRoutingText` takes the recommendations as a parameter of their own.** *Scope* item 11 says that it writes a line for each recommendation "where the prompt listed the models". It takes `recommends` after the day, and `recordRouteJudgment` gives `judged.models` where `modelsAsked` holds and none otherwise. Its `judged` parameter is `Omit<OrchestratorRoute, "models">`, so a caller that writes no recommendation passes the three fields alone. Scenario 15's call case gives the writer both inputs; the end-to-end cases of `test/chain-judgments.test.ts` and `test/chain-command.test.ts` hold the condition.
- **The block shapes take any lower-case names, and the readers name what they refuse.** `record-blocks.ts` imports nothing, so it cannot read `ROLE_STAGES` or `MODEL_CHOICES`. `ROUTE_BLOCK`'s `recommends:` line takes `<name> <name>: <grounds>`, and `chain.ts#modelQuestions` throws, naming the routing's line, for a stage none of the stages after the batch and a model none of the choices. `QUESTION_BLOCK`'s `sets:` takes `route` or `model <name>`, and `decision-record.ts#readDecisionRecord` refuses a question whose stage is none of `ROLE_STAGES` at its `sets:` line. A `recommends:` line in a route block that holds no judgment is refused, since a recommendation is written with the judgment alone. *Data & interfaces* names none of these refusals. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*: a line that looks like the form's and is not one is named, and nothing is decided on it.
- **The judged block is read through `decision-record.ts#routeRecommends`.** The frame names `modelQuestions(routing)` and no reader of the lines. `routeRecommends` stands beside `leftOf` and reads the lines of the one `route` block on the same terms. `RouteJudgment`, which the protocol carries to the window, gains no field, so no message to a client changes.
- **The stages after the batch are `shared/stage-models.ts#AFTER_BATCH`.** It is every pair of `ROLE_STAGES` but the frame's. The refusal of a recommendation, `modelQuestions` and the prompt read it, so #54's build stage joins them with no code of this work.
- **`daemon/stage-models.ts#stagesInForce` gives each pair with its model in force.** The `models` subcommand built this list inline in phase 2. The judgment's prompt needs the same list without a `Models` row, so both call `stagesInForce`, and `models` prints what it printed before. `RouteModels` and `recordSays`, the line of the record as the prompt says it, stand beside it.
- **An answer of a model rewrites the routing whatever it changes.** `Daemon#modelsAnsweredOf` reads each answer back through `MODEL_WORDS`. It sets the stage where the model differs from the one the stage runs on without a row and takes it out where it is that model, on the routing as the route's answer leaves it. It also runs the rewrite once before anything is written, so a routing whose `Models` row does not read refuses the batch with nothing written. A first build compared the rewrite with the routing and gave no rewrite where they matched; `agentic mutate` showed that no case could tell the two apart, since an unchanged file makes no change in the commit, and `2f4e4eb9` took the comparison out.
- **The prompt's words.** The frame gives the block of a recommendation and no other words of the prompt. The prompt says that the batch asks each recommendation, lists each stage after the batch as `` `round`, the proofer's: `opus`, the workflow's ``, then the record's lines or that the ledger names no model, how many entries named none, and the block. It stands after the sentence that says what Owlery writes of the route, and before the costs of earlier work items. Where the prompt lists no model, its text is the one #51 and #453 wrote, which the case of the whole prompt in `test/chain.test.ts` still pins line by line.
- **`docs/design.md` *A pull request that changes the window carries its screenshots* counted the stages.** Phase 1 wrote "the three other stages on Opus", and the merge `84c9d624` gave the dialog a fifth row, "Frames". Both editions now say "every other stage", which states no count.
- **The screenshot run waited for counts the merge and this phase moved.** Its view `batch` waited for one question in the first work item's batch, which now holds the route question and a question of a model; it waits for one more for each recommendation of the scene. Its view `app-settings` waited for four rows of the Settings dialog, which phase 1 wrote before the merge `84c9d624` gave the dialog the row "Frames"; it waits for one row for each pair of `ROLE_STAGES`. `docs/design.md` says that the view `batch` lists the work item's questions. The Settings dialog's six shots phase 1 committed showed four rows, so `ae36b0e3` replaces them with shots of five.
- **No `### Process changes` table.** The diff changes `apps/desktop/role-bundle/agents/orchestrator.md`, the definition Owlery ships to its daemon's sessions, and no file of this repository's way of working. #51's fragment, which changed the same file, holds no such table either. Judged against the plugin's `docs/layout/the-record-layout.md` *A change writes fragments, never a shared file*.

### Seen red

- With `apps/desktop/src` stashed back to `9775f704`, and the tests as phase 3 wrote them:
  - `test/decision-record.test.ts` and `test/view.test.ts` in one command: 5 failed. These were the two refusals of `REFUSED_QUESTIONS`, whose sentences changed, the refusal of a `sets:` it does not take, the questions of a model `batchAtFrame` writes, and the route block's list of keys, which now names `recommends:`.
  - `test/chain.test.ts -t "model|orchestrator's answer|judgment's prompt"`: 7 failed. These were the four judgments compared whole, which now hold `models`, the two cases of the recommendation, the three of `modelQuestions` and `judgedRoutingText`, and the prompt that lists the models.
  - `test/chain-command.test.ts`, the case of the step `route` of a pane: failed, on a prompt that listed no stage.
  - `test/chain-judgments.test.ts`, the case of the judgment's commit: failed the same way.
  - `test/daemon-inbox.test.ts`, the case of the `Models` row: failed with `modelQuestions is not a function`, before it reached `answerBatch`. Its guards were shown red by `agentic mutate` (below).
- The case of `test/view.test.ts` that draws a question of a model without "Another answer" passed against the old code, since the view's guard reads any `sets` that is not null. `agentic mutate` turned the guard into one that reads `route` alone, and the case went red on that guard.
- The cases of `test/role-bundle.test.ts` were changed before the bundle's text and run once green after it. Each sentence they pin was shown red by `agentic mutate` on that sentence. The first run after the build failed on the README's sentence on the orchestrator's judgments, which an earlier case pins, and `896d88e8` gave that pin the new words.
- The extension of the daemon's case in `test/chain.test.ts` was shown red by `agentic mutate` on `Daemon#routeModelsOf` and on the call that gives it to the prompt.

### Mutation

One `agentic mutate` command for each file, at the commit named, each mutant red but the one named:

- `src/daemon/decision-record.ts`, 4 mutants against `test/decision-record.test.ts`: the refusal of a stage that is none, the reading of `sets:`, the `recommends:` lines `withRouteJudgment` writes, and the grounds `routeRecommends` reads.
- `src/daemon/record-blocks.ts`, 2 mutants against `test/decision-record.test.ts` and `test/record-blocks.test.ts`: the refusal of a recommendation with no judgment, and the shape of `sets:`. One more command, against `test/chain.test.ts -t recommend`: the count of `model:` in a `recommend:` block.
- `src/daemon/chain.ts`, 11 mutants against `test/chain.test.ts -t model`: each of the three refusals of a recommendation, the recommendations of `routeJudgmentOf`, the default and the implied words of a question of a model, the filter of the stages after the batch, the two throws of `modelQuestions`, the recommendations `judgedRoutingText` passes on, and the models' part of the prompt.
- `src/daemon/stage-models.ts`, 4 mutants against `test/chain.test.ts test/chain-command.test.ts -t model`: the converted cost, the mean rounds, the person's default in `stagesInForce`, and the cost in dollars.
- `src/daemon/stage-records.ts`, 5 mutants against `test/chain-judgments.test.ts -t models`: the batch's part and the issue's part of `modelsAsked`, the models `routeStage` gives the prompt, the recommendations `recordRouteJudgment` writes, and the questions of a model in its commit. One more against `test/decision-record.test.ts`: the questions of a model `batchAtFrame` appends.
- `src/daemon/daemon.ts` at `05abf60f`, 6 mutants against `test/daemon-inbox.test.ts -t Models`: the refusal of an answer that names no option, the stage taken out of the row, the comparison before a rewrite, the stage answered with its default, the rewrite of the models, and the stages of `routeModelsOf`. The third and the sixth survived. The third is the comparison `2f4e4eb9` took out (above). For the sixth, `2f4e4eb9` extended the daemon's case of #53 in `test/chain.test.ts`, and at `2f4e4eb9` 2 mutants against that case, the stages of `routeModelsOf` and the call that gives them to the prompt, went red.
- `src/daemon/chain-command.ts`, 2 mutants against the case of the step `route`: the person's default in `routeModelsHere`, and the models `owed` gives the prompt.
- `src/renderer/view.ts`, 1 mutant against `test/view.test.ts -t "lists on the question screen"`: the guard of "Another answer".
- `role-bundle/skills/inspection/SKILL.md`, 4 mutants against `test/role-bundle.test.ts`: `models` before the call that asks the route, the ask of nothing where a route stands, the one question of the models, and the options of the question "Models".
- `role-bundle/agents/orchestrator.md`, 2 mutants: the rule's body survived at `896d88e8`, since the case pinned only the rule's lead sentence and its last. `5a16ad42` pinned the body, and the mutant then went red. The block's sentence went red at the first run.
- `role-bundle/README.md`, 1 mutant: the pane's recommendation in the call that asks the route.
- `src/shared/stage-models.ts` and `src/shared/protocol.ts` add a constant, an interface and a type. `AFTER_BATCH` is read by the units above, whose mutants of the filter went red.

### The phase boundary

At `5a16ad42`, from `apps/desktop`, each line one command:

- `node scripts/test-in-electron.mjs test/decision-record.test.ts test/chain-command.test.ts test/pane-chain.test.ts`: 198 passed.
- `node scripts/test-in-electron.mjs test/view.test.ts test/stage-models.test.ts test/record-blocks.test.ts`: 714 passed. `test/record-blocks.test.ts` is not in the cell; it reads `record-blocks.ts`, which the phase changed.
- `node scripts/test-in-electron.mjs test/chain.test.ts`: 158 passed.
- `node scripts/test-in-electron.mjs test/chain-judgments.test.ts`: 37 passed.
- `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts`: 116 passed.
- `node scripts/test-in-electron.mjs test/daemon-word.test.ts`: 56 passed.
- `node scripts/test-in-electron.mjs test/daemon.test.ts`: 178 passed. It is not in the cell; it starts the `Daemon` the phase changed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/question-screen.test.ts`: 3 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`: 32 passed.
- From the repository's top, `node scripts/documents-check.mjs`: exit 0.
- `npx tsc --noEmit -p .` in `apps/desktop`, over the phase's files and every other: no error, before each commit.

`OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots`, with `OWLERY_SCREENSHOT_DIR` naming the crafter's scratch folder, failed at `5a16ad42` on the view `batch`, then, with that fixed, on the view `app-settings`, each on a count above. At the tree `ae36b0e3` commits it passed, 1 passed and 7 skipped, and wrote 192 files. The twelve committed are the question screen's and the Settings dialog's in Night watch, Register and Desk, each dark and light. The shots of the inbox, whose two lines now say "Waiting for answers (2 questions)", and of the view `batch` changed too, and are not committed: the screenshot section asks for the views the change is about.

`OWLERY_BACKGROUND=1 pnpm run test:app`, which the cell names, did not run: the spawn kept it from the crafter (`gaps.md` *Not verified*).
</content>
</invoke>
