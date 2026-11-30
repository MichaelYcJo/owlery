# Design: a stage has a default model, and routing recommends one (#129)

## Grounding

The tree as read at `baf638ad`, the routing commit on `e09974ab` of `release/v0.3.0`. A row that names `84c9d624` was read on 2026-11-30 at that commit, the merge of `release/v0.3.0` at `4750a1ca` into this branch after phase 2, which brought #52, #53, #220, #453 and the other work merged since the branch's last base (`git log --first-parent 84c9d624^1..84c9d624^2`, executed).

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 129 --json body,comments` (executed, 2026-11-29) | No comment. The section *The owner's answer on 2026-11-29* holds over *Done when*: this work builds the orchestrator's recommendation of a model per work item at routing, in the request's one batch, which the person decides, and the person's default model for each stage in the settings. The shipped default is Opus for every stage, and the line that shipped a less costly model where a role builds or fixes is withdrawn. *Re-triage by #324* renames the sealer to the inspector, and *From #322's frame* sets the order of precedence. |
| `routing.md` *Why this way* (read) | Framer, crafter, the review chain, a pull request into `release/v0.3.0`, `Automation` `yes`, every role on Opus. The build waits for the work it stands on to merge. |
| `docs/iadd.md` *A workflow as data*, the paragraph opening **A stage runs on the first of these that names a model** (read) | The order is the work item's choice in its `routing.md`, the person's default for the stage, the stage's `model` in its workflow or module file, then the CLI's own default. Owlery built the last two. This work builds the first two on them and keeps the four. |
| `docs/iadd.md` *Where a workflow is stored, and how one is shared* (read) | "A person's default model for a stage is the daemon's state, and a work item's own choice is a row of its `routing.md`." So the default is no file of the repository, and the choice is committed with the work item. |
| `docs/architecture.md` *State lives in three places* (read) | The daemon keeps what changes often and need not be committed, the cost ledger among it, in its run folder. Each such store is one small file there: `keep-awake.json`, `limits.json`, `accounts.json` (`src/daemon/keep-awake.ts`, `src/daemon/machine.ts`, read). The ledger paragraph lists the fields of an entry, and names no model. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* (read) | Routing is a judgment of the orchestrator agent, and the daemon's code holds none. So Owlery's code recommends no model: an agent does, and the code reads the person's answer. |
| `docs/architecture.md` *What each session loads*, the paragraph opening **A role session's system prompt ends with one file** (read) | "The inspector's stage names the model `opus`, which the launch passes with `--model`, and the other stages name none." This work makes every stage name `opus`, so the sentence changes (*Rule changes*). |
| `docs/architecture.md` *Options for launching Claude Code*, row `--model <model>` (read) | The launch passes the model the stage names in the role bundle's files. It changes to the model the order of precedence gives. |
| `apps/desktop/role-bundle/workflows/owl-chain.json` and `inspectors/owl-chain.json` (read) | At `baf638ad`, `round`, `fix-pass` and `judgment` name `"model": null`; the inspector names `"opus"`. #52 added the stage `frame` with `"model": null` (`git show 4750a1ca:apps/desktop/role-bundle/workflows/owl-chain.json`, executed), and at `84c9d624` the file names `"opus"` for `frame`, `round`, `fix-pass` and `judgment` (read). |
| `src/daemon/workflow.ts#loadWorkflow`, `#stageFor`, `#writeDefinitionModels` (read) | A stage's model is a name with no white space, or null. The build writes each stage's model into the built copy of its agent's definition, so a pane's subagent started with no model still runs on the stage's. |
| `src/daemon/adapters/claude.ts#launchOf` and `#claudeArgs` (read) | A role launch reads the stage from the bundle at each launch and passes `--model <stage.model>` where it names one. `RoleStart` (`src/daemon/adapters/adapter.ts`) carries no model. |
| `src/daemon/chain-command.ts#handed` (read) | A pane's `owed` prints the stage's `model` from the workflow, which the pane's session starts the role's subagent on (`role-bundle/skills/inspection/SKILL.md` *A role is a subagent of the bundle*). The command finds the daemon's run folder by `OWLERY_RUN_DIR`, or by the launcher `OWLERY_CHAIN` names (`#stageFolder`). |
| `src/daemon/daemon.ts#beginHeadless` and the call of `roleAdapter.start` in it (read) | Every role session the daemon starts, a chain's stage or one a person asked in the view, goes through one call, which passes the prompt, the folder, the role, the commands, the scratch folder and the account. `FakeAdapter.starts` keeps what each start was given (`src/daemon/adapters/fake.ts`, read). |
| `src/shared/protocol.ts#ROLE_STAGES` at `84c9d624` (read) | The pairs are `framer` at `frame`, which #52 added, `proofer` at `round`, `crafter` at `fix-pass`, `inspector` at `inspection` and `orchestrator` at `judgment`. Each stage name stands in one pair. No build stage exists: #54 adds it as one pair (its frame at `19e72698`, *Scope* item 1, read). `shared/stage-models.ts#STAGE_WORDS` names each stage for the window, "Frames" first, so every table keyed by `StageName` holds the frame. |
| `src/daemon/ledger.ts#Ledger` and `src/shared/protocol.ts#LedgerEntry` (read) | An entry holds the work item, the repository's folder, the branch, the pair, the chain's kind and round, the times, how it ended, the usage and the account. `usage.models` holds each model the agent reported by its full name, several in one turn where the agent used more than one. No field names the model the stage was launched on. A pane's stages make no entry: the lapsed work item's sheet "says that the stages ran outside the daemon and that Owlery read no cost of them" (`docs/design.md` *A pull request that changes the window carries its screenshots*, read). |
| `src/renderer/app-settings.ts`, `src/renderer/index.html` `#app-settings-dialog` (read) | The Settings dialog holds one field, "Open files in", which the main process keeps as the client's own choice. It sends nothing to the daemon today. |
| `docs/design.md` *Components and their states*, rows "The Settings dialog" and "The Machine dialog"; *Principles* 8 (read) | The Machine dialog gives each cap a row with "Use the default" beside its field and a sentence under the rows that states the default. The pull request that draws a form writes its row in both editions and leaves none to the settle. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* (read) | The run already captures the Settings dialog (`test/screenshots.ts#VIEWS`, `app-settings`). The pull request carries each changed view in Night watch's two appearances and in each theme that draws it otherwise. |
| `docs/testing.md` *The layers*, *A case that only reads an input is a call*, *The runs of a work item* (read) | A case names the lightest layer it needs. A reader of an input is called in the case's process, with one end-to-end case for each arm. A phase runs the files it changed and the files that read what it changed, and the built-app files in one batch at its end where it changed what the app is built from. |
| `claude --help` on Claude Code 2.1.332 (executed, 2026-11-29) | `--model <model>`: "Use an alias for the latest model (e.g. 'fable', 'opus', or 'sonnet') or a model's full name." |
| `strings` of the Claude Code 2.1.332 binary, searched for a JSON list of the aliases (executed, 2026-11-29) | The list `["sonnet","opus","haiku","fable"]` stands three times, and a longer one adds `best`, the `[1m]` names and `opusplan`. So the four aliases are `fable`, `opus`, `sonnet` and `haiku`. A name the binary holds is no interface Claude Code promises, which *Alternatives considered* row 3 of `plan.md` weighs. |
| The subagent tool's `model` parameter, as this framer's own harness describes it (read; nobody's probe of a pane, answerer the orchestrator, `frame/questions.md` Q2) | It takes `sonnet`, `opus`, `haiku` or `fable`, and "takes precedence over the agent definition's model frontmatter". So a pane's session that starts a subagent on the model `owed` prints overrides the `model:` line the build writes into the definition. |
| `pr-check/lib/routing.py#table_rows` and `#parse` at `origin/feat/372-the-window-offers-a-route-for-each-work-item` (read) | The check keeps every two-cell row and takes the labels it needs, so a `Models` row changes no reading of a routing. #372's frame records that a routing with an added row parses as before (its *Grounding*, executed by #372's framer). No pin of the check needs a new release for this row. |
| `src/daemon/decision-record.ts#routeRows` at the same branch (read) | #372 adds the daemon's one reader of a route's rows, and `chain.ts#routingText` takes a route answer there. This work reads and writes its row through the same module, so #372 merges first (`plan.md` *Overlap with the release*). |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*. The flow is thought through against a developer's day in *The flow, against the tools of every day*. |
| `scripts/documents-check.mjs` (read, through `docs/testing.md` and #372's *Grounding*) | Each `docs/*.md` keeps its Korean twin with as many lines that open with `#` and with `\|`. Every document change of this work lands in both editions. |
| `git grep -n '"model": null' -- . ':!agentory/threads/1795922980-a-stage-has-a-default-model-and-routing-recommends-one'` at `baf638ad` (executed) | Three lines, `apps/desktop/role-bundle/workflows/owl-chain.json` lines 5, 6 and 7. *Scope* item 1 changes each, so the search of phase 1 prints nothing once it closes, and no phase keeps a line. A test file builds a stage with `model: null` as a TypeScript value, which the search's quoted key does not match. |
| `src/daemon/daemon.ts#startRoleSession` and `#beginHeadless` at `84c9d624`, with the case of `test/daemon.test.ts` that "starts no role's session where git names no repository's folder for its worktree" (#127) (read) | Where the worktree's head cannot be read, the merge has the session read no `Models` row and begin, and `beginHeadless`'s read of the git folder (`worktrees.ts#gitFolderOf`) fails it with #127's sentence, "git named no repository's folder for the worktree, so the <role>'s commands <have no place to write, or cannot be refused the repository's git folder>: <git's error>"; the adapter starts nothing. A `Models` row that does not read still refuses the session. The case runs every pair of `ROLE_STAGES`. |
| `src/daemon/chain-command.ts#owed` at `84c9d624`, and the case of `test/chain-command.test.ts` that hands the step `route` (read) | The step `route`, #453's judgment of a route left to the orchestrator, hands `owlery:orchestrator` at the stage `judgment` with `model` and `from`, as the steps `round`, `fix-pass` and `inspection` do. |
| `role-bundle/skills/inspection/SKILL.md` *The route, before the first edit* and *The loop* at `84c9d624`, `src/daemon/chain.ts#routeQuestions` and the comment of `chain.ts#RouteQuestion` (read) | Before its first edit a pane's session runs `choose-route`, and where no route stands puts the call `ask` holds, unchanged, as the input of one `AskUserQuestion` call: two questions, headed "Route" and "Done". A question of the tool holds two to four options. "Ask nothing else at the start", #220's rule. The pane's head, `src/daemon/pane-chain.ts`, appended to every Owl Chain pane's system prompt, states the rule again ("It asks nothing else at the start: …"), as do its pin in `test/pane-chain.test.ts`, `docs/architecture.md` *What each session loads* with its Korean twin, and #455's unsettled `to:` for that section (`trail/rounds/round-1.md` finding 3, its proofer's `git grep -n -F "asks nothing else at the start" 82da4a1a -- . ':!agentory/threads'`, executed; not rerun by this fold). `start` is owed after the build, so the sentence of *The models of the stages* that phase 2 wrote, "ask the person in the one question you ask before `start`", names a question that #220's rule leaves standing nowhere. Where a route stands, the session asks nothing at the start. |
| #53's merged batch at `84c9d624`: `record-blocks.ts#QUESTION_BLOCK`, whose `sets:` reads `route` alone; `chain.ts#routeQuestion`; `stage-records.ts#recordRouteJudgment`, which writes the route question where the work item was handed over from an issue and `Planning` names no framer; `#batchAtFrame`, which appends it after the framer's questions; `Daemon#answerBatch`; `renderer/view.ts`, where a question whose `sets` is not null takes no "Another answer"; and #53's `frame/design.md` *Out, and why* and *The record* (read) | #53's frame leaves the models to this work in its own words: "#129 adds `sets: model <stage>`, and writes its questions through `withBatchQuestion`." A question of the batch's own form is the place #53's screen holds for a model, and draws with no change of form; the screen holds no part of its own for one. |
| #51's `frame/design.md` *Out, and why*; `record-blocks.ts#ROUTE_ANSWER_BLOCK`, `#ROUTE_BLOCK` and `#kind`; `chain.ts#routeJudgmentOf` and `#routePrompt`, at `84c9d624` (read) | "The models of each stage (#129). The judgment chooses no model." The orchestrator's answer holds `route:`, `grounds:` and `look:`, and the judged block of `routing.md` the four lines of a judgment. `kind` refuses a line whose key the kind does not take, so a daemon of an earlier build refuses a block that holds a line this work adds. `routePrompt` knows whether the work item names an issue. |
| `git grep -n -e "sets:" -e "asked: batch" -e "recommends" -- pr-check/` at `84c9d624` (executed) | Prints nothing, and `ROUTE_BLOCK`'s comment says no check reads the route block. So the pull request check reads none of the lines this work adds to a question or to the route block. |

### The flow, against the tools of every day

A developer who uses Claude Code picks a model with `/model` or `--model`, once, and keeps it until a task asks for another. Owlery's two places match that habit. The Settings dialog is the once: the person opens it with ⌘, beside the editor choice, sets a stage, and every work item follows it. Routing is the task's own choice: in a pane, the session that asks the route says which stage is worth another model and why, as one more question of the call that asks the route, and the person answers both at once and walks away. In the window, the orchestrator that judges a route left to it recommends, and the question screen asks each recommendation beside the route. After that nothing asks about a model, as Claude Code does not ask again mid-task.

## Scope

### In

1. **The shipped default is Opus for every stage.** `apps/desktop/role-bundle/workflows/owl-chain.json` names `"model": "opus"` for `frame`, `round`, `fix-pass` and `judgment`; `inspectors/owl-chain.json` keeps its `"opus"`. The build's `writeDefinitionModels` then writes `model: opus` into the built copy of every stage's definition, as it does for the inspector's today. `apps/desktop/role-bundle/README.md`, the paragraph opening `` `workflows/owl-chain.json` is the Owl Chain's workflow``, says that each stage names `opus` and the build writes it into each built definition, in place of its sentence on the inspector's alone.
2. **The models a person can choose are the four aliases**, `shared/stage-models.ts#MODEL_CHOICES`, in the order `fable`, `opus`, `sonnet`, `haiku`, with the window's words "Fable", "Opus", "Sonnet" and "Haiku". The module's comment names Claude Code 2.1.332 and the date they were read (*Grounding*).
3. **The daemon keeps the person's default model of each stage**, `daemon/stage-models.ts#StageModelsStore`, in `stage-models.json` of its run folder, readable by the user alone, as `KeepAwakeStore` keeps its choice: one key per stage name of `ROLE_STAGES` that holds a choice, `{"round":"sonnet"}`. A stage with no key follows the workflow's model. A key that names no stage, and a value that is no choice, are read as no default for that stage. A file that holds no object is read as no default at all. `set(stage, model | null)` holds the value before it writes, so a write that throws leaves the daemon with it in memory, and `null` takes the key out.
4. **The default travels over the protocol.** `ready` carries `stageModels`, and the daemon sends a `stageModels` message after each change. `setStageModel` sets or clears one stage's default, and is answered with `done`, or with `error` and a sentence for a stage that is none of `ROLE_STAGES` and a model that is none of the choices, with nothing changed (*Data & interfaces*).
5. **The Settings dialog holds a row for each stage**, under "Open files in", with the words of *Data & interfaces* *The window's words*. A row is the stage's name, a menu of the choices standing on the stage's model in force, and "Use the default" beside it, which is a button and not the main button, disabled while the stage follows the workflow's model. Under the rows stands one sentence in `--ink-muted` that states where a stage's model comes from. "Save" keeps the editor and sends one `setStageModel` for each row whose menu changed or whose "Use the default" was pressed, and closes the dialog once every request is answered with `done`. A refusal's sentence stands in the dialog's refusal line, and the dialog stays open. Where the daemon sends no `stageModels`, as one of an earlier build does, the rows and the sentence are not drawn. `docs/design.md` and `docs/design.ko.md` state the dialog in the row "The Settings dialog" of *Components and their states*, in this pull request (*Principles* 8).
6. **One function gives the model a stage runs on**, `daemon/stage-models.ts#modelFor(stage, routed, personal)`: the work item's choice of the `Models` row, then the person's default, then the stage's `model`, then null, the CLI's own default, with the rung it came from (`routing`, `person`, `workflow`, `cli`). Both launches call it.
   - The daemon: `runStage` and `startRoleSession` read the work item's `Models` row from `routing.md` as the worktree's head holds it (`Daemon#routedModel`), and pass it to `beginHeadless` as `routed`, which reads the person's default from the store, and passes the model in `RoleStart.model`; `main.ts` gives the daemon the bundle's folder (`DaemonOptions.bundleDir`) so it reads the stage's own model there. `claude.ts#launchOf` passes `--model` with `RoleStart.model` where the start gives one, and with the stage's otherwise, as today. A role the view starts goes through the same call, so it takes the same model. Where `startRoleSession` cannot read the worktree's head, it reads no `Models` row and begins the session, which `beginHeadless` fails with #127's sentence before the adapter starts anything (*Grounding*); a `Models` row that does not read still refuses the session first.
   - The chain command: `stepHere` (`routedHere`) reads the row before any prompt is written from the worktree's head and the person's default from `stage-models.json` in the daemon's run folder, found as `stageFolder` finds it, and prints the model `modelFor` gives as `model`, with `from` beside it, for each step that hands a stage: `route`, which hands the `judgment` stage, `round`, `fix-pass` and `inspection`. A run folder that holds no such file gives no default.
7. **A ledger entry names the model its stage was launched on**: `LedgerEntry.model`, the model `modelFor` gave, or null for the CLI's own default. A line written before this work holds none, and is read as null. The inspection record's `model:` line keeps naming the model the inspecting session reported (`docs/product.md` *The inspection*), so nothing of it changes.
8. **A work item's choice is the row `Models` of its `routing.md`**: `| Models | round: sonnet, inspection: fable |`, each stage that has a choice as its stage name, a colon, a space and a choice, joined by a comma and a space, in the order of `ROLE_STAGES`. `decision-record.ts#routeRows` gains `models`, read on the terms #372 gives its optional rows, with one difference: a `Models` row that does not read whole is refused, not read as absent, so no stage runs on a model nobody chose. The daemon's launch stops with the sentence that names the row and the part it could not read, and the chain command's `owed` refuses with the same sentence. A row written twice is refused the same way. `declaredBranch` and the check read no `Models` row, so a refused row still declares the branch. `chain.ts#routingText` takes the choice and writes the row before `Branch` where it holds a stage. `decision-record.ts#withModels(text, choice)` writes, replaces or removes the row in a routing that stands. The check's `routing.py` gains no reader (*Grounding*).
9. **A pane's chain command takes the choice and prints the record.** `start` takes `--models '<the row's value>'` and writes the row, and refuses a value that does not read with the sentence of item 8 and the usage. `models`, a new subcommand that takes no option, prints one JSON object: `stages`, each pair of `ROLE_STAGES` with the model in force and its rung, as `modelFor` gives them with the work item's `Models` row where one stands; and `record`, read from `ledger.jsonl` in the daemon's run folder for the repository whose main checkout holds the worktree, one line for each stage and launched model the ledger holds, with how many stages ran, how many failed or were stopped, their mean cost and whether it is converted, and for `round` how many work items ran their rounds on that model alone and the mean number of rounds they took (*Data & interfaces*). Entries whose `model` is null are left out of `record`, which says how many there were.
10. **A pane's session recommends at routing, in the call that asks the route, and the person decides.** `apps/desktop/role-bundle/skills/inspection/SKILL.md` holds the section *The models of the stages*, and the row `start` of *The loop* points to it (phase 2). Phase 3 rewrites the section to #220's rule: before the call that asks the route, the session runs `models`. Where every stage's model fits the work, it says so in one sentence and recommends nothing. Where a stage still to run is worth another model, a more capable one for work at the core of a design, a less costly one for a small change:
   - Where `choose-route` printed `stands` null, the session adds to the call `ask` holds, after its questions and with them unchanged, one question headed "Models": what it asks names each stage it recommends, as `<stage>: <model>`, with its grounds and what the record says it costs, or that the record is too thin and the grounds are the size of the change; its options are "Take the recommendation" and "Keep the models", so the question holds the tool's two to four options whatever the count of stages, and the person who wants another model for a stage writes it as the tool's own other answer.
   - Where `stands` named a route, the session asks nothing at the start, of the models either: it says its recommendation in one sentence, and passes `--models` only where the person answers it, unasked, in this run, as *A run under `Automation` `yes`* has it pass `--automation`.
   The session keeps the answer until `start`, which is owed after the build, and passes it there as `--models`: the recommendation's value where the person took it, the person's own stages where they wrote them, and none where they kept the models. After `start` nothing moves a stage to another model. *The route, before the first edit* says, in its sentence "Ask nothing else at the start", that the question of *The models of the stages* is the one question added to that call. The pane's head, `src/daemon/pane-chain.ts`, which #220 and #455 append to the system prompt of every pane on the Owl Chain and `test/pane-chain.test.ts` pins whole, states the same rule, so its sentence reads, with the rest of the head as it stands: "It asks nothing else at the start but the one question of the models that the section *The models of the stages* of that document adds to the call that asks the route: not whether the run stops for a question, which the route decides, not the branch, which is the worktree's, and not the base, which `OWLERY_BASE` names." A session whose route stands makes no such call, so the head lets it ask nothing there, as the skill's second bullet has it. `docs/architecture.md` and `docs/architecture.ko.md` *What each session loads* state the head's words, and *Rule changes* amends both. The bundle's `README.md`, in its bullet of a pane's subagents, says after its sentence on the judgments a pane's session makes itself that the session recommends at routing in the call that asks the route.
11. **In the window, the orchestrator that judges a route left to it recommends, and the batch asks each recommendation as a question of its own form.** #53's batch and #51's judgment stand in the tree since `84c9d624` (*Grounding*).
   - **The prompt asks for it where a batch follows.** `stage-records.ts#modelsAsked` holds where the head holds the directory's `issue.md` and the record holds no batch, and `routeStage` and `recordRouteJudgment` both call it, so the prompt and the judged block read one condition. Where it holds, the prompt is given the stages' models, and `chain.ts#routePrompt` lists what it is given (`models: RouteModels | null`): each stage after the batch, every pair of `ROLE_STAGES` but `framer` at `frame`, with its model in force and `from` as `modelFor` gives them without a `Models` row, and the lines of `stage-models.ts#modelRecord` for the repository, and says to recommend as `agents/orchestrator.md` says; given none, it lists none. `Daemon`'s judgment of the route and the chain command's step `route` both give the models, from the store, the bundle's workflow and the ledger of the run folder.
   - **The answer holds a `recommend:` block for each stage worth another model.** `agents/orchestrator.md`, in its rules of the answer, gains the block (*Data & interfaces*, *The orchestrator's recommendation*): written only where the prompt lists the models, none where every stage's model fits the work. `record-blocks.ts#RECOMMEND_ANSWER_BLOCK` is its kind, and `chain.ts#routeJudgmentOf` reads the blocks into `OrchestratorRoute.models`. It throws a `ChainStop` with its sentence, so the chain stops, for a block that names a stage none of the stages after the batch, a model none of `MODEL_CHOICES`, and a stage named twice.
   - **The judged block keeps it until the batch is written.** `chain.ts#judgedRoutingText` writes one line `recommends: <stage> <model>: <grounds>` into the judged `route` block for each recommendation it is given apart from the judgment, in the answer's order, and `recordRouteJudgment` gives it the answer's recommendations where `modelsAsked` holds and none otherwise, so where the prompt listed no model the recommendations are written nowhere. `record-blocks.ts#ROUTE_BLOCK` takes the line, any number of them, beside the four lines of a judgment alone (*Data & interfaces*). The block's other lines, and a route block that #53's `withRoute` takes out once the person answers another route, are as #53 leaves them.
   - **The batch asks each.** `chain.ts#modelQuestions(routing)` gives one question for each `recommends:` line of the judged block (*Data & interfaces*), and `recordRouteJudgment` and `batchAtFrame` append them through `withBatchQuestion` after the route question, where each appends the route question. `record-blocks.ts#QUESTION_BLOCK`'s `sets:` also takes `model <stage>`, `decision-record.ts#readDecisionRecord` refuses a stage none of `ROLE_STAGES` there (*Data & interfaces*), and `shared/protocol.ts#Question.sets` carries it. #53's screen draws the question with no change of form and no "Another answer", since its `sets` is not null.
   - **The answer writes the `Models` row.** `Daemon#answerBatch` refuses an answer to a `sets: model <stage>` question that names none of its options, as it refuses one to a `sets: route` question, with the same sentence. It then writes the work item's `Models` row through `withModels`, on the routing as the route's answer leaves it: the choice the row holds, with each answered stage set to the answer's model where it differs from the model `modelFor` gives the stage without a row, and taken out of the choice where it is that model. The routing goes into the commit of the person's word as #53's `Daemon#routingOwed` carries a rewritten routing.
   Where the person chose the route in the "New work item" form, no orchestrator judges at routing and no question of a model is written: each stage runs on its default (*Out, and why*). `docs/design.md` and `docs/design.ko.md` state the question in the row "The question screen" of *Components and their states*.
12. **The policy documents state the rule** in *Rule changes*, and this pull request writes `docs/design.md` with `docs/design.ko.md` in the rows items 5 and 11 name and in the screenshot section of item 13. Phase 3 also rewrites the bundle's `agents/orchestrator.md` and `README.md` in its sentence on the orchestrator's judgments, which says that the judgment of a route left to it recommends a model for a stage after the batch where the work item was handed over from an issue.
13. **Screenshots.** The screenshot run writes `stage-models.json` before the app starts, setting `round` to `sonnet`, so the Settings dialog's shot shows one stage off its default with "Use the default" enabled and every other on Opus with it disabled. `docs/design.md` *A pull request that changes the window carries its screenshots* (both editions) gains a paragraph that says so, with a `check:` line naming `apps/desktop/test/screenshots.test.ts`. The pull request carries the Settings dialog in Night watch's dark and light appearances and in Register's and Desk's, since a menu and a button take each theme's form, committed under the work item's `screenshots/`. Phase 3 adds to the batch of the scene's work item whose batch asks the route a question of a model for `round`, as `modelQuestions` writes it from a `recommends:` line, so the question screen's shots (`questions`) show it beside the route's, in the same themes.
14. **Cases hold each item**, as *User scenarios & acceptance* lists, each shown red as contract rule 15 asks.

### Out, and why

- **A judgment of the models alone, where the person chose the route.** In the window the orchestrator judges at routing only a route the person left to it (#51, #453), and *Scope* item 11 has that judgment recommend. A work item whose route the person chose in the form gets no recommendation: an orchestrator's session for every such work item, to recommend models alone, is a stage the person did not ask for and a cost on every hand-over. *What the daemon could do beyond the issue* names it.
- **A row for the build stage.** #52's pair `framer` at `frame` stands since `84c9d624`, and its row is drawn first. #54 adds the build stage as one pair and its word of `STAGE_WORDS` (#54's frame at `19e72698`), and the Settings dialog, the `Models` row, `models` and the orchestrator's prompt read the pairs, so its row and its choice appear with the stage and no code of this work names it.
- **The model of each stage in the work item's view** (*Done when* 5), **the subscription's limit beside the setting** (#73), **a decision recorded where a stage would have done better on another model** (*Done when* 4) **and a judging role on another model than the building one** (*Done when* 6). The owner's answer narrows this issue to the recommendation and the default, and sets every stage on Opus, which withdraws the last. *What the daemon could do beyond the issue* names the first three.
- **A model's full name in the settings and in the `Models` row.** A pane's subagent tool takes the four aliases alone (*Grounding*). A workflow file may still name a full name, which the menu shows as an option of its own (*Data & interfaces*).
- **A default for each repository.** The issue asks for one table the person sets once.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The shipped default | Given the role bundle as built. When the workflow is loaded. Then every pair's stage names `opus`, and each built definition holds `model: opus`. | `test/workflow.test.ts` (the loader's reading); `test/role-bundle.test.ts` (the built definitions and a launch's `--model opus`) |
| 2. The store | Given `stage-models.json` holding `{"round":"sonnet","review":"opus","inspection":"gpt"}`, and in another case no object. When the store reads it. Then `round` is `sonnet`, `inspection` has no default and `review`, which names no stage, is ignored; the second reads no default. A `set` that throws keeps the value in memory. | `test/stage-models.test.ts` (new, `logic`) |
| 3. The order of precedence | Given each combination of a `Models` row, a person's default and a stage's model. When `modelFor` is called. Then it gives the first rung that names a model, with that rung. | `test/stage-models.test.ts` |
| 4. The daemon launches on the default | Given a person's default of `sonnet` for `round`, set by `setStageModel`. When the daemon starts a role session for a round (`startRoleSession`, through `beginHeadless`, the path the chain's round takes) on the fake adapter. Then the adapter's start holds `model: "sonnet"`, the ledger's entry names `sonnet`, and `ready` and `stageModels` carry the default. A `setStageModel` for the stage `gate` or the model `gpt` is answered with `error` and changes nothing. A role session started where git names no repository's folder for the worktree reads no `Models` row and fails with #127's sentence, and the adapter starts nothing. | `test/daemon.test.ts`, through `FakeAdapter.starts`; the last sentence by the case of #127 that runs every pair (*Grounding*) |
| 5. The Claude adapter passes the start's model | Given a role start with `model: "haiku"` and one with none. When `launchOf` builds the arguments. Then the first passes `--model haiku` and the second the stage's model. | `test/claude-adapter.test.ts` |
| 6. A pane's `owed` prints the model in force | Given a run folder whose `stage-models.json` sets `fix-pass` to `sonnet`, and a routing whose `Models` row sets `round` to `fable`. When `owed` hands round 1 and then its fix pass. Then it prints `model: "fable"` with `from: "routing"`, and then `model: "sonnet"` with `from: "person"`. The step `route` prints the model of the stage `judgment` with its `from`. | `test/chain-command.test.ts` |
| 7. The row reads and is refused | Given `round: sonnet, inspection: fable`, an empty value, `round: gpt`, `round sonnet`, `gate: opus`, `round: sonnet, round: opus` and a second `Models` row. When `routeRows` reads each. Then the first reads both stages, and each other is refused with the sentence that names the row and the part. A launch on a refused row stops with that sentence and starts no session. | `test/decision-record.test.ts` (the calls); `test/chain.test.ts` (one chain stops end to end) |
| 8. `start --models` and `withModels` | Given a work item with no routing, and one whose routing stands. When `start --models 'round: sonnet'` runs, and `withModels` writes `inspection: haiku` into the standing one. Then the committed routing holds the row before `Branch`, and the standing one's row is replaced; an empty choice removes the row. | `test/chain-command.test.ts`; `test/decision-record.test.ts` |
| 9. `models` prints the record | Given a ledger with the rounds of two work items on `opus`, one work item's on `sonnet`, a failed fix pass, and an entry with no model. When `models` runs. Then `stages` names each pair's model in force and its rung, and `record` holds one line for each stage and model with its counts, its mean cost and, for `round`, its work items and mean rounds, and says one entry named no model. | `test/chain-command.test.ts` |
| 10. The Settings dialog | Given the built app and a daemon that sends `stageModels` with `round` on `sonnet`. When the person opens Settings, presses "Use the default" on "Review rounds", sets "Inspection" to Fable and saves. Then the dialog shows a row for each pair of `ROLE_STAGES`, in its order, "Frames" first, the daemon keeps no default for `round` and `fable` for `inspection`, and the dialog closes. A refused request leaves the dialog open with the daemon's sentence. | `test/terminal-basics.test.ts`, the case that opens the Settings dialog |
| 11. The recommendations are written down | Given the bundle. When its files are read. Then `skills/inspection/SKILL.md` holds *The models of the stages*, which adds its question to the call `ask` holds where `stands` is null and asks nothing where a route stands, its row `start` points to it, and *The route, before the first edit* names that question in its sentence "Ask nothing else at the start"; the pane's head names it in its sentence "It asks nothing else at the start"; `agents/orchestrator.md` holds the `recommend:` block; and the bundle's `README.md` names the pane's recommendation and the orchestrator's. | `test/role-bundle.test.ts`, the case that reads the bundle's documents; `test/pane-chain.test.ts`, the case that pins the head |
| 12. The batch asks a recommendation | Given a work item handed over from an issue on the whole Owl Chain, whose route the orchestrator judged with a recommendation of `sonnet` for `round`. When the batch is written and the person answers it with its defaults, and in another case answers "Opus". Then the batch holds the route question and, after it, a question `sets: model round` whose default is "Sonnet" and whose grounds are the recommendation's; the first answer commits the routing with `Models` `round: sonnet` and no other stage, and the second with no `Models` row, since `round` runs on Opus without one. An answer that names none of the options is refused with nothing written. A judgment with no recommendation writes no such question. | `test/chain-judgments.test.ts` (the judgment's commit); `test/decision-record.test.ts` (`batchAtFrame` and the block); `test/daemon-inbox.test.ts` (`answerBatch`); `test/question-screen.test.ts` (the question drawn without "Another answer") |
| 13. Screenshots | Given the screenshot scene with `round` set to `sonnet`, and a question of a model for `round` in the batch that asks the route. When the run captures the Settings dialog and the question screen. Then each Settings shot shows a row for each pair of `ROLE_STAGES`, `round` off its default with "Use the default" enabled, and each question screen's shot the question of a model after the route's. | `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` in `apps/desktop`, read against `docs/design.md` |
| 14. Both editions | Given the changes to `docs/design.md`. When the documents are checked. Then `docs/design.ko.md` says the same in Korean, with as many lines that open with `#` and with `\|`. | `node scripts/documents-check.mjs` from the repository's top |
| 15. The orchestrator's recommendation is read and kept | Given a judgment's answer with `recommend: round` on `sonnet`, and answers that recommend for `frame`, for `gate`, the model `gpt`, and `round` twice. When `routeJudgmentOf` reads each, and `judgedRoutingText` writes the first given its recommendation and given none. Then the first gives one recommendation, which the judged block holds as `recommends: round sonnet: <grounds>` in the first case and not in the second; each other answer stops the chain with its sentence. `routePrompt` lists the stages after the batch, without `frame`, where it is given the models, and lists none otherwise; `modelsAsked` gives them where the head holds `issue.md` and the record no batch. | `test/chain.test.ts` (the calls); `test/chain-judgments.test.ts` (the judgment's commit, which holds `modelsAsked`'s condition); `test/chain-command.test.ts` (the step `route` of a pane writes the line) |
| 16. A pane's question rides with the route's | Given the bundle's *The models of the stages*. When a pane's session asks the route with a recommendation for `round`. Then one `AskUserQuestion` call holds the route's questions unchanged and, after them, "Models"; and `start --models 'round: sonnet'` writes the row. | `test/role-bundle.test.ts` (the text); `test/chain-command.test.ts` (`start --models`, phase 2's case); a real pane's run of it is the orchestrator's (`frame/questions.md` Q2 and Q4) |

## Data & interfaces

### The choices and the store

```ts
// shared/stage-models.ts
export const MODEL_CHOICES = ["fable", "opus", "sonnet", "haiku"] as const;
export type ModelChoice = (typeof MODEL_CHOICES)[number];
export const MODEL_WORDS: Readonly<Record<ModelChoice, string>> = { fable: "Fable", opus: "Opus", sonnet: "Sonnet", haiku: "Haiku" };
export type StageName = RoleStage["stage"]; // "frame" | "round" | "fix-pass" | "inspection" | "judgment" at 84c9d624

// The stages as the window and a client read them: each pair of ROLE_STAGES in that order,
// the person's default or null, and the stage's model in the workflow or module file, or null.
export interface StageModels {
  stages: { pair: RoleStage; personal: ModelChoice | null; workflow: string | null }[];
}
```

`stage-models.json` holds `{"round":"sonnet"}`, written whole (`whole-file.ts#writeWholeFile`), mode 0600.

### The protocol

```ts
// a request
| { type: "setStageModel"; requestId: number; stage: StageName; model: ModelChoice | null }
// a message, sent to every client after a change
| { type: "stageModels"; stageModels: StageModels }
// `ready` gains `stageModels?: StageModels`; a daemon of an earlier build sends none.
```

### The order of precedence

```ts
// daemon/stage-models.ts
export type Rung = "routing" | "person" | "workflow" | "cli";
export function modelFor(stage: Pick<Stage, "model">, routed: ModelChoice | null, personal: ModelChoice | null): { model: string | null; from: Rung };
// RoleStart (adapters/adapter.ts) gains `model?: string | null`: present, it is the model the launch passes;
// absent, the launch reads the stage's, as today. LedgerEntry gains `model?: string | null`.
```

### The `Models` row

| Value | Reads as |
|---|---|
| `round: sonnet, inspection: fable` | `round` on `sonnet`, `inspection` on `fable`, each other stage on its next rung |
| no row | no stage chosen |
| an empty value, a stage that is none of `ROLE_STAGES`, a model that is none of the choices, a stage named twice, a part without `: `, a separator other than `, `, the label written twice | refused: "The routing's row `Models` does not read: <the part>. It names each stage as `<stage>: <model>`, joined by `, `, with a stage of <the stages of `ROLE_STAGES`, joined by commas and "or"> and a model of fable, opus, sonnet or haiku." The stage list is built from `ROLE_STAGES`, and reads "frame, round, fix-pass, inspection or judgment" at `84c9d624`; the model list is built from `MODEL_CHOICES`. |

```ts
// decision-record.ts, on #372's RouteRows
models: ModelsRow; // { reads: true; choice: ReadonlyMap<StageName, ModelChoice> } (empty where no row) or { reads: false; says: string }
// `chosenModels(route)` throws `ModelsRowRefusal` with the sentence above where the row does not read; the field itself never throws, so a route compares and serializes whole.
// declaredBranch and the check's readers do not read the row, so a refused row declares the branch as before.
export function withModels(text: string, choice: ReadonlyMap<StageName, ModelChoice>): string;
```

`withModels` lives in `decision-record.ts` beside `routeRows`, so the row has one reader and one writer in one module.

### What `models` prints

```json
{"stages":[{"role":"proofer","stage":"round","model":"sonnet","from":"person"}],
 "record":[{"stage":"round","model":"opus","runs":7,"stopped":1,"meanCostUsd":0.84,"converted":true,"workItems":3,"meanRounds":2.3}],
 "unnamed":4}
```

`stages` holds one element for each pair, and `record` one for each stage and model the ledger holds; the example shows one of each. `workItems` and `meanRounds` stand on `round` lines alone: the work items whose every round entry names that model, and the mean of their highest round. `meanCostUsd` is null where no entry of the line carried a cost.

### The orchestrator's recommendation

The block of the orchestrator's answer, beside its `route:` block, one for each stage it recommends another model for, shown indented here so that no line of it reads as a block of this design:

        recommend: round
        model: sonnet
        grounds: The change is one sentence of a document. On this repository the rounds of 4 work items ran on Sonnet and took 1.2 rounds on average.

```ts
// shared/stage-models.ts
export interface ModelRecommendation {
  stage: StageName; // a stage after the batch: any of ROLE_STAGES but `frame`
  model: ModelChoice;
  /** The grounds as the orchestrator wrote them, what the record says it costs among them. */
  grounds: string;
}
// chain.ts: OrchestratorRoute gains `models: readonly ModelRecommendation[]`, in the answer's order, none where it holds no block.
// The judged block's writer takes the recommendations apart from the judgment, and writes those it is given:
export function judgedRoutingText(text: string, judged: Omit<OrchestratorRoute, "models">, read: string | null, day: string, recommends?: readonly ModelRecommendation[]): string;
// None where the routing holds no judged block, or a block with no `recommends:` line. It throws, naming the routing's line,
// for a line whose stage is none of the stages after the batch and for one whose model is none of MODEL_CHOICES.
export function modelQuestions(routing: string): NewBatchQuestion[];
```

The block shapes of `record-blocks.ts` read no `ROLE_STAGES` and no `MODEL_CHOICES`, so the readers that hold them refuse what a shape lets through: `modelQuestions` a `recommends:` line as above, and `decision-record.ts#readDecisionRecord` a question whose `sets: model <stage>` names a stage none of `ROLE_STAGES`. `ROUTE_BLOCK` refuses a `recommends:` line in a block that holds no judgment.

A refused block stops the chain with one of these sentences, each list built from `ROLE_STAGES` and `MODEL_CHOICES`:

| Refused | Sentence |
|---|---|
| a stage none of those after the batch | "a `recommend:` block names `<value>`, and the orchestrator recommends a model for a stage of <the stages after the batch, joined by commas and "or">" |
| a model none of the choices | "a `recommend:` block names the model `<value>`, and a model is one of fable, opus, sonnet or haiku" |
| a stage named twice | "the answer recommends a model for `<stage>` twice" |

The judged block of `routing.md` keeps each as one line, `recommends: <stage> <model>: <grounds>`, any number, beside `judged:`, `read:`, `by:` and `grounds:` alone. `modelQuestions` writes for each line, in its order, the question shown here indented as above:

        question: 5
        asks: Which model does "Review rounds" run on?
        grounds: <the line's grounds>
        by: orchestrator
        asked: batch
        sets: model round
        option: `Fable`
        option: `Opus`
        option: `Sonnet` The orchestrator's recommendation for this work item.
        option: `Haiku`
        default: `Sonnet`
        state: open

`asks:` names the stage by its word of `STAGE_WORDS`, and the options are the words of `MODEL_WORDS` in the order of `MODEL_CHOICES`. The answer is an option's label alone, read back to its choice through `MODEL_WORDS`.

### The window's words

| Part | Words |
|---|---|
| The Settings dialog's rows, in the order of `ROLE_STAGES` | the words of `STAGE_WORDS`: "Frames", "Review rounds", "Fix passes", "Inspection", "Judgments between rounds" at `84c9d624` |
| A menu's options | "Fable", "Opus", "Sonnet", "Haiku"; where the workflow's model for the stage is none of them, one more option first: the model's name as the file states it, or "Claude Code's default" where the file names none |
| The button beside a menu | "Use the default" |
| The sentence under the rows | "Each stage runs on the model set here, and on the Owl Chain's own where none is set. A work item's routing can choose another model for any of its stages." Where every stage's workflow model is the same choice, the first sentence names it: "Each stage runs on the model set here, and on the Owl Chain's own, Opus, where none is set." |
| A refusal | the daemon's sentence, as it stands |
| The batch's question of a model (phase 3) | "Which model does "<the stage's word>" run on?"; the options "Fable", "Opus", "Sonnet" and "Haiku"; the recommended option implies "The orchestrator's recommendation for this work item." |
| A pane's question of the models (phase 3) | the header "Models"; the options "Take the recommendation" and "Keep the models"; what it asks is the session's own words, each stage as `<stage>: <model>` |

## What the daemon could do beyond the issue

The daemon sees every stage's launch, its ledger entry, its round's findings and the account it ran under. Each item below is cheap only once this work lands, and none is inside the owner's two items.

- **Enter a pane's stages into the ledger.** The chain command already tells the daemon each stage it hands (`turn-socket.ts#tellStage`). With the model `owed` printed, the daemon could enter a pane's stage with its model and no cost, so the record `models` prints grows from the work people do in panes, where most of it runs today. File an issue.
- **Name the model on each stage's line of the inspection sheet**, from `LedgerEntry.model` (*Done when* 5). The field reaches the sheet with the entry. Cheap and close to the scope; the orchestrator decides.
- **Say in the inbox when a stage's account is near its limit on the chosen model.** The daemon holds each account's limit values and the model a stage will launch on. File beside #73.
- **Record, after a work item clears, that a stage took more rounds than the record's mean on its model**, as a decision made without asking that the next routing reads (*Done when* 4). File an issue.
- **Recommend models where the person chose the route in the form**, from the issue's text, the record and the size of the repository's earlier diffs, without a session: the daemon holds all three, and a recommendation that cites them alone could stand in the batch as the orchestrator's does (*Out, and why*). File an issue.
- **Keep a pane's answer of the models with the route the daemon stores** (`choose-route --answer`, `Daemon#routeKept`), so a pane's session that ends before the build and a later session's `start` still write the row the person chose. File beside #455.

## Rule changes

- change
  file: docs/iadd.md
  section: A workflow as data
  from: **A stage runs on the first of these that names a model:** the work item's choice in its `routing.md`, the person's default for the stage, the `model` of the stage in its workflow or module file, then the CLI's own default. Owlery builds the last two, and issue #129 builds the first two on them. The verdict block's `model:` line names the model that inspected.
  to: **A stage runs on the first of these that names a model:** the work item's choice in its `routing.md`, the person's default for the stage, the `model` of the stage in its workflow or module file, then the CLI's own default. One function gives it to both launches (`src/daemon/stage-models.ts#modelFor`), and a ledger entry names the model its stage was launched on. The Owl Chain's files name `opus` for every stage, so a person who sets nothing runs every stage on Opus. A person chooses among the aliases `fable`, `opus`, `sonnet` and `haiku`, the four Claude Code 2.1.332 reads and a pane's subagent tool takes. The verdict block's `model:` line names the model that inspected.
    check: apps/desktop/test/stage-models.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon.test.ts
- change
  file: docs/iadd.ko.md
  section: 데이터로서의 워크플로
  from: **단계는 다음 가운데 모델을 처음 밝히는 것의 모델로 돕니다.** 작업의 `routing.md`에 적힌 작업의 선택, 사람이 그 단계에 정한 기본 모델, 워크플로 파일이나 모듈 파일에서 그 단계의 `model`, 그리고 CLI의 기본 모델 순서입니다. 뒤의 둘은 Owlery가 만들었고, 앞의 둘은 이슈 #129가 그 위에 만듭니다. 판정 블록의 `model:` 줄은 검수한 모델을 밝힙니다.
  to: **단계는 다음 가운데 모델을 처음 밝히는 것의 모델로 돕니다.** 작업의 `routing.md`에 적힌 작업의 선택, 사람이 그 단계에 정한 기본 모델, 워크플로 파일이나 모듈 파일에서 그 단계의 `model`, 그리고 CLI의 기본 모델 순서입니다. 두 실행 모두 한 함수(`src/daemon/stage-models.ts#modelFor`)에서 이 모델을 받고, 장부의 항목은 그 단계를 띄운 모델을 밝힙니다. Owl Chain의 두 파일은 모든 단계에 `opus`를 밝히므로, 아무것도 정하지 않은 사람의 단계는 모두 Opus로 돕니다. 사람은 `fable`, `opus`, `sonnet`, `haiku` 가운데서 고릅니다. Claude Code 2.1.332가 읽고, 창의 세션이 서브에이전트를 띄울 때 받는 별칭 네 개입니다. 판정 블록의 `model:` 줄은 검수한 모델을 밝힙니다.
    check: apps/desktop/test/stage-models.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/chain-command.test.ts apps/desktop/test/daemon.test.ts
- change
  file: docs/iadd.md
  section: Where a workflow is stored, and how one is shared
  from: A person's default model for a stage is the daemon's state, and a work item's own choice is a row of its `routing.md`.
  to: A person's default model for a stage is the daemon's state, in `stage-models.json` of its run folder, which the Settings dialog sets. A work item's own choice is the row `Models` of its `routing.md`, such as `round: sonnet, inspection: fable`: each stage that has a choice, as its stage name, a colon and a model, joined by a comma. A row that does not read stops the stage's launch with a sentence that names it, so no stage runs on a model nobody chose. The pull request check reads no such row. The row is the person's answer: where the orchestrator judges the route of a work item handed over from an issue, it may recommend a model for a stage after the batch, and the batch asks each recommendation as a question whose answer writes the row; a pane's session recommends in the call that asks the route.
- change
  file: docs/iadd.ko.md
  section: 워크플로를 두는 곳과 나누는 법
  from: 사람이 단계에 정한 기본 모델은 데몬의 상태이고, 작업 하나의 선택은 그 작업의 `routing.md`에 한 줄로 적습니다.
  to: 사람이 단계에 정한 기본 모델은 데몬의 상태이고, 데몬의 실행 폴더에 있는 `stage-models.json`에 두며, 설정 창에서 정합니다. 작업 하나의 선택은 그 작업의 `routing.md`에 있는 `Models` 줄입니다. `round: sonnet, inspection: fable`처럼, 선택이 있는 단계마다 단계 이름과 쌍점과 모델을 적고 쉼표로 잇습니다. 읽히지 않는 줄이 있으면 그 단계는 뜨기 전에 그 줄을 밝히는 문장으로 멈춥니다. 그래서 아무도 고르지 않은 모델로 도는 단계는 없습니다. PR 검사는 이 줄을 읽지 않습니다. 이 줄은 사람의 답입니다. 이슈에서 넘겨받은 작업의 경로를 orchestrator가 판단할 때, orchestrator는 묶음 뒤에 도는 단계에 모델을 권할 수 있고, 묶음은 권고마다 질문 하나로 묻고 그 답이 이 줄을 씁니다. 창의 세션은 경로를 묻는 호출 안에서 권합니다.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: | | Which model each stage still to run is worth, recommended to the person at routing with its grounds and what the record says it costs, in the one batch: by the orchestrator in its judgment of a route left to it, for a work item handed over from an issue, and by a pane's session in the call that asks the route; the person decides, and nothing after the batch moves a stage to another model |
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: | | 아직 돌지 않은 단계마다 어느 모델이 맞는지. routing 때 한 번의 묶음 안에서 근거와 기록에 비친 비용을 붙여 사람에게 권합니다. 이슈에서 넘겨받은 작업은 orchestrator가 맡겨진 경로를 판단하면서 권하고, 창의 세션은 경로를 묻는 호출 안에서 권합니다. 사람이 정하며, 묶음 뒤에는 어떤 단계도 다른 모델로 옮겨 가지 않습니다 |
- add
  file: docs/iadd.md
  section: The record blocks
  to: - **A recommendation of a model** stands in the judged block of `routing.md` as a line `recommends: <stage> <model>: <grounds>`, any number of them, which the orchestrator's judgment writes for a work item handed over from an issue, before its batch is written. A question of the batch whose answer sets a stage's model holds `sets: model <stage>`, its options are the models a person can choose, and its answer writes the routing's `Models` row. The daemon and the chain command alone read either line.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/daemon-inbox.test.ts
- add
  file: docs/iadd.ko.md
  section: 기록의 블록
  to: - **모델의 권고**는 `routing.md`의 판단된 블록 안에 `recommends: <stage> <model>: <grounds>` 줄로 서고, 줄의 수는 정해져 있지 않습니다. 이슈에서 넘겨받은 작업의 묶음이 쓰이기 전에 orchestrator의 판단이 씁니다. 답이 한 단계의 모델을 정하는 묶음의 질문은 `sets: model <stage>`를 담고, 선택지는 사람이 고를 수 있는 모델들이며, 그 답이 routing의 `Models` 줄을 씁니다. 두 줄 모두 데몬과 체인 명령만 읽습니다.
    check: apps/desktop/test/chain.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/daemon-inbox.test.ts
- change
  file: docs/architecture.md
  section: What each session loads
  from: The inspector's stage names the model `opus`, which the launch passes with `--model`, and the other stages name none.
  to: Every stage of the Owl Chain names the model `opus`, and the launch passes with `--model` the model the order of precedence gives ([docs/iadd.md *A workflow as data*](iadd.md#a-workflow-as-data)).
- change
  file: docs/architecture.md
  section: What each session loads
  from: The head says four things and no rule: the session carries the Owl Chain, a branch takes its inspection from that chain before its pull request is opened or the work is called done, the bundle's document `skills/inspection/SKILL.md` says how, with the chain command named in `OWLERY_CHAIN`, and before its first edit of the work a person hands it the session runs the chain command's `choose-route` and asks nothing else at the start: not whether the run stops for a question, which the route decides, not the branch, which is the worktree's, and not the base, which `OWLERY_BASE` names.
  to: The head says four things and no rule: the session carries the Owl Chain, a branch takes its inspection from that chain before its pull request is opened or the work is called done, the bundle's document `skills/inspection/SKILL.md` says how, with the chain command named in `OWLERY_CHAIN`, and before its first edit of the work a person hands it the session runs the chain command's `choose-route` and asks nothing else at the start but the one question of the models that that document's *The models of the stages* adds to the call that asks the route: not whether the run stops for a question, which the route decides, not the branch, which is the worktree's, and not the base, which `OWLERY_BASE` names.
    check: apps/desktop/test/pane-chain.test.ts apps/desktop/test/role-bundle.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 이 세션이 Owl Chain을 싣고 있다는 것, 브랜치는 PR을 열거나 일이 끝났다고 말하기 전에 그 체인에서 검수를 받는다는 것, 그 방법은 묶음의 문서 `skills/inspection/SKILL.md`에 있고 체인 명령은 `OWLERY_CHAIN`이 가리킨다는 것, 그리고 세션은 사람이 맡긴 일을 처음 고치기 전에 체인 명령의 `choose-route`를 돌리고 처음에 다른 것은 묻지 않는다는 것입니다.
  to: 이 세션이 Owl Chain을 싣고 있다는 것, 브랜치는 PR을 열거나 일이 끝났다고 말하기 전에 그 체인에서 검수를 받는다는 것, 그 방법은 묶음의 문서 `skills/inspection/SKILL.md`에 있고 체인 명령은 `OWLERY_CHAIN`이 가리킨다는 것, 그리고 세션은 사람이 맡긴 일을 처음 고치기 전에 체인 명령의 `choose-route`를 돌리고, 처음에는 그 문서의 *The models of the stages*가 경로를 묻는 호출에 더하는 모델 질문 하나 말고는 다른 것을 묻지 않는다는 것입니다.
    check: apps/desktop/test/pane-chain.test.ts apps/desktop/test/role-bundle.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션마다 싣는 것
  from: 검수자의 단계는 모델 `opus`를 밝히고 실행이 그것을 `--model`로 넘기며, 다른 단계는 모델을 밝히지 않습니다.
  to: Owl Chain의 모든 단계는 모델 `opus`를 밝히고, 실행은 우선순위가 정한 모델을 `--model`로 넘깁니다([docs/iadd.ko.md *데이터로서의 워크플로*](iadd.ko.md#데이터로서의-워크플로)).
- change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: | `--model <model>` | Launches a role session on the model its stage names in the role bundle's `workflows/owl-chain.json` or `inspectors/owl-chain.json`, where the stage names one. Read from `claude --help` in Claude Code 2.1.332 (2026-11-28) |
  to: | `--model <model>` | Launches a role session on the model the order of precedence gives its stage: the work item's `Models` row, the person's default, then the stage's in the role bundle's `workflows/owl-chain.json` or `inspectors/owl-chain.json`, where one of them names a model. Read from `claude --help` in Claude Code 2.1.332 (2026-11-28) |
- change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: | `--model <model>` | 역할 묶음의 `workflows/owl-chain.json`이나 `inspectors/owl-chain.json`이 그 단계의 모델을 정해 두었으면, 역할 세션을 그 모델로 띄웁니다. Claude Code 2.1.332의 `claude --help`에서 확인했습니다(2026-11-28) |
  to: | `--model <model>` | 우선순위가 그 단계에 준 모델로 역할 세션을 띄웁니다. 순서는 작업의 `Models` 줄, 사람의 기본 모델, 그리고 역할 묶음의 `workflows/owl-chain.json`이나 `inspectors/owl-chain.json`에 있는 그 단계의 모델이고, 그 가운데 모델을 밝힌 것이 있을 때입니다. Claude Code 2.1.332의 `claude --help`에서 확인했습니다(2026-11-28) |
- change
  file: docs/architecture.md
  section: State lives in three places
  from: An entry holds the work item, its repository's folder and its branch as they stood when the stage started, the role and the stage, when the stage started and ended on the daemon's clock, how it ended, and what the adapter reported it used.
  to: An entry holds the work item, its repository's folder and its branch as they stood when the stage started, the role and the stage, the model the stage was launched on, when the stage started and ended on the daemon's clock, how it ended, and what the adapter reported it used. An entry written before entries named the model holds none, and the daemon reads it as null.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 항목에는 그 작업, 단계가 시작될 때의 저장소 폴더와 브랜치, 역할과 단계, 데몬의 시계로 단계가 시작된 때와 끝난 때, 어떻게 끝났는지, 어댑터가 알린 사용량이 담깁니다.
  to: 항목에는 그 작업, 단계가 시작될 때의 저장소 폴더와 브랜치, 역할과 단계, 그 단계를 띄운 모델, 데몬의 시계로 단계가 시작된 때와 끝난 때, 어떻게 끝났는지, 어댑터가 알린 사용량이 담깁니다. 항목이 모델을 밝히기 전에 적힌 항목에는 모델이 없고, 데몬은 그것을 null로 읽습니다.
- add
  file: docs/architecture.md
  section: State lives in three places
  to: **The daemon keeps the person's default model of each stage in `stage-models.json` of its run folder, and nothing of it is written in the person's repository.** The file holds a key for each stage the person set, with one of the four aliases, and a stage with no key runs on the next rung ([docs/iadd.md *A workflow as data*](iadd.md#a-workflow-as-data)). A key that names no stage, or a value that is no alias, is read as no default for that stage. A pane's chain command reads the same file from the run folder its environment names, so a pane's stage and the daemon's take one default.
    check: apps/desktop/test/stage-models.test.ts apps/desktop/test/chain-command.test.ts
- add
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  to: **데몬은 사람이 단계마다 정한 기본 모델을 실행 폴더의 `stage-models.json`에 두고, 그 어떤 것도 사람의 저장소에 적지 않습니다.** 파일은 사람이 정한 단계마다 키 하나를 두고, 값은 별칭 네 개 가운데 하나입니다. 키가 없는 단계는 다음 순위의 모델로 돕니다([docs/iadd.ko.md *데이터로서의 워크플로*](iadd.ko.md#데이터로서의-워크플로)). 단계를 밝히지 않는 키나 별칭이 아닌 값은 그 단계의 기본 모델이 없는 것으로 읽습니다. 창의 체인 명령도 환경이 밝힌 실행 폴더에서 같은 파일을 읽으므로, 창의 단계와 데몬의 단계는 같은 기본 모델을 받습니다.
    check: apps/desktop/test/stage-models.test.ts apps/desktop/test/chain-command.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The CLI's own default as the model of the review round, the fix pass, the judgment and the frame | `apps/desktop/role-bundle/workflows/owl-chain.json`, the three `"model": null` phase 1 changed, and the frame stage's, which #52 brought and the merge `84c9d624` set to `"opus"` | The owner set Opus for every stage. The stages name `opus`, and the CLI's default stays the last rung for a file that names none. |
| The sentence that only the inspector's stage names a model | `apps/desktop/role-bundle/README.md`, the paragraph opening `` `workflows/owl-chain.json` is the Owl Chain's workflow``; `docs/architecture.md` and `docs/architecture.ko.md` *What each session loads* | *Scope* item 1 rewrites the README, and *Rule changes* the two editions. |
| "Owlery builds the last two, and issue #129 builds the first two on them." | `docs/iadd.md` and `docs/iadd.ko.md` *A workflow as data* | A prediction this work makes true. *Rule changes* states the built order in its place. |
| The launch's reading of the stage's model as its only rung | `src/daemon/adapters/claude.ts#launchOf`, `src/daemon/chain-command.ts#handed`, for each step `owed` hands: `route`, `round`, `fix-pass` and `inspection` | Both take the model `modelFor` gives, which holds the four rungs in one place. |
| The sentence of *The models of the stages* that asks "in the one question you ask before `start`" | `apps/desktop/role-bundle/skills/inspection/SKILL.md`, as phase 2 wrote it | #220's rule left no such question (*Grounding*). Phase 3 rewrites the section so the question rides in the call that asks the route (*Scope* item 10). |

This work adds a store, a request, a routing row, a subcommand, a block of the orchestrator's answer, a line of the judged route block and a value of `sets:`. Each is the home the policy already names for a fact that had none: the person's default is the daemon's state, and the work item's choice a row of its `routing.md` (*Grounding*). The block, the line and the value carry the orchestrator's recommendation, a judgment `docs/architecture.md` gives the orchestrator and #51 left to this work, from the answer to the batch, as #53's `sets: route` carries the route; no earlier form held a recommendation, so nothing can go in their place. It adds no gate, no check, no hook and no mark. The refusal of an unread `Models` row stops a launch where the row would otherwise run a model nobody chose. It has no record yet of what it caught, as a rule added with its first reader has none, and nothing else can go in its place: reading the row as absent is the failure it prevents.

Framed 2026-11-29 by framer, before the build.
