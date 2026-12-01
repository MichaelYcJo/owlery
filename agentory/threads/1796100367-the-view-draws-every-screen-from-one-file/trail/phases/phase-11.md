# Phase 11: 1796100367-the-view-draws-every-screen-from-one-file

## What this phase found

### The frame, judged before the build

The frame holds for this phase. At `e3362ea7`, `apps/desktop/test/terminal-basics.test.ts` held 2,116 lines: one group, "a terminal pane's basics in the built app", with one app started in its `beforeAll`, 41 cases, and the helpers and state the cases share in the group's body. *Scope* item 6 has the file cut into several built-app files by the part of the window the cases drive, with `terminal-basics.test.ts` keeping its path for the cases of the subject its name gives. H4 keeps that path. `frame/questions.md` Q2 asks where the file is cut, and this phase answers it below.

`node apps/desktop/scripts/tests-reading.mjs` over the paths this phase changes prints the five built-app files of the phase alone, so no `logic` file reads what the phase moves.

### Q2: where `terminal-basics.test.ts` is cut

Reading each case's body in turn shows what it stands on from an earlier case:

- The cases of the links a pane printed form one chain. The opener's list is read from its first entry on, `opened(0)` and then `opened(2)` and `opened(5)`. The case "shows a card under a link the pointer rests on…" reads the clipboard empty at its start. The files the case "makes a path a pane printed a link…" writes are read by three of the cases after it, and that case hands its pane on to the next through `const pane = panes`. The case "puts another work item's view in front…" reads the "New work item" form with no folder, which holds only after a page load since the form was last opened (`src/renderer/form.ts`, `openWorkItemForm`: "The folder stays from the last time").
- The case "pastes the path of the file the main process writes for an image…" says that no case after it pastes, so it stays the last case of `terminal-basics.test.ts`.
- The cases of a pane's tabs, of a pane's menu and of the find bar stand on nothing an earlier case of another part left. The first case of a pane's menu reads "Shell 2" after one new tab, which an app started for its file gives.

The cut, by the part of the window the cases drive:

| File | Cases | Lines at `318250bc` |
|---|---|---|
| `terminal-basics.test.ts` | the window's page and menu, a pane's close and its dialog, the keys a pane is sent, drops, the stages' models in the Settings dialog, and a pasted image: 17 | 529 |
| `pane-tabs.test.ts` (new) | a tab's menu, the close of several panes, a pane's name and a tab's colour: 5 | 236 |
| `pane-links.test.ts` (new) | the links a pane printed, their card, a work item's worktree and the editor: 9 | 593 |
| `pane-menu.test.ts` (new) | a pane's menu and the lines of history a pane holds: 4 | 312 |
| `find-bar.test.ts` (new) | the find bar: 6 | 303 |
| `terminal-pane.ts` (new, no test file) | the app's start and what several of the files read | 362 |

Each file but `pane-links.test.ts` starts from what a fresh app gives, so it needs no set-up beyond the app's start. `pane-links.test.ts` holds the whole chain of links, so its cases keep their order and stand on each other as they did. Its set-up makes the one state the chain stood on from the cases before it, by the acts those cases took: it loads the page again, as the case "stays on its own page…" does, and puts the first work item's view in front.

### Decisions of the build

- **The support module `terminal-pane.ts`**, under the row "Where the other fixtures that several successors of `view.test.ts` use stand, and how the set-up that several successors of a built-app file share is written" of `frame/plan.md` *Alternatives considered*, left to the build. It is no test file, so the suite does not collect it, and it holds no layer line. A unit that two files or more read, or that the app's hooks read, stands in it. A unit one file reads stands in that file. The group's four hooks stand in `startApp()`, which each file calls first in the body of its group, so the hooks register on that group as they did. The group's state, `app`, `repository`, the files the cases read and the panes opened, stands at the module's top. Each unit moved there lost two spaces of indentation, since it left the group's body, and gained `export` where another file imports it; 47 units are exported, and a script found each imported by a file of the phase and no import of a name the module does not export.
- **`pane-links.test.ts` counts its panes itself.** The case "puts another work item's view in front…" runs `panes += 1`. A module that imports a `let` cannot assign it, so the case could not add to a count that `terminal-pane.ts` holds. `pane-links.test.ts` declares its own `let panes = 0` with the base's comment, and its own `openPane`, the base's unit verbatim, which counts into that `panes` and pushes onto the imported `openedPanes`. These two units stand twice, in `terminal-pane.ts` and in `pane-links.test.ts`, and nowhere else does the phase write a unit twice. The set-up sets `panes = 1`, the pane the app's start opened. The other way, a function of `terminal-pane.ts` that adds to its count, would change the case's body, which *Scope* does not allow.
- **The set-up of `pane-links.test.ts`** is a new `beforeAll` in its group, after `startApp()`. It loads the page again by the line the case "stays on its own page…" runs, waits for the page with a screen in front, and puts the view of "Korean input" in front with `viewOf`. Its bound is 45 seconds, since each of its two waits takes up to the 15 seconds of `BuiltApp.until`, past Vitest's 10-second bound for a hook. This is Q2's default answer for a cut where the next case stands on what an earlier one left: the state made in the new file's set-up, by the same acts the earlier cases take.
- **The files' names**, left to the build by *Scope* item 6, which names the cut by the part of the window the cases drive. Each name is the part: `pane-tabs`, `pane-links`, `pane-menu`, `find-bar`. They stand beside `pane-chain.test.ts`, `pane-kinds.test.ts` and `pane-session.test.ts`, which were there before, and no file of the tree had those names.
- **The group's title.** Each new file keeps the group "a terminal pane's basics in the built app", with its `timeout: 30_000`, since a case's full name holds the group's title and the listing `cases` compares full names. The row of *Alternatives considered* that cuts the two files reads "with its cases in the group their file has now".
- **The heads.** `terminal-basics.test.ts`'s head says what it holds and names the four files that hold the other cases. Each new test file opens with the layer line `// layer: app` of the file its cases came from (`docs/testing.md` *The layers*) and a head that says what it holds. `terminal-pane.ts` opens with a head that says what it holds and how a file uses it.
- **Citations** (*Scope* item 8). The new files stand in `apps/desktop/test/`, the folder the units left, so every citation inside a moved unit resolves from its new file as it did. `git grep -n terminal-basics` at `318250bc` prints the dated measurements of `apps/desktop/measurements/suite-times.md` and `docs/testing.md` line 71 in both editions, which measured the file as it stood, the citation in `test/menu.test.ts` of the case "stays on its own page…", which stays in `terminal-basics.test.ts`, the name of a temporary folder in `terminal-pane.ts`, and the two `check:` lines below.
- **The `check:` lines of `docs/architecture.md` and `docs/architecture.ko.md`** (*Scope* item 8). The rule "A pane that comes back onto the stage is sent nothing a person types or pastes there until the window has drawn its replay" named `terminal-basics.test.ts`, and the cases that hold it, the first case of a pane's menu, whose paste waits for the replay, and the case of the 3,000 lines a pane holds again once it came back, now stand in `pane-menu.test.ts`; the line names that file in its place. The rule "The window shows Owlery's own page and nothing else, and no second window opens" keeps `terminal-basics.test.ts`, which holds the cases of the window's page and of a drop, and names `pane-links.test.ts` beside it, which holds the cases of the links that open outside the window.

