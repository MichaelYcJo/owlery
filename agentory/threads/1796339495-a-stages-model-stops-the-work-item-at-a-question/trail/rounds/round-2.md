# Review round 2: 1796339495-a-stages-model-stops-the-work-item-at-a-question

```iadd
target: 03ec415d, fixes faed0c2a..03ec415d
```

The round read the range `faed0c2a..03ec415d` against `origin/release/v0.4.0` at `6cfd2936`, the merge base, in a clone of its own at `03ec415d`. The range holds the fix pass for round 1's finding 1 (`b4b408bf`, `3a19f012`), its close block, the fold of S18, S19, H4, H5 and the row of the view's models (`bf93827e`), and phase 4 (`62a61977`, records `cb90a8f5` and `03ec415d`), which closes #817. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` to `phase-4.md` and `trail/rounds/round-1.md` whole at the target, and #817's body with `gh issue view 817`.

Carried from round 1 as coordinates, not as verdicts: where the route is rewritten (`routing-declaration.ts#withRoute`, its two callers `chain/routing.ts#rerouted` and `chain/routing.ts#changedInView`), and round 1's probe of the reroute, written again here from its `## Probes` row. Every verdict below is this round's own.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a route the person chooses in place of the judged one now takes the applied models out of the `Models` row with their `applies:` lines, on both paths. `withRoute` calls `withoutAppliedModels` on the text it was given, before `withoutRouteBlocks` takes the block out (`apps/desktop/src/daemon/routing-declaration.ts:415`, `:451-458`). The batch's route answer reaches it through `rerouted` (`apps/desktop/src/daemon/daemon-route.ts:587-588`), and the view's change through `changedInView` (`apps/desktop/src/daemon/chain/routing.ts:252`). A search for `withRoute(`, `rerouted(` and `withoutRouteBlocks(` over `apps/desktop/src` listed no other path that takes the `route` block out, executed. Round 1's probe, written again at the target, gave after `rerouted(text, "whole", day)` no `applies:` line, no `Models` row and `routedModelsOf` null. The view's change gave the same. A row the person changed after the judgment (`round: haiku` against the line's `opus`), with a stage of the person's own (`inspection: fable`), kept both stages after the reroute, each with `applied: null`. Executed, `## Probes`.

The close's class, read against its `answer:`. The fix adds a step before the old removal and keeps `withoutRouteBlocks` as it was, so it replaces no mechanism, and the defect is no race. Of the seven mutants the close reports, two survivors are closed by the case "leaves the `Models` row as it stands ..." of `apps/desktop/test/chain-routing.test.ts`. The third, the dropped `isStageName` guard, is equivalent, as the close says. `models.choice.get` of a name that is no stage gives undefined, and the line's model is a string, so the filter's result does not change. Read. The new cases fail against the code at `bf93827e` on reading: each asserts a `Models` row without the applied stages, which the old `withRoute` left in place. The round did not run that revert.

The fix pass read S18 as taking a stage out of the row only where the row still holds the model its `applies:` line applied. The orchestrator judged this no fold (`frame/plan.md` *Judgments of the run*, its last row). H4 says "each stage an `applies:` line named". Its reader is the build of this work item, which ends with this diff. The text that outlives the frame is the `## Rule changes` sentence of `docs/iadd.md` *The record blocks*, which the settle writes: "the models they applied out of the routing's `Models` row". That sentence agrees with the build, and so do S12 and S18's "a model the person's own answer wrote stays". So no later reader acts on H4's broader words, and the round opens no finding on them. Read.

The round found one edge outside the finding's class. In a `route` block that holds a line the block does not take, `routeApplies` gives no line. A reroute then leaves the applied models in the row (`## Probes`, the fourth case). The view showed those models without grounds before the reroute too, and the daemon names such a block as refused, so the person's route changes nothing the person reads. It is no finding.

What matched, the fold of the frame and the documents: S18, S19, H4 and H5 at `bf93827e` say what the code at the target does. The row "The models of a work item's view" of `docs/design.md:477` and its edition `docs/design.ko.md:477` say that the fact names the person's own models alone after the person's route, and stands no more where none is left. The docstrings of `withRoute`, `rerouted`, `routeQuestion` and `RouteSubject.reroutingOf` say the same. The last bullet but one of `changelog.md` says it for a release note. Read. The S18 `pty` case of `apps/desktop/test/chain-handover-models.test.ts` launches the crafter, the proofer and the inspector on `haiku`, `opus` and `haiku` after the answer. Those models are the person's defaults inside their ranges and the person's answer, as S18 asks. Executed.

What matched, phase 4 against #817: #817's *Done when* allows "what the fix judges better" in place of a declared place. The phase takes that way. The case keeps the PNG bytes `capture()` returns and that `writeFileSync` writes (`apps/desktop/test/screenshots.test.ts:243-254`). It checks the size and the distinct hashes over those buffers, and reads no shot back. A failed write still throws at `writeFileSync`. `apps/desktop/test/reach-guard.ts` is unchanged in the range, so the guard still refuses an undeclared read by any other file, the second line of *Done when*. Read. The remaining `readFileSync` of the file (`apps/desktop/test/screenshots.test.ts:264`) reads `sample-gh.calls` in the app's own user data folder, outside the repository. The round's screenshot run on the default folder, in its own clone, where that folder stands under the clone's top as it does in a checkout, passed after its 76 shots, and the guard refused no read. Executed. The red run of the phase was not repeated. The read the old line made, `apps/desktop/screenshots/<the run's start>/<file>`, exists, stands under none of the guard's `EXCLUDED` roots and under no declared place, so `reachOf` names it (`apps/desktop/test/reach-guard.ts:43-53`). Read. The phase's reason for declaring no place holds: `.gitignore` names `apps/desktop/screenshots/` (`.gitignore:162-163`), so a fresh checkout holds no such folder. Read. No document under `docs/` or in the screenshot helpers said that the run reads its shots back. `git grep -n -i -e "read.* back" -e "the files it wrote" -e "files back"` over `docs`, the screenshot helpers, `own-repository.ts`, `suite-reads.mjs` and `.gitignore` printed no such sentence, executed. This search is a sample.

What matched, the shots: `night-watch-dark-app-settings.png` of the round's run draws, beside the committed file of the same name, the same rows, ranges, models and sentence. It differs in one short commit id of the scene's list ("Commit 94ee54d" against "Commit 23f2d95"), as `trail/phases/phase-4.md` says of the files it opened. Read.

What matched, the records a later step acts on: `gaps.md` `## Not verified` holds its two rows for the owner under #742, unchanged, and no row left the file in the range. Phase 4's *Verified by* cell gives the screenshot run, `test/reach-guard.test.ts`, `test/screenshot-command.test.ts` and the typecheck to the build, and `trail/phases/phase-4.md` labels each as executed. `routing.md`, *Scope*, the acceptance rows, *Data & interfaces*, `## Rule changes`, `## Removes`, *Phases*, *Overlap with the release* and *Operational impact* hold no sentence the target contradicts, apart from H4's words weighed above. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by five lines that build the range store and hand it to the subjects that read it. The range does not touch the file, and building and wiring the subjects is still its one subject.

One subject: `apps/desktop/src/renderer/index.html` grew by one style rule for the wider Settings dialog and one paragraph of the form. The range does not touch it, it is still the window's one page of markup and style, and it stands on the list of `EXCEPTIONS` in `scripts/file-sizes.mjs`.

One subject: `apps/desktop/test/role-bundle.test.ts` grew by three pins of the orchestrator's rewritten sentences, in the case that already pins that definition. The range does not touch it, and the file is still the cases of the role bundle's texts.

One subject: `apps/desktop/test/work-item-form.test.ts` grew by thirteen lines of S17's reads, in two cases that already pick the issues and choose the hand-over. The range does not touch it, and the file is still the built-app cases of the "New work item" form.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck, which no agent runs (contract rule 2). The round ran only the files named under `## Probes`, so the suite stays `unverified`. | the branch at `03ec415d` | the orchestrator, at its broad run |
| The built-app cases of S4, S15 and S17, which the range does not change; the round did not run them | `apps/desktop/test/terminal-basics.test.ts`, `apps/desktop/test/decisions-and-questions.test.ts`, `apps/desktop/test/work-item-form.test.ts` | the orchestrator, at its runs on the real path |
| A launch of each stage, and the orchestrator's judgment, on a real `claude` login | `frame/questions.md` Q1 | the owner, under #742 |
| Whether the pull request body closes #817. `routing.md` *Why this way* names #699 and #487 as the work item's issues and says the pull request closes both. The last row of `frame/plan.md` *Judgments of the run* and `changelog.md` name #817, and the work item has no `pr.md` yet | `agentory/threads/1796339495-a-stages-model-stops-the-work-item-at-a-question/routing.md` | the orchestrator, when it writes `pr.md` |
| The other fifteen committed shots. The round opened one beside the file of its run | `agentory/threads/1796339495-a-stages-model-stops-the-work-item-at-a-question/screenshots/` | the orchestrator, where its merge of the base touches the paths of `screenshots` in `Check inputs` |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_reroute_applies.test.ts`, in `apps/desktop` of the round's clone, through the heavy runner | exit 0, 4 cases. Batch answer: `applies` `[]`, no `Models` row, `routedModelsOf` null, against two applied models before. View's change: the same. A row the person changed after the judgment: `round: haiku` and `inspection: fable` stayed, each with `applied: null`, and `build`, which the line applied, left. A block with a line the block does not take: `routeApplies` gave none before the reroute, and both models stayed after it with `applied: null` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-routing.test.ts test/routing-declaration.test.ts test/chain-route-change.test.ts test/chain-handover-models.test.ts test/view-facts.test.ts test/reach-guard.test.ts test/screenshot-command.test.ts`, in `apps/desktop` of the clone, through the heavy runner | exit 0, 7 files passed, 253 cases passed |
| `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run screenshots`, at the clone's top, through the heavy runner, on the default folder | exit 0: "76 screenshots in .../apps/desktop/screenshots/20261204T022813Z", 1 file and 1 case passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0`, in the branch's worktree | named `apps/desktop/src/daemon/daemon.ts` (846 lines, 841 at the base), `apps/desktop/src/renderer/index.html` (1401, 1396), `apps/desktop/test/role-bundle.test.ts` (871, 868) and `apps/desktop/test/work-item-form.test.ts` (813, 800) |
