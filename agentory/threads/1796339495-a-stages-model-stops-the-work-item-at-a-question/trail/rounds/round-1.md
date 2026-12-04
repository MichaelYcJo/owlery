# Review round 1: 1796339495-a-stages-model-stops-the-work-item-at-a-question

```iadd
target: faed0c2a against origin/release/v0.4.0
```

The round read the branch against `origin/release/v0.4.0` at `6cfd2936`, in a clone of its own at `faed0c2a`. It read the records of the work item whole: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md` to `phase-3.md`. No earlier round stands, so nothing is carried from one. It held the build to the frame's promises S1 to S17, the handovers H1 to H5 and the `chosen` rows of *Alternatives considered*, then read the failure paths the frame did not name.

## Findings

### 1. A person who answers the batch's route question with another route loses the `applies:` lines, and the view then shows the orchestrator's models as the person's own

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/routing-declaration.ts:419`, `apps/desktop/src/daemon/routing-declaration.ts:428`, `apps/desktop/src/daemon/daemon-route.ts:586`, `apps/desktop/src/daemon/routing-declaration.ts:218-228`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_reroute_applies.test.ts` in `apps/desktop`; read `apps/desktop/src/daemon/routing-declaration.ts:408-437`, `apps/desktop/src/daemon/routing-declaration.ts:499-511`, `apps/desktop/src/daemon/daemon-route.ts:562-588`, `apps/desktop/src/daemon/stages-before-build.ts:384-394`
```

Why it matters: the judgment's commit writes each applied model into the `Models` row and records it, with the orchestrator's grounds and the model the range moved, as an `applies:` line of the judged `route` block (H4). The batch of a handed-over work item then asks the person the route question, whose default is the orchestrator's route. Where the person answers another route, `daemon-route.ts#RouteSubject.reroutingOf` calls `chain/routing.ts#rerouted`. That reaches `routing-declaration.ts#withRoute` with no view, and line 419 takes every `route` block out (`withoutRouteBlocks`), with its `applies:` lines. The person's change of the route in the work item's view does the same at line 428. The `Models` row keeps the applied models. `routedModelsOf` then finds no `applies:` line (lines 218 to 228), so `WorkItemRoute.models` carries `applied: null` for each stage. The view's fact "Models" reads each one as "Builds: Sonnet." The row "The models of a work item's view" of `docs/design.md` says that this form means a model the person chose. The window tells the person something wrong. The orchestrator's grounds, and the record that the range moved a model, are gone from `routing.md`, which #699 names as where an applied model is recorded (*Alternatives considered*, the `chosen` row of H4).

The probe confirmed it. A routing with the `Models` row `build: sonnet, round: opus` and an `applies:` line for each read as two applied models before `rerouted(text, "whole", day)`. After it, `routeApplies` gave `[]`, and `routedModelsOf` gave `[{"stage":"build","model":"sonnet","applied":null},{"stage":"round","model":"opus","applied":null}]`, while the `Models` row still named both models.

No promise of the frame names this path. S15 reads the view under the routing of S7 and S8, and S13 keeps the lines through a judgment made again, but no row says what an answer of another route does to them. H4 and H5 hold word for word as the code reads them. The frame neither decides nor leaves this choice, and the view's fact and the routing record break on the reroute. This is a gap of the frame, not a defect the build introduced: the reroute's removal of the block is older code that the new `applies:` lines meet for the first time.

```text
The choice the frame leaves open: what a person's change of the route does to
the models the judgment applied, both where the person answers the batch's
route question with another route (`reroutingOf` -> `rerouted` -> `withRoute`
with no view) and where the person changes the route in the work item's view
(`withRoute` with a view). Each of these readings is open:
- the applied models and their `applies:` lines stay together, so the view
  keeps the orchestrator's grounds after the reroute;
- the applied models leave the `Models` row with their lines, so every stage
  falls back to the person's default, the workflow and the range;
- the lines go and the models stay, as the build does now, and the view's
  fact and the row of `docs/design.md` say that a model with no `applies:`
  line may be the orchestrator's choice.
The readers that depend on the choice: the view's fact "Models" (H5), a
person who reads `routing.md`, and the row "The models of a work item's
view" of `docs/design.md` in both editions.
```

## Confirmations

