# Review round 2: 1796454509-a-work-item-has-no-diff-view

```iadd
target: e9e3bcb2, fixes 5a7b89e7..e9e3bcb2
```

This is the verifying round after round 1's fix pass and a merge of the release branch. Its range `5a7b89e7..e9e3bcb2` holds the fix pass `d75f195a`..`e7dd2094`, the close commit `bba09b98`, the fold `a9c78de0`, and the merge `e9e3bcb2` of `origin/release/v0.5.0` at `0f038009`, which brought #61's pane records, resume and bring-in (#896). The round read the branch's own commits with `git log --no-merges -p 5a7b89e7..e9e3bcb2 ^0f038009`, the resolution with `git show --remerge-diff --ignore-submodules=none e9e3bcb2`, and held both against the merged tree. It reviewed none of #61's own text.

Carried from round 1 as coordinates, not re-established: where each subject of the work lives (*Scope* items 2 to 10), what the builders' mutation tables in `trail/phases/phase-1.md` to `phase-4.md` claim, and round 1's reading of H1 to H5 for the code the range did not touch. Re-derived here: every close of round 1, the merge's seven resolutions, the merged `agentEvent`, and the tab strip at the app's window size.

Finding 7 of round 1 was closed `deferred` to the framer's fold of `frame/plan.md`. The fold `a9c78de0` wrote both sentences its close gives, word for word: the `chosen` row of the diff component at `frame/plan.md:24` and *Operational impact* at `frame/plan.md:76` now name what `apps/desktop/measurements/diff-view.md` *The renderer's bundle* measured, 498,958 bytes, read. It stands deferred and is not written up again.

## Findings

### 1. At the app's own window size the Changes tab pushes the first pane's tab past the strip's edge, and the window draws a form of the tab strip that `docs/design.md` does not state

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/work-item-view.ts:202-203`, `apps/desktop/src/renderer/index.html:431-432`, `docs/design.md:465`, `docs/design.ko.md:465`
evidence: read `agentory/threads/1796454509-a-work-item-has-no-diff-view/screenshots/night-watch-dark-changes.png`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/screenshots/night-watch-light-finding.png`, the same dark shot at `a9c78de0`, `agentory/threads/1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot/screenshots/night-watch-dark-tabs.png`, `apps/desktop/src/main/window-size.ts:6`, `apps/desktop/src/renderer/index.html:430-440`, `apps/desktop/src/renderer/view/stage.ts:53`; executed `grep -rn "scrollIntoView\|scrollLeft" apps/desktop/src/renderer/*.ts`, which prints no line of `tabs.ts` or `work-item-view.ts`, and `grep -n -i "strip" docs/design.md`, which prints only `--strip-height` and Orca's row
```

Why it matters: the app opens its window at 1440 by 900 (`window-size.ts:6`). At that size, in the work item's view the shots draw, the pane bar holds "Inspection sheet", "Changes" and then the first pane's tab cut to "Clau", in the dark shot of the Changes tab and the light shot of the finding, the two this round opened at the merged head. At `a9c78de0`, before the merge, the same tab read "Claude C". The pane bar's right holds "Side by side", one button per pane kind with the continue variant (`view/stage.ts:53`), and since #61 the conversations' icon. What is left for `#tab-strip` holds two tabs and a few letters of the third. The strip scrolls (`index.html:432`), and its scroll bar takes part of the 34px bar's height: in every shot that overflows, the tabs' labels stand above the line of the buttons' words, and the tab in front stands shorter than the bar. Nothing scrolls the tab in front into view when its pane comes in front or a new pane opens. The grep above finds no such call in the strip's modules, so a pane opened from "+ Claude Code" in a view with records comes in front with its tab out of sight.

`docs/design.md` *Principles* item 8 says every form is stated in the document, and that a change needing a form it does not state adds the form first. The document states no form of a strip whose tabs overflow it. The row "A pane's tab" (`docs/design.md:465`, `docs/design.ko.md:465`) says the tab in front shows which pane has the keyboard, by its edge and its label in `--terminal-strong`. A tab past the strip's edge shows neither. The strip overflowed before this work only with three panes or more (#61's own shot `night-watch-dark-tabs.png`). This work's tab, which the row now places "in every view", makes the overflow the form of every work item's view at the app's own size from the first pane on. The merge's two test changes (`apps/desktop/test/pane-tabs.test.ts`, `openTabMenu`, and the view `resume` of `apps/desktop/test/screenshots-views.ts`) scroll a tab into view before they press it, as a person would have to, and change nothing a person sees. So no case holds where the tab in front stands.

