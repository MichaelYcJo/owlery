# Phase 2: 1797364915-lapsed-inspection-fix-and-new-one-as-one

## What this phase found

### The frame against the tree

Each statement phase 2 stands on was read against the tree at `27496625c`, and none is contradicted. `inspection-state.ts#workItemInspection`, `daemon-reads.ts#ReadsSubject.readBranch`, `inspection-sheet-records.ts#earlierOf`, `line-state.ts#lineState`, `view/line.ts#lineText`, `view/notifications.ts#lapseNotifications` and `#pullRequestNotifications`, and `view/summary.ts#inspectionSinceLook` stand as G1, G5 and G8 name them. Each `from:` of `## Rule changes` that phase 2 writes stood verbatim in `docs/product.md` and `docs/product.ko.md`.

The rows of the line's rule are numbered differently at this commit than at the commit the frame read. #71 added the row `wrote` as row 13, so the row W6 calls "row 14" (`check`) is row 15 at this commit, and the rows W7 calls "17 or 18" (`cleared` and `pull-request`) are rows 18 and 19. The build follows the rows by their names, `check`, `cleared` and `pull-request`, which is what the frame's numbers stood for at its commit. The frame dates those numbers to its commit, so this is no statement to fold.

`apps/desktop/src/daemon/daemon.ts` gains no line: it stands at 995 lines at this phase's last commit, and one comment line was changed in place to name the new reading (`daemon-reads.ts#ReadsSubject.cameBackOf`). `apps/desktop/src/daemon/daemon-pull-request.ts` is unchanged at 805 lines. `apps/desktop/test/screenshots-views.ts` grew from 862 to 865 lines, the import and the two spreads of the new view's file. The proofer reads that file against the notice of a grown file.

### Departures from the frame

None.

### Gaps of the frame filled

