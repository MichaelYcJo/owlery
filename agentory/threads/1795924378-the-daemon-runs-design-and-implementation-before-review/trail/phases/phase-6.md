# Phase 6: 1795924378-the-daemon-runs-design-and-implementation-before-review

## What this phase found

### The frame read against the commit the phase began at

The phase began at `cdfebf4d`, the judgment of the fold after phase 5. The coordinates *Scope* item 13 and *User scenarios* row 14 build on hold there (read): `docs/design.md:455`, the row "A line of the inbox", which counts the steps and the decisions and no heavy decision; `:461`, the row of a list of records, which says nothing of a decision's kind or weight; `:488`, which says what one issue picked and two issues picked do, and nothing of "Nothing: Owlery builds it"; `:539` and `:541`, the screenshots' list of views and the scene; `renderer/view.ts#HAND_OVER_OPTION`, `#decisionMark` and `#DECISION_KIND`, and `renderer/shared.ts`'s draw of a decision with its `heavy` part, which phases 1 and 5 built; and `test/work-item-form.test.ts`'s case of phase 1 that chooses "Nothing: Owlery builds it" with one issue picked and hides "Name" and "Branch". The Korean edition's rows stand at the same lines.

Two statements of the frame do not hold against HEAD, and neither stands in a file this phase writes, so the hand-back names both for the fold:

1. `frame/design.md` *Out, and why*, its fifth bullet, cites "*What the daemon could do beyond the issue* item 3" for the cost of a cut stage. That section's list names the cost of a cut stage as item 2, and item 3 is the hosts a stage's sandbox denied.
2. The same bullet runs into the next on one line, "… item 3).- **The inbox's four states (#56).**", so a Markdown reader draws the inbox's four states inside the cut stage's bullet and not as a bullet of its own.

*Scope* item 13 names the view's labels of `chosen` and `local` alone; `frame/plan.md` *Judgments of the run*, the row of the fold after phase 5, adds "Fold judged". The row of a list of records now names every label `view.ts#DECISION_KIND` gives, the three of this work among them, since a row that named three of seven labels would read as if the others drew no label. Judged against `docs/design.md` *Principles* 8, which has a form's row say what the part draws.

### Decisions settled while building

- **The view of a heavy decision is the view `build`, not a view of its own.** *Scope* item 13 asks for the view of a work item with a heavy decision. The scene's work item whose build of phase 2 failed is a work item a crafter builds, the one kind whose build leaves a `leaves:` step and whose ruling during a build takes `chosen` with `heavy:`. Its record now holds the step its first phase's build left, committed with that phase's record, and, once the look is taken, the heavy decision a ruling during its second phase's build took, committed alone, so the inbox's line counts "1 heavy, 1 step for you" and the view shows the approval line with the failure, "Steps for you" and the heavy decision first under "Decided without asking", in one shot at the window's size. The list of views gains one view, `hand-over`, the form with one issue picked. Judged against `docs/design.md` *A pull request that changes the window carries its screenshots*, which takes a shot of each view a pull request changes.
- **That work item is named "Build the export of the archive".** The first run failed at the view `narrowed`: with a decision in its record, "Build the export of the history" stood under "Decided without asking" and matched "history", the narrowed search's word, so the sidebar listed its repository. The view `narrowed` holds that no work item under the filter matches the word, so the work item that now holds a decision takes a title and a branch without it, as the docstring of the work item whose setup failed says of that one.
- **The form's hand-over picks the second listed issue.** The first is the one the view's work item carries, and a hand-over of an issue another work item carries is not the flow the shot shows.
- **With one issue handed over, the place under the hidden "Name" still names the branch and the folder** Owlery makes from the issue (the shot `hand-over`), as `view.ts#planLine` gives them for one issue. `docs/design.md:488` says "Name" and "Branch" are hidden and says nothing of that place, which keeps its row for one issue.

### Seen red, and each unit broken

The case "names one file for each view in each appearance of each theme" of `test/screenshots.test.ts` was given `hand-over` after `issues-picked` in both appearances and the counts 210, before `test/screenshots.ts#VIEWS` held the view, and run under the machine's lock and `caffeinate -s -i` with the lid open (executed): "AssertionError: expected [ …(68) ] to deeply equal [ …(70) ]", with the two `hand-over` files as the missing lines. It passed once `VIEWS` held the view.

