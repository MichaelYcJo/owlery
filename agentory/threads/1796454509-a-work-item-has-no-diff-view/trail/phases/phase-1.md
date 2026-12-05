# Phase 1: 1796454509-a-work-item-has-no-diff-view

## What this phase found

**The frame held, and the build fills four gaps that it leaves to whoever reads H2 next.** The frame was judged against `frame/design.md` *Scope* items 2, 3, 4, 11 and 12, H1 to H3 and acceptance rows 3, 5 and 13 before anything was built, and no part of it contradicts the tree as read at `0ec0e9d6`. The four gaps and what the build took:

- `fileAt` carries `text: null` for a binary file and for a file past the bound too, beside `binary: true` or `tooLarge: true`. H2 names null only where the commit holds no file at the path, and sending the bytes of either kind would send what the bound exists to keep back. Phase 3 reads the two flags before the text.
- `TurnInfo` stands in `apps/desktop/src/shared/protocol-diff.ts` now, as H5 gives it, because H2's `diffFiles` carries it, and every answer of this phase sends `turn: null`. Phase 2 fills it.
- The `source` a client sent is echoed back as the daemon read it: the kind, and the commit for `commit`, with no other field the client added. A client then matches an answer to its ask by the value the daemon read, and not by what it sent.
- Every read runs in the work item's worktree, so a worktree that is gone refuses every source, `commit` and `readFileAt` among them, with `` The worktree <path> is gone, so Owlery cannot read its changes. `` Design acceptance row 13 names the refusal, and not which sources it reaches.

**The bounds, from the row `The daemon's bound on a file's diff and on a source's list` of `frame/plan.md` *Alternatives considered*, which phase 4 reads.** Both stand in `apps/desktop/src/daemon/diff-reads.ts`.

- `DIFF_FILE_BYTES` is 2 MiB (2,097,152 bytes). For a tracked file it bounds git's patch of that one file. For an untracked file it bounds the file's size, and for `readFileAt` the blob's size as `git ls-tree -l` gives it. Past it, `diffFile` answers `{ kind: "too-large", added, removed }` with git's own counts, and `fileAt` answers `tooLarge: true`. The case `says a file whose diff passes the bound of 2 MiB is too large ...` of `apps/desktop/test/diff-reads.test.ts` pins the bound from both sides: 22,000 lines of 100 bytes are refused and 20,000 are drawn.
- `DIFF_FILES_LISTED` is 20,000 files. Past it, `diffFiles` is refused with `` The source changed <count> files, more than the 20000 the Changes tab lists. ``, because H2 has no field that says a list was cut. Design acceptance row 12's branch of 2,000 files stands under it by a factor of ten.
- An untracked file is read in parts of 64 KiB, and at most 16 untracked files are read at once, so a worktree of many untracked files opens no more than that many files together.

**The kinds of a changed path, from the row `The kinds of a changed path beyond added, deleted and modified` of `frame/plan.md` *Alternatives considered*, which the proofer reads.** Each kind is pinned by the case `takes each kind of change as one of the three statuses and a body ...` of `apps/desktop/test/diff-reads.test.ts`, or by the case of `apps/desktop/test/diff-text.test.ts` named in its row.

| Kind | Status | Body |
|---|---|---|
| A change of mode alone | `modified`, counts 0 and 0 | `text` with no hunk |
| A symbolic link | `added`, `deleted` or `modified` as its target changed | `text` whose line is the target's path, with `noNewline` |
| A submodule's commit | `modified` | `text` of git's `Subproject commit <hash>` lines |
| A path whose kind changed, a file to a link or back (git's `T`) | `modified` | `text` of the deletion's hunk, then the addition's, as git prints two files of one path (`diff-text.test.ts`, *reads a file whose kind changed ...*) |
| An unmerged path | left out of `staged`; in `unstaged`, `modified`, read against our side with git's `-2` | `text` against our side, the conflict's markers among its lines |
| An untracked folder that is a repository of its own | `added`, `binary: false`, counts null | `text` with no hunk; its path has no trailing slash |
| A file with no newline at its end | as its change | the last line carries `noNewline: true` (`diff-text.test.ts`, *reads a new file and a deleted file ...*) |
| Text that is not UTF-8 | as its change | each byte that is no UTF-8 is read as U+FFFD, as Node's `Buffer#toString("utf8")` decodes it; the bytes on disk are not changed. No case pins this row: it is read from the code, not run |
| An untracked file | `added`, counts from the file's lines, `binary` from a NUL in its first 8,000 bytes | the hunks git prints for the same file taken into the index with intent to add (`diff-reads.test.ts`, *reads an untracked file's list entry and hunks as git prints them ...*), except that `.gitattributes` decides nothing about whether it is binary |

**The branch's range, design *Scope* item 11 and acceptance row 3.** `changesFrom` in `apps/desktop/src/daemon/branch-since-base.ts` gives the commit the head last shares with the base branch, or `baseCommit` where no base branch is recorded, the name resolves to no ref, or the two share no commit. `branchChanges` reads the right column's changed files from it, and `sourceFiles` reads the `branch` source from it, so the column and the tab list the same files. `sides.from` carries that commit. For phase 3's sentence in the bar: where `sides.from.commit` equals the work item's `baseCommit`, the source is "since its base commit"; otherwise it is "since the commit it last shares with" the base branch.

