# Phase 2: 1795924369-a-role-session-builds-what-the-design-says

## What this phase found

### The frame read against HEAD `8f305eb0`

The fold after phase 1 changed records alone (`git diff --stat 62d34cca 8f305eb0` prints four files of the work item's directory, executed), so the frame's coordinates for `62d34cca` are those of `8f305eb0`. The statements the phase built on were read there with `git show 8f305eb0:<file> | grep -n` (executed): `standingOf`'s read of `built` (`chain.ts:809`), `daemon.ts#whyNoChain`'s refusal (`:4411`), `runChain`'s batch before the stages that build on the work (`:4624`), `rulingPrompt`'s opening (`chain.ts:1346`), `TAKES_NO_UNMERGED_WORK` (`:503`) and `recordVerdict`'s `routingAnswer` (`stage-records.ts:806`).

HEAD contradicts one coordinate of the frame. *Scope* item 6 and *Grounding*'s row of `chain.ts#Standing` at `62d34cca` place the `if` that holds both of #51's arms of `route` at `chain.ts:642` and the one that holds `frame` and `framed` at `:643`. At `8f305eb0` they stand at `:643` and `:644`; `:642` is the line `const judged = standing.left?.judged;`. The two `if`s are the ones the frame describes, so the build stood on them as described. The frame is not this phase's to write, so the hand-back names it for the fold.

### Departures from the frame, each with its grounds

1. **`plan-record.ts#readPhases` gives each phase the commit its Status cell names, `{ phase, open, commit }`.** *Data & interfaces* gives `{ phase, open }`. *Scope* item 8 has the prompt name "the commit the phase starts after (the Status of the phase before, or the base for phase 1)", and `open` alone does not carry it. Reading the cell again in `buildStage` would be a second reader of one cell. A phase handed to an issue (`deferred #N`) names no commit, so the phase after it starts after the nearest phase before it that a commit closed, or the base. Judged against *Scope* item 8 and `skills/core/SKILL.md` *The rule a mechanism is kept against* ("a fact has one source").
2. **`readPhases` refuses a Phases table that holds no row.** *Data & interfaces* says the phases are the whole numbers from 1, each once. A table of no row read as no open phase would let the order owe round 1 on a branch with nothing built to the plan. Judged against *Scope* item 6 ("Where every phase is closed, the order goes on as today").
3. **`withClosed` refuses a phase whose Status cell is closed already, and writes the commit's first eight characters itself.** *Scope* item 7 has Owlery write the head's first eight characters. The cut stands in the writer alone, so `recordBuild` and a later caller cannot write another spelling.
4. **The checks of `recordBuild` on the worktree run before the commit's turn, as `recordFrame`'s do, and only the Status cell is written in the turn.** `commitRecords`'s `write` is synchronous, so the read of the worktree's uncommitted paths (`worktrees.ts#uncommittedPaths`, which runs git) cannot run inside it. A person's word that writes `decisions.md` while the check runs could fail the stage, which the next start builds again. Judged against *Scope* item 7, which lists `decisions.md` among the records a change no commit holds may not touch.
5. **A build's question has the ruling's commit subject `chore: record the orchestrator's judgment during the build of phase N`.** *Scope* item 10 gives the ruling's prompt and stage name, and no subject. The subject of every other ruling names the round after which it ruled, and no round has run.
6. **`stageName("ruling", 0)` and `inspection-sheet.ts#STAGE_NAMES.ruling(0)` both name the ruling during the build.** *Scope* item 10 names the first. Without the second, the sheet's line of that ruling would read "Ruling after round 0" (contract rule 19).
7. **The refusal of a change no commit holds at a start where no failed build is the newest stage is pinned in `test/chain.test.ts`, not in `test/daemon-inbox.test.ts`.** Scenario 8's cell names `daemon-inbox.test.ts` for it. The case of scenario 8 starts the chain on the same world before the build and after it, so the two starts stand in one case; `chain.test.ts` already holds the refusal's other cases (`:2411` at `8f305eb0`). `daemon-inbox.test.ts` changed nothing, and runs in the phase's set as the cell names it.
8. **The helpers of a build's cases stand in `test/chain-run.ts`** (`planOf`, `crafterRouting`, `framedFiles`, `framedForBuild`, `phaseOf`, `phaseRecord`, `builds`), since `chain.test.ts`, `chain-inspection.test.ts` and `chain-judgments.test.ts` each build a work item to a plan.
9. **The screenshot scene's work item of the build is stored with a chain that stopped where the build of phase 2 failed.** Scenario 13 has the crafter's place say "Phase 2" while it runs. A chain stored running is read as stopped at the daemon's start (`chain.ts#chainRead`, and the scene's header comment says no shot shows a stage at work), so no shot can show it; the view shows "Failed" with the sentence, as the frame's view does. "Phase 2" is pinned by `test/view.test.ts`. The new work item stands seventh in `STORED`, so the ordinals of the scene's docstring after it moved by one, and the counts of the scene's work items in `test/screenshots.test.ts`'s header and in `docs/design.md` and its Korean edition moved by one.
10. **`docs/design.md`'s list of the run's views did not hold the frame stage's view of #52.** This phase adds the build's view to the list and leaves the frame's missing entry as it stands, since it is #52's.