Round 1 read the same strip at "Claude C" and judged it no finding, since `docs/design.md` states no width the tabs must fit. That still holds: no width is stated. This round's ground is the form the window now draws in every view, which the document does not state, and the tab in front, which the row says is seen. H4 places "Changes" in `#place-tabs` after the sheet's tab for #63 and #65, so the fix keeps that place. The choice of the strip's form is a design choice, so the fix is described in sentences.

```text
1. docs/design.md, row "A pane's tab", and docs/design.ko.md, row "터미널 칸의 탭", in the same commit: state the strip's form where its tabs are wider than the room the pane bar leaves them. The strip scrolls sideways, its scroll bar takes none of the bar's height, so every tab keeps the bar's height and its label the buttons' line, and the tab that comes in front is scrolled into the strip's view. Only a change of the tab in front scrolls the strip, so a person's own scroll stays across the lists the daemon sends.
2. apps/desktop/src/renderer/index.html, at `#tab-strip`: draw the strip so its scroll bar takes none of the bar's height, or draw no scroll bar and a mark at the strip's edge that says tabs lie beyond it; the comment at line 431 says which.
3. apps/desktop/src/renderer/work-item-view.ts, after the strip is drawn (line 203): where the tab in front differs from the one the last drawing had in front, set `#tab-strip`'s `scrollLeft` so that tab's box stands inside the strip's box. The page then also keeps a note of the last tab in front (NAME NOT IN TREE: no such note stands in the module today).
4. A built-app case, beside the case of the tabs in `apps/desktop/test/pane-tabs.test.ts`, opens a work item with records and three panes at the app's window size, brings the last pane in front, and reads that its tab's box stands inside `#tab-strip`'s box and that each tab is as high as `#pane-bar`.
5. The screenshot run takes the four shots of this work item again.
Another form, such as the buttons that open a pane gathered under one button, is as good where the document states it first; the fix pass or the person who owns docs/design.md picks it.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `DIFF_OPTIONS` (`apps/desktop/src/daemon/diff-reads.ts:50`) now holds `--no-color`, `--no-ext-diff`, `--no-textconv` and `--no-renames` alone, and the read of one file's hunks adds `-U3` and the two prefixes in its own arguments (`diff-reads.ts:318`), read. `grep -n "DIFF_OPTIONS\|-U\|prefix=" apps/desktop/src/daemon/*.ts` (executed) prints those three uses alone, so no other read of the module lost the context or the prefixes. Round 1's listing, run again at the target over the merge base `0f038009` with the options as they now stand, printed 8,846 bytes and no hunk head (executed). The close's list of what the replaced options handled matches the code, and its new cases ran green here: `node scripts/test-in-electron.mjs test/diff-reads.test.ts test/themes.test.ts`, 30 cases passed (executed). The close reports its mutants killed, read as a claim.

```iadd
confirms: round-1#2
```
What holds: every `EditorState.create` of the renderer, four of them, all in `apps/desktop/src/renderer/diff-editor.ts:85`, `:95`, `:102` and `:110`, takes `READ_ONLY`, which opens with `EditorState.lineSeparator.of("\n")` (`diff-editor.ts:67`). The list was made with `grep -rn "EditorState.create\|new EditorView" apps/desktop/src/renderer/` (executed). Round 1's probe, written again from its `## Probes` row and run once, gave 5 document lines for 4 rows without the separator and 4 with it, the carriage return kept in its line, and a CRLF file's text 2 lines each ending in `\r` (executed). The page's other line reads, the finding's span and its scroll, count lines of the same document (`apps/desktop/src/renderer/finding-view.ts:122-127`, read). The built-app case that holds the drawing, `apps/desktop/test/diff-view.test.ts`, was not run here.

