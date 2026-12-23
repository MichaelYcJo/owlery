# Inspection: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

## Claims re-run

Each mutation ran in a clone at the audited commit with `agentic mutate --cwd apps/desktop --tests "node scripts/test-in-electron.mjs <file> --bail=1"`, and `agentic mutate` ran the cases against the unbroken file where it was given more than one break.

| Claim | Source | Command | Result |
|---|---|---|---|
| The refusal's fields on a file that cannot be read or holds no JSON were seen red | `trail/phases/phase-1.md:37` | `agentic red --from 485d04b88 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/inspector-repository.test.ts test/workflow-choice.test.ts test/workflow.test.ts" apps/desktop/src/daemon/workflow.ts` | holds: exit 1 with the file of `485d04b88`, in the case of a file that cannot be read or holds no JSON, and exit 0 at HEAD |
| The close waits for a reading, no answer is sent after it, and an unreadable head is said | `trail/phases/phase-1.md:96` | three breaks of `src/daemon/daemon-workflow-drafts.ts` against `test/daemon-workflow-drafts.test.ts` | holds: 3 red, 0 survived |
| The refusal of a file named `owl-chain`, the refusal's file and key, and the commit the choices are read from are held | `trail/phases/phase-1.md:82`, `trail/phases/phase-3.md:110` | three breaks of `src/daemon/workflow-draft.ts` against `test/workflow-draft.test.ts` | holds: 3 red, 0 survived |
| The marked line of a refused module, a refusal of an older text, the repository of the other work items and a file that takes no save are held | `trail/phases/phase-2.md:55`, `trail/phases/phase-4.md:45` | four breaks of `src/renderer/view/workflow-edit.ts` against `test/view-workflow-edit.test.ts` | holds: 4 red, 0 survived |
| The workflow's names are held where the loaders refuse the file and where the daemon has no role bundle | `trail/phases/phase-4.md:59`, `trail/rounds/round-1.md` finding 4 | two breaks of `src/daemon/inspection-state.ts` against `test/inspection-state.test.ts -t H6` | holds: 2 red, 0 survived |
| A draw is kept while a menu stands open | `trail/phases/phase-3.md:63` | `if (!open()) runKept();` always running, in `src/renderer/press.ts`, against `test/press.test.ts` | holds: red at the first case of `holdMenus` |
| The marked line is brought in sight at the first reading | `trail/phases/phase-4.md:73` | `revealMark(current)` removed from `src/renderer/workflow-edit.ts`, against `test/workflow-edit.test.ts` in the built app | holds: red at the wait for the marked line in sight |
| An answer to a read of the file waits for an open menu | `trail/phases/phase-3.md:98` | `fileDraws.draw` removed around `takeRead` in `src/renderer/files-view.ts`, against `test/workflow-edit.test.ts` | holds: red, the open menu closed |
| A choice is one step of the undo | `trail/phases/phase-3.md:120` | `isolateHistory.of("full")` removed from `src/renderer/diff-editor.ts`, against `test/workflow-edit.test.ts` | holds: red at the menu of the build's model after an undo |
| The sentence of the editor not yet built is gone | `frame/design.md` *Removes* | `git grep -n "#350" -- docs`, and a search of `docs/` for the editor, a sample | holds: neither edition of `docs/aicd.md` states it, and the roadmap's sentences state a plan and a history |
| The line a refusal is about is marked wherever the loaders refuse | `changelog.md:5` | a probe over a daemon of the audited commit: `draftReading` and `refusedLine` over the drafts `{ not json`, an empty text and `[]` | does not hold: each is refused and no line is marked |
| A refusal that names no key is said in the head alone | `docs/product.md:175` | the same probe: a workflow that names a module whose committed file holds no JSON | does not hold: the refusal carries a null `key`, and the line of `inspector` is marked |
| The sentence is the one a stage would stop with were the text committed | `docs/product.md:175` | the same probe: a module with the role `proofer`, named by a workflow of the skeleton `inspection-alone`, read as a draft and by `workItemWorkflow` at the commit | does not hold: the draft's sentence names the skeleton `rounds-then-inspection`, the stage's `inspection-alone` |
| The daemon answers with an `error` for a path a read of the file sets no `draft` for | `apps/desktop/src/shared/protocol.ts:268` | the same probe: `readWorktreeFile` and `readWorkflowDraft` of `agentory/workflows/fresh.json`, which the worktree does not hold | does not hold: the read gives `draft` null, and the draft is answered with a `workflowDraft` |
| `lineOfKey` gives null for a text that is no JSON | `apps/desktop/src/renderer/view/json-places.ts:102` | the same probe: `lineOfKey('{\n"a": nope', "a")` | does not hold: it gives 2 |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A work item's view opens a workflow file and an inspector module in an editor of the window, on #180's file view | `apps/desktop/src/renderer/files-view.ts`, `apps/desktop/src/renderer/work-item-view.ts`, and the shot of the view `workflow-edit` | holds |
| The loader's refusals show in place, at the key they name, before the file is saved | `apps/desktop/src/daemon/workflow-draft.ts`, `apps/desktop/src/renderer/workflow-edit.ts`, `apps/desktop/src/renderer/view/json-places.ts` | holds |
| A stage's provider and model, and the module a workflow names, are chosen from what the app knows, not typed | `workflow-draft.ts#draftChoices`, `apps/desktop/src/renderer/view/workflow-edit.ts#choicesShown` | holds |
| Saving a file commits it as a hand commit does, and the window says which work items it changes | the save of the Files tab, which the diff leaves as it was, and `view/workflow-edit.ts#savesSays` | holds |
| `docs/roadmap.md` row 4 names the editor | `docs/roadmap.md:24` | holds: the owner moved the issue to the row of the milestone `workflows: a person's own, and shared` on 2026-12-12, and that row names the editor |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `user-flow.md:14`, "The head says the refusal, and the line it is about is marked" | No line is marked for a text that holds no JSON, a refusal at the file's top or a file named `owl-chain` (`view/workflow-edit.ts#refusedLine`) |

```aicd
target: 45b89149d against 430d5f56f
Verdict: withheld reason: sentences of the diff are wider than the code at HEAD. (1) changelog.md:5 says the line a refusal is about is marked, and none is for a text that holds no JSON, a refusal at the file's top or a file named owl-chain; docs/design.md:532 and docs/design.ko.md:532 say the same of the key's line. (2) docs/product.md:175 and docs/product.ko.md:175 say a refusal that names no key is said in the head alone, and a named module that holds no JSON has the draft's `inspector` line marked. (3) docs/product.md:175, docs/product.ko.md:175, changelog.md:5, apps/desktop/src/daemon/workflow-draft.ts:8 and apps/desktop/src/shared/protocol-workflow-draft.ts:31 say the sentence is the one a stage would stop with, and for a module's refused role under the skeleton inspection-alone it names another skeleton. (4) apps/desktop/src/shared/protocol.ts:268 says a path a read of the file sets no `draft` for is answered with an error, and one whose file is absent is answered with a reading. (5) apps/desktop/src/renderer/view/json-places.ts:102 says lineOfKey gives null for a text that is no JSON, and it gives a line
```