### How the move was shown to hold

The phase moves cases and helpers and adds one set-up. The set-up is the only unit that adds behaviour, and `agentic mutate` ran over it. Each moved unit is a name or place change, which owes no mutation (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row "Names or places only"); the existing cases that prove each unit at its new file are the cases of the run `app` below.

- The script `compare.cjs` in the builder's scratch directory compared each unit of the six files at `4adb6c46`, a module-level statement, a statement of the group's body or of `startApp`'s, with `terminal-basics.test.ts` at `e3362ea7`, each line's leading spaces and `export ` taken off. Of 154 units, 98 stand in the base verbatim, the four hooks inside `startApp` among them, and 50 stand there with only their indentation or `export` told apart, all of them in `terminal-pane.ts`. The other six are the five calls of `startApp()` and the set-up of `pane-links.test.ts`. The script `cut.cjs` placed each of the base's 146 units in a file, with none left over; `panes` and `openPane` are placed twice.
- `tsc --noEmit --noUnusedLocals` printed nine errors, the number at the base, none in a file this phase changed.
- The runs of the *Verified by* cell:
  - `types`: `pnpm run typecheck` in `apps/desktop` exited 0 at `4adb6c46` and again at `318250bc`.
  - `unit`: `tests-reading.mjs` printed no `logic` file, so the run took the tree-wide files `test/layers.test.ts` and `test/tests-reading.test.ts` under `node scripts/test-in-electron.mjs`, which exited 0, with 2 files and 8 cases passed.
  - `app`: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` ran once on the bundle of `4adb6c46` and exited 0. 22 files passed and 2 were skipped, with 257 cases passed and 11 skipped, the counts of phase 10's run. The five files took 14.4 s (`terminal-basics.test.ts`), 28.8 s (`pane-links.test.ts`), 12.9 s (`pane-menu.test.ts`), 8.5 s (`find-bar.test.ts`) and 5.4 s (`pane-tabs.test.ts`), 70.0 s in all, where `terminal-basics.test.ts` took 57.2 s in phase 10's run. The layer's files took 236.0 s in all against phase 10's 202.2 s, and the run 83.5 s against 68.9 s. These runs shared the machine with other work and are no measure of Q3, which stays the orchestrator's broad gate's. `318250bc` changed a comment alone after this run.
  - `cases`: the listing holds 1,490 entries at `e3362ea7` and at `4adb6c46`, and `diff` of the two sorted listings exits 0. The five files hold 17, 5, 9, 4 and 6 entries, the 41 the base's file held.
  - `size`: `git diff --name-only --diff-filter=A e3362ea7 HEAD -- apps/desktop/src apps/desktop/test | xargs wc -l` names the five files the phase added, the longest `pane-links.test.ts` at 593 lines.
  - `targets` exited 0, with nothing on its standard error.
- `agentic mutate` over the set-up of `pane-links.test.ts`, each run `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-links.test.ts` in `apps/desktop`, at `318250bc`:
  - the page's load taken out: red, the set-up failed with "the window never showed the view of "Korean input" with the keyboard in its pane";
  - the page's load, its wait and the view's call taken out: red, the case "puts another work item's view in front…" failed at the form's folder, which held the repository the app's start chose where the case reads it empty;
  - `panes = 1;` taken out: red, the cases "puts another work item's view in front…" and "asks for an editor at the first click on a file…" failed with "the window never showed one tab".

### Keep files

No line of `frame/keep-7.txt` changed: phase 7's search exited 0 at `4adb6c46`, and no kept line stands in a file this phase changed.
