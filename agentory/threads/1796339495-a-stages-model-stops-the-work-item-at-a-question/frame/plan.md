# Implementation Plan: a stage's model stops the work item at a question (#699, #487)

## Technical context

The tree as read at `8c6584a6`.

- `apps/desktop/src/shared/stage-models.ts`: the four models, the stages' words, the stages after the batch, and the Settings dialog's rows. The two new modules of `frame/design.md` *Scope* items 1 and 2 stand beside it and beside `apps/desktop/src/daemon/stage-models.ts`, which holds the order of precedence, the store of `stage-models.json` and the record of the models the stages ran on.
- `apps/desktop/src/daemon/daemon-route.ts`: the daemon's answer to `setStageModel` and its broadcast of the stages' models. `apps/desktop/src/shared/protocol.ts` holds the message.
- `apps/desktop/src/renderer/app-settings.ts` and the dialog's markup in `apps/desktop/src/renderer/index.html`: the Settings dialog's rows and its Save.
- `apps/desktop/src/daemon/chain-command-stages.ts` and `apps/desktop/src/daemon/chain-command-setup.ts`: a pane's `owed` and `models`, which read the run folder's files.
- `apps/desktop/src/daemon/chain/judgments.ts`: the judgment's prompt and the reader of its answer. `apps/desktop/src/daemon/stages-before-build.ts`: the record of the judgment and the batch at the frame. `apps/desktop/src/daemon/chain/routing.ts`: the batch's questions of a model. `apps/desktop/src/daemon/routing-declaration.ts` and `apps/desktop/src/daemon/record-blocks.ts`: the `Models` row and the `route` block. The order of these steps stands on the *Grounding* facts of `frame/design.md` that open **The route is judged before the frame runs**, **The judgment's prompt lists the stages after the batch alone** and **The judgment's commit writes the route block and the batch's questions together**.
- `apps/desktop/src/daemon/inspection-state.ts`, `apps/desktop/src/shared/protocol-route.ts` and `apps/desktop/src/renderer/view/facts.ts`: the route the view is sent and the facts it draws.
- `apps/desktop/src/renderer/view/route.ts`, `apps/desktop/src/renderer/view/form.ts` and `apps/desktop/src/renderer/form.ts`: the form's "Route" field and when its Create hands over, as the *Grounding* fact **The "New work item" form knows when its Create hands the work over** shows.
- `apps/desktop/role-bundle/agents/orchestrator.md` and `apps/desktop/role-bundle/skills/inspection/SKILL.md`: the bundle's texts the judgment and a pane's session read.
- `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots-views.ts` and `docs/design.md` *A pull request that changes the window carries its screenshots*: the screenshot run.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Keep the ranges in a file of their own, `stage-ranges.json` (H1) | A person who downgrades to an earlier build keeps the file untouched, since no earlier build reads or writes it. | chosen: no build's write of the defaults can drop a range, as the *Grounding* fact **The person's defaults file is written whole from the store's own map** shows, and the range's store is a subject of its own. |
| Keep the ranges under one more key of `stage-models.json` | An earlier build that saves one default rewrites the file from its own map, and every range is gone with no word to the person. | rejected |
| Write each stage's value in `stage-models.json` as an object of default and range | An earlier build reads an object as no default, so a downgrade loses every default the person set. | rejected |
| Record an applied model as an `applies:` line of the judged `route` block, beside the `Models` row the same commit writes (H4) | A daemon of an earlier build refuses the line and names it (S16). | chosen: #699 asks for the routing record, the line keeps the grounds and the model the range moved, and the batch's questions read `recommends:` lines alone, so an applied model is never asked. |
| Record an applied model as a decision block of `decisions.md` | A decision's reversal is a message for the next stage and rewrites no `Models` row, and #699 names the routing record. | rejected |
| Record an applied model in the `Models` row alone | The grounds are lost, nothing says the range moved a model, and a later reader cannot tell the orchestrator's choice from the person's. | rejected |
| Keep `recommends:` for an applied model with a mark in its grounds | The batch's reader asks every `recommends:` line, so the applied model would be asked again, and a mark in free text is a spelling no reader can hold. | rejected |
| Bound the person's default, the workflow's model and the CLI's own default by the range, and never the `Models` row (*Scope* item 3) | A person who writes a model outside the range into the row by hand runs that stage on it. | chosen: the row is the work item's own word, the person's or the orchestrator's already bounded, and a range of one model then runs its stage on that model whatever the workflow names, as #699 asks. |
| Bound the orchestrator's choice alone | A range of one model under a workflow whose model stands outside it, which a repository's own workflow can name once #347 merges, runs the stage outside the range. | rejected |
| Bound the `Models` row too | It overrides a person's own answer for this work item, and a pane's `start --models`. | rejected |
| Bring a model with no place in the order to the range's highest (H2) | A workflow that names a full model's name of a less costly model runs the stage on the range's highest. | chosen: such a model is one a file's author or Claude Code picked by name, and the range's highest is the most the person allowed. |
| Bring a model with no place in the order to the range's lowest | A stage whose file pins a capable model runs on the least the person allowed. | rejected |
| Leave a model with no place in the order where it stands | The stage runs outside the person's range, which a range of one model forbids. | rejected |
| An end left unset leaves that side open | A person who sets the lowest alone lets the orchestrator choose up to Fable. | chosen: "no lower than Sonnet" is a range a person means, and the menus need an unset value for a stage with no range anyway. |
| A range needs both ends | Save refuses a range with one end, and the person sets Fable by hand to mean "no limit". | rejected |
| Refuse in the dialog a range that leaves the row's default outside it (S4) | The person sets the default before or with the range. | chosen: a row that showed a default the stage does not run on would mislead the person, and the bound of *Scope* item 3 stays for a file the dialog does not show, such as a repository's workflow after #347. |
| Accept such a range and bound the default silently | The row shows Opus while the stage runs on Sonnet. | rejected |
| One `setStageModel` message carries a stage's default and range (H3) | A client of an earlier build sends the default alone, and the stored range is checked against it. | chosen: the daemon checks the default and the range together, so a Save that sets both is not refused halfway. |
| A message of its own for the range | A Save that moves the default and the range at once is refused at the first of the two messages where the other would make it hold. | rejected |
| The judgment may choose the frame's model where the frame's range holds more than one model (S10) | None found: the judgment's commit precedes the frame stage, as the *Grounding* fact **The route is judged before the frame runs** shows. | chosen: #699's own table sets a range for Frames, and the judgment is the one point where a model can be chosen for the frame without a question. |
| The judgment chooses for the stages after the batch alone | The frame's range would bound its default and nothing else. | rejected |
| A `recommend:` block for a stage the prompt did not list stops the judgment, as today (S11) | An orchestrator that names a stage of a one-model range stops the work item. | chosen: the definition already says that Owlery refuses a block for a stage the prompt does not list, and a silent move would hide an answer that misread its prompt. |
| Bring such a block to the stage's range silently | An answer that misread its prompt passes unseen. | rejected |
| A stage the `Models` row already names keeps it, and its block is dropped (S12) | The orchestrator's grounds for that stage are written nowhere. | chosen: the person's own row outranks the orchestrator's choice. |
| The judgment made again on the built diff keeps the `applies:` lines (S13) | None found. | chosen: the `Models` row keeps the applied models, and its grounds stay beside them. |
| The ranges the prompt listed decide whether a block is applied (S14) | A range the person changed during the judgment applies from the next judgment. | chosen: the orchestrator chose against the ranges it was shown. |
| The ranges read at the judgment's commit decide | A stage listed with no range and given a range during the judgment is applied without the orchestrator having weighed the range, and a frame block could then have no range to stand in. | rejected |
| #487: the form says, for a hand-over on a route the person chose, that the stages run on the models of Settings and that only a route left to the orchestrator has its models chosen (S17) | A person who wants models chosen for a route they chose must leave the route to the orchestrator. | chosen: #487 accepts this reading in its *Done when*, and it adds no stage to the chain's order. |
| #487: a judgment of the models alone for a route the person chose, at a cost shown before it runs | A new step of the chain's order before the frame, and a session on every such hand-over that the person did not ask for, as #129's *Out, and why* weighed. | rejected |
| Keep the batch's question of a model for a stage with no range | None found: #699 keeps today's behaviour for a stage with no range. | chosen: the structure stays because its premise, that a stage with no range has no permission given in advance, holds. |
| Replace the batch's question by ranges for every stage, with a default range | A person who set nothing would lose the question #699 keeps, and the default range would be a value nobody chose. | rejected |
| Place the rules of a range in `apps/desktop/src/shared/stage-ranges.ts` and the store in `apps/desktop/src/daemon/stage-ranges.ts` | None found. | chosen: each is a subject of its own, and the window and the daemon read the rules alike. |
| Add the range to `apps/desktop/src/shared/stage-models.ts` and `apps/desktop/src/daemon/stage-models.ts` | Two subjects in each file: the models and their order of precedence, and the person's bound on them. | rejected |
| One work item for #699 and #487, in three phases, with two splits | None found: each phase leaves the tree whole at its commit. | chosen: `routing.md` *Why this way* joins the two issues; the view's control and the workflow's range are split, as *Phases* says, which keeps the work item to one review loop's size. |
| The words of the range menus, of the refusals, of the "Models" fact, of the form's sentence and of the dialog's sentence under the rows | None: no program reads them. | left to the build: no other person, program or later phase breaks on either wording, since the build writes the rows of `docs/design.md` and the screenshots that review reads in the same pull request. |
| Whether the judgment's prompt lists a stage the `Models` row already names | None: S12 drops the block for such a stage either way. | left to the build: no other person, program or later phase breaks on either way, since the record is the same. |
| How the ranges the prompt listed reach the judgment's record | None. | left to the build: no other person, program or later phase breaks on either way, since S14 holds the result. |
| Each further place, outside the policy root, that states, cites or reads a fact the work changes, beyond those the *Grounding* search names | A sentence the search's words did not match stays false. | left to the build: the proofer stands on it, and reads what the build took in `trail/phases/phase-N.md` under `## What this phase found`. |