### Seen red, and each unit broken

The new cases were written beside the code in one sitting, so no run of them against `8f305eb0` was made; each import of a new name would have failed the whole file on a line that names something else. Their red is the breaks below. `agentic mutate` ran with the phase committed at `70288de2`, each batch under the machine's lock and inside `caffeinate -s -i`, and the tree was restored from its held bytes (`git status --short -- apps` printed nothing after the batches, executed). Each break is one `--replace` (executed):

| File | Breaks | Cases | Verdict |
|---|---|---|---|
| `plan-record.ts` | the refusals of no row, of a Status cell of other text, of a phase twice, of a gap, of a second heading, of a row's cell count and of a closed cell's write; the cell's cut at eight characters; the commit `readPhases` gives | `test/plan-record.test.ts` | 9 red |
| `decision-record.ts` | `implementation` read as null | `test/decision-record.test.ts -t route` | red |
| `chain.ts` | the build arm, the `unplanned` arm, `last`, the second arm of `route` placed before the build, the read of `built` under a crafter, the plan's read, the plan's refusal, `stageName("ruling", 0)`, the prompt's last-phase words, its quoted worktree | `test/chain.test.ts -t '#54'` | 10 red |
| `chain.ts` | `rulingPrompt`'s opening during the build | the same | survived: no case named `#54` in that file reads the opening |
| `chain.ts` | the same break | `test/chain-judgments.test.ts -t '#54'` | red |
| `stage-records.ts` | each of `recordBuild`'s checks (the asks with no record, the id, no commit, the head's line, a change outside, the record's heading under the walk, a commit of a record the build does not write, a change no commit holds there), `buildStage`'s refusal, the commit the phase starts after, the trailer | `test/chain.test.ts -t '#54'` | 11 red |
| `stage-records.ts` | `recordVerdict`'s read of `the session` through `routeRows` | `test/chain-inspection.test.ts -t Seal-Built-By` | red |
| `daemon.ts` | the start let through after a failed build, its read of the kind, the rest `unplanned`, the batch before a build | `test/chain.test.ts -t '#54'` | 4 red |
| `daemon.ts` | the ruling listed at round 0, the ruling after a build's asks | `test/chain-judgments.test.ts -t '#54'` | 2 red |
| `chain-command.ts` | `owed` at either step, the refusal's words at either step | `test/chain-command.test.ts -t '#54'` | 4 red |
| `inspection-state.ts` | `owedSays` at either step | `test/inspection-state.test.ts -t '#54'` | 2 red |
| `inspection-sheet.ts` | a build's line, a ruling of round 0's line before the rounds, the ruling's name | `test/inspection-sheet.test.ts -t '#54'` | 3 red |

The first runs of the `plan-record.ts` and `chain.ts` batches were refused with nothing written: one `--replace` matched no text and one matched two, and both were widened. The first script stopped after four batches on a syntax error, because the script was edited while it ran; the rest ran from a copy.

The guard of `whyNoChain`'s exception that reads the newest stage's state has no case (`gaps.md` *Not done*).

The *Verified by* cell's runs, each under the machine's lock (executed): `test/plan-record.test.ts test/decision-record.test.ts test/chain-command.test.ts` 177 passed; `test/inspection-state.test.ts test/view.test.ts test/inspection-sheet.test.ts` 715 passed; `test/chain-records.test.ts test/workflow.test.ts` 14 passed; `test/chain.test.ts` 160 passed; `test/chain-judgments.test.ts` 37; `test/chain-inspection.test.ts` 21; `test/daemon-inbox.test.ts` 35; `test/daemon.test.ts` 177; `OWLERY_BACKGROUND=1` `test/approval-line.test.ts` 9, `test/inspection-sheet-view.test.ts` 2 and `test/screenshots.test.ts` 7 passed and 1 skipped, the app's part skipped with `OWLERY_SCREENSHOTS` unset; `node scripts/documents-check.mjs` from the top, "8 documents, each with its Korean twin". `test/pr-check.test.ts`, whose `Standing` literal changed, ran alone: 115 passed. The first run of the first command, started at 08:40:49 and not under `caffeinate`, ran no case: vitest timed out starting its workers after 945 s, which reads as the machine's sleep. It passed on its second run. The first run of `test/chain.test.ts` failed one new case, whose expectation was wrong: a routing of the whole Owl Chain runs the gate, the inspection and the pull request stage after round 1. The second run of `test/screenshots.test.ts` follows the commit `70288de2`, which counts the new view's six shots in its case of the run's files. The runs before the orchestrator's word on the Mac's sleep, all but the app's last two and the breaks, were not under `caffeinate`.

### For the merge of the base after #129 lands

