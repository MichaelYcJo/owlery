# Phase 1: 1797573800-merge-offered-on-a-head-github-does-not-hold

## What this phase found

The frame held for this phase. Each coordinate of `frame/design.md` G1 to G4, G6 and G8 read as the frame states it at the commit the frame names, and the work built to H1 and H2 as stated. Nothing of `frame/plan.md` *Alternatives considered* or of `frame/design.md` *Data & interfaces* needed to be kept otherwise.

Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*, judged against `frame/design.md` S1 and `docs/design.md` *Components and their states*, read by the proofer of the round that reads this phase:

- The function that gives S1's sentence is `branchNotPushedSays(branchHead, github)` in `apps/desktop/src/shared/merge-offer.ts`. Its sentence names the branch's head first and GitHub's head second, each by its first seven characters, says that GitHub's head is as Owlery last read it, and ends "Push the branch, or bring GitHub's head into it." Phase 2 asserts the hotfix sentence alone and does not read this name.
- The search of *Scope* item 4 for further statements of what the merge offers outside the policy root was `git grep -n -i -E "stays pressable|stand[s]? pressable|mergeOffer|merge offer|offers .?Merge|compare[s]? GitHub's head" -- . ':!agentory/threads' ':!apps/desktop/test'`, a sample. Beyond the four statements the frame names, the head comment and the docstring of `mergeOffer`, the docstring of `MergeOffer` and the head comment and `mergeShown` docstring of `apps/desktop/src/renderer/view/merge-pull-request.ts`, the comments of `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/renderer/merge-pull-request.ts` hold as they stand, and the paragraph of `docs/design.md` on the screenshot run's finished work item says nothing of the merge's offer. The docstring of `workItemOf` in `apps/desktop/src/daemon/daemon-work-items.ts` lists what a work item carries only with a reading of its branch, and gained `branchHead` there.

Gaps of the frame filled, judged against `frame/design.md` H1 and S8 and read by the proofer of the round that reads this phase:

