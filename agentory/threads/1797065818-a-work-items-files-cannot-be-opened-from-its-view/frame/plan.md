# Implementation Plan: a work item's files cannot be opened from its view (#180)

## Technical context

The tree as read at `b6680830`.

- `apps/desktop/src/daemon/diff-reads.ts`: the reads of the Changes tab from git, the file bound `DIFF_FILE_BYTES`, the list bound `DIFF_FILES_LISTED` and the read of a file at a commit (`frame/design.md` G2). The new reads import the two bounds from it.
- `apps/desktop/src/daemon/diff-request.ts`: the rule a client's path is read by (G3).
- `apps/desktop/src/daemon/daemon-diffs.ts`: the subject that answers the window's reads of the Changes tab and waits for them at the daemon's close; the new answers stand in it (G4).
- `apps/desktop/src/daemon/daemon-handlers.ts`: the table that routes each kind of message, and its refusal of a kind it does not know (G5).
- `apps/desktop/src/daemon/branch-since-base.ts`: the commit the branch last shares with its base, which the marks are read against (G11).
- `apps/desktop/src/shared/protocol.ts` and `apps/desktop/src/shared/protocol-diff.ts`: the messages and `DiffSide`.
- `apps/desktop/src/renderer/diff-editor.ts`: the one module that imports CodeMirror 6, with the drawing of a file's text at a line (G1).
- `apps/desktop/src/renderer/diff-view.ts`, `apps/desktop/src/renderer/finding-view.ts`, `apps/desktop/src/renderer/sheet.ts`, `apps/desktop/src/renderer/tabs.ts`, `apps/desktop/src/renderer/work-item-view.ts` and `apps/desktop/src/renderer/shared.ts`: the Changes tab, the finding's file, the sheet, the place tabs, the view and its right column, which hold the place in front (G6) and the rows the openers join (G11).
- `scripts/file-sizes.mjs`: the guide and the limit on a file's lines (G4).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The Files tab as a place tab of its own after "Changes" | It adds a third part to the stage's place, which *Scope* item 3 makes one value | chosen: a tree and a file are a subject apart from a source's diffs, and a tab of its own keeps the Changes tab's bar, comments, staging and commit bar off a file they do not act on |
| A source "Files" in the Changes tab's chooser | The bar's line comments, staging controls and commit bar stand over a file they do not act on, and a person who picks "Files" loses the diff's source they were on | rejected |
| A window of its own for files | `docs/architecture.md` *Memory design* keeps one window, since each extra window added about 130 MB | rejected |
| Each folder read from the daemon when it is opened | A person who opens many folders waits for each, tens of milliseconds on a tree of 100,000 files (G7) | chosen: the window holds only the folders open, as *Memory design* asks, and each read is bounded by one folder |
| The whole tree read at once | On a repository of 100,000 files the daemon sends 2,290,000 bytes of paths (G7) and the page holds every row while the person opens one folder | rejected |
| Marks against the commit the branch last shares with its base, counting the worktree on disk with what is staged, not staged and untracked | A file the agent changed and reverted on disk stands unmarked though a commit changed it in between, which is what the disk holds | chosen: the issue asks for the files changed from the base, and the tab draws the file on disk, so its marks say how the disk differs from the base |
| Marks of the branch's commits alone, as the right column's "Changes" holds them (G11) | An agent's edit not yet committed stands unmarked in the tree, while the file drawn shows it | rejected |
| Marks against HEAD and the index, as the person's own editor draws them (G12) | A file the branch changed and committed stands unmarked, so the tree no longer shows the work item's changes from the base, which the issue asks for | rejected |
| Ignored files and folders listed in their own ink, and an ignored folder not opened | A file under an ignored folder is not reachable from the tree | chosen: `.env`, which `docs/product.md` *File explorer and editor* names and #1083 edits, stands in the tree, and `node_modules` is listed and not read |
| Ignored entries left out of the tree | `.env` is reachable from nowhere in the window, so #1083 has no way to open it | rejected |
| Ignored folders opened like any other | Opening `node_modules` lists tens of thousands of entries read from the disk, which git does not list | rejected |
| The Files tab draws the worktree's file, and says where it differs from the side its line was read at (H2, H5) | The line given from a commit, the index or a snapshot can stand elsewhere in the worktree's file once the file changed since, which the head then says | chosen: the file drawn is the one #1083 edits, and the person reads that the line may have moved |
| The Files tab draws the file of the side the line was read at | A file opened from a commit's diff is not the file on disk, which #1083 would then edit as if it were, and reads of the index's and a snapshot's file would be new reads of the daemon | rejected |
| The line carried from the side to the worktree through the diff between them | Inside a hunk that changed the line, the mapping guesses where the line went, and a guessed line reads as exact | rejected |
| The file bound is `DIFF_FILE_BYTES`, 2 MiB, and a file past it is refused whole | A file past 2 MiB opens only in the person's own editor | chosen: it is the bound of every file the daemon already sends the window (G2), the page holds about 2.4 MB of document at it (G8), and both message paths hold it (G9) |
| A file past the bound cut to the bound and drawn | A line past the cut cannot be opened at, and #1083's save of a cut text would truncate the file on disk | rejected |
| No bound on a file's size | The page holds a document of any size, and the daemon reads it whole into one message | rejected |
| A press of a finding's place keeps opening the finding's file at the round's commit above the fix's diff, and "Open file" on that file opens the worktree's file in the Files tab (S5) | Reaching the worktree's file from a finding takes two presses | chosen: the round's commit is where the finding's line is exact, and `docs/product.md` *File explorer and editor* has the fix's diff beside it, which the Files tab does not draw (G1, G13). #432 may add an act that opens the person's own editor, and does not take the press |
| A press of a finding's place opens the worktree's file in the Files tab | The flagged line moves where the worktree changed since the round, and the fix's diff beside the file is lost | rejected |
| A press of a finding's place opens the person's own editor (#432) | The window's view of the line with the fix's diff beside it is lost, and the person leaves the window to read one line | rejected |
| The answers to H1 and H2 stand in `daemon-diffs.ts#DiffsSubject`, beside the reads of the Changes tab, and their reads in `file-reads.ts` | `DiffsSubject` answers for the window's reads of a work item's files as well as its changes | chosen: the subject already answers a client's read when asked, keeps nothing and makes the daemon's close wait for each read under way (S12), which the new reads need alike; a subject of its own would add its wiring to `daemon.ts`, which stands at 997 of the 1,000 lines the bound allows (G4) |
| The answers in a subject of their own, `daemon-files.ts`, wired by the daemon's root | `daemon.ts` passes 1,000 lines with the subject's field, its construction and its close, so the phase must also move code of another subject out of the root | rejected |
| The place in front becomes one value of the view (*Scope* item 3) | Every place that sets the sheet or the Changes tab in front changes in one phase (G6) | chosen: one value cannot name two places at once, so a new part in front clears the others by its setting |
| The two booleans kept, and a third added for the Files tab | The premise that keeps them is that each place that puts one part in front clears the others. At `b6680830` the search of G6 printed 45 lines in four files, and each place that puts a part in front would also have to clear the third flag; one that misses it draws two parts in the stage's place at once | rejected |
| "Open file" on each changed file's row of the right column, while the row's press keeps opening its diff | The row holds two acts | chosen: it is the flow of the person's own editor, whose changed file opens its diff at a press and its file by an action on the row (G12), and the press keeps the act `docs/design.md` gives the row |
| The row's press opens the file in place of its diff | The act the row has had since the Changes tab shipped changes under the person's hand, and the diff takes one more press | rejected |
| "Open file" on a file of the Changes tab opens at the line of the person's selection in that file's drawing, and otherwise at its first hunk's first new line (S4) | A selection of a removed line has no line on the new side, which S4 settles as the first line after it | chosen: the person's own editor keeps the diff's selection when it opens the file (G12), so the line read is the line opened |
| "Open file" always opens at the first hunk | A person reading line 300 of a long hunk lands at its head | rejected |
| Where the Files tab's screenshot views stand: in `apps/desktop/test/screenshots-views.ts`, or in a module of their own that file takes them from | Views added to a file that then passes 1,000 lines fail the case of `scripts/file-sizes.mjs` | left to the build: no other person, program or later phase breaks on either. `screenshots-views.ts` stands at 931 lines (G4), so where the views would take it past 1,000, they stand in a module of their own |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon lists a folder of a work item's worktree with each entry's mark against the base, and reads a worktree's file with whether it differs from a side the window names. *Scope* items 1 and 2; H1, H2, and of H4 `apps/desktop/test/file-reads.test.ts` and the new cases of `apps/desktop/test/daemon-diffs.test.ts`. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/file-reads.test.ts test/daemon-diffs.test.ts`, then each file that `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's changed paths, run from the repository's top; each of those files of the layers `process` and `daemon` that the phase adds or changes once slowed with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`; and `pnpm run typecheck`. The phase delivers no *Done when* item on its own: its cases of `daemon-diffs.test.ts` start a `Daemon` and connect a client over a git worktree, which holds H1 and H2 as the window will ask them. | |
| 2 | H1, H2 | A work item's view has a tab "Files" that shows the worktree's files as a tree, the changed ones marked, and draws a file pressed in it read-only, saying where it differs from a side it was opened from. *Scope* items 3 and 4; H3, H5, and of H4 `apps/desktop/test/view-files.test.ts` and `apps/desktop/test/files-view.test.ts`. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/view-files.test.ts test/files-view.test.ts`, then each file that `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's changed paths, among them the built-app files that read the place in front; `test/files-view.test.ts` once slowed with `OWLERY_TEST_SLOW=1`; and `pnpm run typecheck`. Run on the real path, for *Done when* 3 and the tree's part of *Done when* 4: a case of `test/files-view.test.ts` starts the built app with its own daemon on a git repository whose work item's worktree holds a committed, a staged, an unstaged, an untracked and an ignored change, presses the tab "Files", opens a folder and presses a file, and reads the marks and the drawn file in the page. From the repository's top, `git grep --no-color --no-line-number -w -e changesFront -e setChangesFront -e backFront -e setBackFront -- apps/desktop docs ':!agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view'` prints nothing; at `b6680830` it printed the lines of `frame/design.md` G6, each of which *Scope* item 3 changes. | |
| 3 | H2, H3 | A changed file of the view, a file of the Changes tab and a finding's file each open in the Files tab at their line, and the pull request's screenshots show the tab. *Scope* items 5 and 6. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/files-view.test.ts test/diff-view.test.ts test/inspection-sheet-view.test.ts`, then each file that `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's changed paths; each built-app file whose cases the phase adds or changes once slowed with `OWLERY_TEST_SLOW=1`; `pnpm run typecheck`; and `pnpm --filter @owlery/desktop run screenshots`, the `screenshots` command of `Heavy commands` in `agentory/config.json`, whose shots of the Files tab the phase commits under the work item's `screenshots/`. Run on the real path, for the openers of *Done when* 4: a case of `test/files-view.test.ts` starts the built app with its own daemon on a work item whose records hold a fixed finding, presses "Open file" on a changed file of the right column, on a file of the Changes tab on a commit with a line of its drawing selected, and on the finding's file, and reads in the page the file, its marked line and the sentence where the worktree's file differs from the round's commit. | |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1082, the editor component, read on its branch on 2026-12-12 | No file both change: #1082 changes `docs/architecture.md`, `docs/roadmap.md`, `apps/desktop/package.json`, `apps/desktop/measurements/` and its own test files, and this work changes `apps/desktop/src` and its tests. This work reads #1082's decision in `docs/architecture.md` *The editor component* and its measurement (`frame/design.md` G10). | #1082 | This work draws with the component #1082 decides, so the decision stands on the base first. The build merges the base once #1082 has merged, and since the two diffs share no file, that merge brings no conflict into a round. |
| #1083, editing and saving a file opened from this view | #1083 changes the Files tab's drawing and reads H1, H2, H3 and H5 | #180 | #1083 starts once this work merges (`frame/design.md` G13), and its frame stands on the handovers this frame states. |

#135, read on 2026-12-12, had merged its work into the release branch (#1200) before this work's branch was cut, and meets nothing this work changes.

## Operational impact

- Two new kinds of request, `readFolder` and `readWorktreeFile`, with their answers `folder` and `worktreeFile` (`frame/design.md` H1, H2). A daemon of an earlier build that still runs refuses them, and the Files tab says that a restart of the daemon brings its reads (S9); "Restart Daemon…" of the app's menu is that restart.
- No new dependency: CodeMirror 6's packages are those `apps/desktop/package.json` already pins.
- No migration, no environment variable and no stored state.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