What matched, the order of precedence (S2, S3, H2): `apps/desktop/src/daemon/stage-models.ts:53-60` brings the person's default, the workflow's model and the CLI's own default to the range's nearest end with the rung `range`, and never moves the `Models` row. `apps/desktop/src/shared/stage-ranges.ts:516-521` sends a model with no place in the order to the highest, or to the lowest where the highest is open, as H2 reads after the fold at `8f4ca161`. Every caller that gives a stage its model goes through `modelFor`: the daemon's launch (`daemon-role-sessions.ts:495`), a pane's `owed` (`chain-command-stages.ts:93`), `models` and the judgment's prompt (`stagesInForce`), and the batch answer's fallback (`daemon-route.ts:538`). A search for `modelFor(` and `stageModels.get` over `apps/desktop/src` listed them, executed. A launch with the rung `range` passes its model to the adapter (`daemon-role-sessions.ts:424`), read. Executed in `test/stage-models.test.ts`, `test/daemon-role-sessions.test.ts` and `test/chain-command-stages.test.ts`.

What matched, the store and the protocol (S1, S5, S6, H1, H3): `apps/desktop/src/daemon/stage-ranges.ts` reads only the stages' own keys, reads a bad value as no range, writes the file whole and leaves an open end out. `stageChangeOf` keeps a stored end the message does not name, and refuses a range that cannot hold the stage's default, or the workflow's model where the default is cleared, before anything is written. The refusal and the launch were executed in `test/stage-ranges.test.ts` and `test/daemon-role-sessions.test.ts`. `settingsRows` reads a row sent with no ends as no range (`apps/desktop/src/shared/stage-models.ts:107`), executed in `test/stage-models.test.ts`.

What matched, the judgment (S7 to S14, H4): `judged-models.ts#stagesOpen` lists each stage after the batch with no range or a range of more than one model, and the frame where its range holds more than one model. `judgedModelsOf` drops a choice for a stage the row names, applies one with a range, and asks one with none. `stages-before-build.ts:384-394` writes the `Models` row only where a choice was applied, and keeps the `applies:` lines of the judgment before it. `record-blocks.ts` refuses an `applies:` line with no judgment and two for one stage. Executed in `test/chain-handover-models.test.ts`, `test/chain-judgments-route.test.ts`, `test/chain-orchestrator.test.ts`, `test/chain-routing.test.ts` and `test/routing-declaration.test.ts`.

What matched, S14's two paths can fail: the round replaced the listing the daemon's chain hands the reader with the ranges at the answer (`daemon-chain-run.ts:547`). It also made the pane's `route` ignore `route.open.json` (`chain-command-stages.ts:303`). The two S14 cases then failed, `test/chain-handover-models.test.ts` and the scenario-15 case of `test/chain-command-stages.test.ts`, executed. Phase 2's mutant of `daemon-chain-run.ts` passed no listing at all, which a frame's choice stops on, so it did not show this. Both edits were reverted, and `git status` was clean after.

What matched, the view and the form (S15, S17, H5): `routedModelsOf` gives each stage of the row in the order of `ROLE_STAGES`, with grounds only where an `applies:` line names the stage and the row's model. Phase 2 states this choice as a filled gap. `modelsFact` and `routeModelsSays` were executed in `test/view-facts.test.ts` and `test/view-route.test.ts`. The committed shots `night-watch-dark-app-settings.png`, `desk-light-view.png` and `night-watch-light-pick-remembered.png` show what the rows of `docs/design.md` describe: four menus to a row, the fact "Models" after "Route" with both kinds of applied model, and the form's sentence under the route's hint. Read.

What matched, the records a later step acts on: the `Not verified` rows of `gaps.md` name the owner under #742 for phases 1 and 2, as their *Verified by* cells give the real-login runs. Phase 3's cell gives the build a built-app case, and `trail/phases/phase-3.md` labels it executed. `frame/plan.md` *Judgments of the run* gives the grounds for owing no fold of phase 2's gaps. No sentence of `routing.md`, *Scope*, the acceptance rows, *Data & interfaces*, `## Rule changes`, `## Removes`, *Phases*, *Overlap with the release* or *Operational impact* is contradicted by the target, read.

