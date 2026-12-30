# Review round 11: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: c956b3f3189bad9fcec3c29b667c498ac950c567 against origin/release/next
```

This round reads phase 6: the window a test or an agent opens in the background stands past every display (#2060, #1681). It is a first look at the eight commits after 36cafe3fa. The change does what both issues ask. A person's own start is as it was, and the round found no defect. What GitHub's small display does with it stays open, as `gaps.md` says.

## Findings

None.

## Confirmations

What matched: a person's own start is as it was. The place, the missing frame, the move and the throttling each stand behind the one value read from `OWLERY_BACKGROUND`. The window's options for a person gain nothing, since `windowPlace` answers an empty object. The order of a person's start is the same too: the listeners, then the page's load. At the start, at each move of the window and at each change of the displays, the app reads the list of the displays and then leaves the window alone. Two breaks of this round's own turned the case of a person's start red: the throttling turned off for every start, and the move past the displays taken for every start.

What matched: no other way of starting the app reaches the new code. The app takes the variable out of its environment before it starts the daemon, so neither the daemon nor a pane hands it on. A start the daemon makes to show a notification makes no window. A second opening of the app, a click on the Dock's icon and a window made anew all go through `createWindow` with the same value. The one start in the repository outside the tests that sets the variable is the check of a built package, `apps/desktop/src/package/package.ts:406`, and it reads the page and no screen.

What matched: the throttling costs a person nothing. It is turned off for a background start alone. Such a start had it off already, from its page's load on. What is new is that it is off before that load and not at it.

What matched: an agent's start by hand loses no sight it had. The window was fully transparent before, so nobody could look at it then either. The texts that name an agent's start were read, in `docs/`, `CLAUDE.md`, `README.md` and `apps/desktop/role-bundle/`, and none tells an agent or a person to look at that window on the screen. `docs/architecture.md` *Measure before building* names what such a start lacks and gives it to a person's run. A capture through the debugging port still works: the build's run of the screenshots gave its 222 pictures, a fact this round carried and did not run again.

What matched: the cases can fail. `background.test.ts` and `start-window.test.ts` hold the place and who is given it, and `background-window.test.ts` holds it in the built app. The line that turns throttling off again at each load is held by `theme-controls.test.ts`: without it nine of its cases failed, from the page's first reload on, with "the page drew no frame in 2 s". The system's list of displays is replaced and no display is changed, and no case moves the person's pointer.

What matched: what the four cases with a page's menu still hold is the app's part. The hold asks the page whether a `select` stands open (`apps/desktop/src/renderer/draws.ts:39`), and the page answers that for either menu. What they no longer see is that the page answers so while macOS's own menu stands open. At the base the case of the Changes tab and the case of the form read that. `frame/plan.md:16` chose this loss, and `apps/desktop/test/menu-in-page.ts` and the release note say it. The cases gained the close by Escape, which the system's menu never took from the harness, and the form's case now holds that Escape closes the menu and not the dialog under it.

What matched: #2060's three points hold. No event of the person's pointer reaches a window that no display shows, `background.ts` says what lets such an event in and what keeps it out, and F10 and F11 are the measurement on record. #1681 asks that a run name what kept the card away in that run, and that its producer be changed. The later records of that issue hold pointer events the harness did not send, and this phase takes their producer away. The issue's first sightings hold no such list, so nothing says what produced those.

What matched: each statement of R1 in `frame/design.md` states the new fact, and its command run again at the target found no other text on the old one. The sentences of `docs/architecture.md`, `docs/design.md` and `docs/roadmap.md` and their Korean twins say one thing each. The release note says what the tree holds. The branch merges with `origin/release/next` at 37578610d without a conflict.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed three files.

One subject: `apps/desktop/test/built-app.ts` It gained two lines of comment on where the window stands.

One subject: `apps/desktop/test/held-answers.test.ts` Its case of the open menu gained the page's menu and its close.

One subject: `apps/desktop/test/workflow-edit.test.ts` Its two cases of an open menu take the style from the shared helper, which made one import more.

Cases that drive another program:

- `apps/desktop/test/background-window.test.ts` "stands past every display with its page drawn, and stands there again once a display came over its place or left and once it was moved onto one": the read at line 33 stands on the window made, shown reached by the start; the reads after each change of the displays stand on the window placed again, which the app does inside the call that tells it; the read at line 59 stands on the window placed again after its move, which the app does inside the call at line 57, as a read in that same call showed
- `apps/desktop/test/held-answers.test.ts` "keeps the open menu of the tab's source open where an answer arrives, and draws the answer once the menu closed": the answers handed over stand on the menu open, shown reached by the wait at line 413; Escape at line 419 stands on the menu open, shown by the read at line 417
- `apps/desktop/test/held-dialogs.test.ts` "keeps an open menu of the form open where the plan arrives, and draws the plan once the menu closed": the plan handed over stands on the menu open, shown reached by the wait at line 302; Escape at line 308 stands on the menu open, shown by the read at line 306; the read of the dialog at line 310 stands on the plan drawn, shown reached by the wait at line 309
- `apps/desktop/test/workflow-edit.test.ts` "keeps an open menu and the press that opened it through a commit of the branch": the menu given back to the system at line 677 stands on the choice taken, shown reached by the wait at line 675
- `apps/desktop/test/workflow-edit.test.ts` "keeps an open menu where the daemon refuses a read of the file": the worktree moved away stands on the menu open, shown reached by the wait at line 705
- none in `apps/desktop/test/background.test.ts` and `apps/desktop/test/start-window.test.ts`, whose window and Electron are stand-ins in the case's own process; none in `apps/desktop/test/built-app.ts`, `apps/desktop/test/display-places.ts` and `apps/desktop/test/menu-in-page.ts`, which hold no case

## Nits

| What differs | Location |
|---|---|
| The cell gives GitHub's small display to the job `reading` of the pull request's own checks. `.github/workflows/check.yml:269` skips that job where a work item names the branch, as row 8 of `gaps.md` says. In its place: "GitHub's runner shows its small display in a run of the job `app` from a draft pull request into `main`, since `reading` does not run where a work item names the branch" | `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/plan.md`:36 |
| S13 names the same job. In its place: "The whole layer `app` on the owner's Mac, and the job `app` of a draft pull request into `main` on GitHub's runner" | `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/design.md`:55 |
| It says that the wait at line 58 shows the window placed again. That wait asks for the place the page read before the move, so it holds before the move too. The call at line 57 is what shows it, and the case fails as it should without the wait | `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/trail/phases/phase-6.md`:52 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified` | `gaps.md` row 7 | the orchestrator, by the broad gate |
| The built-app files with the window past the small display of GitHub's runner | `gaps.md` row 8 | the orchestrator, by a draft pull request into `main` |
| What macOS does with the window as a real display is plugged in, taken out or changed | `gaps.md` *Not done* | a person at the Mac, since a run would change their screens |

## Probes

| Command | Result |
|---|---|
| `start-window.test.ts` and `background.test.ts`, with the throttling turned off for every start in `main.ts` | 1 failed, 27 passed: the person's start, `expected [ 'throttling false', 'load' ] to deeply equal [ 'load' ]` |
| The same two files, with every start's window moved past the displays in `main.ts` | 1 failed, 27 passed: the person's start, at the first display added |
| `background-window`, `theme-controls`, `built-app-navigation` and `page-scale`, with the line that turns throttling off at each load taken out of `main.ts`, and the window's place read inside the call that moves it | `theme-controls` failed nine cases with "the page drew no frame in 2 s", and the other three files passed. The place read inside the call was past the displays already |
| `background-window` with a print of whether Electron counts the window visible | `true`, so the app's `activate` listener leaves it alone. The case passed |
| `npx --no-install tsc --noEmit`, `node scripts/documents-check.mjs`, `node apps/desktop/scripts/limits.mjs` | Exit 0 |