The phase adds no unit of the app: its code is the screenshot run's scene and waits, and the documents. No `agentic mutate` ran. The scene's new waits are held by the screenshot run itself: the inbox's view waits for "1 heavy, 1 step for you" on that work item's line, the view `build` for the step's command, a first decision of the class `heavy` labelled "Chosen, easiest to undo" with "Heavy: " and its reason, and the view `hand-over` for "Nothing: Owlery builds it" chosen, its sentence shown, and "Name" and "Branch" hidden. The first run failed on the view `narrowed`, after every view before it had passed its wait in Night watch's dark appearance, the three above among them.

### The runs of the phase's set

Each from `apps/desktop` unless named, with `pnpm run build` first, under the machine's lock and `caffeinate -s -i`, the lid open (executed):

| Command | At | Result |
|---|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts` | `22c63982` with the scene's rename, the tree of `ffb024f1` less a docstring | 21 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` | the same | 8 passed, 1 skipped |
| `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch> pnpm run screenshots` | the same | 1 passed, 8 skipped; 210 shots |
| `node scripts/test-in-electron.mjs test/themes.test.ts` | `ffb024f1` | 17 passed |
| `node scripts/documents-check.mjs`, from the repository's top | `ffb024f1` | passed: 8 documents, each with its Korean twin |

Eight of the eighteen shots this phase keeps were opened and read against *Components and their states* (read): `hand-over` in Night watch dark, Register light and Desk light; `build` in Night watch dark and light, Register dark and Desk dark; `inbox` in Night watch dark. The other ten were not opened; the run's waits hold their words in every theme and appearance (executed), and not how each theme draws them. In the shots opened, the form's hint stands under "Open" in the muted ink at the second size and wraps; "Name" and "Branch" are hidden; the view's step stands under "Steps for you" with "Mark taken" and its command; the heavy decision stands first under "Decided without asking", labelled "Chosen, easiest to undo" with "Decided by orchestrator", what was decided, "Heavy:" and its reason in the ink of what was decided, and its grounds in the muted ink; the inbox's line reads "1 heavy, 1 step for you" and "1 new". They were committed under `screenshots/` at `ffb024f1`, and the merge of the release after #518 and #472 took them again (the section below), so `gaps.md` *Not done* links the shots of that run. The other shots that draw that work item, its renamed line in the sidebar of every view and the summary among them, were not opened.

## The merge of the release after #518 and #472 landed

After the phase, the branch at `be35d688` merged the release branch at `ec673461` with `git merge --no-ff origin/release/v0.3.0`; the merge base was `8fb1e441`. The release had taken #518 (#426 and #442, the view's commit marks) and #531 (#472, the heavy runs a crafter's prompt names). The merge commit is `ffbedbe0`.

### Each conflict and its resolution

1. `src/daemon/chain.ts`: both sides added functions after `framePrompt`. Both stand whole: this work's `reframePrompt` and `frameFoot`, then #472's `HEAVY_RUNS_NAMED`, `HeavyRuns`, `namedCut` and `heavyRunsLines`.
2. `src/daemon/daemon.ts`, the imports: the import from `decision-record` is this work's, with `withStep` and without `withQuestion`, which `4d25d816` removed from `daemon.ts` and which no line of the merged file calls; `runListing` from `gate` is #472's. The import from `stage-records` takes this work's `RecordChange` and `reframeStage` and #472's `Lists`.
3. `Daemon#runBuild` and `Daemon#runFixPass`: each prompt is built as #472 builds it, `buildStage(place, standing, step, base, this.listing())` and `fixPassStage(place, standing, step, base, this.listing())`, and each stage's callback is this work's, which takes `left` and hands `{ ...place, left }` to `recordBuild` and `recordFixPass`.
4. `test/chain.test.ts`, the import from `stage-records`: #472's names with this work's `reframeStage` among them.
5. `test/screenshots.ts`, `VIEWS` and its docstring: #518's list and docstring, with this work's two phrases (the step and the heavy decision of the view `build`, and the form of the view `hand-over`), and `hand-over` after `issues-picked`.
6. `test/screenshots.test.ts`: the import from `renderer/view` takes `DIRECT_ROUTE_LINE` and `HAND_OVER_OPTION`. The wait of the view `inbox` is #518's, with the line of the work item made on "Direct, no records", and then this work's wait for the heavy decision and the step counted on the line of the work item whose build of phase 2 failed, with both phrases in its description.
7. `docs/design.md` and `docs/design.ko.md`: the row of a list of records, where both sides added sentences after the row's edge, holds this work's sentences on a decision's kind and weight and then #518's on a commit's marks. The paragraph of the screenshots' views and scene was merged sentence by sentence (`git merge-file` on the three versions split at each sentence and comma), and holds both sides' additions. `node scripts/documents-check.mjs` passed on the merged tree (executed).

