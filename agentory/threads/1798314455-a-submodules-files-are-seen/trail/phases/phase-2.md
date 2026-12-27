# Phase 2: 1798314455-a-submodules-files-are-seen

## What this phase found

**Sentences** (the `left to the build` row of `frame/plan.md` *Alternatives considered* on their text, judged against W3, W5 and W6). The head says "Not looked inside" in the place of the status, and the sentences of L4 and L5 stand under it. Over the changed files stands "Changed inside the submodule. Git stages a submodule's commit alone, so these files are committed inside it." A stage asked all the same is refused with "Nothing was staged: git stages the commit of the submodule `sub`, which did not move, and its files are committed inside it." The bar of "Last turn" ends with "What changed inside the submodule `sub` is not in it." It names up to three submodules, and says the number of more.

**Gaps of the frame this phase filled**, each for the round to read:

- The count over the files counts a submodule with a changed file as one file, and says apart how many were not looked inside, since nothing is known to have changed there. Judged against W3.
- "Open file" stands on no place whose submodule's commit did not move, since the Files tab draws a file and the path is a folder. A place whose commit moved keeps it, as before this phase.
- The keyboard goes on where a control goes and its file stays, as where a submodule is staged with a changed file inside. It goes to the control of the file after or before, and then to the message field. Judged against `docs/design.md` *Components and their states*, the row of a staging control, which says so now.
- At most 500 sentences of what Owlery could not look at stand under a place, the bound H3 gives its files, and a last one says how many more there are.
- A place whose commit moved keeps the control, and a pointer still names it "Stage every change of" and the path, though git takes the commit alone. The sentence over the files says what git takes.

**A folder of the worktree itself that git cannot open** gets the sentence "Owlery did not look inside X: " with why in what a delete says would be lost, and the delete then waits for "Force delete", as a folder inside a submodule has it since phase 1. The orchestrator asked for it in this phase's spawn. The sentence is read from what the listing of the ignored files warns of (`apps/desktop/src/daemon/worktree-git.ts#gitSaying`, `apps/desktop/src/daemon/submodule-look.ts#unopened`). In git 2.54.0 a removal goes past such a folder: it takes the other files and git's entry of the worktree, exits 255, and leaves the folder with its files on the disk (a run in a repository of its own).

