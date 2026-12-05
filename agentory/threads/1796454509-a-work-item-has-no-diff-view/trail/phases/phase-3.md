# Phase 3: 1796454509-a-work-item-has-no-diff-view

## What this phase found

**The frame held.** Before the build, the frame was judged against `frame/design.md` *Scope* items 1, 7 to 10 and 13 to 15, H1 to H5, acceptance rows 1, 2, 4 and 9 to 14, and against the tree at `2b0aae35`. No part of it contradicts the tree. The build fills the gaps below, which the frame leaves open.

- **The bar cannot tell why the branch is read from the base commit.** H1 reads the branch from `baseCommit` where no base branch is recorded, where the base branch names no commit, and where the two share none. H2's answer carries the sides and no cause. So the bar says "No base branch is recorded." where none is, and otherwise says the branch is read since the commit it started from, which is `baseCommit` in both other cases. A sentence that names the cause needs a field of H2, which #63 or a later issue can add.
- **The finding's file and the fix's diff stand one above the other, each scrolling on its own.** Acceptance row 11 and the rule change for `docs/design.md` say the fix's diff stands "beside" the file. *Scope* item 19 keeps out a split of two columns, since the stage is about 764 px wide. The two halves therefore stack, and each half scrolls on its own. The shot `night-watch-dark-finding.png` shows it.
- **The page marks git's "No newline at end of file" on the line it follows.** H4 names `data-path`, `data-hunk`, `data-old` and `data-new`. A line whose `noNewline` H2 sets also carries `data-no-newline`, so #63 can read it.
- **The newline that ends a file is not drawn as a line of its own.** `drawText` in `apps/desktop/src/renderer/diff-editor.ts` drops one trailing newline before it draws a file's text, so a file of three lines draws three lines and not a fourth empty one.
- **The places of the sheet's tab and the Changes tab are their own strip.** H4 and G3 do not say where the Changes tab stands in the markup. The sheet's tab and the Changes tab stand in `#place-tabs`, the panes' tabs stay in `#tabs`, and both stand in `#tab-strip`, which scrolls sideways as `#tabs` did. The built-app files that count `#tabs .tab` count the panes' tabs alone, as before, and the cases that read the sheet's tab read it at `#place-tabs`.
- **A file the tab does not draw is asked for again each time it comes back near the screen.** A binary or too-large file keeps no drawing and no waiting request, so a scroll that brings it back asks for its body again. The answer is a few bytes, and the daemon reads its counts again. The proofer reads whether that is worth a cache.

**The row `Name the source chooser's words, the bar's sentences and the tab's controls' words` of `frame/plan.md` *Alternatives considered*, left to the build.** The chooser offers "Branch", "Staged", "Not staged", "Last turn", and "Commit" followed by the short commit once a commit was pressed. A finding opened from the sheet shows "Finding N of round R". The control beside the chooser is "Refresh". The sentences stand in `apps/desktop/src/renderer/view/diff.ts`, and `apps/desktop/test/view-diff.test.ts` holds each one.

**The row `The daemon's bound on a file's diff and on a source's list, and how many files of a list the tab draws at once` of `frame/plan.md` *Alternatives considered*, left to the build.** Phase 1 took the daemon's bounds (`trail/phases/phase-1.md`). The tab puts no count on the files it draws at once. It puts every file's head in the page, 2,001 heads in the case of 2,001 files. It asks for a file's body when the file's place comes within 400 px above or below the visible part of the tab (`NEAR_SCREEN` in `apps/desktop/src/renderer/diff-view.ts`). A file not drawn keeps the height its counts give it: one line of the caption's height for each changed line and one more, 2,000 lines at most (`ROWS_KEPT`), or one line for a binary file. So the scroll bar stays near its length once the files are drawn. Phase 4 reads this.

**The row `Whether the window keeps the hunks of a file that left the screen, and for how long` of `frame/plan.md` *Alternatives considered*, left to the build.** The window keeps no file's hunks after its place leaves the 400 px margin. When the place leaves, its CodeMirror drawing is destroyed, its answer is let go, and a request still waiting is marked so its answer is dropped on arrival. The place keeps the height it was drawn at. When the tab leaves the front, every drawing, answer and waiting request is let go, and the observer is disconnected. Phase 4 measures this.

**The row `Which events re-read an open tab beyond those design Scope item 8 names, and the shots' views' names` of `frame/plan.md` *Alternatives considered*, left to the build.** The tab reads its list again where `changesKey` moves. That key is made of the work item's head, its changes' counts, and the state of each of its panes with the time that state began. So a turn that ended and a next turn that started between two lists still move it. The tab also reads its list again at a press of "Refresh". The shots' views are `changes` and `finding`.