### Where the works meet in meaning

- **#472's block reaches every crafter prompt this work builds, and needs no line of its own here.** #472's `frame/design.md` *Scope* item 4 has both prompts, `buildPrompt` and `fixPassPrompt`, name the heavy runs, and its rule says so of "a phase's build and a fix pass" (read). This work adds no crafter prompt: its new prompts are `foldPrompt`, the orchestrator's, and `reframePrompt`, the framer's. In `Daemon#runChain` the crafter's stages are still `runBuild` and `runFixPass`, and after a reframe the chain takes the same fix-pass step again, whose prompt `fixPassStage` builds with the block (read, `daemon.ts`, the branch of `gate === "reframe"`). The reframe's commit takes `reframeSubject`, which `stage-records.ts#stageRecorded` does not read as a building stage, so the block after a reframe reads the heavy runs since the newest build or fix pass. That holds: a reframe writes only `frame/` in the work item's directory, which no heavy command's input holds. Judged against #472's `frame/design.md` *Scope* item 4.
- **#513's rule holds.** `this.changing` is assigned in `Daemon#queueChange` alone (`grep -n 'this\.changing' src/daemon/daemon.ts`, executed), and #472's `Daemon#listing` refuses before and after its run where the daemon closed, and runs under `this.ending.signal`.
- **The count of the shots.** Each side added one view to the 35 that made 210 shots, and the merged case "names one file for each view in each appearance of each theme" still counted 210. Commit `95934b26` counts 216.
- **The shots this work keeps.** The inbox's preview now marks the commits its records name (#518), and the form of the view `hand-over` stands over that preview, so the 18 shots were taken again on the merged tree and committed at `02dc7ed0`; `gaps.md` *Not done* links them there. Three were opened and read against the shots of `ffb024f1` (read): `inbox` in Night watch dark, whose preview's commits carry "Round 1" and new hashes, and whose line of the work item whose build of phase 2 failed still reads "1 heavy, 1 step for you" and "1 new"; `build` in Night watch dark, which differs only in the temporary folder's name; `hand-over` in Night watch dark, whose form is unchanged over the new preview. The other fifteen were not opened.

### The runs after the merge

Each from `apps/desktop`, at `95934b26` unless named (executed). The files of the layers `logic`, `process` and `pty` ran under `caffeinate -s -i` with `OWLERY_BACKGROUND=1`, the files of the layer `pty` taking the machine's turn themselves. The built-app files and the screenshot run ran after `pnpm run build`, under the machine's lock and `caffeinate -s -i`, with the lid open and a load average of 18 at the lock's start.

| Command | Result |
|---|---|
| `pnpm run typecheck`, at `ffbedbe0` | passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-command.test.ts` | 55 passed |
| `… test/view.test.ts` | 698 passed |
| `… test/themes.test.ts` | 17 passed |
| `… test/pr-check.test.ts` | 36 passed |
| `… test/daemon-inbox.test.ts` | 114 passed |
| `… test/chain.test.ts` | 207 passed |
| `… test/chain-handover.test.ts` | 27 passed |
| `… test/chain-judgments.test.ts` | 37 passed |
| `… test/chain-gate.test.ts` | 20 passed |
| `… test/chain-inspection.test.ts` | 21 passed |
| `… test/role-bundle.test.ts` | 36 passed |
| `… test/screenshots.test.ts` | 8 passed, 1 skipped |
| `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch> pnpm run screenshots` | 1 passed, 8 skipped; 216 shots |
| `node scripts/documents-check.mjs`, from the repository's top, at `ffbedbe0` | passed: 8 documents, each with its Korean twin |

The files of the layers but `app` started on the tree of `ffbedbe0`, and `95934b26`, which changed `test/screenshots.test.ts` alone, was made while they ran; none of them reads that file.

### What the merge made false in the frame

`frame/design.md` cites `apps/desktop/role-bundle/agents/crafter.md:104` to `:111` in the row of `orchestrator.md:117` of its evidence, and `crafter.md:108` to `:110` in its table of the sentences this work changes. #472 added thirteen lines above them, so the merged file holds that text at `:117` to `:124` and `:121` to `:123`. The frame's other line coordinates were not read against the merged tree. This crafter writes nothing under `frame/`, so the hand-back names them for the orchestrator. No sentence of `pr.md` is made false by the merge.
