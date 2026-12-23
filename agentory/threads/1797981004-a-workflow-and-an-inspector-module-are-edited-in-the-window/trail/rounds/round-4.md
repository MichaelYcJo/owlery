# Review round 4: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

```aicd
target: 2d097c56c, fixes e3a3d3d7d..2d097c56c
```

## Findings

### 1. Five comments list what this work added to and leave the addition out

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol.ts:18`, `apps/desktop/src/shared/protocol.ts:240`, `apps/desktop/src/daemon/daemon.ts:180`, `apps/desktop/src/daemon/daemon.ts:347`, `apps/desktop/src/daemon/file-reads.ts:5`
evidence: read each comment against the code it describes: `protocol.ts` imports `./protocol-workflow-draft`, `WorktreeFileRead` holds `draft`, `daemon-reads.ts:294` stores `workflow`, and `Daemon.close` awaits `draftsRead`
```

- `protocol.ts:18`: the head lists the module each subject of the messages stands in, and names no `protocol-workflow-draft.ts`.
- `protocol.ts:240`: the comment of `readWorktreeFile` says what the answer's `edit` holds, and nothing of its `draft`, the field a client needs before it sends a `readWorkflowDraft`.
- `daemon.ts:180`: the comment of what was last read of each branch names what `routeAt` gives, and leaves out the workflow. The skeleton was missing before this work.
- `daemon.ts:347`: the comment of `close` lists the reads whose git it waits for, and leaves out the readings of a draft. The reads of a Changes tab were missing before this work.
- `file-reads.ts:5`: the head says that the read of a file says what it says of editing it, and not that it names a workflow file or an inspector module file.

The list was made from what the diff adds, the pair of messages, the field `draft`, the field `workflow` in a branch's reading and in a work item, the subject with its close, the facts of a view, the head's parts and the run's view, and a search for each comment and document that names a neighbour of one. The heads of `files-view.ts`, `file-edit.ts`, `diff-editor.ts`, `press.ts` and `daemon-wiring-changes.ts`, the comment of `viewFacts`, `WORK_ITEM_FIELDS`, the views' lists in `docs/design.md` and in `apps/desktop/test/screenshots.ts`, and the entry `screenshots` of `Check inputs` hold the addition. A list that names no neighbour searched for would not be in it.

In `protocol.ts`, after `protocol-unsaved-edits.ts`:

```ts
// `protocol-unsaved-edits.ts`; the reading of a workflow file's or an inspector module file's draft in
// `protocol-workflow-draft.ts`; the machine in `protocol-machine.ts`; a
```

In the comment of `readWorktreeFile`, after the sentence on `edit`:

```ts
The answer's `draft` names the workflow file or the inspector module file the path is, whose text a `readWorkflowDraft` may ask the reading of (`protocol-files.ts#WorktreeFileRead`), null for every other path and where `text` is null.
```

In `daemon.ts:180`, in place of "the route and who plans and who builds read there (`inspection-state.ts#routeAt`)":

```ts
the route, who plans and who builds, the skeleton and the workflow with its inspector module read there (`inspection-state.ts#routeAt`)
```

In the comment of `close`, after the reads of a ledger's export:

```ts
   * of a ledger's export (`daemon-ledger-export.ts#LedgerExportSubject`), the
   * reads of a Changes tab and of a Files tab (`daemon-diffs.ts#DiffsSubject`),
   * the readings of a draft (`daemon-workflow-drafts.ts#WorkflowDraftsSubject`), and
