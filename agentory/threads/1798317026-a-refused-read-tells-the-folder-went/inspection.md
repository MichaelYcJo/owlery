# Inspection: 1798317026-a-refused-read-tells-the-folder-went

Each command below ran in a clone of the inspector's own at the audited commit. In the commands, `T <words>` stands for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs <words>'`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of `daemon-gone-reads.test.ts` fail against the code before the change, but for the one of the closed daemon | `trail/phases/phase-1.md`, the paragraph on `seen red` | `agentic red --from 3d05d710c --timeout 0 --tests "T test/daemon-gone-reads.test.ts" apps/desktop/src/daemon` | holds: 11 of 12 failed with the daemon's code of the base and 12 passed at the audited commit. The five of S1 and S2 waited 30 s for a list that never came. In S3 the file came back as an answer, the draft as a reading, and the two reads of the sheet with another sentence. The two of S4 failed because the base has no `saysGone` to watch, and the breaks of `whileStanding` and of `tellGone` below hold them |
| The two cases of #2087 fail with the window's code as it was, and so does the sheet's case | `trail/rounds/round-1.md`, the closes of findings 1 and 2 | `agentic red --from 3d05d710c --timeout 0 --tests "T test/changes-place.test.ts test/diff-view.test.ts test/inspection-sheet-view.test.ts -t \"reads again\|asks again for its records\"" apps/desktop/src/renderer` | holds: with the window's code of the base and the daemon's of the audited commit, the lines of the files, the finding's file with its fix, the fix alone and the sheet were never drawn again once the folder was back (4 failed); all 4 passed at the audited commit |
| Every break of `diff-reads.ts` is seen by a case | `trail/rounds/round-1.md`, the closes of findings 3 and 4; `trail/phases/phase-1.md` | `agentic mutate apps/desktop/src/daemon/diff-reads.ts` with six breaks (one time alone taken for a move; a folder whose times the disk refuses called gone; the link not followed; the folders above the first one not read; the refusal given whatever the lists say; a third read more) `--tests "T test/while-standing.test.ts --bail 1"` | holds: 6 of 6 failed, each in the case that names the behaviour |
| The refusal waits for what the lists carried | `trail/phases/phase-1.md`, the paragraph on the lists | `agentic mutate apps/desktop/src/daemon/daemon-reads.ts`, the last line of `tellGone` giving `true`, `--tests "T test/daemon-gone-reads.test.ts --bail 1"` | holds: the case S4 for the file failed, refused where the folder was back |
| `asksAgain` notes a change seen while the ask is on its way | `trail/rounds/round-1.md`, the close of finding 1 | `agentic mutate apps/desktop/src/renderer/shared.ts`, `at.moved = at.handHeld !== handHeldNow(workItemId);`, `--tests "T test/workflow-edit.test.ts --bail 1"` | holds: the case that asks again for a reading whose refusal comes once the folder is back failed at line 460. The cases of the Changes tab alone do not see this break, which was also run against them; the one unit is held by the case of the workflow file |
| `asksAgain` leaves what was read as it stands | the same | `agentic mutate apps/desktop/src/renderer/shared.ts`, `return at.moved;`, `--tests "T test/changes-place.test.ts test/diff-view.test.ts -t \"reads again\|draws the list once\" --bail 1"` | holds: the case A13 failed, with 3 reads of the list and 14 of lines where 1 and 4 may stand |
| A record that was read is not asked for again on the sheet | `trail/rounds/round-1.md`, the close of finding 2 | `agentic mutate apps/desktop/src/renderer/sheet.ts`, each record shown asked for at a change of the reason, `--tests "T test/inspection-sheet-view.test.ts -t \"asks again for its records\" --bail 1"` | holds: the case failed at line 431, the record's text drawn anew |

After the runs, `git status --porcelain` in the clone listed nothing, so no case wrote a path into the tree.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1225, the newest comment: a read the daemon refuses because the folder is gone has the lists say so, so the return is told and the window reads again | `apps/desktop/src/daemon/daemon-diffs.ts#DiffsSubject.answer`, `apps/desktop/src/daemon/daemon-workflow-drafts.ts`, `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.atRecords` and `#tellGone`, `apps/desktop/src/daemon/held-told.ts#HeldTold.saysGone`, `apps/desktop/src/renderer/shared.ts#asksAgain` | holds for each read of the Files tab, the Changes tab and the inspection sheet. The add of a line comment is refused with the same sentence and tells no list: it is a press and no read, and the window keeps nothing of it that a list would take back |
| #1225, the newest comment: no read answers with what a git said that found no folder | `apps/desktop/src/daemon/diff-reads.ts#whileStanding`; `apps/desktop/src/daemon/worktree-loss.ts#readLoss` and `apps/desktop/src/daemon/worktree-archive.ts#readArchive`, which the diff does not change | holds: the reads of the two tabs and the sheet are refused as of a folder that is gone, or made again. Where the folder goes between two gits of the read that a delete's or an archive's dialog makes as it opens, that read is refused with git's own words. It gives no answer drawn from the failed git, nothing stays stuck behind it, and `gaps.md` *Not done* says it |
| #1225, the newest comment: a case holds each, red without the change, with the daemon's own look a minute away | `apps/desktop/test/daemon-gone-reads.test.ts`, whose daemon looks by itself after ten minutes; `apps/desktop/test/while-standing.test.ts` | holds, as the rows above show |
| #1225, the comment before it: what the daemon keeps as told is what a list carried, with a case of `looked` | `apps/desktop/src/daemon/daemon-clients.ts#broadcastInbox`; `apps/desktop/test/daemon-reads-branches.test.ts:240`, both in the base | holds: the diff adds a reader of what was told, `saysGone`, and no other writer |
| #1225, the body: the list goes out within one read of the folder's going or return, a case that reads `handHeld` null, and `file-edit.test.ts` whole | the base's `heldTold.moved`, unchanged; `apps/desktop/test/daemon-reads-branches.test.ts:200` and `:215`; `trail/gate.md` | holds |
| #2087: a file's lines and a finding's file refused because the folder was gone are asked for again once a list says that it stands | `apps/desktop/src/renderer/diff-view.ts#showChanges` and `#takeChangesRefusal`, `apps/desktop/src/renderer/finding-view.ts#showFinding` | holds |
| #2087: one place decides which asks are made again, so an ask added later does not have to remember it | `apps/desktop/src/renderer/shared.ts#asksAgain` and `#holdAtAsk`, with each caller of them | holds as this inspection reads the item: the rule, that the reason moved since the ask or under it, one ask after a refusal and nothing for what was read, stands in one function, and no view compares `handHeld` for a read any more. A read added later still takes `holdAtAsk` at its ask and calls `asksAgain` as it draws, and nothing reports one that does not |
| #2087: a case holds each of the two, red without the change | `apps/desktop/test/changes-place.test.ts`, `apps/desktop/test/diff-view.test.ts` | holds, as the second row of the claims shows |
| The release note | `changelog.md`, each sentence with its title, against the code at the audited commit and the two issues | holds, the limits it names among them: a git that fails for another reason, the sheet over a folder that stays gone, and an older background part |
| The documents of the diff | `docs/product.md` and `docs/product.ko.md`, the two sentences each gained; the comments the diff rewrote under `apps/desktop/src` and `apps/desktop/test` | holds: the code does what each says, and `docs/design.md`'s row on the Changes tab, which the diff leaves, is still true |

## Notes

No note.

```aicd
target: ac70f4d1993adbe1ac6b33b2fe282313f5930d59 against 3d05d710c2183275ea48ee930570d15907ec8bc7
Verdict: cleared
```