**The refusal of a running turn whose snapshot at the read failed has its own sentence.** Phase 2's build gave git's words alone. `apps/desktop/src/daemon/turn-bounds.ts` now refuses the read with "Owlery could not take the snapshot of the worktree when the running turn was read, so it cannot read the turn: <git's words>", as acceptance row 9 and H2 state (`b9dc6561`).

**How each new case was seen red.**

- **The case of the refusal**, in `apps/desktop/test/turn-bounds.test.ts`, failed against phase 2's code: `expected [Function] to throw error including 'Owlery could not take the snapshot of…' but got 'fatal: unable to write new index file'`.
- **The cases of `apps/desktop/test/view-diff.test.ts`** were written with the module and passed at their first run, so no run showed them red before the code. `agentic mutate` showed their guards, as the table below states.
- **The built-app cases of `apps/desktop/test/diff-view.test.ts`** failed at their first runs against the page's own defects. Those runs found:
  - the sheet's tab missing from the strip, since the view opened before the inspection's mark;
  - the Korean file not drawn, since it stands last in byte order;
  - the large file's sentence never drawn, since no room was kept for files not drawn.

  The case and the page were corrected until the six cases passed.

The guards were then shown watched by `agentic mutate` after the commits. Each file's `git hash-object` was noted before its run and was the same after it. The page's mutants ran against `apps/desktop/test/diff-view.test.ts` through the launcher, one run at a time.

| Unit | Mutants | Red | Survived, and what was done |
|---|---|---|---|
| `apps/desktop/src/renderer/view/diff.ts` | 32, then 1 | 30, then 1 | Two survived. The first dropped `stateSince` from `changesKey`; the key case now holds a pane in the same state since a later time, and the mutant went red. The second dropped `turn.endedAt === null \|\|` from the bar's sentence of a running turn. It is equivalent, since `ended()` in `apps/desktop/src/daemon/turn-bounds.ts` sets `endedAt` and `endedBy` together. |
| `apps/desktop/src/daemon/turn-bounds.ts`, the running turn's refusal | 2 | 2 | none: the read's failure taken without its sentence, and the sentence's words for the running turn |
| `apps/desktop/src/renderer/diff-view.ts` | 5 | 5 | none: no drawing let go, every file asked at once, no read again at a moved key, no refusal said, and the staged source as the default |
| `apps/desktop/src/renderer/tabs.ts` | 1 | 1 | none: a pane's tab that leaves the Changes tab in front |
| `apps/desktop/src/renderer/shared.ts` | 2 | 2 | none: a commit's row and a file's row that open nothing |
| `apps/desktop/src/renderer/finding-view.ts` | 2 | 2 | none: the file read at the fix's commit, and the fix's hunks not drawn. A first form of the second mutant removed an `if` line and left its `else`, so the build failed. It ran again as `if (false)` and went red at the case's assertion. |
| `apps/desktop/src/renderer/diff-editor.ts` | 3 | 3 | none: the trailing newline drawn, the marked line's class, and `data-new` |
| `apps/desktop/src/renderer/sheet.ts` | 1 | 1 | none: the sheet left in front after a finding's place was pressed |
| `apps/desktop/src/renderer/work-item-view.ts` | 2, then 1 | 1, then 1 | One survived: a press of a commit's row that did not take the sheet out of the front. No case pressed a commit while the sheet was in front. The case of acceptance row 4 now does, in `aa83936a`, and the mutant went red. The other went red: a view left without letting the tab go. |

**`apps/desktop/src/renderer/index.html` stands at 1,524 lines, past its guide of 800: 1,476 at the base.** The 48 lines are the style of the tab, its bar, a file's head and body, the drawn lines, the finding's two halves, the strip of places, and the tab's section. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` names it, with `apps/desktop/src/daemon/daemon.ts`, which phase 2 grew. Whether each still holds one subject is the proofer's to judge. `apps/desktop/src/renderer/shared.ts` stands at 783 lines and `apps/desktop/src/renderer/renderer.ts` at 770, both under the guide.

