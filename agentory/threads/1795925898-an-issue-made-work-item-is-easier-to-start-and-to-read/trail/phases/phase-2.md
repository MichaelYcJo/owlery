# Phase 2: 1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read

## What this phase found

**The phase took the release branch first.** `ceb3cf57` merges the release branch's tip `d475473f` into `f59ff21d`, with #220 (`f8111b09`), #452 (`c60416ab`), #449 (`cad8c3c3`), #445 (`3ba85fc6`), #450 and #459 beside it. Git stopped on seven files. Each resolution keeps both sides' meaning, and `git show --cc ceb3cf57` prints each one:

- `apps/desktop/test/daemon-work-items.test.ts`: phase 1's case of the search and #449's four cases of the route's judgment after a creation from an issue were added at the same place. Both stand, the search's case first. The search's case calls `picking()` with no arguments, which #449's third parameter leaves valid, and `issueGh`'s `search` answer stands as phase 1 wrote it.
- `apps/desktop/test/screenshots.test.ts`, the constants: #449's `SHOWN_GROUNDS` and phase 1's `FOUND_WORD` and `FOUND_ISSUE` all stand.
- `apps/desktop/test/screenshots.test.ts`, the count of shots: #445 added the views `reviewed`, `inspection-only` and `direct` (132 to 150 files), and phase 1 added `issues-found` (132 to 138). The merged run takes 156 files, its last at index 155. The list of Night watch's files above it merged without a stop and holds both sides' views.
- `apps/desktop/test/screenshots.ts`: the release's `VIEWS` and docstring, with `issues-found` after `issues` and its clause after the clause of `issues`, as phase 1 placed them.
- `apps/desktop/test/view.test.ts`, the imports: the release's `ROUTE_OPTIONS` and `RouteName`, and phase 1's `ListedIssue`.
- `apps/desktop/test/work-item-form.test.ts`, the file's opening comment: #452's hook after a failed case and phase 1's search and refused search, in one list.
- `docs/design.md` and `docs/design.ko.md`, *A pull request that changes the window carries its screenshots*: the release's list of views with #445's three views, and phase 1's "the "New work item" form with words typed and the issues GitHub's search found" after the form that lists a repository's issues, in each edition.

A scratch tsconfig over the seven files' TypeScript passed before the merge was committed.

**The frame holds on the merged tree, with two departures.** Each coordinate of `frame/plan.md` *Technical context* "A pane's start" and "The record at a pane's start" was read again at `ceb3cf57`. `hooks.ts#claudePaneCommand` takes the six positional parameters the plan names and writes `--settings`, then `--plugin-dir` and `--append-system-prompt-file`, then `--resume` or `--continue`. #220 adds `in` to `OWLERY_ROUTE` in `paneCommands` and changes no line this phase changes. `daemon.ts#readRecord` keeps the issue in `recordsRead`, and `createWorkItem` reads the record before the first pane starts. #220's `chain-command.ts#chooseRoute` names no issue and no record, so the paragraph and `choose-route` stand apart: the head tells the session to run `choose-route`, and the paragraph after it says where the issue's record is.

- **A second launch builds a `PaneStart`.** The plan names `Daemon#startSession` alone, and a change of a running pane's account (`changeAccount`) relaunches the pane with a start of its own. A paragraph given at the start alone would leave the pane after an account change, which *Scope* item 8's "at each launch" refuses. So both build the start through one function, `Daemon#paneStart`, which spreads `paneIssue`'s field, and the change adds its `resume` to it. Judged against `frame/design.md` *Scope* item 8.
- **The paragraph names the work item's directory.** `frame/plan.md` *Judgments of the run*, its first row, takes *What the daemon could do beyond the issue*'s first item into this phase. So `issueRecordSays` adds the sentence "The work item's other records, its routing among them, stand in the same directory, `<directory>/`.", with the directory read from the path, and the next sentence opens "That file holds" where the frame's example opens "It holds", so "It" does not read as the directory. `frame/design.md` *Data & interfaces* gives the example without the sentence, and the framer folds it.

**Decisions made while building, each judged against the frame:**

- **`claudePaneCommand` takes the paragraph as a seventh positional parameter, `told`.** *Technical context* allows folding the optional ones into one object. Folding would rewrite every call of the function in `test/hooks.test.ts`, which #220 also changed. The seventh parameter changes no existing call.
- **`PaneStart.issueRecord` is present only where the daemon's last read named an issue** and a single directory names the work item's branch at the launch. It is absent everywhere else, so every case that compares a whole start keeps its expectation, as *Data & interfaces* asks. The start of a shell carries the field too, and `paneCommands` gives the paragraph to a Claude Code pane alone, as *Data & interfaces* says.
- **The path is relative to the work item's worktree**, `relative(item.worktree, join(directory, ISSUE_FILE))`, which is the folder every pane of a work item opens in.
- **`issueRecordSays` reads the directory with `posix.dirname`**, since the path is the one the paragraph prints.