- **The author of a handed comment, which H4's `name` takes.** The batch's reader (`comment-batch.ts#readBatchRecord`) gives no author. The build adds `comment-batch.ts#handedAuthor`, which reads the login from the line `handedSays` writes, beside that writer, and adds no field to `BatchCommentRead`, whose shape the cases of #71 and phase 1 hold whole. The proofer reads this.
- **A close `deferred` in a batch.** H4's `close` has three values, and the reader of a batch takes a fourth, `deferred`, which no pass of a batch is asked to write (`comments-prompt.ts`). The build reads it as `rejected`, since the change was not made in the batch's pass, and says so on `CameBackEvent`. The proofer and phase 3's sheet read this.
- **A batch record the reader refuses a line of.** W5 says such a record gives no section. The build gives no section of the whole record where the reader refuses any line of it, and the log names the record, the commit it was read at and the first refusal (`came-back.ts#handedBetween`).
- **The words of the line, the notification and the summary.** The frame names what each says and words none of it. The line's second row is "Check records came back (and 1 more) · Proofer, round 2": the first event by its check's name ("Check" and the name) or its author ("lee's comment", "A deleted account's comment"), "came back", the count of the others, then the words of the row. The row words the build adds are "Between stages", "Inspection lapsed, the batch waits for its pass", "Checks running on the new head" and "Cleared again"; a stage and a stopped chain keep their own words after the dot. The notification says "Inspection cleared again after check records came back (and 1 more)". The summary's line of a way back that cleared again adds "Check records came back (and 1 more)." after the cleared commit and its rounds. Each stands in `apps/desktop/src/renderer/view/came-back.ts`, and the design's voice (`docs/design.md` *The voice of the window's words*) was the guide. A person reads them, and the round reads them.
- **When the end of a way back is no news.** W7 says the notification is raised where the earlier lists did not hold the end. What came back stays on a work item while its newest verdict is the one that cleared again, so a window or a daemon that starts would see every such end as new. The build raises it only where the earlier lists held the work item with a reading of its branch (`came-back.ts#wayBackEnds`), as `lapseNotifications` raises nothing for an inspection the window first holds lapsed. The pull request's own notification of a finish is replaced by this one for the same work item in the same lists, and its notifications of a failed check or of new writing stay beside it.
- **The way back's notification stands inside `pullRequestNotifications`.** It replaces that function's finish for the same change, so it is raised there and `renderer.ts` gains no line.
- **`writerOf` moved from `view/line.ts` to `view/came-back.ts`.** `view/came-back.ts` names a comment's author, and `view/line.ts` imports `view/came-back.ts`, so the function moved to keep the two modules out of a cycle of imports. Its body is unchanged. Its callers, `view/line.ts#wroteSays`, `view/notifications.ts#writingSays` and `view/pull-request-comments.ts`, import it from its new place, and `git grep -n "writerOf } from \"./line\""` prints nothing at this phase's last commit. The existing cases that read it through a line's second row and a notification of new writing, in `test/view-line-state.test.ts` and `test/view-pull-request-comments.test.ts`, ran at the new place in the runs below, and `test/view-came-back.test.ts` names it once.
- **The scene of the way back.** The design's `add` on *A pull request that changes the window carries its screenshots* says the run commits the batch "in one more work item's worktree". The build commits it in the view `way-back` alone, in the worktree of the work item cleared with no pull request ("Group the history by week"), and takes it back at the view's leave (`apps/desktop/test/screenshots-way-back.ts`), as the view `merge-lapsed` moves a head and puts it back. A batch committed for the whole run would move that line into the group of a lapsed inspection and raise the bell's count in every other shot. The second half of that `add`, the work item that cleared again and its sheet, is phase 3's. The file joined the `screenshots` entry of `Check inputs` in `agentory/config.json`, as *Scope* item 8 states.

### What the next phase needs

- `came-back.ts#handedBetween(worktree, place, from, to, at)` reads the handed sections of the batches `to` holds and `from` does not, read as `at` holds them. H5's way back of an earlier inspection is the batches its `wayBack` commits added, so phase 3 can call it with the commit before the way back's first commit and its last commit.
- `came-back.ts#cameBackAt` reads a cleared way back from the newest earlier verdict that cleared a commit the head holds, as `inspection-sheet-records.ts#earlierOf` reads a block's lapse.
- The view `way-back` is the line's alone. Phase 3's scene of a work item cleared again after what came back is still to build, and the second sentence of the design's screenshot paragraph, which phase 2 wrote whole, waits for it.
- `apps/desktop/test/screenshots-comments.ts`, which #71 added, is not in the `screenshots` entry of `Check inputs` in `agentory/config.json`. This build did not add it, so it left the entry as it stood for that file.

### Cases shown able to fail

The cases that hold code which stood before the phase were shown red against the commit before it, `27496625c`, each with `seen red`, the commands typed in `apps/desktop`. The first holds `notifications.ts#lapseNotifications` and `#pullRequestNotifications`, the second `summary.ts#inspectionSinceLook` and `#inspectionSaid`, the third `line.ts#lineText`, and the fourth the daemon's send of what came back (`daemon-reads.ts`, `daemon-work-items.ts#WorkItemsSubject.workItemOf`). The first run of the first command waited past its bound of 300 s for the machine's slots and gave no verdict; the second run is the one below.

```
agentic red --from 27496625c --tests "node scripts/test-in-electron.mjs test/view-notifications.test.ts -t 'way back'" src/renderer/view/notifications.ts
agentic red: red (exit 1 with the paths as 27496625c holds them, exit 0 at HEAD fd5719416; 0 of 1 paths did not stand at 27496625c, and 0 files of HEAD's were taken out; 1.7s)
```

```
agentic red --from 27496625c --tests "node scripts/test-in-electron.mjs test/view-summary.test.ts -t 'hand of what came back'" src/renderer/view/summary.ts
agentic red: red (exit 1 with the paths as 27496625c holds them, exit 0 at HEAD fd5719416; 0 of 1 paths did not stand at 27496625c, and 0 files of HEAD's were taken out; 15.4s)
```

```
agentic red --from 27496625c --tests "node scripts/test-in-electron.mjs test/view-line.test.ts -t 'way back'" src/renderer/view/line.ts
agentic red: red (exit 1 with the paths as 27496625c holds them, exit 0 at HEAD fd5719416; 0 of 1 paths did not stand at 27496625c, and 0 files of HEAD's were taken out; 1.9s)
```

```
agentic red --from 27496625c --tests "node scripts/test-in-electron.mjs test/daemon-reads-records.test.ts -t 'came back'" src/daemon/daemon-reads.ts src/daemon/daemon-work-items.ts
agentic red: red (exit 1 with the paths as 27496625c holds them, exit 0 at HEAD fd5719416; 0 of 2 paths did not stand at 27496625c, and 0 files of HEAD's were taken out; 119.0s)
```

The failing lines read the guard each case names: `expected 'lapsed' to be null` for the hand's lapse in the summary, the line's text without what came back, the lapse notification raised for the hand's lapse, and `expected undefined to be null` for the work item the daemon sent with no `cameBack`.

Each other new case holds a unit the phase adds, so each was shown red by a break of that unit, the commands typed at the repository's top. `<scratch>` is this phase's scratch folder.

The breaks of `apps/desktop/src/daemon/came-back.ts`, under `test/came-back.test.ts`. Five survived the first run: the newest earlier verdict read oldest first, an earlier verdict off the head's line, a lapse of a commit off the head's line, a cleared way back read past its cleared commit, and the batches in the order git lists them. The case "reads a cleared way back from the newest earlier verdict that cleared a commit the head holds" and a batch 10 in the first case were added at `1357a7fbe`, and the five breaks went red:

```
agentic mutate apps/desktop/src/daemon/came-back.ts --replace 'if (before.has(path)) continue;' '' --replace 'comment.close.verdict === "fixed" ? "fixed" : "rejected"' '"fixed"' --replace 'if (!comment.handed) return null;' '' --replace 'if (comment.check !== null) return { kind: "check"' 'if (comment.check === undefined) return { kind: "check"' --replace 'name: handedAuthor(comment.body)' 'name: null' --replace 'if (refused !== undefined) {' 'if (refused === null) {' --replace '(await fileAt(worktree, at, path)) ?? (await fileAt(worktree, to, path)) ?? ""' '(await fileAt(worktree, to, path)) ?? ""' --replace 'inspection.verdicts.slice(0, -1).filter' 'inspection.verdicts.filter' --replace 'for (const verdict of earlier.reverse()) {' 'for (const verdict of earlier) {' --replace 'if (commit !== null && (await holdsCommit(worktree, head, commit))) return commit;' 'if (commit !== null) return commit;' --replace 'if (commit === null || !(await holdsCommit(worktree, head, commit))) return null;' 'if (commit === null) return null;' --replace 'return events.length === 0 ? null : { events, cleared: null };' 'return { events, cleared: null };' --replace 'return events.length === 0 ? null : { events, cleared: commit };' 'return { events, cleared: commit };' --replace 'const events = await handedBetween(worktree, place, before, commit, head);' 'const events = await handedBetween(worktree, place, before, head, head);' --replace 'return numbered.sort((a, b) => a.batch - b.batch);' 'return numbered;' --replace 'if (inspection.state === "lapsed") {' 'if (inspection.state !== "cleared" && inspection.state !== "lapsed") {' --tests "node scripts/test-in-electron.mjs test/came-back.test.ts" --cwd apps/desktop --out <scratch>/mutants-came-back
agentic mutate: 16 mutants, 11 red, 5 SURVIVED, 0 with no verdict (93.0s)
agentic mutate apps/desktop/src/daemon/came-back.ts --replace 'for (const verdict of earlier.reverse()) {' 'for (const verdict of earlier) {' --replace 'if (commit !== null && (await holdsCommit(worktree, head, commit))) return commit;' 'if (commit !== null) return commit;' --replace 'if (commit === null || !(await holdsCommit(worktree, head, commit))) return null;' 'if (commit === null) return null;' --replace 'const events = await handedBetween(worktree, place, before, commit, head);' 'const events = await handedBetween(worktree, place, before, head, head);' --replace 'return numbered.sort((a, b) => a.batch - b.batch);' 'return numbered;' --tests "node scripts/test-in-electron.mjs test/came-back.test.ts" --cwd apps/desktop --out <scratch>/mutants-came-back-2
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (15.0s)
```

The breaks of `apps/desktop/src/daemon/comment-batch.ts#handedAuthor`, under `test/comment-batch.test.ts`. The reader that read only a section's first line survived, the case gained a comment on lines, whose author's line stands second, at `2fe0bcccf`, and the same break went red:

```
agentic mutate apps/desktop/src/daemon/comment-batch.ts --replace 'const HANDED_BY = /^Written on the pull request by (?:`([^`]+)`|a deleted account)[,\s]/mu;' 'const HANDED_BY = /^Written on the pull request by (?:`([^`]+)`|a deleted account)[,\s]/u;' --replace 'const HANDED_BY = /^Written on the pull request by (?:`([^`]+)`|a deleted account)[,\s]/mu;' 'const HANDED_BY = /Written on the pull request by `([^`]+)`/mu;' --replace 'return HANDED_BY.exec(body)?.[1] ?? null;' 'return HANDED_BY.exec(body)?.[0] ?? null;' --tests "node scripts/test-in-electron.mjs test/comment-batch.test.ts" --cwd apps/desktop --out <scratch>/mutants-comment-batch
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (2.8s)
agentic mutate apps/desktop/src/daemon/comment-batch.ts --replace 'const HANDED_BY = /^Written on the pull request by (?:`([^`]+)`|a deleted account)[,\s]/mu;' 'const HANDED_BY = /^Written on the pull request by (?:`([^`]+)`|a deleted account)[,\s]/u;' --tests "node scripts/test-in-electron.mjs test/comment-batch.test.ts" --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (1.4s)
```