This phase adds to the list `trail/phases/phase-1.md` *For the merge of the base after #129 lands* holds, read against #129's branch at `89d3b8f7` with `git show` (read). It adds no stage name, so `STAGE_WORDS` and `daemon/stage-models.ts` owe nothing more than that list's entries.

- `decision-record.ts#RouteRows` gains `implementation` after `planning` here and `models` after `left` on #129's branch, and `routeRows` returns both. The merge keeps both fields, and every `RouteRows` literal of the cases, in `test/decision-record.test.ts` (the `route` helper and the check's comparison) and `test/chain.test.ts` (the rows `routingText` writes), holds both.
- `chain-command.ts#stepHere` returns at the build's two steps right after the frame's two (`:434` on #129's branch), and `frame/plan.md` *Overlap with the release*, the row of #129, places #129's read of the routed model after the frame's arm and before the arms that hand a stage (not read here). The merge keeps the build's arms with the frame's, so a pane is told no model at either step.

### The merge of the release after #129 landed

`388c7d88` merges `origin/release/v0.3.0` at `60b54542` (#129, PR #494) into `f44e8377`. Git left conflicts in eleven paths. Each was resolved by hand so that both works stand:

- `role-bundle/workflows/owl-chain.json`: #129's stages with `"model": "opus"`, and this work's `build` stage between `frame` and `round` with the fix pass's model, `"opus"` (*Scope* item 3).
- `role-bundle/README.md`, three paragraphs: #129's sentence on the model a stage runs on, with the crafter at a build among the role sessions; this work's sentence that a pane hands no crafter at a build, with #129's last sentence on the models at routing; #129's sentence that each stage names `opus`, with `build` among the stages and the clause that a definition two stages share is written once, which `writeDefinitionModels` refuses where they name two models.
- `src/daemon/decision-record.ts`, `routeRows`'s docstring: this work's clause on `Implementation` and #129's on the `Models` row. Git merged the two fields of `RouteRows` and of the returned rows itself.
- `src/daemon/stage-records.ts`, the imports: #129's `ModelChoice`, `StageName` and `RouteModels` with this work's `withClosed`, and no `routingAnswer`, which `recordVerdict` no longer reads.
- `src/shared/protocol.ts`: this work's `PairKey` and `pairKey`, and #129's `QuestionSets`, one after the other.
- `test/chain.test.ts`: the three `RouteRows` literals hold `implementation` and `models`; #129's case of the `Models` row and this work's `describe` of the build stand one after the other, each closed.
- `test/decision-record.test.ts`: the `route` helper takes `implementation` before #129's `choice`, so #129's one call with a choice gained a `null`, and the check's comparison reads `implementation` and leaves out `models`.
- `test/claude-adapter.test.ts`, `test/role-bundle.test.ts` and `test/workflow.test.ts`: the lists of each stage's model hold the crafter's build on `"opus"` after the framer.
- `test/screenshots.ts`: #129's docstring of the views with this work's view `build` added, and this work's `VIEWS`, which is #129's with `build` after `frame`.

The commit after the merge writes what the merge owes and git did not conflict on: `STAGE_WORDS.build` ("Builds", *Scope* item 1), and the cases #129 wrote over five stages, each found by its failure in the runs after the merge or by `git grep` on the stage list's words:

- `test/stage-models.test.ts`: the store's two lists, the client's list and the Settings rows hold the build after the frame, and each positional list of models gains the build's entry at its place.
- `test/terminal-basics.test.ts`: the Settings dialog's rows hold "Builds", so "Review rounds" is the third row.
- `test/chain-command.test.ts`: `models` prints the crafter's build on the workflow's `opus`.
- `test/workflow.test.ts` and `test/role-bundle.test.ts`: the build writes the definitions in the order of `ROLE_STAGES`, the crafter's second; the case of a stage that names null sets the build to null with the fix pass, since the two share `agents/crafter.md`; and the case of a shared definition now finds every stage on `opus`.
- The words of the `Models` row's refusal, of a question's stage and of the stage refusal, which list the stages, in `test/decision-record.test.ts`, `test/chain.test.ts`, `test/chain-command.test.ts` and `test/daemon.test.ts`, and of a recommendation's stage after the batch in `test/chain.test.ts`, where the build now stands first. `daemon/stage-models.ts` reads each stage through `ROLE_STAGES` and `isStageName`, so it takes `build` with no change (read). `chain-command.ts#stepHere` returns at the build's two steps before `routedHere` (read). `workflow.ts#writeDefinitionModels` writes `agents/crafter.md` once, on `opus`, since both its stages name `"opus"`.

### For phase 3

- The real run's routing has `Review` `straight to the PR` and `Inspection` `none` (*Scope* item 14). Under `straight to the PR` a round record the head holds still stops the build arm, which reads `Standing.rounds` whatever the route says, so the fixture holds no round record.
- `test/chain-run.ts#builds` writes a phase's record in the directory the prompt names, so a case of another work item's directory can use it.
