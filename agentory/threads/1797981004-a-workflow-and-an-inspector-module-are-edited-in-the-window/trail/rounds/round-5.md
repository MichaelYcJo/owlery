# Review round 5: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

```aicd
target: 33921a3c6, fixes 2d097c56c..33921a3c6
```

## Findings

## Confirmations

```aicd
confirms: round-4#1
```

What holds: the five comments name the addition, in the finding's text. Each is true of the code at the target: `WorktreeFileRead` holds `draft`, `routeAt` gives the skeleton and the workflow, `Daemon.close` awaits the reads of `DiffsSubject` and the readings of `WorkflowDraftsSubject`, and `readWorktreeFile` names the file through `draftNamed`.

```aicd
confirms: round-4#2
```

What holds: the case makes its choice once the page reported the change of the drawing, and the wait after the choice carries the comment the rule asks for. The text is the one round 4 ran, where 19 of 19 cases passed and the case failed on a choice that writes into a text holding no JSON.

What matched: the resolution of the merge of #141. The import line of `apps/desktop/test/screenshots-app.ts` holds the names this work added, `REFUSED_FILE` and `refusedWorkflowText`, the one #141 added, `FINISHED_GUESSES`, and every name of the merge base. In the other files both sides changed, the merge brought in the lines of #141 unaltered, and none is a change both had made the same way.

What matched: where #141 and this work could meet in meaning.

- `daemon.ts`: #141 has the close wait for the ledger's entry of each run, and this work for the readings of a draft. The comment of `close` names both, and neither waits on the other.
- `protocol.ts`: #141 adds no message. Its fields stand in `protocol-ledger.ts` and `protocol-chain.ts`, which this work does not change.
- The inspection sheet: #141 changes its costs and their sentences. This work changes no part of the sheet, and adds no list or comment on it.
- `docs/design.md`, `docs/product.md` and `docs/architecture.md`: #141's sentences are of costs and of a stopped stage, in rows and rules this work leaves as they were.
- The screenshot scene: the guessed cost stands on the finished work item, and the refused workflow file on another one, so neither changes the other's shot.
- A guessed cost is one of a model with no known price. The menus of this work offer the models a stage of a repository's own workflow may name, and #141 changes neither that list nor how a workflow is read.

One subject: `apps/desktop/src/renderer/index.html` this work's part of it is unchanged since round 4, and it holds the page's markup and style with no logic.

The two lines of `case-candidates.mjs`, `EditView` and `VIEWS`, are those of the earlier rounds. They name no case, and both stand.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The two shots of the screenshot run under way, against the committed ones | `screenshots/` | the orchestrator |
| The whole suite and the lint at the target. The orchestrator reports that the typecheck and the files `screenshot-command`, `citations` and `daemon-diffs` passed, and this round ran no test file. | `gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| A script that compares the names of the import line in `apps/desktop/test/screenshots-app.ts` at the merge base, at both sides and at the merge | The merge holds the union. |
| A comparison of what #141 changed from the merge base with what the merge changed from this branch, over the other files both changed | The same lines in each file. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Named `apps/desktop/src/renderer/index.html` alone, 2142 lines from 2122. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Printed `EditView` and `VIEWS`. |
