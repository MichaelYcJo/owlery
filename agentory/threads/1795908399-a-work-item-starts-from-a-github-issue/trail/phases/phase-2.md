# Phase 2: 1795908399-a-work-item-starts-from-a-github-issue

## What this phase found

### The frame, judged before the build

The frame holds for *Scope* items 6, 7 and 10, with the departures below. Each was judged against `frame/design.md` *Scope*, *Data & interfaces* and *Rule changes*, and against the tree at `cdb2445b`.

- **The owner's answer to Q1 changes the list, and frame lines still state the old one.** The owner answered Q1 on 2026-11-29: "나에게 할당된 이슈 먼저". The orchestrator recorded it in `frame/questions.md` Q1 and in `frame/plan.md` *Judgments of the run* (`1eefa41e`), and handed the build to this phase. The daemon's `issues.ts#listIssues` now runs `gh issue list --state open --assignee @me --limit 100 --json <LIST_FIELDS>` at once beside the list of the newest, and the `issues` answer carries `assigned: ListedIssue[]` beside `issues` and `cut`. The field lists the assigned issues first under "Assigned to you", then the newest that are not among them under "Newest open issues", each issue once, and the newest alone under no head where none is assigned. These frame lines state the list without it, and are the framer's or the orchestrator's to fold: `frame/design.md` *Scope* item 1 (one `gh issue list` call), *Scope* item 6 (the list "headed by the repository", with no groups), *Data & interfaces* (the `issues` answer without `assigned`), *What the daemon could do beyond the issue* (the bullet that leaves "Assigned to me" for an issue), and *Rule changes*: the `add` to `docs/product.md` and to `docs/product.ko.md` ("the newest first and 100 at most"), the `add` of the row "The issue of the "New work item" form" to `docs/design.md` and `docs/design.ko.md` (no group heads), and the `change` of `docs/architecture.md` and its Korean edition, which still holds; it names listing a repository's open issues, which the call by assignee is.
- **The list stands over the fields under it, not in the form's flow.** *Scope* item 6 says the list "shows ... under the field". Drawn in the flow, the list closed at the field's blur, which comes at the press of the pointer, and the form moved up under the pointer, so the release landed on another control than the one pressed. The form's third built-app case found it: its press of "Cancel" missed, and the run of `work-item-form.test.ts` before `3fa207f9` failed "says under the field that gh is not logged in..." with "the window never showed the form closed". The list now stands absolutely positioned under the field and under the sentence the field says, over "Name" and what follows, and hides where it holds no row, no head and no foot. The frame's "under the field" holds; the row of `docs/design.md` *Components and their states* the frame adds says nothing of the list standing over the form, which the fold adds, as principle 8 asks every form to be stated there.
- **The view of the form listing the issues is a view of its own, `issues`.** `frame/design.md` *Rule changes*, the `add` to `docs/design.md` *A pull request that changes the window carries its screenshots*, says "The run opens the form, puts the focus in "Issue" and presses ↓ once before the form's shot." The run keeps the view `dialog`, the form at rest with the field empty, and adds the view `issues` after it, which opens the form, puts the focus in "Issue" and presses ↓ once. The sentence reads as the form's one shot; the fold names the view `issues` there. The list of views in the same section gains "the "New work item" form listing a repository's issues", as the frame says.
- **The issue's row comes first among the view's facts.** *Scope* item 7 names a row "Issue" and no place. It stands above "Agent", next to the view's title, since both say what the work item is. Judged against *Scope* item 7.
- **The issue's number stands on the inbox's line, not on the sidebar's or the summary's.** *Scope* item 7 says "The line's first row". The inbox's, the history's and the archived screen's lines are drawn by `list.ts#lineElement`, which draws the number. The sidebar's item (`sidebar.ts#workItemElement`) and the summary's line draw no number; `gaps.md` names it.
- **The pick of a branch stays beside an issue.** The plan line says "Makes owlery/<name> with the issue's record." only where no branch is picked, as `frame/design.md` *Rule changes* writes it; with a branch picked it says "Checks out <branch>." as without an issue, since the daemon writes `issue.md` into the directory that names that branch (phase 1).

### Decisions the phase made