**Further statements of R2** (the plan's fourth such row): `apps/desktop/test/index-copy.test.ts`, the case of a submodule whose own index holds a stale stat, expected the submodule's body to be gone, and expects the file inside it now. In `apps/desktop/test/submodule-pointers.test.ts` the half of "(B3)" and of the case beside it that reads the source `unstaged` turned. Their halves on the Files tab and on the paths no commit holds are phase 3's.

**For the next phase.** `submodule-look.ts#initializedIn` gives the initialized submodules and runs no git inside one. `apps/desktop/test/submodule-window.test.ts` holds the case that phase 3's real path goes on from. The case before it gives the repository settings that hide a submodule from each diff, so a case after it reads the index and not a diff. `docs/architecture.md` *Agent adapters* says in this phase that the Files tab and the badges name no submodule whose files alone changed, and the header of `apps/desktop/src/daemon/submodule-pointers.ts` says it of each read but the loss and the source `unstaged`.

**The files run.** `tests-reading.mjs` prints for the change most of the suite, since each file that imports `protocol.ts` or `worktree-git.ts` reads it. This phase ran the files that name a unit, a message or a view it changed, in the layers `logic`, `process`, `daemon`, `pty` and `app`, and the rest is the broad run's, whose row of `gaps.md` stands. The screenshots ran whole once, at `c4908618a`.

The changed cases of the submodule's body and of the source `unstaged` were `seen red` against the code before the change: the body was gone, and the source named no `sub`. `<src>` stands for the files of `apps/desktop/src` that `git diff --name-only 33bebd974 c4908618a` names, `<scratch>` for the scratch directory, and `redcases.sh` for a script that runs `node scripts/test-in-electron.mjs` on its words in `apps/desktop` of a clone there.

```
agentic red --from 33bebd974 --timeout 10800 --tests "<scratch>/redcases.sh test/index-copy.test.ts test/submodule-pointers.test.ts" <src>
agentic red: red (exit 1 with the paths as 33bebd97 holds them, exit 0 at HEAD c4908618; 1 of 15 paths did not stand at 33bebd97, and 1 files of HEAD's were taken out; 296.9s)
```

Each unit the change adds and each seam it touches was broken alone, in a clone under `<scratch>`: each break stands in the source behind a switch, and a copy of the case's file sets the switch for itself, so that one launch runs them all. Each file failed, at an assertion on the unit it breaks. The breaks are, in `diff-submodules.ts`, a submodule listed twice, one not looked inside left out, a clean one listed, the two states taken for one, the order of the files, their bound, their count and the sentence over the bound; in `diff-reads.ts`, the order of the list, a body of another source, and the hunk of a moved commit left out; in `index-acts.ts`, the refusal taken out and given to a moved submodule too; in `daemon-diffs.ts`, `leavesOut` on each source and on none; in `submodule-look.ts`, a folder that is no initialized submodule, one that cannot be read, and the path of a closed folder; in `worktree-loss.ts`, the sentence left out of the loss and of its stamp; in the words, each sentence and count; and in the window, the control offered, "Open file" offered, the files not drawn, and where the keyboard goes after a file's control and after a hunk's.

```
cd <scratch>/clone/apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 32 copies>
 Test Files  32 failed (32)
```

```
cd <scratch>/clone/apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/mut36-submodule-window.test.ts
 Test Files  1 failed (1)
```

Cases that drive another program:

- `apps/desktop/test/submodule-window.test.ts` "shows on the changes not staged a submodule whose file alone changed": the submodule made ready stands on the worktree, shown reached by the wait for the created work item in `create` (line 85), and the files are on disk before the tab is opened (lines 88 and 89); the choice of the source (line 95) stands on the tab, shown reached by the wait of line 94; the reads of the place, of the note's control and of the marks (lines 99 to 101) stand on the list and each file's lines read, shown reached by the wait of line 96; each "Refresh" (line 109) stands on the commit inside the submodule, shown reached by git's end (line 107); the reads of line 120 and 121 and each press of a control (line 114) stand on the place with the hunk and its control, shown reached by the wait of line 110; each read of the index (line 116) stands on the end of the stage, shown reached by the daemon's answer in `answered` (line 114); the next commit inside the submodule (line 124) stands on the tab at rest with the keyboard on the note's control, shown reached by the wait of line 117
- `apps/desktop/test/turn-bounds-path.test.ts` "bounds a Claude Code pane's turn by the snapshots its prompt and its Stop write through the relay": the submodule added after the turn (line 141) stands on the turn's end, shown reached by `run.ended` (line 135); the reads of the source `turn` and of `unstaged` (lines 142 and 146) stand on the daemon's answer, shown reached by `run.turn` and by the message with the request's id
- `apps/desktop/test/screenshots-submodule.ts`, the views `submodule` and `submodule-delete` of the screenshot run: the click of the tab (line 49) stands on the work item's view (line 48), the choice of the source (line 51) on the tab (line 50), the shot on the submodule's place with its files (line 52); the click of the menu's item (line 58) on the menu (line 56), the shot on the dialog that names the submodule (line 59); the submodule is taken away once the dialog is closed (line 65), and the sheet is opened once the tab stands on the branch (line 70)
- none in `apps/desktop/test/diff-submodules.test.ts`, `apps/desktop/test/worktree-loss.test.ts`, `apps/desktop/test/index-copy.test.ts`, `apps/desktop/test/submodule-pointers.test.ts`: the daemon's functions over real git, each awaited to its end; `apps/desktop/test/view-diff.test.ts`, `apps/desktop/test/view-hand-git.test.ts`: the window's words from a value; `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts`: the list of the views and which file draws each