- The frame's *Scope* item 3 names the offer's, the view's and the lists' cases and the built-app case of the way back. Four existing daemon cases name every field of the work item the daemon sends, and each failed on the new field: `apps/desktop/test/daemon-creation-panes.test.ts` (the created work item, the list of fields the look keeps and does not keep, and the work item after a restart), `apps/desktop/test/daemon-inbox.test.ts` (the look's `asLooked`), `apps/desktop/test/daemon-reads-branches-pane.test.ts` and `apps/desktop/test/daemon-reads-branches.test.ts` (the work item whose branch is gone), with `WORK_ITEM_FIELDS` of `apps/desktop/test/daemon-run.ts`. Each now names `branchHead`, and the look's cases assert that the look keeps none (G14).
- The built-app case of the way back (G8) could not press the disabled button: the app's click refuses a disabled element ("the click of #pull-request-act was not sent in 30 s: it is disabled"). It asserts the button disabled with the sentence of S1, an empty refusal line under it, and no `gh pr merge` call. The press's refusal for this state stays held by `apps/desktop/test/daemon-merge-pull-request.test.ts`, as `frame/design.md` *Removes* says.

The mutation claims, over the units this phase adds: `mergeOffer`'s two arms and `branchNotPushedSays` in `apps/desktop/src/shared/merge-offer.ts`, and `branchHead` in `workItemOf` of `apps/desktop/src/daemon/daemon-work-items.ts`. Each is two lines: the command as typed from `apps/desktop`, then the last line it printed. `<scratch>` is the crafter's scratch directory. The first batch broke the cleared arm's guard, the hotfix arm's guard, the sentence's instruction, the two first-seven-characters cuts, and the order of the hotfix arm against the hotfix offer:

```
agentic mutate src/shared/merge-offer.ts --replace '    if (item.branchHead !== undefined && ' '    if (false && ' --replace 'if (item.hotfix != null && item.branchHead !== undefined &&' 'if (item.hotfix != null && false &&' --replace 'Push the branch, or bring' 'Wait, or bring' --replace 'branchHead.slice(0, 7)' 'branchHead' --replace 'github.slice(0, 7)' 'github' --replace 'item.branchHead !== pullRequest.head) return { is: "refused", why: branchNotPushedSays(item.branchHead, pullRequest.head) };\n  if (item.hotfix != null) return' 'item.branchHead === pullRequest.head) return { is: "refused", why: branchNotPushedSays(item.branchHead, pullRequest.head) };\n  if (item.hotfix != null) return' --tests "node scripts/test-in-electron.mjs test/merge-offer.test.ts test/view-merge-pull-request.test.ts" --out <scratch>/mutants-offer
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (20.7s)
```

The second batch broke the cleared arm's comparator and its order against the arm of a `head` that is not `pushed`:

```
agentic mutate src/shared/merge-offer.ts --replace '    if (item.branchHead !== undefined && item.branchHead !== pullRequest.head)' '    if (item.branchHead !== undefined && item.branchHead !== pullRequest.pushed)' --replace '    if (pullRequest.head !== pullRequest.pushed) return { is: "refused", why: bodyStaleSays(pullRequest.head) };' '    if (pullRequest.head !== pullRequest.pushed && item.branchHead === undefined) return { is: "refused", why: bodyStaleSays(pullRequest.head) };' --tests "node scripts/test-in-electron.mjs test/merge-offer.test.ts test/view-merge-pull-request.test.ts" --out <scratch>/mutants-offer2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

The seam between the daemon and the window is `branchHead` leaving `workItemOf`. It was broken under the case of the daemon's lists, which is red on the line of its own case (S8), and under the built-app case of the way back, which is red because the window never showed the disabled Merge with the sentence of the unpushed branch:

```
agentic mutate src/daemon/daemon-work-items.ts --replace 'inspection: read.inspection, branchHead: read.head,' 'inspection: read.inspection,' --timeout 1800 --tests "node scripts/test-in-electron.mjs test/daemon-reads-branches.test.ts -t S8" --out <scratch>/mutants-dw
red: the cases failed against the mutation (exit 1) (266.2s)
```

```
agentic mutate src/daemon/daemon-work-items.ts --replace 'inspection: read.inspection, branchHead: read.head,' 'inspection: read.inspection,' --timeout 1500 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merge-pull-request-way-back-view.test.ts" --out <scratch>/mutants-wb
red: the cases failed against the mutation (exit 1) (47.3s)
```

A case seen red against the old code of the offer: the two files of the offer and of the view's words with `apps/desktop/src/shared/merge-offer.ts` as `b275e5ce8`, the commit before the change, holds it. They fail at the import of `branchNotPushedSays`, so the batches above are what show each arm red:

```
agentic red --from b275e5ce8 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/merge-offer.test.ts test/view-merge-pull-request.test.ts" apps/desktop/src/shared/merge-offer.ts
agentic red: red (exit 1 with the paths as b275e5ce8 holds them, exit 0 at HEAD c7d34ae0b; 0 of 1 paths did not stand at b275e5ce8, and 0 files of HEAD's were taken out; 3.3s)
```

The suite, run from `apps/desktop` with `node scripts/test-in-electron.mjs`. `node apps/desktop/scripts/tests-reading.mjs` printed 195 test files for the files this phase changed in `apps/desktop/src` and `apps/desktop/test`. The 135 of the layers `logic`, `process`, `daemon` and `pty` ran in one command: `daemon-creation-panes`, `daemon-inbox` and `daemon-reads-branches-pane` failed on the new field, which the gap above fixed, and those three passed on a second run. The 60 of the layer `app` ran in `OWLERY_BACKGROUND=1 pnpm run test:app`, where `merge-pull-request-way-back-view.test.ts` failed at its click of the disabled button, which the gap above fixed, and the other 59 passed. That file then passed alone, at full speed and under `OWLERY_TEST_SLOW=1`, and no later run of `test:app` repeated the 59. `daemon-reads-branches`, `daemon-creation-panes`, `daemon-inbox` and `daemon-reads-branches-pane` passed once under `OWLERY_TEST_SLOW=1`.

The `Fast checks` key is absent from `agentory/config.json`, so no command of that key ran. `pnpm run typecheck` ran in `apps/desktop`, and `node scripts/documents-check.mjs` and the search of *Phases* row 1 ran from the top.

What the next phase needs: `apps/desktop/test/screenshots-views.ts`'s view `merge-hotfix` moves the branch's head and not GitHub's (`frame/design.md` G7, read and not run in this phase), so read against this phase's offer it stands disabled with the sentence of the unpushed branch until the daemon's next read of the pull request stores the stand-in's head. Phase 2's run of the screenshot run shows it.