The breaks of `apps/desktop/src/renderer/view/came-back.ts`, under the four files that read it. The test of what came back being absent in `handMadeLapse` survived: `workItem.cameBack?.cleared === null` already reads false for a null or absent `cameBack`, so the second test held nothing a case could tell apart. It was taken out at `34eb3e8cb`, and the break of the test that stands is mutant 6, which went red:

```
agentic mutate apps/desktop/src/renderer/view/came-back.ts --replace 'return author ?? "A deleted account";' 'return author ?? "";' --replace '${opens ? "Check" : "check"}' 'Check' --replace 'const writer = event.name === null && !opens ? "a deleted account" : writerOf(event.name);' 'const writer = writerOf(event.name);' --replace 'came back${more > 0 ?' 'came back${more > 1 ?' --replace 'return `${cameBackSays(cameBack)} · ${stands}`;' 'return stands;' --replace '&& workItem.cameBack?.cleared === null;' ';' --replace '&& (workItem.cameBack ?? null) !== null &&' '&&' --replace 'return workItem.inspection?.state === "lapsed" && ' 'return ' --replace '= ["cleared", "pull-request"] satisfies' '= ["cleared"] satisfies' --replace 'return typeof workItem.cameBack?.cleared === "string" && why !== null' 'return why !== null' --replace 'if (before === undefined || before.inspection === undefined || !ended(workItem, why)) return false;' 'if (before === undefined || !ended(workItem, why)) return false;' --replace 'return !ended(before, beforeWhy) || before.cameBack?.cleared !== workItem.cameBack?.cleared;' 'return !ended(before, beforeWhy);' --replace 'Inspection cleared again after ${cameBackSays(cameBack, false)}' 'Inspection cleared again after ${cameBackSays(cameBack)}' --tests "node scripts/test-in-electron.mjs test/view-came-back.test.ts test/view-line.test.ts test/view-notifications.test.ts test/view-summary.test.ts" --cwd apps/desktop --out <scratch>/mutants-view-came-back
agentic mutate: 13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (19.2s)
```