What matched, a format another program reads: the change to `apps/desktop/role-bundle/agents/orchestrator.md` leaves the shape of the answer as it was. The block is still `recommend:`, `model:` and `grounds:`, and its reader now also accepts `frame` where the prompt lists it. The work item of #801 and those of #700 change the same file. They meet this branch's text at the paragraph opening **A stage is given another model** and the one opening "Where your prompt lists the stages open to your choice of a model", a conflict of text and not of format. The formats the branch does change are the frame's handovers: the `applies:` line of the `route` block (H4), which a daemon of an earlier build refuses (S16), the optional `lowest` and `highest` of `setStageModel` and of `StageModels` (H3), `WorkItemRoute.models` (H5), the rung `range` that `owed` and `models` print (H2), and `stage-ranges.json` (H1). One more file is the chain command's own: `route.open.json` in the work item's folder of the run folder. `owed` writes it and `route` reads it, and `route` lists the ranges again where an earlier build wrote none. The `left to the build` row "How the ranges the prompt listed reach the judgment's record" covers it. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by five lines that build the range store beside the other stores and hand it to the two subjects that read it, which is the daemon root's one subject of building the subjects and wiring them.

One subject: `apps/desktop/src/renderer/index.html` grew by one style rule for the wider Settings dialog and one paragraph of the form. It is still the window's one page of markup and style, and it stands on the list of `EXCEPTIONS` in `scripts/file-sizes.mjs`.

One subject: `apps/desktop/test/role-bundle.test.ts` grew by three pins of the orchestrator's rewritten sentences, in the case that already pins that definition. The file is still the cases of the role bundle's texts.

One subject: `apps/desktop/test/work-item-form.test.ts` grew by thirteen lines of S17's reads, in two cases that already pick the issues and choose the hand-over. The file is still the built-app cases of the "New work item" form.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck, which no agent runs (contract rule 2); the round ran only the narrow files named under `## Probes` | the branch at `faed0c2a` | the orchestrator, at its broad run |
| The built-app cases of S4, S15 and S17, which the round read but did not run; the phase records label their `pnpm run test:app` runs executed | `apps/desktop/test/terminal-basics.test.ts`, `apps/desktop/test/decisions-and-questions.test.ts`, `apps/desktop/test/work-item-form.test.ts` | the orchestrator, at its runs on the real path |
| A launch of each stage, and the orchestrator's judgment, on a real `claude` login | `frame/questions.md` Q1 | the owner, under #742 |
| The screenshot run; the round read three of the committed shots and ran no screenshot run | `agentory/threads/1796339495-a-stages-model-stops-the-work-item-at-a-question/screenshots/` | the orchestrator, where its merge of the base touches the paths of `screenshots` in `Check inputs` |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/stage-ranges.test.ts test/judged-models.test.ts test/stage-models.test.ts test/view-facts.test.ts test/view-route.test.ts test/chain-orchestrator.test.ts test/chain-routing.test.ts test/routing-declaration.test.ts`, in `apps/desktop`, through the heavy runner | exit 0, 8 files passed, 287 cases passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-handover-models.test.ts test/chain-judgments-route.test.ts test/daemon-role-sessions.test.ts test/chain-command-stages.test.ts test/chain-command-setup.test.ts test/daemon-word-questions.test.ts test/chain-start-stopped.test.ts`, in `apps/desktop`, through the heavy runner | exit 0, 7 files passed, 118 cases passed |
| The same runner over `test/chain-handover-models.test.ts test/chain-command-stages.test.ts`, with `daemon-chain-run.ts:547` reading the ranges at the answer and `chain-command-stages.ts:303` ignoring `route.open.json` | exit 1: the S14 case of `chain-handover-models.test.ts` and the scenario-15 case of `chain-command-stages.test.ts` failed, and every other case passed; both edits reverted |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_reroute_applies.test.ts`, in `apps/desktop` | exit 0: after `rerouted(text, "whole", day)`, `routeApplies` gave `[]` and `routedModelsOf` gave each applied stage with `applied: null`, while the `Models` row still named both models |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | named `apps/desktop/src/daemon/daemon.ts` (846, 841 at the base), `apps/desktop/src/renderer/index.html` (1401, 1396), `apps/desktop/test/role-bundle.test.ts` (871, 868) and `apps/desktop/test/work-item-form.test.ts` (813, 800) |
