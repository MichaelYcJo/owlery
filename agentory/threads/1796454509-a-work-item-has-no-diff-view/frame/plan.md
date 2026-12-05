# Implementation Plan: a work item has no diff view (#62)

## Technical context

The tree as read at `1519bfd2`.

The work builds on these files, each with the *Grounding* fact of `frame/design.md` that shows what the plan assumes of it:

- `apps/desktop/src/daemon/branch-since-base.ts`, the reader of the right column's commits and changed files (G1).
- `apps/desktop/src/daemon/daemon-reads.ts` and `apps/desktop/src/shared/protocol.ts`, the form of a request a client sends and its one answer (G2).
- `apps/desktop/src/renderer/sheet.ts`, `apps/desktop/src/renderer/tabs.ts` and `apps/desktop/src/renderer/work-item-view.ts`, the inspection sheet's place behind a tab, which the Changes tab takes beside it (G3).
- `apps/desktop/src/shared/protocol-back-records.ts`, a finding's places, its round's target and its fix's commit (G4).
- `apps/desktop/src/daemon/hooks.ts`, `apps/desktop/src/daemon/daemon-panes.ts` and `apps/desktop/src/daemon/agent-events.ts`, the hook relay and the events a pane's turn starts and ends at (G5, G6, G7).
- git's temporary index, which writes a worktree's tree and touches nothing of the person's (G8).
- `apps/desktop/build.mjs` and the content policy of `apps/desktop/src/renderer/index.html`, which CodeMirror 6 fits as it stands (G9, G10).
- `apps/desktop/src/preload/preload.ts`, the page's way to open a file in the person's editor (G12).
- `apps/desktop/test/memory.ts` and `apps/desktop/test/memory.test.ts`, the measurement whose scenarios phase 4 adds to.
- `apps/desktop/test/screenshots-scene.ts` and `apps/desktop/test/screenshots-views.ts`, the screenshot run's scene and views, which phase 3 adds to.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Draw each file's git hunks as one read-only CodeMirror 6 document, with line decorations, both sides' numbers in the gutter and a head row for each hunk | A file's document holds only its hunks' lines, so a person cannot expand the context around a hunk inside the tab. GitHub Desktop offers that expansion. | chosen: the hunks a person sees are git's, so #63 stages exactly the hunk drawn (H3). CodeMirror 6 draws only the lines in its viewport, needs no worker under the window's content policy, and adds what design *Grounding* G9 measured to the renderer's bundle (G10). It is the cheaper of the two components the "Editor component" row names, and its measurement is the one this work can make. |
| Monaco's diff editor | Monaco unpacks to more than forty times the size of the two CodeMirror packages taken (G9), and its diff editor takes two whole texts and computes its own changes (G11), so a hunk it draws is not the hunk `git apply` takes, and both whole files are held for each file shown. The language services that are Monaco's advantage go unused, as the "Editor component" row says. | rejected |
| `@codemirror/merge`'s unified view | It takes the old and the new file whole and computes its own chunks (G11): the chunks differ from git's hunks that #63 stages, and both texts of every file shown are held. | rejected |
| Draw the diff as rows of the page with no component | The page then holds a row for every line of a file, and the tab would measure no component, so neither open row gets a number. | rejected |
| A split view of two columns | The stage was 764 px wide in the reference scene, and two columns of code beside the right column leave each about 360 px. | rejected; *Scope* item 19 |
| Bound a turn by snapshots of the worktree at its prompt and at its end, and hold the prompt's hook until the start snapshot is written | The person's prompt waits for the start snapshot, for the time design *Grounding* G8 measured and 2 s at most (G6). A file of the person's changed while a turn of another pane runs falls inside that turn (acceptance row 9 says so). | chosen: the turn holds what the agent committed and what it left uncommitted, read from hooks and git as the issue asks, and no change the agent makes after the prompt falls outside it. Whether the wait is acceptable is `frame/questions.md` Q2. |
| Write the start snapshot without holding the hook | A fast agent's first change can land before the snapshot ends, and that change then falls outside the turn with nothing to say so. | rejected |
| Bound a turn by `HEAD` at its prompt and at its end | A turn that commits nothing shows nothing, and an agent in a pane often leaves its change uncommitted. | rejected |
| Read a turn's changes from the paths the agent's edit tools name in `PreToolUse` and `PostToolUse` | A change made through a shell command names no path, so the turn misses it. | rejected |
| Read Claude Code's own file history of a session | Its format is not public, it holds only what the edit tools wrote, and it is Claude Code's alone, so a pane of another agent would never have a turn. | rejected |
| Keep each turn's snapshots in a ref of the repository so git keeps them | A ref of Owlery's own stands in the person's repository, lists in their tools and is pushed by a push of every ref. | rejected: the trees stay objects no ref holds, and a turn whose tree git removed says so (acceptance row 9). |
| The branch's source and the right column read from the commit the head last shares with the base branch | A base branch that moved on a fetch moves that commit too, so the list changes at a fetch with no commit of the work item. | chosen: after a merge of the base, the range from `baseCommit` lists the base's own files as the work's (G1), and the commit both last share is what a pull request against that base shows. |
| Keep the right column's range from `baseCommit` and give the tab the shared commit's | The column and the tab list different files after a merge of the base. | rejected |
| A finding opens the file as its round's `target:` commit holds it | The file at that commit may differ from the head's, so the person reads an older line. | chosen: the finding's line number counts lines of that commit, and only there does the line say what the round read. The fix's diff beside it shows what changed after. |
| A finding opens the file at the head, at the same line number | Any change above the line after the round moves it, and the tab marks the wrong line. | rejected |
| Send a source's whole diff in one answer | A branch of 2,000 files sends every hunk before the first is drawn, and the window holds them all. | rejected: the list comes first and each file's hunks on its own request (H2). |
| Place the tab's drawing, the turns and the diff reads in `apps/desktop/src/renderer/shared.ts`, `apps/desktop/src/daemon/daemon-panes.ts` and `apps/desktop/src/daemon/daemon-reads.ts` | Each file answers for other subjects and stands near 800 lines or past it (design *Grounding*), and a change of one subject would carry the others into every diff and every read. | rejected: each new subject has a module of its own (design *Scope* items 2 to 10). |
| Add the hold of the prompt's connection to `apps/desktop/src/daemon/hooks.ts` | None: that file answers for the hook socket, and when its connection closes is that subject. | chosen |
| Name the source chooser's words, the bar's sentences and the tab's controls' words | None: no other program reads them, and the shots and `docs/design.md` *The voice of the window's words* hold them at review. | left to the build: no other person, program or later phase breaks on either wording, and #63 and #65 add controls at the places H4 names, not at a word. |
| The daemon's bound on a file's diff and on a source's list, and how many files of a list the tab draws at once | None: the results of acceptance rows 2 and 12 hold for any bound, and the measurement publishes what the build took. | left to the build: the reader is phase 4, which reads the bounds the build took in `trail/phases/phase-1.md` and `trail/phases/phase-3.md` under `## What this phase found` and names them in `apps/desktop/measurements/diff-view.md`. |
| Whether the window keeps the hunks of a file that left the screen, and for how long | None: acceptance row 2 holds the drawing, and the memory of either way is what phase 4 measures. | left to the build: the reader is phase 4, which reads what phase 3 took in `trail/phases/phase-3.md` under `## What this phase found` and measures it. |
| How the copy of the worktree's index is made, and where the snapshot's index file stands in the daemon's run folder | None: no person or program reads the file, and acceptance row 7 holds the result. | left to the build: no other person, program or later phase breaks on either way. |
| The kinds of a changed path beyond added, deleted and modified: a change of mode alone, a symbolic link, a submodule and a file of no newline | Each takes one of the three statuses of H2 or a body of H2, and a kind the build meets that none fits is a gap. | left to the build: the reader is the proofer, which reads in `trail/phases/phase-1.md` under `## What this phase found` which status and body each kind took. |
| Which events re-read an open tab beyond those design *Scope* item 8 names, and the shots' views' names | None: no other program reads them. | left to the build: no other person, program or later phase breaks on either way. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The diff reads and the messages for the sources `branch`, `staged`, `unstaged` and `commit`, and `readFileAt`: design *Scope* items 2, 3, 4, 11 and 12; H1 but `turn`, H2 and H3. The right column's changed files read from the shared commit (acceptance row 3). | `pnpm run typecheck` in `apps/desktop`; the files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, through `node apps/desktop/scripts/test-in-electron.mjs <files>`, with `apps/desktop/test/diff-text.test.ts`, `apps/desktop/test/diff-reads.test.ts`, `apps/desktop/test/daemon-diffs.test.ts` and `apps/desktop/test/branch-since-base.test.ts` among them. Acceptance rows 3, 5 and 13 on the real path: a `pty` case starts a `Daemon` on a world with a merged base, a staged and an unstaged change, an untracked and an ignored file, and asks it over its socket. | |
| 2 | H2 | The bounds of a turn and the source `turn`: design *Scope* items 5 and 6; H1's `turn` and H5. | `pnpm run typecheck` in `apps/desktop`; the files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, with `apps/desktop/test/worktree-snapshot.test.ts`, `apps/desktop/test/turn-bounds.test.ts` and `apps/desktop/test/hooks.test.ts` among them. Acceptance rows 6 to 9 on the real path: a `pty` case starts a `Daemon`, a pane of a stand-in CLI, and the relay command of `apps/desktop/src/daemon/hooks.ts` as written, with each hook event's JSON, and reads when the relay ended and what the source `turn` answers. A run with a real `claude` needs a login session no agent of this release runs, so it is `frame/questions.md` Q1, the owner's. | |
| 3 | H1, H2, H3, H5 | The Changes tab, its presses and the finding's file: design *Scope* items 1, 7, 8, 9, 10, 13, 14 and 15; H4. | `pnpm run typecheck` in `apps/desktop`; the files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, with `apps/desktop/test/view-diff.test.ts` among them; the built-app file `apps/desktop/test/diff-view.test.ts` and each other built-app file the listing prints, through the launcher, which takes the machine's turn; `pnpm --filter @owlery/desktop run screenshots`. Acceptance rows 1, 2, 4, 10, 11, 12, 13 and 14 on the real path: the built app started with `OWLERY_BACKGROUND=1`, with the daemon it starts, on a world of real git, pressed through the page. | |
| 4 | H2, and the bounds and the keeping phases 1 and 3 took | The measurement of acceptance row 15: design *Scope* item 16, and the new scenarios of `apps/desktop/test/memory.ts`. | `OWLERY_BACKGROUND=1 OWLERY_MEMORY_SCENARIOS=<the new scenarios and four> pnpm run measure:memory` in `apps/desktop`, which starts the built app; the cases of `apps/desktop/test/memory.test.ts` without the variable. | |

