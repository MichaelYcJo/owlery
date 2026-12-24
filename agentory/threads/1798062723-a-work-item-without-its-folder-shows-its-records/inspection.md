# Inspection: 1798062723-a-work-item-without-its-folder-shows-its-records

Each command ran in `apps/desktop` of a clone at the audited commit. A break is the text replaced in the named file under `apps/desktop/src/`, and the file was restored after each run. `T` stands for `node scripts/test-in-electron.mjs`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of a gone folder were seen red against the code before the change | `trail/phases/phase-1.md`, `trail/phases/phase-2.md`, the `agentic red` commands | `apps/desktop/src` as the base holds it, then `T test/daemon-branch-record.test.ts test/daemon-reads-records.test.ts test/daemon-archived-issue.test.ts test/view-menus.test.ts` | holds: 17 cases failed, 12 of `daemon-branch-record.test.ts`, 3 of `daemon-reads-records.test.ts`, the case of I6 and B9, and the menu's case. The one case of `daemon-branch-record.test.ts` that passed is the batch beside an archived work item, which phase 2 says holds what was so before |
| What was held stays where the branch does not say | `trail/phases/phase-1.md`, the mutants of `daemon-record.ts` | `daemon/daemon-record.ts`: `if (files === null) return false;` made to hold `NO_RECORD`; `T test/daemon-branch-record.test.ts` | holds: red under the case of B4 and B5 |
| A commit already read is asked for no records again | `trail/phases/phase-1.md`, the mutants of `daemon-record.ts` | `daemon/daemon-record.ts`: `this.readAt.set(id, at);` taken out; `T test/daemon-archived-issue.test.ts` | holds: red under the case of I6 and B9 |
| The start reads the records from the branch | `trail/phases/phase-1.md`, the mutant of `daemon-archive.ts` | `daemon/daemon-archive.ts`: the call of `readFromBranch` taken out; `T test/daemon-branch-record.test.ts` | holds: red under the cases of B1 and B8 |
| A branch more than one directory names answers nothing | `trail/phases/phase-1.md`, the mutants of `branch-record.ts` | `daemon/branch-record.ts`: `\|\| more.length > 0` taken out; `T test/branch-record.test.ts` | holds: 2 cases failed |
| A word on a work item whose folder is gone is refused with the folder's name | `trail/phases/phase-2.md`, the mutants of `daemon-word.ts` | `daemon/daemon-word.ts`: `folderTakesNoWord` gives null for a folder that is gone; `T test/daemon-branch-record.test.ts` | holds: 5 cases failed |
| A batch asks after the folder of each work item that is not archived | `trail/phases/phase-2.md`, the mutants of `daemon-word.ts` | `daemon/daemon-word.ts`: the check in `answerBatch` made false; `T test/daemon-branch-record.test.ts` | holds: 2 cases failed |
| The read of the work a branch took starts no git in a missing folder | `trail/phases/phase-2.md`, the mutant of `daemon-reads.ts` | `daemon/daemon-reads.ts`: `if (!existsSync(item.worktree)) return null;` taken out; `T test/daemon-branch-record.test.ts` | holds: red, the log is no longer empty |
| The menu leaves out the two entries for an archived work item whose folder was removed, and for no other | `trail/phases/phase-2.md`, the mutants of `menus.ts` | `renderer/view/menus.ts`: `removed` made false, then its test of `archivedAt` taken out; `T test/view-menus.test.ts` after each | holds: 2 cases failed, then 1 |
| Both requests of the sheet refuse where the folder is gone | `trail/rounds/round-1.md`, the answer of finding 1 | `daemon/daemon-reads.ts`: both calls of `standing` taken out; `T test/daemon-branch-record.test.ts` | holds: red under the sheet's case |
| The facts of a head are read again once the worktree holds the directory and its `.git` | `trail/rounds/round-2.md`, the answer of finding 1 | `daemon/daemon-reads.ts`: `withoutDirectory` made false, then the test of `.git` taken out; `T test/daemon-reads-records.test.ts` after each | holds: 2 cases failed, then 1 |
| Nothing of the old read of the issue alone stands | `trail/phases/phase-1.md`, *Census of the old name*; the rows of `## Removes` | `git grep -n -i -E "branch-issue\|namedByBranch\|branchIssue" -- . ':!agentory/threads'` | holds: nothing printed. The expectation of I6 is replaced, and the two entries are gone from the menu, in the code and in its comment |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1902: a work item whose folder is gone and whose branch holds its record shows the committed decisions, questions and steps | `apps/desktop/src/daemon/branch-record.ts#branchRecord`, `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.readAtHead`, its call in `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readFromBranch`, and the start in `apps/desktop/src/daemon/start-reads.ts#readAtStart` | holds, while the daemon runs and after a restart. An archived work item whose folder was kept is read at the next start |
| #1902: a case holds it | `apps/desktop/test/daemon-branch-record.test.ts`, the case of B1, B2 and B10 | holds: red against the base's code |
| #887: the menu of an archived work item whose folder was removed leaves out "Open in" and "Copy path", or names them as reaching no folder, and says the restore brings it back | `apps/desktop/src/renderer/view/menus.ts#workItemMenu` | holds: both are left out, and the description of "Restore" says that it puts the folder back |
| #887: a case holds the menu of such a work item | `apps/desktop/test/view-menus.test.ts`, the case of M1 and M2, and `apps/desktop/test/archive-dialogs.test.ts` in the built app | holds: the first is red against the base's code |
| The release note, against HEAD and both issues | `changelog.md` | holds, sentence by sentence. Its sentence on the inspection sheet is read as what the sheet answers when the window asks for it: `apps/desktop/src/renderer/sheet.ts#showBack` asks when the sheet is opened and when the inspection, the records or the chain in the lists change, so a sheet already in front when the folder goes or comes back keeps what it drew until then |
| The documents, against HEAD | `docs/architecture.md` and `docs/architecture.ko.md`, the paragraphs on a work item's records and on a reversal the merged commit does not hold | holds in both editions |
| The route of `routing.md`, against the diff | `routing.md` | holds: the review chain, a framer and a crafter fit the change |
| The broad gate at the audited commit | `trail/gate.md` | holds: passed at `236793963` against `9cf8742b8`, the typecheck and every test file but the 17 it names, which run by a switch of their own |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/rounds/round-3.md`, *Nits*, left as it stands | The comment of `buildCommits` in `apps/desktop/src/shared/protocol-work-item.ts` names the directory and leaves out its `.git`, which `ReadsSubject.readBranch` asks for too. The round named it and it misleads no caller, so it is no reason here. Wording that holds: "where the worktree holds the work item's directory and its `.git` again" |

```aicd
target: 236793963 against 9cf8742b8
Verdict: cleared
```