**The tab strip now scrolls in a view of three tabs.** At the screenshot scene's width, the sheet's tab, the Changes tab and one pane's tab overflow the strip. The pane's tab is cut at "Claude C", and the strip's scroll bar shows under it. Before this phase, the strip scrolled only where four panes' tabs overflowed it (#560). Its design is unchanged: the strip scrolls where its tabs overflow it. The shots show it, and the proofer judges whether the width is right.

**In the light appearance an added line's ground stands close to a removed line's.** `night-watch-light-finding.png` shows the fix's removed lines on `--selected` and its added line on `--added` at 16%, and the two grounds differ little. The `+` in `--added` and the `−` in `--removed` before each line tell them apart. The proofer judges the contrast against `docs/design.md`.

**Two commits' trailers are not read by git.** `b9dc6561` and `1eaf14a0` carry `IADD-Routing:` in a paragraph of its own before the paragraph of `Co-Authored-By:`. `git log --format='%(trailers:key=IADD-Routing,valueonly)'` prints nothing for them, since git reads the trailers of the last paragraph alone. Every later commit carries both in one paragraph. The commits are not rewritten, since a pushed commit is never amended.

**The runs of the phase's *Verified by* cell.**

- **The listing and the typecheck.** `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only 2b0aae35 HEAD` named printed 277 files at `aa83936a`, the cell's `test/view-diff.test.ts` and `test/turn-bounds.test.ts` among them: 245 of the layers `logic`, `process` and `pty`, and 32 built-app files. `pnpm run typecheck` in `apps/desktop` exited 0 at `14897024`.
- **The 245 files of the first three layers** ran in one `node scripts/test-in-electron.mjs <files>` under `caffeinate -s -i` at `aa83936a`: 242 passed, 2 skipped (`test/pane-first-start.test.ts` and `test/pane-memory.test.ts`, each behind a `skipIf` of its own variable) and 1 failed. The failure was this phase's: the case of `apps/desktop/test/themes.test.ts` that refuses a property the style reads and nothing defines named `--rows`, which the page's script set and no rule defined. The rule of a file's body now defines it (`d2a6cd21`). The five files the listing prints for `apps/desktop/src/renderer/index.html` then ran at `d2a6cd21` and passed, 56 cases.
- **The built-app files** ran as `OWLERY_BACKGROUND=1 pnpm run test:app` under `caffeinate -s -i` at `d2a6cd21`, which runs all 32: 28 passed, 3 skipped (`test/screenshots.test.ts`, run by the command below, and `test/pane-session.test.ts` and `test/role-session.test.ts`, each behind a variable of its own), and 1 failed. The failure was this phase's: `apps/desktop/test/screenshot-command.test.ts` names each shot of the run, and the run now has the views `changes` and `finding`. The case now names them and counts 288 shots in the three themes (`14897024`), and the file then passed alone, 8 cases. `apps/desktop/test/diff-view.test.ts` passed in the batch, 6 cases.
- **The screenshot run.** `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots` under `caffeinate -s -i` at `aa83936a` exited 0 and wrote 96 shots. The four shots of the views `changes` and `finding`, in dark and light, were opened and are committed under `screenshots/` (`d3b7a3c4`). The commits after `aa83936a` change no code the shots draw but the style rule of `d2a6cd21`, which defines `--rows` as 0 where the page's script then sets it on each file's body, as before.

**Acceptance rows 1, 2, 4, 10, 11, 12, 13 and 14 on the real path** ran in `apps/desktop/test/diff-view.test.ts`: the built app started with `OWLERY_BACKGROUND=1`, with the daemon it starts, on temporary repositories of real git, pressed through the page. Two parts of those rows did not run there, and `gaps.md` names each:

- the press of "Open in editor" of row 12, which would open an editor on the machine;
- the refusals of row 13 of a commit git cannot read and of a daemon of another build. Phase 1's `pty` case ran them on a real `Daemon`, and the built-app case ran the refusal of a gone worktree.

**The read of the range found five comments that said what the code does not.** `agentic range agentory/threads/1796454509-a-work-item-has-no-diff-view --from 2b0aae35 --out <scratch>/range.txt` at `aa83936a` was read to its last line, 5,008 lines. The fixes are in `5e67b911`:

- The comment on `READ_ONLY` in `apps/desktop/src/renderer/diff-editor.ts` said it holds the page's theme. It holds none; the colours stand in `apps/desktop/src/renderer/index.html`.
- The header of `apps/desktop/src/renderer/tabs.ts` did not name the Changes tab.
- The docstring of `backParts` in `apps/desktop/src/renderer/shared.ts` did not say that a view's acts make each place of a finding a button.
- The header of `apps/desktop/src/renderer/work-item-view.ts` held a line past the comment's width.
- A comment of the view `tabs` in `apps/desktop/test/screenshots-views.ts` said the Changes tab "now" stands among the tabs, a word of history.

After the read, `git diff aa83936a HEAD -- apps/desktop/src apps/desktop/test` was read whole: the five comments, the style rule of `d2a6cd21` and the case of `14897024`. The records `gaps.md`, `frame/plan.md` and this file were read at HEAD as written.