### The seams the change touches

The window's three callers of the words, each broken under the same four files. In `view/line.ts#lineText` the test of a cleared commit before "Cleared again" survived: the daemon reads what came back at a cleared head with that cleared commit (`daemon/came-back.ts#cameBackAt`), so no state reaches a cleared line with what came back and no cleared commit. The test was taken out at `780187698`, and the line now names what came back wherever the daemon sent it on a cleared line:

```
agentic mutate apps/desktop/src/renderer/view/line.ts --replace 'const told = (stands: string): string => (back === null ? stands : wayBackLine(back, stands));' 'const told = (stands: string): string => stands;' --replace 'if (why === "between" && back !== null) return { says: "stage", text: wayBackLine(back, BETWEEN_STAGES) };' '' --replace 'text: back === null ? INSPECTION_LAPSED : wayBackLine(back, BATCH_WAITS) };' 'text: INSPECTION_LAPSED };' --replace 'text: back?.cleared ? wayBackLine(back, CLEARED_AGAIN) : CLEARED_LINE };' 'text: back ? wayBackLine(back, CLEARED_AGAIN) : CLEARED_LINE };' --replace 'if (why === "checks" && back !== null) return { says: "pull-request", text: wayBackLine(back, CHECKS_ON_NEW_HEAD) };' '' --tests "node scripts/test-in-electron.mjs test/view-came-back.test.ts test/view-line.test.ts test/view-notifications.test.ts test/view-summary.test.ts" --cwd apps/desktop --out <scratch>/mutants-line
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (8.0s)
agentic mutate apps/desktop/src/renderer/view/notifications.ts --replace '&& !handMadeLapse(workItem) &&' '&&' --replace 'if (workItem.cameBack && wayBackEnds(' 'if (false && wayBackEnds(' --replace 'wayBackEnds(earlier, earlier ? lineStateOf(earlier, before, sessions, paneKinds).why : null, workItem, why)' 'wayBackEnds(earlier, null, workItem, why)' --tests "node scripts/test-in-electron.mjs test/view-came-back.test.ts test/view-line.test.ts test/view-notifications.test.ts test/view-summary.test.ts" --cwd apps/desktop --out <scratch>/mutants-notifications
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.3s)
agentic mutate apps/desktop/src/renderer/view/summary.ts --replace '(mergedWorkItem(workItem) || handMadeLapse(workItem))' 'mergedWorkItem(workItem)' --replace 'return back !== null && back.cleared === inspection.commit ?' 'return back !== null ?' --replace '? `${cleared} ${cameBackSays(back)}.` : cleared;' '? cleared : cleared;' --tests "node scripts/test-in-electron.mjs test/view-came-back.test.ts test/view-line.test.ts test/view-notifications.test.ts test/view-summary.test.ts" --cwd apps/desktop --out <scratch>/mutants-summary
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.8s)
```