## Overlap with the release

The release's other work items were read on 2026-12-05 after `git fetch --all --prune`. Each branch of #863, #59, #60 and #61 held only its routing commit on `3d6b5be9`, so no frame of theirs was committed. #63, #65, #66, #64 and #67 had no branch. Where an item meets this one, the row names what both change by its issue's *Done when*.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #863 | `apps/desktop/package.json`: its version move, and this work's two dependencies, with `pnpm-lock.yaml`. | #863 | The routing places the version move first in the release. The two edits stand on different lines, and this work's merge of the base takes the version as it is. |
| #61 | `apps/desktop/src/daemon/daemon-panes.ts`, where the pane's hook events arrive: #61 keeps each session's id from them, and this work hands the start and end events to the turns. `apps/desktop/src/daemon/hooks.ts`, if #61 changes the relay or the socket. | #62 | #63 and #65 stand on this work, then #66, #64 and #67 on them, so it is the head of the release's longest track. This work's change at that file is one call and the hold of one connection, so #61 takes it at its merge of the base with little to read. Neither reads what the other keeps. |
| #59 | `apps/desktop/src/renderer/shared.ts`, where the view's right column draws its commits, its changed files and its setup: this work makes two rows pressable and #59 changes what the setup shows. | #62 | The same longest track. The two change different sections of the file. |
| #60 | A snapshot of a worktree's uncommitted and untracked files, which #60 keeps at an archive and this work writes at each turn's bound. If #60's frame writes such a tree, both stand on `apps/desktop/src/daemon/worktree-snapshot.ts`. | #62 | The same longest track. The later item takes the module at its merge of the base and keeps one writer of a snapshot. |
| #63 and #65 | The Changes tab and its places of H4: #63 adds staging, commit and push, and #65 line comments. | #62 | Both issues say they depend on #62 and build on H1 to H4. |
| #66, #64 and #67 | The view's right column and the inspection's place, after #63 and #65. | #62 | Each stands on #63 or #65, which stand on this work. |

## Operational impact

The desktop app gains two dependencies, `@codemirror/view` and `@codemirror/state`, each under MIT, and the renderer's bundle grows by what design *Grounding* G9 measured of them. A Claude Code pane's prompt now waits for the daemon's start snapshot of its worktree, at most 2 seconds, and each turn writes two trees into the repository's objects, which no ref holds and git's own cleaning removes. The protocol between the daemon and the window gains three requests and their answers, and a daemon of an earlier build refuses them as design acceptance row 13 states.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-05 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject | The frame at `ab07c2c5`, read against #62's *Done when*: the list and each file's diff drawn while visible, the last turn bounded by hook-timed snapshots, a finding opening its line beside the fixing commit, uncommitted changes as their own sources, the large-diff bounds, Korean text, and phase 4's measurement of memory and open time for CodeMirror 6 each stand in *Scope* and *Phases*; the wait at each prompt is the owner's Q2 with the hold as its default | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