- **Q3 of `frame/questions.md`, Return and Escape in the field.** Decided by trying the keys in the built app, as the row asks. While the list is open: ↓ and ↑ move the highlight and stop at each end, Return picks the highlighted issue, Return with no row highlighted closes the list, and Escape closes the list. While it is closed, and while an issue is picked: ↓ opens the list, and Return and Escape are the dialog's, pressing "Create" and closing the form. Once something is typed and a row matches, the first row is highlighted, so a typed number or a pasted address and Return pick it. The keys the field takes are held from the dialog by `preventDefault` on `keydown`, which in Electron 45's Chromium keeps both the form's submission and the dialog's `cancel` from following: the built app's case "reads a number the list does not hold..." presses Escape twice and reads the list closed with the form open, then the form closed. Judged against Q3's default, which this is, and `docs/design.md` principle 2, a list to choose from. The `Status` cell of Q3 is the orchestrator's to write, as `skills/implement/SKILL.md` *3. The SDD file set* gives that cell to whoever answered, and this record is the answer.
- **The last look keeps no issue.** `last-look.ts#lookOf` stays as it is. The look is what the summary reads changes against (`view.ts#changesSince`), and the issue never changes after the creation: `issue.md` holds the issue as picked, and *Scope* item 5 reads it again nowhere. A look that kept it would compare a field no change can reach. Judged against `docs/architecture.md` *State lives in three places*: the issue lives in the record.
- **A pasted address of another repository is refused in the window.** The daemon reads a number in the repository it lists (phase 1), so a pasted `https://github.com/other/tool/issues/41` would read this repository's issue 41. The field offers no row for it and says "<address> is an issue of other/tool, and the issues read here are of owner/project." It asks no read where the listed issues name the repository, and compares the read issue's address otherwise. Judged against *Scope* item 6, "an issue's address ... is read".
- **The field's sentence is the daemon's, as given.** A refusal such as "gh is not logged in to GitHub, so Owlery cannot list the issues: ..." stands under the field as the daemon wrote it, as a plan's refusal stands under the name. `view.ts#asSentence` would have written "Gh". A daemon that does not know `listIssues`, or the window's wait that ended the request (`answerWaits`), gives "Owlery's background process is from another build and lists no issues. ..." with no "List again".
- **The field asks nothing before it has the focus, and once an opening.** `issue-field.ts#reset` runs at each opening and at each change of the repository field; it asks for the list only where the field holds the focus then. The built app's first case reads the stand-in's calls empty before the focus. Judged against `docs/product.md` "It stays light".
- **The records place is read from the repository's `records` root alone.** The field says the pick needs the records place where the registered repository whose folder the form names reports no root (`recordsOf(repository)?.root === null`); a missing check's workflow does not keep a creation from an issue from committing, so it is not named.
- **The work items whose issue the list names are the active and the archived ones** the window holds (`held.workItems` and `held.archived`), since `daemon.ts#workItemOf` makes both (`read`, `daemon.ts:3161` and `:3170`).
- **The form test's login shell names a stand-in `gh` through `OWLERY_RECEIVER_PATH`.** `test/fixtures/receiver.sh` answers the daemon's lookup of the login shell's `PATH` with that variable where it is set, and as before where it is not, so the built app runs no `gh` of the person's.

### Seen red

Each new case was shown red with only the guard it names broken, by `agentic mutate` on the committed tree, one batch a file, and its failing case and line were read from the run's output, kept under the scratch folder `phase-2/mv2`, `mv3`, `mi` and `mf2`. Every mutant below printed `red`, exit 1 of its cases.

`src/renderer/view.ts`, against `test/view.test.ts` (31 mutants at `21451176`, 3 at `259d9168`):