The daemon's read of what came back at a moved head, `daemon-reads.ts#ReadsSubject.readBranch` and `#cameBackOf`, and its send with the work item, `daemon-work-items.ts#WorkItemsSubject.workItemOf`, under the daemon case "sends what came back on the way back with the work item" of `test/daemon-reads-records.test.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --replace 'inspected.then((read) => this.cameBackOf(item, moved, read))' 'Promise.resolve(null)' --replace 'await cameBackAt(item.worktree, directory, head, inspection);' 'await cameBackAt(item.worktree, directory, head, null);' --tests "node scripts/test-in-electron.mjs test/daemon-reads-records.test.ts -t 'came back'" --cwd apps/desktop --out <scratch>/mutants-daemon-reads
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (307.8s)
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --replace '{ inspection: read.inspection, cameBack: read.cameBack, took' '{ inspection: read.inspection, took' --tests "node scripts/test-in-electron.mjs test/daemon-reads-records.test.ts -t 'came back'" --cwd apps/desktop --out <scratch>/mutants-daemon-work-items
red: the cases failed against the mutation (exit 1) (144.0s)
```

### The runs at the phase's boundary

The set is the test files `node apps/desktop/scripts/tests-reading.mjs` printed for the paths changed between `27496625c` and `780187698`: 215 files of the layers `logic`, `process`, `daemon` and `pty`, and 55 of the layer `app`. The files the plan's row names, `test/came-back.test.ts`, `test/view-came-back.test.ts`, `test/view-line.test.ts`, `test/view-notifications.test.ts`, `test/view-summary.test.ts`, `test/line-state.test.ts` and `test/daemon-reads-records.test.ts`, are among them, and so are the tree-wide files `test/file-sizes.test.ts` and `test/citations.test.ts`.

- `node scripts/test-in-electron.mjs <the 215 files>` in `apps/desktop` at `780187698`: exit 1, 2,807 cases passed and 5 failed, in `test/daemon-reads-branches.test.ts`, `test/daemon-creation-panes.test.ts` and `test/daemon-inbox.test.ts`. Each holds the fields of a sent work item whole, and none named `cameBack`. The cases and `test/daemon-run.ts#WORK_ITEM_FIELDS`, which `test/daemon-repositories.test.ts` also reads, were changed at `e12b17da2`. `node scripts/test-in-electron.mjs test/daemon-reads-branches.test.ts test/daemon-creation-panes.test.ts test/daemon-inbox.test.ts test/daemon-repositories.test.ts` then gave exit 0, 58 cases passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 55 files>` in `apps/desktop` at `780187698`: exit 0, 48 files passed and 7 skipped.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/came-back.test.ts test/daemon-reads-records.test.ts test/daemon-reads-branches.test.ts test/daemon-creation-panes.test.ts test/daemon-inbox.test.ts test/daemon-repositories.test.ts` at `e12b17da2`, each file of the layers `process`, `daemon` and `pty` the phase adds or changes: exit 0, 77 cases passed. The phase changes no file of the layer `app`.
- `pnpm run typecheck` in `apps/desktop`: exit 0.
- `node scripts/documents-check.mjs`: exit 0, "The documents' leg passed: 8 documents, each with its Korean twin."
- `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots`: exit 1 at its first run. The view `way-back` pressed the work item's line, which opened its view, and its leave waited for the inbox's line. The press was taken out at `1b3431467`, and the second run, with `<scratch>/shots2`, gave exit 0 and 162 screenshots. The shots of the view `way-back` stand in `screenshots/`. No other view's scene changed in this phase.
- `agentory/config.json` holds no `Fast checks` key, so no run of it was taken.