**The docstrings *Removes* names now say the head is appended to the system prompt.** `hooks.ts#claudePaneCommand` says the paragraph follows the head where a start names one, `hooks.ts#paneCommands` says a Claude Code pane is told it whatever it carries, and `pane-chain.ts`'s opening comment, `#paneHead` and `#directHead` say "appended to" in place of "ends with". `git grep -n -E 'ends (its system prompt )?with|system prompt'` on the two files and their cases, the frame's sample, now prints no line that says a pane's system prompt ends with its head. A search of the tree for `system prompt ends|ends (its|the) system prompt` printed one line, `docs/architecture.md:161`, which is about a role session's system prompt and stands.

**Each new case was seen red before the code:**

- `test/issue-record.test.ts`, the paragraph: `TypeError: issueRecordSays is not a function`.
- `test/hooks.test.ts`, the paragraph in `claudePaneCommand`: the command line without `--append-system-prompt`. The case of `paneCommands` first failed on the missing `issueRecordSays`, and with that function written and `paneCommands` not yet passing it, on the command line without the paragraph. Its assertion that a shell is told nothing has no guard to remove: a shell's command is `pty.ts#loginShell`, which takes no paragraph, so that assertion holds the structure and was never red.
- `test/daemon-work-items.test.ts`, scenario 12: written after the daemon's change. It went red with only `...this.paneIssue(workItemId)` removed from `paneStart` (`agentic mutate`, below). With only the guard `issue === null` removed from `paneIssue`, written by hand and restored by hand, it failed at `test/daemon-work-items.test.ts:690`, the start after the refused record, with `TypeError: Cannot read properties of null (reading 'number')`.

**`agentic mutate` was run over each unit that adds behaviour, after the commit that holds it:**

- `src/daemon/issue-record.ts`, 2 mutants against `test/issue-record.test.ts`: the sentence on data and instructions removed, and the path in place of its directory. Both red.
- `src/daemon/hooks.ts`, 5 mutants against `test/hooks.test.ts`: the paragraph after the conversation's option, the paragraph before the head, the paragraph unquoted, `paneCommands` not passing it, and no paragraph where the pane carries nothing. All 5 red.
- `src/daemon/daemon.ts` at `85833e59`, 4 mutants against scenario 12: the field dropped from `startSession`'s start, the `issue === null` test removed from the return, the absolute path, and the field dropped from the change of account. The second survived: the directory was already null where the issue was, so the test was redundant. The fourth survived: no case changes the account of a work item made from an issue. `a1f16d41` moves the guard into one early return and builds both launches through `paneStart`. Then 4 mutants: the field dropped from `paneStart`, the `issue === null` guard removed, the absolute path, and another number. All 4 red. The case of a change of account in `test/daemon-word.test.ts` that round 2's fix pass adds holds the field at that launch.

**What ran at the phase's end, at `a1f16d41`, from `apps/desktop`, one command at a time:**

- `node scripts/test-in-electron.mjs test/issue-record.test.ts test/hooks.test.ts test/pane-chain.test.ts`: 44 passed.
- `node scripts/test-in-electron.mjs test/view.test.ts test/themes.test.ts test/layers.test.ts`: 683 passed. The merge changed `test/view.test.ts`, `test/themes.test.ts` reads both editions of `docs/design.md`, which the merge changed, and `test/layers.test.ts` reads every test file's first line.
- `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts`: 137 passed.
- `node scripts/test-in-electron.mjs test/daemon-word.test.ts -t "changes a running Claude Code pane's account"`: 1 passed, since `a1f16d41` changes the launch that case reads. The file's other cases did not run.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-session.test.ts`: 1 skipped, since the file runs nothing without `OWLERY_PANE_RUN`. The command proves no case of this phase.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts`: 18 passed. The merge changed the file and its helpers (`c60416ab`).
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts`: 7 passed, 1 skipped. The merge changed the file.
- `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch> pnpm run screenshots`, once, since the merge brought renderer changes: 156 files. It wrote each of this work item's six `issues-found` files with other bytes. Its `night-watch-dark-issues-found.png`, opened beside the committed one, draws the same form, "Found on GitHub" and "#38 Keep the scroll position of a pane", over an inbox that holds the work items the merged release adds to the scene, and the other five were compared by their bytes alone. The crafter wrote no shot; `a987c6ca` took the six again on the merged tree.
- From the repository's top, `node scripts/documents-check.mjs`: "8 documents, each with its Korean twin", since the merge changed `docs/design.md` and `docs/design.ko.md`.

`OWLERY_BACKGROUND=1 pnpm run test:app`, which the *Verified by* cell names once at the phase's end, did not run: the spawn forbade it, and `gaps.md` names its answerer.

**The phase adds, changes or removes no line of a keep file.** The frame holds none.