| Guard | Break | Case that failed, and its line |
|---|---|---|
| The creation sends the issue | `workItemFields` drops `issue` | "gives the number of the issue picked...", line 3009 |
| The plan line of an issue | `branchParts`, `false ?` | planLine "says, where an issue is picked and no branch...", line 3071 |
| An older daemon by the wait | `issueRefusal`, `unknown` alone | "says that a daemon of an earlier build lists no issues...", line 5243 |
| An older daemon by `unknown` | `issueRefusal`, the wait's sentence alone | the same case, line 5242 |
| A pull request's address is no issue's | `issueAddress` takes `/pull/` | "reads a number typed as 7 or #7...", line 5153 |
| No issue 0 | `typedIssue`, `number >= 0` | the same case, line 5154 |
| The work item that carries an issue | `carriedBy` is `null` | "names in an issue's row the work item...", line 5203 |
| An address of another repository | `fits` is `true` | "offers no issue for an address of another repository...", line 5190 |
| Every word filters | `words.some` | "filters the listed issues by every word typed...", line 5160 |
| A read closed issue | `closed` is `false` | "offers for a typed number or a pasted address...", line 5182 |
| One read for a number | `reads.has` dropped | the same case, line 5178 |
| No read for another repository's address | its check deleted | "offers no issue for an address of another repository...", line 5193 |
| No read for a listed number | `return asked.number` | "offers for a typed number...", line 5173 |
| The cut list's foot | `list.cut` dropped | "heads the list with the repository...", line 5214 |
| The list's head | `return ""` | the same case, line 5208 |
| A closed pick says so | `said("")` | "says that the list is read, why it was refused...", line 5225 |
| List again | `again` is `false` | the same case, line 5220 |
| Reading #N | its line deleted | "offers for a typed number...", line 5180 |
| A refused read's sentence | its line deleted | "says why the read of a number was refused...", line 5233 |
| Another repository's sentence | `false ?` | "offers no issue for an address of another repository...", line 5194 |
| No listed issue matches | `true ?` | "says that the list is read...", line 5221 |
| No open issue | `false ?` | the same case, line 5222 |
| The records place needed | `recordsLacking` ignored | "says after its sentence that a pick needs the records place...", line 5237 |
| ↓ opens the closed list | `if (!open) return null` | "opens the list with ↓... (Q3)", line 5249 |
| ↓ stops at the last row | `active + 1` | the same case, line 5254 |
| Return with no highlight closes | always `pick` | the same case, line 5259 |
| Escape closes | its line deleted | the same case, line 5260 |
| No highlight for an empty field | `typed` ignored | "highlights the first row once something is typed...", line 5266 |
| What a pointer over the number is told | `Open #50` | workItemMenu "holds, after Open in, the item...", line 679 |
| The view's row Issue | `false &&` | viewFacts "gives first the issue...", line 5133 |
| The menu's item | `true ? []` | workItemMenu "holds, after Open in, the item...", line 679 |
| The assigned issues first (Q1) | newest first | "lists the issues assigned to the person first...", line 5164 |
| Each issue once (Q1) | the newest not filtered | the same case, line 5164, which reads 43 twice |
| No head where none is assigned (Q1) | the check deleted | the same case, line 5172 |

`src/daemon/issues.ts`, against `test/issues.test.ts` (at `259d9168`):

| Guard | Break | Case that failed, and its line |
|---|---|---|
| The call by assignee (Q1) | `list([])` | "lists the newest open issues and, apart from them, the open issues assigned to the person...", line 94: the assigned list is the newest |
| The assigned list in the answer (Q1) | `assigned: []` | the same case, line 94 |

The first `agentic mutate` of `view.ts` left the guard "no read for another repository's address" `SURVIVED`: the case read only issue 41, which the list holds, so another check returned null. The case gained the read of issue 9 of another repository (`21451176`) and the guard went red.

The window's own units, against the whole of `test/work-item-form.test.ts` in the built app, one file a command, at `259d9168`. A run of a part of the file names no repository folder, since the file's first case types it, so each mutant ran the file whole:

| Guard | File and break | Case that failed, and its line |
|---|---|---|
| The field's keys are held from the dialog | `issue-field.ts`, `preventDefault` deleted | "lists the open issues once the Issue field has the focus...", line 341, and "reads a number the list does not hold...": Escape closed the form with the list |
| Nothing listed before the focus | `issue-field.ts`, `askList()` at every reset | the first, line 327, the stand-in's calls not empty |
| The pick fills the name | `issue-field.ts`, `world.picked(row)` deleted | the first, line 340 |
| A pointer's pick keeps the focus | `issue-field.ts`, the row's `mousedown` deleted | the second, line 391 |
| Clear gives the field the focus | `issue-field.ts`, `field.focus()` deleted | the second, line 394 |
| List again after a refusal | `issue-field.ts`, `again: false` | "says under the field that gh is not logged in...", line 412 |
| The number's press opens no view | `list.ts`, `stopPropagation` deleted | the first, line 368, the inbox hidden |
| The number's press selects no line | `list.ts`, the number's `mousedown` deleted | the first, line 368, the selected line changed |
| The view's row opens the issue | `work-item-view.ts`, its `click` deleted | the first, line 353 |
| The menu's item opens the issue | `renderer.ts`, the `link` case's `openLink` deleted | the first, line 377 |
| The creation sends the pick | `renderer.ts`, `null` for the issue | the first, line 344, no branch |
| A refused read is the field's | `renderer.ts`, `issues.refused` deleted | the second, line 396 |
| The list moves nothing under the pointer | `index.html`, the list `position: static` | the third, line 419, the press of Cancel missed |

