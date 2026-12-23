# Review round 3: 1798039751-an-archived-work-item-keeps-its-record-and-its-merge

```aicd
target: 9cf4cd8b7, fixes 4346ac782..9cf4cd8b7
```

## Findings

None. The chain of round 1's finding 1 and round 2's finding 1 stays at two.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `personWrote` asks `archivingSays` after git answered, and the write follows in the same turn of the thread (`apps/desktop/src/daemon/daemon-word.ts`). `answerBatch` asks it before the request is read and again after each question to git. The case that holds the archive at its count of commits is refused with nothing written, and the word is taken after the restore.

- The mark does not outlive its archive. `archiveWorkItem` takes it off in a `finally`, in the turn that stores the archive (`apps/desktop/src/daemon/daemon-archive.ts:278`), and it stands in memory alone, so a start begins without it. After an archive refused for a stale stamp, and after one refused for the sessions it named, a reversal was answered `done`. The refusal lasts longer than an archive should only where git itself hangs in the archive, as each start in the work item is refused then.
- No word answered `done` was lost. One that comes before the archive's turn makes the archive refuse as changed. One whose commit was still under way while the archive ran stood in the record after the restore. The daemon listens only once the stores are read (`apps/desktop/src/daemon/daemon.ts:256`), so where a start ends a removal that was cut, a reversal, an answer and a step are refused with the request to restore, with the folder still there and unchanged.
- The sentence holds at each end of an archive: the folder kept, the folder removed, the archive refused. The window still offers the presses while an archive runs, and shows the refusal where each was made: in the dialog of "Reverse" with the message kept, under the questions with "Send answers" on again, above a request's "Send answers" on the questions' screen, and in the status line for "Mark taken".
- An archive that keeps the folder refuses a word for the 3 seconds at most that its sessions are given to end, and the sentence is true there. A person waits and sends again, and nothing is lost, so the one rule for both kinds of archive is right.

What matched: the merge `9cf4cd8b7` has no resolution of its own. The read of a stored pull request before a turn (`apps/desktop/src/daemon/merged-meanwhile.ts`) stores nothing for a work item archived by the time GitHub answered, and reads no record, so it contradicts neither this work's code nor its records.

What matched: the items of `## Rule changes`, applied to the base's two documents as merged, give the two documents of the target byte for byte. R8, *Scope* item 5, the changelog, `pr.md`, the four messages of `apps/desktop/src/shared/protocol.ts` and the changed comments were each read against the code, and hold.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the built-app files, the repository-wide lint and the typecheck | the tree at the target | the orchestrator, by the broad run |
| How the window shows the refusal: read in the renderer's code, and not seen in a running window | `apps/desktop/src/renderer/column.ts`, `apps/desktop/src/renderer/question-screen.ts`, `apps/desktop/src/renderer/work-item-dialogs.ts`, `apps/desktop/src/renderer/work-item-view.ts` | the orchestrator, by its run on the real path |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-archived-record.test.ts` in the round's clone, with three probes added | 25 passed, the case that repeats round 2's evidence among them |
| the first probe: an archive with a stale stamp, a reversal, an archive that names its sessions wrongly, a reversal | each archive refused, each reversal `done` |
| the second: a start that ends a cut removal, held at `git worktree remove`, with the three words pressed | each refused with `FOLDER_REMOVED_SAYS`, the worktree clean |
| the third: a reversal answered `done` whose `git commit` is held while the archive removes the folder, then a restore | the archive `done`, the restore `done`, the record holds the reversal |
| `agentic mutate src/daemon/daemon-word.ts` over the same file: the archive asked before git alone, in `personWrote` | red on three cases |
| the same, the archive not asked in the loop of `answerBatch` | red |
| `agentic mutate src/daemon/daemon-archive.ts` over the same file: the mark taken off as the removal begins | red |
| a script that applies each item of `## Rule changes` to the base's documents | both equal to the target's |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | no file past the guide grew |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/documents-check.mjs` | passed |
