# Grounding: a work item without its folder shows its records

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, the paragraph that opens "A work item's records are the one source" | *Scope* item 1: the committed file is the source, and the paragraph names each place the daemon reads it in. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens "While a window is connected the daemon reads the issues" | *Scope* item 1: no timer asks git for the issue, so the pass leaves the issue as it stands. |
| `docs/architecture.md` *Memory design* | B9: a read of the lists asks git for no record where nothing changed. |
| `docs/testing.md` *The layers* | The layer of each case in `frame/plan.md` *Phases*. |

## Facts

- **F1. The defect of #1902 stands, and it needs no restart.** Executed on 2026-12-24 at the commit read, as `node scripts/test-in-electron.mjs test/test_tmp_1902.test.ts` in `apps/desktop`, a probe of one daemon with git real. With the folder standing the lists carried one decision, one question, one step and issue 7. After the folder was removed by hand and the lists read again, they carried none of the three and issue 7. They read the same after a restart, after an archive that keeps the folder, and after its restore.
- **F2. What produces it is the read of the folder alone.** The daemon looks for the work item's directory in the worktree, finds none, and holds an empty record in place of the last one (`apps/desktop/src/daemon/daemon-record.ts`). #1877 added the issue alone as an exception.
- **F3. The same read drops the times.** Executed, the same probe: `record-times.json` held the times of the decision and the question before, and no work item after.
- **F4. A pass can read a folder half removed.** A removal takes the files before the folder, and the pass runs every three seconds. The case of I8 in `apps/desktop/test/daemon-archived-issue.test.ts` holds that state for the issue. So what the daemon held last is no safe source of the record once the folder is gone.
- **F5. The pass knows each branch's head with the folder gone, and asks git for no record.** Executed, the same probe: with the folder gone, the lists still carried the branch's commit, and git's calls of one read were one `for-each-ref` over the repository's branches, leaving out the calls that name `config`. The pass reads the other facts of a branch only where the head is another than last read (`apps/desktop/src/daemon/daemon-reads.ts`).
- **F6. What one read of a branch's record costs.** Executed on 2026-12-24 at the commit `249b2cd42`, whose `agentory/threads/` holds 161 files in 11 directories: `git ls-tree -r -z`, `git cat-file --batch` over the 11 `routing.md`, and `git cat-file --batch` over the files of one directory took 18 to 30 ms each, three runs, on a machine that ran other work. So one read is three git processes, 72 to 86 ms together, and it runs beside the daemon's thread. The start's read of the issue runs the same three already (`apps/desktop/src/daemon/record-at-commit.ts`), and the record adds files to the third.
- **F7. A word is refused today, in words that name no folder.** Executed, the same probe: a reversal, an answer and a mark were each refused with "Nothing was written: spawn git ENOENT. Send it again once the worktree is on its branch and nothing is under way in it." A batch is refused too, since the daemon reads each member's batch in its worktree and counts one it finds none for as still being framed (`apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/shared/batch.ts`).
- **F8. #887 stands in the menu, and not in what it says a press does.** The menu of an archived work item holds "Open in" and "Copy path" whatever `folderRemoved` says (`apps/desktop/src/renderer/view/menus.ts`). "Open in" opens nothing on a missing path: the main process answers "<path> is gone." and the window's status line shows it (`apps/desktop/src/main/openers.ts`, `apps/desktop/src/renderer/menus.ts`). "Copy path" puts the path on the clipboard and says nothing.
- **F9. The other places of the window that name a work item's folder.** Executed: `git grep -n "\.worktree\b" -- apps/desktop/src/renderer`, each line read.
  - "Open in editor" of the Changes tab, the Files tab and a finding's file, and a click on a path a pane printed, name a file of the folder. They stand in a work item's view, which an archived work item does not have. On a folder gone by hand the main process answers "<path> is gone." (`apps/desktop/src/main/openers.ts`).
  - The fact "Worktree" and the strip of a work item's view show the path, and open nothing.
  - A line's tooltip in each list shows the path, on the archived screen too, and opens nothing.
  - The conversations dialog finds the conversations of each work item by its folder's path, an archived one's among them, and shows its name. Its press opens the picked conversation in the work item the dialog stands on.
  - The archive, delete and restore dialogs name the folder to say what goes or comes back.
- **F10. What else reads the record the lists hold.** Executed: `git grep -n "recordsRead" -- apps/desktop/src/daemon`, each line read. The merge by Owlery is held before it reads the record where the folder is gone (`apps/desktop/src/daemon/daemon-pull-request.ts`). The hold of a build and the panes' start read the issue. A pane's stage reads the count of rounds. The late reversals look for the directory in the worktree and give nothing without one (`apps/desktop/src/daemon/late-reversals.ts`). So the committed record starts and merges nothing for a folder gone by hand.
- **F11. Where the names this work changes are stated.** Executed: `git grep -n "branch-issue\|branchIssue"` outside `agentory/`. The places are the module, `apps/desktop/src/daemon/daemon-archive.ts`, `apps/desktop/src/daemon/start-reads.ts`, the module's test file, the head of `apps/desktop/test/daemon-archived-issue.test.ts`, and one `check:` line of each edition of `docs/architecture.md`.
- **F12. No captured view draws the menu of an archived work item.** The list of views in `apps/desktop/test/screenshots.ts` names a work item's menu, which is of one that is not archived. The change of `apps/desktop/src/renderer/` still selects the screenshot run (`agentory/config.json`, `Check inputs`).
- **F13. Sizes at the commit read, by `wc -l`** (executed): `apps/desktop/src/daemon/daemon-word.ts` 698 lines, and every other file of *Scope* is smaller than the 1,000 lines `scripts/file-sizes.mjs` allows, by the check that passes at that commit.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Keep the record last read while the daemon runs, and read the branch at the start alone, as the issue does | A pass that read the half-removed folder held an empty record, and the lists stay without decisions until a restart. | F4. It also shows a word nobody committed, which went with the folder and is missing after the restart. |
| Read the branch at every pass | Three git processes every three seconds for each such work item, for as long as its folder is gone. | F6, and `docs/architecture.md` *Memory design*. |
| Keep a copy of the record in the run folder while the folder stands | Each work item writes a copy at each change, for a folder few people remove. It would show what nobody committed as if it still stood. | The issue asks for the committed record, and the branch holds it. |
| Write the branch's files into a temporary folder and read them with the readers of a folder | Each read writes and removes files, and a daemon that ends between leaves them. | The readers' judgments take text. |
| Leave `apps/desktop/src/daemon/branch-issue.ts` as it is and add a module for the record beside it | The start lists a branch's files twice, and two modules find the directory. | One read gives both. |
| Leave out what the records say of the chain | The view shows the decisions of a frame and an approval line that says no frame stands. | The files are in the same read. |
| Write a person's word on the branch without a worktree | The commit passes the repository's hooks by, and a worktree put back later meets a branch that moved. | *Scope*, out. |
| Take the presses off the window for a folder gone by hand | The lists need a new field, and an earlier window still offers them. | The refusal covers both, as it does for a removed work item. |
| Keep "Open in" and "Copy path" on a removed work item's menu, disabled, with a sentence | The menu has no disabled entry today, so it needs a new form in the window and in `docs/design.md`. | #887 takes either way, and "Restore" says that the folder comes back. |
| Tell the window of each folder gone by hand, so its menu leaves the two entries out too | A new field of the protocol for a press that already answers. | F8, and #887 names the archive's removal. |