```iadd
confirms: round-1#3
```
What holds: the rule `#changes .cm-line[data-no-newline]::after` (`apps/desktop/src/renderer/index.html`, after the removed line's rules) draws "No newline at end of file" in `--font-fact` and `--ink-muted`, and the rows "A file's diff" of both editions of `docs/design.md` say so in the same words, read. The words are no part of the line's text, so the case of acceptance row 14, which reads each drawn line's `textContent`, still reads the file's text alone. The pin of the colour stands in `apps/desktop/test/themes.test.ts`, which passed here (executed); the built-app case was not run here.

```iadd
confirms: round-1#4
```
What holds: `commitOf` (`apps/desktop/src/daemon/diff-reads.ts:86-97`) refuses a commit whose hash does not open with the name in lower case, after git read it, and both readers of a client's commit name, `rangeOf` for the source `commit` and `fileAtCommit` for `readFileAt`, go through it, at `diff-reads.ts:130` and `:340` (`grep -n "commitOf(" apps/desktop/src/daemon/diff-reads.ts`, executed). A whole hash git reads as the object itself, and a branch named by the commit's own shortened hash reads that commit, which the case at `apps/desktop/test/diff-reads.test.ts:97-130` holds, and which passed here (executed). The comments of `protocol.ts` for `readDiffFiles` and `readFileAt` name the new refusal, read.

```iadd
confirms: round-1#5
```
What holds: `apps/desktop/test/themes.test.ts` reads the added line's ground from the page's own rule, so a change of that mix reaches the case, and the lists of `WORDS` hold each pair round 1 named; the case also pins the diff's rules the lists stand on, so a rule moved to another token fails it. It passed here (executed). The new helper `layer` reads a token at a share as `color-mix(in srgb, …, transparent)` draws it, read.

```iadd
confirms: round-1#6
```
What holds: the built app of `apps/desktop/test/diff-view.test.ts` starts with `OWLERY_OPENER` naming a stand-in, and the case "opens the worktree's file of a file too large to draw in the editor chosen in Settings at a press of Open in editor (scenario 12)" presses the button under `zz-big.txt` and reads the worktree's path of that file, read. It runs only where the machine holds an editor of the list (`it.runIf`), as the editor's case of `apps/desktop/test/pane-links.test.ts` does, so on a machine with none the press stays unheld; the close says so. The row of `gaps.md` is marked `closed` in place and not taken out, read. The case was not run here.

What matched, the merge's resolutions, read in the remerge diff: `handlerTable` takes `resume`, `conversations` and `diffs` together; `PanesUses` and `PanesSubject` hold both `turns` and `resume`; the root builds `TurnBounds` before the panes and hands both; its `runDir` comment names the pane records and the snapshots' index files, and its count, "the first eleven", counts the eleven files it lists as kept; `renderer.ts` keeps the three diff answers and `conversations`; `work-item-view.ts` imports `changesTab` and the diff view's acts beside `showOffers`; `protocol.ts` names `protocol-diff.ts` and `protocol-conversations.ts` in its header and imports both; `VIEWS` of `apps/desktop/test/screenshots.ts` holds `changes` and `finding` after `picked`, and `resume` and `conversations` after `setup-failed`, as its comment orders them, and `apps/desktop/test/screenshot-command.test.ts` counts the 50 views' 300 shots.

What matched, the merged `agentEvent` (`apps/desktop/src/daemon/daemon-panes.ts:347-361`), read: `resume.firstEvent` logs first, then `deliverEvent` sets the pane's state and hands the turns the event through `turnBound`, which starts the start snapshot and returns its promise. `resume.note` runs after that, synchronously, and the same promise is returned to the hook socket unchanged. `note` writes the pane's record from the state the event left (`apps/desktop/src/daemon/daemon-resume.ts:112-121`), and needs nothing of the snapshot. So it stands at the right point: after the state it records, and outside the hold. Waiting on the hold would delay the record by the snapshot and change nothing of the turn. Its file write runs once the snapshot's git has been started (`apps/desktop/src/daemon/turn-bounds.ts:84-98`). The real-path cases of `apps/desktop/test/turn-bounds.test.ts`, which start a `Daemon` and run the relay of `hooks.ts` as written, passed at the target, 12 cases, among them scenario 7's hold and late start (executed).

What matched, a resumed or a brought-in pane's turns, read: a resume starts the agent again through `PanesSubject.relaunch` in the same pane, with the work item's worktree as its folder, and `relaunch` watches the new process through `watchProcess`, whose exit ends a running turn as `pane-ended` (`daemon-panes.ts:482-505`, `:686-687`). A bring-in starts a new pane of the work item through `startSession` with the work item's id and worktree (`apps/desktop/src/daemon/daemon-conversations.ts:215`). Both panes' hook events reach the same `agentEvent`, so a prompt starts a turn of the work item's worktree, `Stop` and the session's own `StopFailure` end it, and an interruption the session log names ends it, the log read only from its end at the watch's start (`apps/desktop/src/daemon/session-log.ts:41-45`). An earlier interruption a resumed conversation's log holds therefore ends nothing. `pane` of H5 is `paneName` at the read, which gives the name a restored pane took from its record. A pane listed again from its record after a daemon's start has a new id and no turn, which H5 answers as no turn seen since the daemon started. No case of the suite prompts a resumed or a brought-in pane and reads its turn: `apps/desktop/test/turn-bounds.test.ts` holds the turn of a pane started anew, and `apps/desktop/test/daemon-resume.test.ts` holds the resume with no turn read. The path is the same `agentEvent`, so the gap is named here and is no finding.

What matched, this work's records against the merged tree: `frame/plan.md` *Overlap with the release* gives #62 as merging before #61, and #61 merged first; the row's grounds, that neither change reads what the other keeps at `daemon-panes.ts`, still hold of the merged code, and no reader of the row acts on the order now. `routing.md`, `gaps.md` and `changelog.md` say nothing the merged tree contradicts, read.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` still holds one subject, the panes, and the 30 lines this work adds over the merge base (849 against 819) hand the turns a pane's prompt and its turn's end, return the prompt's wait, end a turn at the pane's exit and its interruption, and name a pane for its turns, with the logic of the turns in `apps/desktop/src/daemon/turn-bounds.ts`.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds one subject, the daemon's root that builds each subject and waits for each at the close, and the 19 lines this work adds over the merge base (942 against 923) build the diffs and the turns, hand them, and wait for their reads and snapshots at the close.

One subject: `apps/desktop/src/renderer/index.html` still holds one subject, the window's page, its markup and its style with no logic, and the 50 lines this work adds over the merge base (1562 against 1512) are the Changes tab's style, its place, the strip of the places' tabs, and the fix pass's rule of a line with no newline at a file's end.

The suite's label is honest: `gaps.md` names the whole suite, the typecheck and the documents' leg at the inspection's head as the orchestrator's broad gate, and no phase record or close calls the suite passed. When finding 1 is closed, what comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real Claude Code pane waits at its prompt for the start snapshot, and whether its last turn then holds a committed and an uncommitted file | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q1 | The owner |
| Whether each prompt's wait for the start snapshot is acceptable | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q2 | The owner |
| The built-app files at the merged head, `apps/desktop/test/diff-view.test.ts` and `apps/desktop/test/pane-tabs.test.ts` among them, and the screenshot run; this round ran no built-app file | `agentory/config.json` `Check inputs`, `test:app` and `screenshots` | The orchestrator |
| The case "starts one process on a conversation…" of `apps/desktop/test/daemon-resume.test.ts`, #61's, failed once at `daemon-resume.test.ts:319` in a run beside `turn-bounds.test.ts` at a 1-minute load near 12, the second of two resumes sent at once answered "The pane's process runs, so it has nothing to resume." where it expects "A resume of the pane waits already.", and passed in a run of the file alone at a load near 6; whether it fails at the merged head for a cause of this work or of the machine's load | `apps/desktop/test/daemon-resume.test.ts:302-325` | The orchestrator, in the broad gate's rerun of a failed file alone |
| The typecheck and the whole suite at the merged head | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:7` | The orchestrator |
| The Changes tab's words for a commit git cannot read and against a daemon of an earlier build, in the built app (acceptance row 13) | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:10` | The orchestrator, as the row names |
| The memory of the Changes tab at a person's start of the app | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:11` | A person, or the orchestrator who names one, as the row says |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the worktree, with `origin/release/v0.5.0` at `0f038009` | Exited 0 and named `apps/desktop/src/daemon/daemon-panes.ts` (849 lines, 819 at the merge base), `apps/desktop/src/daemon/daemon.ts` (942, 923) and `apps/desktop/src/renderer/index.html` (1562, 1512) |
| `git --literal-pathspecs diff --raw --numstat -z --no-color --no-ext-diff --no-textconv --no-renames 0f038009 HEAD --`, piped to `wc -c` and to `grep -ac '^@@ '`, in a `git clone --no-local` at the target | 8,846 bytes and no hunk head |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/turn-bounds.test.ts test/daemon-resume.test.ts` in the clone's `apps/desktop`, whose `node_modules` link to the worktree's | `turn-bounds.test.ts` 12 passed; `daemon-resume.test.ts` 13 passed and 1 failed, the case at line 319 as the row of `## Not judged` gives it; exit 1 |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/daemon-resume.test.ts` in the same place | 14 passed, exit 0 |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/diff-reads.test.ts test/themes.test.ts` in the same place | 2 files, 30 cases passed, exit 0 |
| `node test_tmp_cr_lines.cjs` with `@codemirror/state`'s path, under the round's scratch folder | 4 rows, one holding a lone `\r`: 5 document lines without `EditorState.lineSeparator.of("\n")`, 4 with it and the `\r` kept; `"one\r\ntwo\r"` with it: 2 lines, each ending in `\r` |
| `grep -rn "scrollIntoView\|scrollLeft" apps/desktop/src/renderer/*.ts` in the clone | Lines of `diff-editor.ts`, `diff-view.ts`, `issue-field.ts`, `list.ts`, `question-screen.ts` and `sheet.ts`; none of `tabs.ts` or `work-item-view.ts` |