```

In `file-reads.ts`:

```ts
// with whether it differs from the file a side holds there, what the read
// says of editing it and which workflow file or inspector module file it is
// (`readWorktreeFile`, `hand-save.ts#editOf`, `workflow-draft.ts#draftNamed`). Each read runs when asked, in the worktree, kept
```

```aicd
verdict: fixed 77a0334f5
answer: the five comments name the addition, in the text the finding gives.
```

### 2. A case waits a fixed 20 ms for the drawing to take what was typed, and neither of its two fixed waits says why

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/workflow-edit.test.ts:511`
evidence: read against `docs/testing.md:90`, the rule on fixed waits as #1479 left it; executed the text below in a clone at the target, `node scripts/test-in-electron.mjs test/workflow-edit.test.ts`: 19 of 19 passed
```

The rule says that a wait which gives something time to come, because the case's next act needs it, stands for a state, and that a wait which measures time on purpose says why in a comment that opens with those words. The case of S20 types a quote, waits 20 ms and then makes a choice in a menu. That wait gives the drawing time to take the quote. If the choice came first, it would be read against the text before the quote and would be written. The second wait of 20 ms, after the choice, is of the kind the rule allows, since nothing must be written, but no comment says so. The other fixed waits this work adds hold a time in which something must not come, and carry the comment.

```ts
    // A menu stands on through the pause in the typing, and a choice in it writes nothing into a text that by then holds no JSON. The choice is made as soon as the drawing took what was typed, which it reads from the same change of the page.
    const text = `document.querySelector("${CONTENT}").textContent`;
    // A wait that measures time on purpose: a choice that wrote would show in the text at once, and nothing else says that it wrote nothing.
    const [typed, chosen] = await app.evaluate<[string, string]>(`(async () => { const taken = new Promise((done) => new MutationObserver((_changes, seen) => { seen.disconnect(); done(); }).observe(document.querySelector("${CONTENT}"), { childList: true, characterData: true, subtree: true })); document.execCommand("insertText", false, '"'); await taken; const typed = ${text}; const menu = document.querySelector(${JSON.stringify(BUILD_MODEL)}); menu.value = "fable"; menu.dispatchEvent(new Event("change")); await new Promise((done) => setTimeout(done, 20)); return [typed, ${text}]; })()`);
```

The page calls its observers in the order they were made, so the drawing's own has read the change when this one is called. The file then stands at 800 lines, which is its guide and not past it.

```aicd
verdict: fixed 77a0334f5
answer: the case waits for the change of the drawing, and the other wait says why it measures time; 19 of 19 cases pass.
```

## Confirmations

```aicd
confirms: round-3#1
```

What holds: the four numbers of `apps/desktop/test/screenshot-command.test.ts` count both views, and the merge of #1209 kept them. The file passed at the target. The files both works changed were compared line by line in round 3, and this was the one place where both had made the same change.

What matched: the fixes of the first broad gate. The answer of an ordinary file's read holds `draft: null`, as `file-reads.ts` gives it, and the check's comment names `apps/desktop/src/shared/protocol-workflow-draft.ts#OWL_CHAIN`, where the name now stands. No other text cites the old place as its home.

What matched: the merges of the base. The last one's resolution keeps in the head comment and in the imports of `screenshot-command.test.ts` what each side added. The merge of the settle needed no resolution.

What matched: the view `workflow-edit` under #1209's rules. It waits for the loader's sentence of the refused model with no reading under way, for the file's path and for the marked line, and the menus and the sentence of what a save changes are drawn with them. It changes nothing in git and waits for no fixed time. The run takes its shot through `takenAtRest`, and its case's limit follows the shots, so the view changes no limit.

What matched: the documents and the changelog of this work in the merged tree. The section on the refused workflow file in `docs/design.md` and the new ones on the run's cases and on the view at rest say nothing against each other. `docs/product.md`, `docs/aicd.md` and `changelog.md` speak of nothing the merges changed.

One subject: `apps/desktop/src/renderer/index.html` this work's part of it is unchanged since round 3, and it holds the page's markup and style with no logic.

The two lines of `case-candidates.mjs`, `EditView` and `VIEWS`, are those of the earlier rounds. They name no case, and both stand.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the two committed shots are taken again. They show the system's scrollbars in the sidebar, the file and the right column, and since #1209 the run draws none (`docs/design.md`, the paragraph on a view at rest). Nothing this work draws differs by it. `screenshots-app.ts` changes again with the merge of #141, so one run after it can serve both. | `screenshots/night-watch-dark-workflow-edit.png`, `screenshots/night-watch-light-workflow-edit.png` | the orchestrator |
| The whole suite, the lint and the typecheck at the target. The orchestrator reports that the typecheck passed, and this round did not run it. | `gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/screenshot-command.test.ts test/citations.test.ts` in `apps/desktop`, at the target | Both files passed. |
| `node scripts/test-in-electron.mjs test/workflow-edit.test.ts` in a clone at the target, with the text of finding 2 | 19 of 19 cases passed. |
| `agentic mutate apps/desktop/src/renderer/workflow-edit.ts`, over the text of finding 2: a choice writes over the first character where the text holds no JSON, against `test/workflow-edit.test.ts --bail=1` | Red: "writes a choice into an unsaved text as one step of its own", at the comparison after the choice. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Named `apps/desktop/src/renderer/index.html` alone, 2142 lines from 2122. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Printed `EditView` and `VIEWS`. |
