# Design: 1798580921-the-built-app-cases-wait-for-what-they-read

The tree as read at `42d690a27`.

## Scope

Thirteen issues and the release run's list name cases of the built app that failed under load and passed when run again. `frame/grounding.md` *Facts* says what produces each. One is a defect a person meets: the daemon ends, with every pane, where a size reaches a pane that has just ended. One was a defect of the window and has gone. In the others the case reads the wrong thing, holds an order nobody promised, or gets the pointer of the person at the Mac. The work changes each producer, and gives no wait a longer time, no retry and no rerun.

In:

1. **The daemon keeps running where a size reaches a pane whose terminal has closed** (#305, and the lost connection of `keyboard-place.test.ts` K6). `apps/desktop/src/daemon/pty.ts` sets no size on a closed terminal, by the test its input already takes, and nothing is thrown (S1). It keeps running as well where the system refuses to start a pane's process, as at its limit on processes, which round 1 found outside the diff: a start is answered with why and lists no pane, and a creation, whose work item stands by then, is answered as made with its pane listed as ended and saying why (S1).
2. **A wait of the harness on a promise fails and names the expression** (#2067), in `apps/desktop/test/built-app.ts`, and so do the two other places that ask for the truth of an expression: the reload in `apps/desktop/test/page-documents.ts` and `apps/desktop/test/keyboard-trail.ts` (S2, H1).
3. **A failure of the harness says that a daemon of the app has ended since the app's start**, with the line of the daemon's log that says how, beside the clause that says the page loaded anew (S3, H2). The hosted failure of #305 named the page alone.
4. **A limit that encloses a start and a stop of the app is computed from their bounds** in the 16 cases of `frame/grounding.md` F22, and the hook that puts the app at rest gets a limit computed from its presses (S4).
5. **The cases on the place a person reads compare where the text stands in the window** (#2094, #2137): the last case of `heavy-decision-view.test.ts` and the place case of `kept-findings-view.test.ts` (S5).
6. **The cases on the notes of a pointer hold no order the browser does not promise** (#2093): the case of a card that stays, in `pane-links.test.ts`, and each other expression of `pane-links.test.ts` and `pointer-notes.test.ts` that orders a move against a link's going (S6).
7. **The cases of the Files tab act as a person does and count no reading** (#1219), in `files-view.test.ts`: the keyboard reaches a row by a key or a press, and a case that holds "read again" asks for a reading since its act and for what it brought (S7).
8. **Three cases of the release run's list read once their state has come** (S8): the carry in `late-reversal-carry.test.ts` waits for the sentence; the helper of `held-answers.test.ts` that opens a view also brings it back to its start where it stands open already; the scene of the view `summary` in `apps/desktop/test/screenshots-app.ts` takes the look once the daemon has read the inspection of its last work item.
9. **A case that waits for a chain waits for each stage of it** (#1614), in `merge-pull-request-way-back-view.test.ts`, `open-pull-request-way-back-view.test.ts` and `new-inspection-view.test.ts`. In `approval-line.test.ts` the case of the proofer's mark waits for the sheet, then for what the daemon answered, then for the mark, so a failure says which did not come (S9).
10. **One failed case of the files that edit or create fails no other** (#1636, #512). In `file-edit.test.ts`, `korean-file-edit.test.ts`, `workflow-edit.test.ts`, `unsaved-edit-kept.test.ts`, `work-item-form.test.ts` and `work-item-form-choice.test.ts` the harness's hook loads the page anew after a failed case, lets go the edit the daemon keeps, and runs the file's own act for what stands outside the page. `setup-approval-window.test.ts` has its page loaded anew too, though its cases go on from the setup file and the approval the earlier ones left. In every other file that takes the hook, it closes what stands open and empties the search above the sidebar, and a send or a read the failed case replaced in the page stays. It also lets an unsaved edit of the Files tab go, and every built-app file whose cases share one app takes the hook, `file-edit.test.ts`, `workflow-edit.test.ts` and `unsaved-edit-kept.test.ts` among them (S10).
11. **Each creating case of the form makes its work item in a repository of its own** (#512), in `work-item-form.test.ts` and `work-item-form-choice.test.ts`. It reads the calls of the stand-in `gh` made in its own clone, and waits for the worktree and then for the view (S11).
12. **The window of a start in the background stands past every display** (#2060, #1681). It has no frame, `apps/desktop/src/main/background.ts` chooses the place from the displays, and the place is chosen again where the displays change. A start by a person is as it was (S12, S13).
13. **On a locked Mac the built-app cases open no menu of the system's, and the launcher says the lock before it runs them** (#496). The two cases that open one have the page draw it, as `workflow-edit.test.ts` does, and close it with a key. The reading of the lock is a module of its own, `apps/desktop/scripts/screen-lock.mjs`, which the launcher `apps/desktop/scripts/test-in-electron.mjs` asks (S14, H3).
14. **A press on a finding's place that stands on the inspection sheet opens it, also while the sheet reads its records anew** (#2187, met by phase 3's fix pass over round 3). `openPlace` in `apps/desktop/src/renderer/sheet.ts` looks the finding up in the records of the request that waits, which holds none, while the lines drawn before stay on the screen. The sheet's other parts that can be pressed in that moment lose a press by the same cause, "Hide the record", "Show the record" and a place of the approval line, and are mended with it (S15). It changes the app, not the suite: a wait in the case that failed would have hidden a press a person loses.
15. **The case on lines that were refused while the work item's folder was gone counts what a list asks for, and not what waits then**, in `apps/desktop/test/changes-place.test.ts` (part of #879's hosted runs, #2087's case). One of the ten hosted runs of Q2 failed it on 2026-12-31. A refusal takes less room than the lines it stands for, so a file further down comes near the screen a frame later and has its own lines asked for, which is right. The case read that ask as one the list had sent (S16). It changes the suite alone.

Out:

- **What the daemon does where any other handler throws.** Item 1 takes the two producers that are known, the size (`frame/grounding.md` F4) and the refused start. The handlers at large are #2179.
- **The lost clicks of #1636.** #2072 took their cause away in release 0.22.0 (F13), and #2116 of release 0.25.0 holds the other places.
- **#879's card.** #2039 changed it in release 0.21.0 (F20). What is owed is a count of hosted runs, Q2 of `frame/questions.md`.
- **The time of `heavy-decision-view.test.ts`** (F16) and the entries of F26.
- **What `apps/desktop/test/remove-folder.ts` names**, which 1798580922-the-daemon-cases-hold-under-load holds.
- **The cases of the layers `daemon`, `pty` and `process`** on that list, held by the same work item, but for the one of item 1.

### Cases left out

No case an issue names is left without a phase or a row of `frame/questions.md`.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a size for an ended pane | Given a pane whose process has just ended, when the window sends its size before the exit was told, then the daemon runs on, every other pane stays, and the window tells the exit as it does today. Given a system that refuses to start a process, when a person opens a pane or creates a work item with one, then the daemon runs on, every other pane stays, and the person reads why the pane did not start | A case of `apps/desktop/test/pty.test.ts` that sets a size once the terminal has closed and before the exit is told, red at the base. On the real path, the probe of `frame/grounding.md` F1 again: panes of `/usr/bin/true` opened in the built app while the width of its page is dragged, 150 of them, with the daemon's process the same at the end. For the refused start, a case of `apps/desktop/test/daemon-panes-sessions.test.ts` and one of `apps/desktop/test/daemon-creation-panes.test.ts` whose command the system refuses, both red without the fix, and both presses in the built app while node-pty's helper cannot be run |
| S2 a wait on a promise | Given a case that hands a wait of the page an expression whose value is a promise, when it waits, then it fails at once with H1's sentence | A case in the harness's own files, red at the base. The built-app layer passes, so no case of today waits on one |
| S3 a daemon that ended | Given a case under which the daemon ended and another started, when a wait of the harness fails, then its message holds H2's clause. Given a daemon that ran on, then the clause is absent | A case that ends the daemon and fails a wait on purpose |
| S4 the limits | Given a case that starts and stops an app in its body, when the start or the stop runs past its own bound, then the failure is that bound's and names its step | The sum in the code, and `node apps/desktop/scripts/limits.mjs`, whose list shows no such case under the sum |
| S5 a place that is kept | Given a view read in its middle, when rows come in above the place at a refresh, then the case passes where the text in sight moved less than a pixel, and fails where it moved | Both cases with the page's first lists read without the branch's workflow, as F5's probe did, and once with the scroll anchoring of the column switched off, which must turn them red |
| S6 either order | Given the card of a link that stays while the pointer leaves, when the notes give the move before or after the link's going, then the case passes, and it fails where the app hides the card | The case with each order noted on purpose, and once with the card hidden |
| S7 the Files tab | Given the tab beside a commit, a pane's state and a refresh, when the daemon tells them apart or together, then the cases pass, and they fail where the tab does not read again, moves the keyboard from the row a person chose or loses the line in sight | `files-view.test.ts`, once with one more change of a pane's state between the act and the reading |
| S8 the three late readings | Given each case of item 8, when what it reads comes late, then it waits for that state and holds the same fact | Each once with its state held back on purpose |
| S9 a chain by stages | Given a chain whose stages are each inside the bound of a state and together past it, when the case waits, then it passes, and a stage that never comes is named | Each file once with the gate held longer than usual, and `OWLERY_TEST_SLOW=1` |
| S10 one failure | Given a case that failed with a dialog open or an edit unsaved, when the next case of the file starts, then neither stands. In the six files of *Scope* item 10 nothing the failed case changed in the page stands either, and there a case that goes on from what an earlier one made makes it itself where it is missing | A case that calls the hook as after a failure, as `work-item-form.test.ts` has for the form's list |
| S11 a slow creation | Given one creation that takes longer than its wait, when the next cases create theirs, then they pass. After any failed case of these files the page is loaded again, so the answer of a creation reaches no later case | `work-item-form.test.ts` with one creation of its first repository held on purpose: that case alone fails |
| S12 the person's pointer | Given a Mac with a person at it, when an agent's or a test's window opens, then no display shows a part of it and no move, press or turn of the wheel of the person's reaches its page | A case that reads the window's place and the displays from the main process at the start and after the displays changed. The measurement on record is F10 and F11, which rested the window under a pointer and moved it, and moved no pointer |
| S13 the page past the displays | Given that window, when a case presses, hovers, types or captures, then the page answers as on the screen at 1440 by 900 | The whole layer `app` on the owner's Mac, and the job `app` of a draft pull request into `main` on GitHub's runner |
| S14 a locked Mac | Given a locked screen, when the launcher runs a built-app file, then it prints H3's line before Vitest starts, and the two menu cases pass. Given an open one, also beside the locked session of a second person who is logged in, or as the Mac goes to sleep, then no line comes | A case of the reading over the text `ioreg` prints for each state. The two cases on a locked Mac are Q1 of `frame/questions.md` |
| S15 a press while the sheet reads anew | Given a sheet whose records are asked for again and have not come, when a person presses a finding's place that stands on the screen, then the Changes tab opens at that finding, "Hide the record" hides it, "Show the record" shows it at once, each open record stays open as the answers come and has its text read again, and a place of the approval line marks its stages at once. Given records that no longer hold it, or a sheet of another work item, then the press opens nothing of another finding | A case with the daemon's answer held back, red without the change |
| S16 a file that comes near late | Given a folder that is gone and each file near the screen refused, when a file further down comes near the screen just before a list is given to the page again, then the case passes, and it fails where that list asks again for lines already refused, or where the lines are not read again once the folder is back | The case with what the browser tells of the files' places held back until directly before that read, which failed it before the change. Once with each list asking again for a refusal, and once with the read again of #2087 taken out |

## User flow

The work changes no flow a person follows. S1 keeps standing what stood before and says why a pane did not start, S15 lets a press do what it did a moment before, and the rest is seen by whoever runs the suite.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A wait of the harness whose expression gives a promise throws at its first reading. The message holds what the case waited for, the words `is a promise, which is always true` and the expression | Whoever writes a case |
| H2 | The message of a failed wait or call of the harness holds, after the clause on the page and where a daemon of the app's run folder has ended since the app's start, `; a daemon of the app has ended since the app's start: ` and how the last of them ended: its own line of the log where it stopped, otherwise the line of the daemon that started after it, or, where neither stands yet, its process and that no line tells | A person or an agent who reads a failed run, and the kept failure records |
| H3 | Where the session in use at the Mac says that its screen is locked and the run holds a file of the layer `app`, the launcher prints on its error stream one line that opens with `This Mac's screen is locked` and names issue #496, and runs on. Where the state cannot be read, or on another system, it prints nothing | A person or an agent who runs the suite or the broad gate, and the gate's kept output |

## Rule changes

| Rule | Document |
|---|---|
| A case that holds that a view keeps the reader's place compares where the text stands in the window, and not the distance scrolled | `docs/testing.md` and `docs/testing.ko.md`, the heading *Waits* |
| A wait on a course of several stages waits for each stage | `docs/testing.md` and `docs/testing.ko.md`, the heading *Waits* |
| A press on the sheet acts on the records its drawing was made from, also while it reads them again | `docs/design.md` and `docs/design.ko.md`, the row "The inspection sheet" |
| A built-app file whose cases share one app takes the hook that puts the app at rest after a failed case | `docs/testing.md` and `docs/testing.ko.md`, the heading *One world per file* |
| The launcher says before a built-app file runs that the Mac's screen is locked | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item* |
| The window of a start with `OWLERY_BACKGROUND=1` stands past every display | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Measure before building* |

## Statements of a rewritten fact

### R1 What keeps the person's pointer from a window started in the background

*Scope* item 12.

```
grep -rnE "setIgnoreMouseEvents|showInBackground|person's pointer|system's pointer|pointer through|ignores the mouse|마우스를 받지" docs apps/desktop/src apps/desktop/test apps/desktop/scripts CLAUDE.md --include='*.ts' --include='*.md' --include='*.mjs'
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Measure before building*, "With that value the window opens without the focus" | `rewritten` |
| `docs/architecture.ko.md`, the same bullet, "이 값을 주면 창은 포커스를 가져가지 않고" | `rewritten` |
| `docs/roadmap.md` *Milestones*, "A case in the desktop app's checks starts the built app" | `rewritten` |
| `docs/roadmap.ko.md`, the same paragraph, "이 값이 있으면 앱의 창은 키보드를 가져가지 않고" | `rewritten` |
| `apps/desktop/src/main/background.ts`, "True where the app starts in the background" | `rewritten` |
| `apps/desktop/src/main/background.ts`, "Shows the window of an app started in the background" | `rewritten` |
| `apps/desktop/src/main/main.ts`, "A start a test or an agent makes" | `rewritten` |
| `apps/desktop/src/main/main.ts`, "In the background the window is shown below" | `rewritten` |
| `apps/desktop/test/background.test.ts`, "has the window let the system's pointer through" | `rewritten` |
| `apps/desktop/test/built-app.ts`, "The app starts in the background, with" | `rewritten` |
| `apps/desktop/test/pane-links.test.ts`, "An event of the system's pointer sent to the window by the main process" | `stands`, since the case sends that event itself |
| `apps/desktop/src/renderer/press.ts`, `apps/desktop/test/work-item-menu.test.ts`, `apps/desktop/test/terminal-pane.ts`, `apps/desktop/test/line-comments-view.test.ts`, `apps/desktop/test/built-app-presses.ts` and the other line of `apps/desktop/test/pane-links.test.ts`, each on "a person's pointer" | `stands`, since each speaks of how a pointer arrives in a person's window |

### R2 What a size set on an ended pane does

*Scope* item 1.

```
grep -rnE "size (set|sent) (on|for) it|resize on a|EBADF" docs apps/desktop/src apps/desktop/test --include='*.ts' --include='*.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-panes.ts`, "The pseudo-terminal of a process that exited is closed" | `rewritten` |
| `apps/desktop/src/renderer/stage.ts`, "An exited pane's pseudo-terminal is closed" | `stands`, since it speaks of a daemon of an earlier build |
| `docs/architecture.md`, "Handing each terminal's descriptor to the next daemon" | `stands`, since it speaks of a descriptor another process opened |
| `apps/desktop/test/terminal-input.test.ts`, "A descriptor opened for reading refuses each write" | `stands`, since it speaks of a write |

### R3 What a wait of the page does with a promise

*Scope* item 2.

```
grep -rnE "takes a promise as come" docs apps/desktop/src apps/desktop/test --include='*.ts' --include='*.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/test/kept-findings-view.test.ts`, "A wait of the page takes a promise as come" | `rewritten` |

## What the daemon could do beyond the issue

- The daemon could write into its log which request of which client it was carrying out as it ended, and the window could say after a reconnect that the daemon ended and which panes went with it. Today the page loads anew and the panes are gone without a word.
- The daemon could keep running where the handler of one request throws, answer that request with the error and note it. That is a design choice of its own: a handler that threw half way may leave its state half written.
- The daemon could hold a work item's gate while the Mac's screen is locked, or say on its line that the gate runs under a lock, from the reading of item 13.
- The daemon could read the kept failure records of the repository and tell the person which case failed in more than one work item, which is how these thirteen issues were found by hand.

## Removes

```iadd
- nothing
  why: The work changes what cases read, one check of the daemon and the place of a background window. No file, rule or test of the tree goes. The window keeps letting the pointer through at opacity 0, for the moment between a change of the displays and its new place.
```

Framed 2026-12-30 by framer, before the build.