### Runs

Every run below is `executed`, in `apps/desktop`, with `ELECTRON_OVERRIDE_DIST_PATH` set to the main checkout's Electron, at `259d9168` unless it names another commit, and exited 0.

- `node scripts/test-in-electron.mjs test/view.test.ts`: 630 passed.
- `node scripts/test-in-electron.mjs test/issues.test.ts test/issue-record.test.ts`: 13 passed.
- `node scripts/test-in-electron.mjs test/navigation.test.ts test/refresh.test.ts`, which import `src/renderer/view.ts`: 13 passed.
- `node scripts/test-in-electron.mjs test/themes.test.ts test/layers.test.ts test/documents-check.test.ts`, the reader of `index.html`'s tokens and the tree-wide files `docs/testing.md` names: 30 passed.
- Each alone: `test/daemon-work-items.test.ts` 119 passed, `test/daemon-inbox.test.ts` 106 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <file>`, each alone: `test/work-item-form.test.ts` 14 passed; `test/work-item-menu.test.ts` 33 passed and `test/screenshots.test.ts` without the run 7 passed and 1 skipped, both at `d0b29780`, before the Q1 change, which touches neither the menu nor the screenshot file's own cases.
- `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch> pnpm run screenshots`, alone: "42 screenshots in <scratch>", 1 passed and 7 skipped. The ten files of the views this phase changed are committed in `ce9dac6c` under `screenshots/` of this work item.
- `npx tsc --noEmit -p .`: exit 0 at `259d9168`.
- After the read of the range corrected the plan's Status cell, three comments and the field's unused `draw`, at the commit that made those corrections: `npx tsc --noEmit -p .` exit 0, `node scripts/test-in-electron.mjs test/view.test.ts test/issues.test.ts` 638 passed, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts` alone 14 passed.

`test/daemon-inbox.test.ts`, `test/navigation.test.ts`, `test/refresh.test.ts` and `test/themes.test.ts` are not in the phase's *Verified by* cell. Each reads a path the phase changed, so each ran under the unit suite's command above.

`OWLERY_BACKGROUND=1 pnpm run test:app`, which the cell names once at the phase's end, did not run: the spawn forbids it on this machine. The built-app files the phase did not run read the renderer it changed, and `test/daemon-restart.test.ts`, `test/korean-input.test.ts`, `test/notification-click.test.ts` and `test/theme-controls.test.ts` start the receiver it changed. `gaps.md` names the run with its answerer.

### What each committed screenshot shows

Each file was opened and looked at after the run. All are of Night watch, under `screenshots/` of this work item.

- `night-watch-dark-issues.png`, `night-watch-light-issues.png`: the "New work item" form with the focus in "Issue". Under the field the list stands over "Name": its head "Open issues of owner/project", the group "Assigned to you" with "#41 The login redirect drops the query string", "bug · dana" and "Work item Fix the login redirect carries it", highlighted, and the group "Newest open issues" with "#43 Export the history as CSV", "enhancement". "Starts from", "Branch", "Open" and the buttons stand where they stand without the list.
- `night-watch-dark-dialog.png`, `night-watch-light-dialog.png`: the form at rest, the empty "Issue" field with its placeholder between "Register the repository only" and "Name", the name typed and the plan under it.
- `night-watch-dark-inbox.png`, `night-watch-light-inbox.png`: the inbox, the line "Fix the login redirect" with "#41" in the faint fixed-width face before its age, at the right end of the title's room; no other line carries a number.
- `night-watch-dark-view.png`, `night-watch-light-view.png`: the view of "Fix the login redirect", its facts opening with the row "Issue", "#41 The login redirect drops the query string", above "Agent".
- `night-watch-dark-menu.png`, `night-watch-light-menu.png`: that work item's menu from the sidebar, "Open issue #41 on GitHub" after "Open in" and before "Copy path".

The number on the line stands at the end of the title's room and not against the title's last word, since the title takes the row's free width (`.line .title { flex: 1 }`). The frame says "after the title"; the fold's row of `docs/design.md` says where.

### For the next step

- The orchestrator folds the frame lines the first bullet of *The frame, judged before the build* names.