**The view's changed files are read again where the base moved and the head did not.** `apps/desktop/src/daemon/daemon-reads.ts` read the changed files only when the head moved, which was enough while they were read from `baseCommit`. Read from the shared commit, they change when the base takes the branch's commits, and the head stays. The read now runs again where the distance to the base changed and the head stayed. The case `reads the view's list again where the base moved while the head stayed ...` of `apps/desktop/test/daemon-diffs.test.ts` pins it: once the base fast-forwards to the head, the view's list is empty, as the branch's source is.

**A client's path is refused unless it names a place inside the worktree in one spelling.** An empty path, an empty part, `.` and `..` are refused. A path from the disk's top opens with an empty part, so the same rule refuses it. A second guard, `isAbsolute`, stood beside that rule until `bd53bddc`. On a POSIX system no path reaches it that the empty part has not refused already, so no case could watch it, and it was removed rather than kept. The mutation run that removed it was cut by the session's restart before its verdict, so the grounds are read from the code, not run. Owlery builds for macOS, and a build for Windows, where `C:\` opens no empty part, would need the guard back.

**The window's handlers of the three answers do nothing in this phase.** `apps/desktop/src/renderer/renderer.ts` must name a handler for each kind of `ServerMessage`, and no part of the window asks for a diff before phase 3, so the three handlers let each answer go. Phase 3 replaces them.

**`apps/desktop/src/daemon/daemon.ts` stands at 886 lines, past the guide of 800 and 880 at the base.** The six lines are the field, the construction, the handler table's entry and the wait at the close of the diffs' subject, which is how *Scope* item 4 has every subject wired. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` names the file, and whether it still holds one subject is the proofer's to judge.

**How each new case was seen red.** The cases of `apps/desktop/test/diff-text.test.ts` and `apps/desktop/test/diff-reads.test.ts` were first run against no module, which fails at the import and pins no guard. The guards were shown watched by `agentic mutate` after the commit:

| Unit | Mutants | Red | Survived, and what was done |
|---|---|---|---|
| `apps/desktop/src/daemon/diff-text.ts` | 11 | 11 | none |
| `apps/desktop/src/daemon/diff-reads.ts` | 30, then 2 | 29, then 2 | the bound raised to 4 MiB survived; the case of the bound was rewritten to pin 2 MiB from both sides, and both a raised and a lowered bound then went red |
| `apps/desktop/src/daemon/daemon-diffs.ts` | 8 before the restart, of which 4 got a verdict; then 4 | 3, then 4 | the echoed source carrying the client's extra field survived; the case now compares the echoed source whole, and the same mutant then went red. The run with the `isAbsolute` guard removed was cut by the restart and has no verdict; the guard was removed in `bd53bddc`, for the grounds above. The other mutants each went red: a commit that is no text taken as one, a `.` part and an empty part let through, a read the close does not wait for, a work item the store does not hold, and an extra field in the answer |
| `changesFrom` and its use in `branchChanges`, `apps/desktop/src/daemon/branch-since-base.ts` | 3 | 3 | none: `baseCommit` in place of the shared commit, an empty commit where the two share none, and a range that starts a commit earlier |
| the wiring in `apps/desktop/src/daemon/daemon-handlers.ts` | 2 | 2 | none: `readDiffFiles` and `readFileAt` each sent to the wrong read |
| the re-read in `apps/desktop/src/daemon/daemon-reads.ts` | 2 | 2 | none: no re-read where the head stayed, and the view's files read from `baseCommit` |
| the wait at the close in `apps/desktop/src/daemon/daemon.ts` | 1 | 1 | none: a close that does not wait for the diffs' reads ended within the case's 400 ms |

The case of `changesFrom` in `apps/desktop/test/branch-since-base.test.ts` was seen red with `changesFrom is not a function` before the function was written.

**A mutant was left on disk by the session's restart, and was undone by hand.** The orchestrator's session restarted while `agentic mutate` held `daemon-diffs.ts` with the `isAbsolute` guard removed, and the copy the command keeps in memory ended with it. `git diff` then showed that one line alone. The line was put back with the `Edit` tool, and `git diff --quiet` then exited 0 against `bedb6835`, the commit made before the run.

**The runs of the phase's *Verified by* cell, at `bd53bddc`.** `pnpm run typecheck` in `apps/desktop` exited 0. `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only 0ec0e9d6 HEAD` names printed 174 files, with the four the cell names among them. The 144 of the layers `logic`, `process` and `pty` ran in one `node scripts/test-in-electron.mjs <files>` and exited 0: 142 files passed and 2 skipped (`test/pane-memory.test.ts` and `test/pane-first-start.test.ts`, whose cases run only under their own variables). The phase changed `apps/desktop/src/`, which the built app is built from, so the built-app files ran as `OWLERY_BACKGROUND=1 pnpm run test:app` and exited 0: 28 passed and 3 skipped (`test/role-session.test.ts`, `test/screenshots.test.ts` and `test/pane-session.test.ts`, each run only under its own command). The listing names no test file for this phase's records. The cell's real path for acceptance rows 3, 5 and 13 is the `pty` file `apps/desktop/test/daemon-diffs.test.ts`, which starts a `Daemon` on a world with a merged base, a staged and an unstaged change, an untracked and an ignored file, and asks it over its socket; it is among the 144.

**The screenshot run was not taken.** The phase changed `apps/desktop/src/renderer/renderer.ts` and `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, but it changed nothing the window draws: the three new handlers let their answers go. The cell of phase 1 does not name the run, and the cell of phase 3, which draws the tab, does.