## Phases

The view's control for changing a stage's model until the stage starts (`frame/design.md` *What the daemon could do beyond the issue* 1) and the range in a workflow file (candidate 2) are split out of this work item. The orchestrator files each as an issue: the first in this release's milestone or the next, and the second beside #347's later items.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1. The ranges, the dialog and the bound at launch | nothing | *Scope* items 1, 2, 3 and 4, and the part of item 8 for the Settings dialog; H1, H2 and H3 | Each test file that `node apps/desktop/scripts/tests-reading.mjs <paths>`, run from the repository's top, lists for the phase's paths, run in `apps/desktop` as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>`; in `apps/desktop`, `pnpm run typecheck`, `OWLERY_BACKGROUND=1 pnpm run test:app` at the phase's end, and `pnpm run screenshots`, taking the view "the Settings dialog". #699 *Done when* 1 runs on the built app: the built-app case of S4 opens Settings, saves a range and reads `stage-ranges.json`, and sees the refusal of a lowest above its highest. The bound of S2 and S3 at a real stage's launch spawns `claude` on a real login, which this release leaves to the owner (`frame/questions.md` Q1); the daemon's launch on the fake adapter holds the mechanism. | `3a35c8f6` |
| 2. The judgment applies inside the range, and the view shows it | H1, H2 | *Scope* items 5 and 6, and the part of item 8 for the view's work item; H4 and H5 | Phase 1's commands, with `pnpm run screenshots` taking the view "a work item's view". #699 *Done when* 2, 3 and 4 ask for cases, which the `pty` case of the daemon's chain holds with the orchestrator's answer given (S7 to S14). The view's fact runs on the built app: the built-app case of S15 opens the view of a work item whose committed routing holds the lines. The judgment on a real orchestrator spawns an agent on a real login, which is #742's, in `frame/questions.md` Q1. | |
| 3. The form says what a chosen route runs on | nothing | *Scope* item 7, and the part of item 8 for the form | Phase 1's commands, with `pnpm run screenshots` taking the view "the "New work item" form with one issue picked and the remembered "Nothing: Owlery builds it" chosen in "Open"". #487 *Done when* runs on the built app: the built-app case of S17 picks one issue with the hand-over chosen and reads the sentence under each route. | |

## Overlap with the release

Read on 2026-12-04 after `git fetch origin`: each branch below held its `routing.md` alone, at `a26fa1bd` (#545), `a9ecd7d5` (#347) and `23d126a4` (#418, #419, #420), and none had committed a frame.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #545, `1796339492-nothing-records-which-agenticseal-changes-the-bundle-took` | The version move and the inspection workflow's pin, which this work does not touch; the role bundle, whose `agents/orchestrator.md` this work changes | #545 | `routing.md` *Why this way* and the framer brief order #545 first, since it carries the version move. |
| #418, #419, #420, `1796339494-nobody-sees-which-model-each-stage-ran-on` | `apps/desktop/src/daemon/stage-models.ts`, where #418 and #420 add to the record of the models the stages ran on and this work bounds the order of precedence; `apps/desktop/src/daemon/chain/judgments.ts`, where #420 adds a record the judgment reads and this work rewrites what the prompt says of the stages' models | #418, #419, #420 | Its change adds content the prompt lists, and this work rewrites the prompt around it. The later item takes the earlier one's lines in its own rounds, and this work, with three phases and the window's changes, is the larger diff and the likelier to clear later. |
| #347, `1796339493-a-person-cannot-run-a-workflow-of-their-own` | `apps/desktop/src/daemon/stage-models.ts`, whose order of precedence reads the stage's model from the workflow #347 loads, and `docs/iadd.md` *A workflow as data* and *Where a workflow is stored, and how one is shared*, which both designs' `## Rule changes` name | this work | #347 changes the loader, the routing's workflow row and a config key, the larger change. Merged after this work, its repository workflows meet the bound of *Scope* item 3 with no code of their own, and its settle reads both designs' operations in merge order. |
| #700 with #508 and #542 (on #545) | `apps/desktop/role-bundle/agents/orchestrator.md`, whose paragraph on a stage's model this work rewrites, and which they fit to AgenticSeal's changes | this work | They start after #545's frame, and they fit AgenticSeal's changes to the bundle's text as it then stands, this work's paragraph among it. |
| #348, #349, #352, #351 (on #347) | #348 moves where the inspection stage's model is read, a rung this work bounds; the others meet no file this work changes | this work | They follow #347, which follows this work. |

## Operational impact

- A new file of the daemon's run folder, `stage-ranges.json` (H1). No migration: an absent file is no range, and every stage keeps today's behaviour until the person sets one.
- No new dependency and no new environment variable.
- A window and a daemon of different builds keep working: each new field of H3 and H5 is optional, and its absence reads as no range and no models (S5, S6, S15). A daemon of an earlier build that reads a routing this build wrote names the `applies:` line it does not take (S16).
- This work moves no version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-04 | What did the orchestrator's reading of the frame against #699 and #487 propose before the first crafter spawn? 0 proposals: 0 agree, 0 agree with a change, 0 reject. The frame's two splits stand as #751 (a stage's model changed in the view) and #752 (a range in a workflow file, after #347); its candidates as #753, #754 and #755, with the Settings cost line noted on #747; #742 gained Q1's second half, the launch of each stage on its model. | The frame at `18fedaf6` | the plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*; this repository's `CLAUDE.md` *Framing and research* |
