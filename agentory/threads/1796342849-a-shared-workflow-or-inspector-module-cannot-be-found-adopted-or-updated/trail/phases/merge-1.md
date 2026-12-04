# Merge 1: 1796342849-a-shared-workflow-or-inspector-module-cannot-be-found-adopted-or-updated

The release branch was merged into this work item's branch at `3fecb41e`, to take #349, #768, #352 and #700 items 1 and 4. The branch stood at `cbada030`, where the fix pass had closed round 1's five findings. The release branch's head was `e06ab5cf` when it was fetched on 2026-12-05. Its last merge into this branch was `592612d1`.

## What conflicted, and how each hunk was resolved

`git show --remerge-diff --format= --name-only 3fecb41e` prints the ten paths below, and no other. Seven conflicted. The other three gained no conflict and were edited in the merge, because the base changed what they call.

| Path | Hunk | Resolution, and why |
|---|---|---|
| `apps/desktop/src/daemon/inspector-repository.ts` | The return of `repositoryModuleOf`. This branch wrapped the module's JSON in `withoutSource`; the base gave the function and `moduleForm` the argument `skeleton` (#349). | Both: `moduleForm(at, withoutSource(at, heldJson(at, file)), ..., true, skeleton)`. A copy's `source` is read and refused before the form is, as this branch's docstring states, and the form is read for the skeleton the caller names. Git merged the imports and the signature. |
| `apps/desktop/test/screenshots.ts` | `VIEWS` and its docstring. This branch added `adoptions`, `adoptions-plan` and `adoptions-listed` after `check-move`; the base added `inspection-alone` after `inspection-only` (#349) and `records` before `check-move` (#352). | The base's list, with this branch's three views last. The docstring is the base's; its sentence on the move's dialog loses "and last", and this branch's sentence on the shared workflows' dialog follows it with "and last". A script under the scratch directory first checked that this branch's docstring differs from the merge base's only in that tail. |
| `apps/desktop/test/screenshot-command.test.ts` | The count of shots. This branch held 246 and its last shot `desk-light-adoptions-listed.png`; the base held 240 and `desk-light-check-move.png`. | 43 views in each of 6 appearances of the three themes: 258 shots, the last `desk-light-adoptions-listed.png`. Git merged each side's names into the list of Night watch's shots. |
| `apps/desktop/test/screenshots-scene.ts` | The imports. This branch imported `mkdirSync` and `copyText`; the base imported `chainStoppedSays`, `skeletonRefusesSays` and `SKELETONS`. | Every import of both sides. |
| `apps/desktop/test/screenshots-views.ts` | Three hunks: the `node:fs`, `node:path` and `vitest` imports, the imports from the scene, and the helpers after `CHECK_BUTTON`. This branch added `openShared`, `sharedFolder` and `closeShared`; the base added `CONFIG`, `ACCEPTED`, `ACCEPTED_LINE` and `writeAccepted` (#352). | Every import of both sides. The base's helpers stand after `CHECK_BUTTON`, then this branch's. Git merged the views and their leaves. |
| `docs/design.md` | The list of the screenshot views in *A pull request that changes the window carries its screenshots*. This branch added the three views of the shared workflows' dialog after the move's dialog; the base rewrote the move's dialog as "under such a list" and put the records dialog before it (#352). | The base's sentence, with this branch's three views after the move's dialog and the list's "and" moved before the last of them. |
| `docs/design.ko.md` | The same list, in Korean. | The same order as the English edition. |
| `apps/desktop/src/daemon/adoption.ts` | Not conflicted. `readOf` called `repositoryModuleOf` with three arguments, and `tsc` refused it (TS2554) once the base added `skeleton`. | A module listed alone is read with `OWL_CHAIN_SKELETON`, which the base's `protocol-skeletons.ts` names as the skeleton a work item runs where no workflow was read. The listing reads a workflow with its own skeleton through `repositoryWorkflowOf`, as before. A docstring sentence above `readOf` states the choice. |
| `apps/desktop/test/copy-source.test.ts` | Not conflicted. Three `repositoryModuleOf` calls, refused by `tsc` (TS2554). | Each passes `OWL_CHAIN_SKELETON`, imported as `SKELETON` as `inspector-repository.test.ts` imports it on the base. |
| `apps/desktop/test/adoption.test.ts` | Not conflicted. The case of row 1 pinned the loader's refusal of an unknown skeleton, "the one skeleton of this version is rounds-then-inspection". The base's loader names both skeletons, and the case failed in the first run below. | The base's sentence, "the skeletons of this version are rounds-then-inspection and inspection-alone". The sentence is the loader's (`workflow.ts`), and the listing shows it as the loader writes it, as acceptance row 1 asks. |

## Where both sides decide one thing

- **The skeleton a module is read under.** The base reads a module for the skeleton of the workflow that names it. This branch's listing also reads a module alone, which no workflow names. `moduleForm` passes the skeleton to `stageAt`, which uses it only in the refusal of `stage.role`, and `INSPECTION_PAIR` is the pair every skeleton ends in. So the choice changes no module's reading, and only the sentence of that one refusal names `rounds-then-inspection`.
- **A copy's `source` and the base's readers.** `withoutSource` stays the one reader of a copy's `source` for a module, and the base's `moduleForm` reads what it leaves. The workflow reader was not in conflict, and the merge left it as this branch wrote it.
- **The scene's commits.** The base's views `records` and `check-move` commit `agentory/config.json` and take the commit back at their leave. This branch's `openShared` commits the copy where `HEAD`'s subject is not the copy's, and the leave of `adoptions-listed` takes it back. The base's views draw before this branch's, so each view starts on the branch as the scene made it.

## What a frame sentence says that the base changed

- `frame/plan.md` *Overlap with the release*, the row on #349, says "this frame adds it in `apps/desktop/src/daemon/copy-source.ts`, read by the repository readers, so the two meet in no file of code". The two now meet in `apps/desktop/src/daemon/inspector-repository.ts`, the conflict above, and in `apps/desktop/src/daemon/adoption.ts`, the signature above. The resolution changed no behaviour of this work, so the build went on. The row is the frame's to amend, and this record does not amend it.
- The rows on #768 and #352 hold at the merge. The dialog lists a module's checks by `check.name` from #348's reader, which #768's `checksForm` gives. #352's list stands in `agentory/config.json`, which this work does not touch.

## Runs

- `pnpm run typecheck` in `apps/desktop`: executed. On the first resolution it refused `src/daemon/adoption.ts` and `test/copy-source.test.ts` (TS2554, three arguments where four are expected). After the edits above, before `3fecb41e` was committed, it exited 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the ten paths of the remerge diff: executed. It named 91 test files.
- Those 91 files, through `OWLERY_BACKGROUND=1 sh <scratch>/heavy.sh node scripts/test-in-electron.mjs ...` in `apps/desktop`, on the merged tree before `adoption.test.ts` was edited: executed, exit 1. 88 files passed, 2 were skipped and 1 failed (1457 cases passed, 7 were skipped and 1 failed). The failure is the case of row 1 that the edit above corrects.
- `test/adoption.test.ts` alone on the tree of `3fecb41e`: executed, 14 passed.
- The screenshot run, `OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch>/shots OWLERY_BACKGROUND=1 sh <scratch>/heavy.sh pnpm run screenshots` in `apps/desktop` on the tree of `3fecb41e`: executed, exit 0, 258 shots. Every theme was taken because the shots this work commits under `screenshots/` stand in all three. The merge changes paths the `screenshots` entry of `Check inputs` selects, and this work commits 18 shots, so the run is owed.
  - No committed shot matches its new one byte for byte. Each shot names the scene's source by a new folder under `/tmp` and the source's commits by new ids, so no two runs match.
  - I opened the pairs of `night-watch-dark-adoptions.png`, `night-watch-dark-adoptions-plan.png` and `night-watch-dark-adoptions-listed.png`. In each pair the dialog draws the same parts, words, forms and positions. The differences are the source's folder name and commit ids, and the window behind the dialog: the base's scene holds one more work item (#349's `inspection-alone`), so the inbox counts 18 and lists one line more.
  - No dialog changed, so no shot was retaken. The other 15 pairs were not opened. They are drawn by the same views and code in the other themes and appearances.
- The broad gate: unverified. It is the orchestrator's to run (contract rule 2).

## What a review round should read

- The ten paths of the remerge diff above, and `readOf` in `apps/desktop/src/daemon/adoption.ts` most closely, since its choice of skeleton is the one the base's change asked for and neither side wrote.
- The list of views in `docs/design.md` and `docs/design.ko.md`, against `VIEWS` in `apps/desktop/test/screenshots.ts`.
