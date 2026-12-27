# Phase 1: 1798364832-a-held-press-is-not-lost

## What this phase found

**The intake is one function over one typed table** (a `left to the build` row of `frame/plan.md` *Alternatives considered*). `apps/desktop/src/renderer/answers.ts#intake` takes the handlers, the hold and what an arrival does. `answers.ts#AT_ONCE` names the kinds taken at once, each with its reason. A kind taken in two parts, `started` and `workItemCreated`, has the handler `{ joins, takes }`: `joins` runs at the arrival and `takes` after the press. The type of the table refuses a two-part kind with one function, and a kind with no handler, so neither compiles. Judged against H1 and H2 of `frame/design.md`.

**The output of a sign-in's pane is kept from `joins` on** (a `left to the build` row). `sign-in-pane.ts#joinSignIn` notes the pane of this window's own sign-in at the arrival of `started`, the output that comes before `takes` is kept, and `takeSignInStarted` writes it into the new terminal first. Judged against S11.

**The Changes tab's hold stands on the same press as every answer's** (`draws.ts#tabDraws`), so the two end together and what each kept keeps its order. `tabDraws` and the dialogs' own holds stay in place, and #2116 holds their removal.

**Three things the frame did not name, each since an answer can now be taken later than it came:**

- A kept answer is taken in a task after the click, and the event of a dialog's close can come later than that task. The dialog is then closed and still holds its request, so its answer would be drawn or asked on. `form.ts#takePlan`, `work-item-dialogs.ts#takeRenamePlan`, `adoptions.ts#showAdoptions`, `adoptions.ts#askUsers` and the handler of the issues in `renderer.ts` therefore do nothing while their dialog is closed. A refusal to the field "Issue" is still written into the closed form, where nobody sees it and the next opening clears it. Judged against S1.
- The `inbox` that lists a newly registered repository is taken at once, and the `done` of the registration waits for the press. The form compared the lists before and after `done`, so it found no new repository where the person typed a folder inside it, and did not open the dialog of the records place. The registration now holds the repositories the lists had when it was sent (`form.ts#registering`). Judged against S7.
- A kept answer whose handling asks for another draw ran that draw before the answers kept after it. `press.ts#holdMenus` runs it after them. Judged against S6.

**What the work after this one stands on.** The work was cut after this phase, and #2116 holds the rest. `answerDraws` of `draws.ts` is the hold every answer goes through, and `answers.ts#AT_ONCE` names the kinds taken at once, with what of them is still drawn under a press. `draws`, made by `press.ts#drawHold`, still lets a list's draw that throws drop the draws kept after it, and it waits for no open menu. A wait of the window's own that ran out sends its refusal through the same intake, so it waits for the press too; the refresh's wait and the form's wait on a base's fetch are timers of their own, which go through no hold. A press or an open menu that outlasts the refresh's wait while its answer is kept has the window say that the daemon did not answer, and one that outlasts the form's has the form stop saying that it fetches.

**Cases seen red.** In the commands below `<app>` stands for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --project app <files> --bail 1'` and `<logic>` for the same with `--project logic` over `test/answers.test.ts`, `test/press.test.ts` and `test/sign-in-pane.test.ts`. The `--out` directory is left out, and `\n` stands for a line break of the text given.

The built-app cases of S1, S2, S3, S4, S7 and S12 failed on the code before the change, 10 of 12. The two that passed there, S10 and S13, hold what the code did before and are shown by the mutations below.

```
agentic red --from 4726c5f84 --tests "<app> over test/held-dialogs.test.ts test/held-answers.test.ts -t '#2072'" $(git diff --name-only 4726c5f84 HEAD -- apps/desktop/src)
agentic red: red (exit 1 with the paths as 4726c5f84 holds them, exit 0 at HEAD ca0bdbeb4; 1 of 9 paths did not stand at 4726c5f84, and 1 files of HEAD's were taken out; 46.8s)
```

Each unit the change adds and each seam it touches was broken alone, and a case failed on each break in the end. Where a first run survived, the text beside it says what was changed.

```
agentic mutate apps/desktop/src/renderer/answers.ts --replace "    arrived(message);" "" --replace "    if (!Object.hasOwn(handlers, message.type)) return;" "" --replace "      handler.joins(message);\n      hold.draw(() => handler.takes(message));" "      hold.draw(() => { handler.joins(message); handler.takes(message); });" --replace "else if (Object.hasOwn(AT_ONCE, message.type)) handler(message);" "else if (message.type === 'done') handler(message);" --replace "    else hold.draw(() => handler(message));" "    else handler(message);" --replace '  agent: "The window does nothing for it.",' "" --tests "<logic>"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (10.8s)
```

```
agentic mutate apps/desktop/src/renderer/press.ts --replace "      if (running && kept.size > 1) return;" "" --replace "        report(error);" "        throw error;" --replace "      kept.delete(draw);\n      try" "      try" --tests "<logic>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.4s)
```

```
agentic mutate apps/desktop/src/renderer/sign-in-pane.ts --replace "  if (joined?.id === session.id) for (const data of joined.output) term.write(data);" "" --replace "  joined = undefined;" "" --replace "if (asked?.requestId === requestId) joined" "joined" --tests "<logic>"
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (5.8s)
```

The third is red since the commit 148159213, whose case has another pane start after the sign-in's.

```
agentic mutate apps/desktop/src/renderer/answers.ts --replace '  inbox: "Its notifications are raised at once, and what is asked of the lists meanwhile reads them as they are now.",' "" --tests "<app> over test/held-answers.test.ts"
red: the cases failed against the mutation (exit 1) (483.2s)
```

```
agentic mutate apps/desktop/src/renderer/form.ts --replace "registered(folder, before, held.repositories)" "registered(folder, held.repositories, held.repositories)" --tests "<app> over test/held-answers.test.ts"
red: the cases failed against the mutation (exit 1) (862.1s)
```

```
agentic mutate apps/desktop/src/renderer/draws.ts --replace 'scrolled instanceof Element && scrolled.id === "changes" &&' 'false && scrolled instanceof Element && scrolled.id === "changes" &&' --tests "<app> over test/held-answers.test.ts"
red: the cases failed against the mutation (exit 1) (160.8s)
```

```
agentic mutate apps/desktop/src/renderer/work-item-view.ts --replace "  frontDraws.draw(() => {\n    // An" "  (({ draw: (run: () => void) => run() })).draw(() => {\n    // An" --tests "<app> over test/held-answers.test.ts"
red: the cases failed against the mutation (exit 1) (47.9s)
```

```
agentic mutate apps/desktop/src/renderer/draws.ts --replace 'export const answerDraws = holdMenus(answerPress, () => document.querySelector("select:open") !== null);' 'export const answerDraws = holdMenus(answerPress, () => false);' --tests "<app> over test/held-dialogs.test.ts"
red: the cases failed against the mutation (exit 1) (1121.5s)
```

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace "(message) => waits.answered(message)" "() => undefined" --replace "whenUnanswered(onMessage);" "" --tests "<app> over test/daemon-restart.test.ts -t 'ends within 15 seconds'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (1499.2s)
```

The guards of a closed dialog, over `test/held-dialogs.test.ts`:

```
agentic mutate apps/desktop/src/renderer/form.ts --replace 'if (of === "latest" && workItemDialog.open) {' 'if (of === "latest") {' --tests "<app>"
red: the cases failed against the mutation (exit 1) (110.5s)
```

```
agentic mutate apps/desktop/src/renderer/work-item-dialogs.ts --replace 'if (of === "latest" && renameDialog.open) {' 'if (of === "latest") {' --tests "<app>"
red: the cases failed against the mutation (exit 1) (412.6s)
```

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace 'if (workItemDialog.open) issues.take(message);' 'issues.take(message);' --tests "<app>"
red: the cases failed against the mutation (exit 1) (25.5s)
```

```
agentic mutate apps/desktop/src/renderer/adoptions.ts --replace '  if (!adoptionsDialogElement.open) return;\n  const' '  const' --tests "<app>"
mutant 1: red (exit 1, 8.2s)
```

```
agentic mutate apps/desktop/src/renderer/adoptions.ts --replace '!adoptionsDialogElement.open || !asksCount' '!asksCount' --tests "<app>"
red: the cases failed against the mutation (exit 1) (443.5s)
```

The guards of the rename's and the shared workflows' dialogs survived the first form of S1's cases, in which the event of the dialog's close came before the kept answer. The cases now also hand the answer over in the page's one evaluation with the click that closes the dialog, so the order does not rest on the machine.

**The runs of the *Verified by* cell.** All were taken on 2026-12-27 on macOS, on a machine other runs shared.

- `node_modules/.bin/tsc --noEmit` in `apps/desktop`, which is what `pnpm run typecheck` runs: exit 0. `node scripts/documents-check.mjs`: exit 0.
- Layer `logic` at `a794364a8`, 11 files: 134 passed. They are `answers`, `citations`, `file-sizes`, `merge-pull-request`, `press`, `sign-in-pane`, `themes`, `view-adoptions`, `view-connection`, `view-issue-field`, `view-new-inspection`.
- Layer `app` at `a794364a8`, 18 files with the four the cell names: 170 passed and 5 failed. They are `adoptions-dialog`, `carry-dialog`, `daemon-restart`, `dialog-headless-hold`, `draft-releases-view`, `files-view`, `held-answers`, `keyboard-place`, `menu-dialogs`, `publish-draft-view`, `records-dialog`, `release-dialog`, `settle-dialog`, `shared-github-dialog`, `theme-controls`, `work-item-form`, `work-item-form-choice`, `work-item-menu`. One failure, in `test/carry-dialog.test.ts`, was the change's and is described below. The other four, in `test/keyboard-place.test.ts`, followed one loss of the page's connection to the daemon, after which the page loaded anew. The file passed whole, 14 cases, in the two runs after it. What ended the connection was not found, and this phase changes no file of the daemon's.
- Layers `app` and `process` at `1c34dfabb`, 17 files, 182 passed. They are `built-app-presses`, `dialog-keeps-place`, `gate-line-view`, `hand-git-view`, `heavy-decision-view`, `held-dialogs`, `inspection-sheet-view`, `keyboard-place`, `layers`, `pane-links`, `pointer-notes`, `running-case`, `tests-reading`, `unsaved-edit-kept`, `usage-panel`, `wait-app`, `workflow-edit`. `test/carry-dialog.test.ts` passed alone, 6 cases, on the tree of that commit.

**One case that stood had to change**: `test/carry-dialog.test.ts` waited, with a button held, for the plan that the settle's dialog asks for once a carry was answered. The answer of the carry now waits for the press, so nothing asked for the plan before the release. The case has the carry answered before the press and holds the plan's request back until the press, so the plan still arrives during it. A build of #2116 that takes the dialogs' holds out can leave the cases of that file as they stand from here on.

**The files that read the change** were listed with `node apps/desktop/scripts/tests-reading.mjs` over the changed paths, which printed 110, nearly every built-app file, since each starts the page `renderer.ts` is the entry of. This phase ran the files the cell names and those whose cases press in a dialog, a tab or a list that an answer draws, and `gaps.md` holds the row for the rest.

**The sentences read against the code after the cut**, on 2026-12-28. Four said more than the code does and were rewritten: the comment of `answers.ts#AT_ONCE` and the head of `draws.ts` had every change of a message taken at once go through the hold of the lists, the comment of the intake in `renderer.ts` left out the kinds taken in two parts, and the paragraph of `docs/architecture.md` and its Korean edition named nothing that is still drawn under a press. Two facts changed, the point where an answer is taken and which refusals wait, and these searches ran for them:

```
git grep -n -E 'once the button is released|버튼을 뗀 뒤에야' -- docs
git grep -n -i -E 'says it at once|상태 줄이 바로|not held' -- docs apps/desktop/src/renderer
git grep -l -E '\(\./(draws|press)\)|press held in the window|held press has ended|no press (of the mouse )?is held' -- apps/desktop/src docs
```

- `docs/architecture.md` *Screen framework: Electron* and its Korean edition: the rewritten paragraph itself. Its other hits, on a turn's snapshots, a stage's limits, a closing memo and a pane's replay, speak of other holds.
- `carry.ts`, `commit-bar.ts`, `diff-view.ts`, `files-view.ts`, `finding-view.ts`, `line-comments.ts`, `new-inspection.ts`, `records.ts`, `release-dialog.ts`, `removal.ts`, `repository-dialogs.ts`, `restore.ts`, `settle.ts`, `stage-controls.ts` and `workflow-edit.ts` of `apps/desktop/src/renderer/`: each says that its answers are taken once no press is held, which its own hold still does beside the one place.
- `column.ts` and `usage.ts` of the same folder: a draw that a message taken at once asks for, which goes through the hold of the lists.
- `form.ts`, `press.ts`, `sign-in-pane.ts` and `work-item-view.ts` of the same folder: what an answer puts in front, or what a press is, as this phase wrote or left it.

Cases that drive another program:

- `apps/desktop/test/held-dialogs.test.ts` "closes the <name> dialog at a press of its button that closes it", five cases: the press at line 95 and each answer handed over stand on the daemon's answer to the dialog's request, shown reached by `answerKept` at line 90; the read at line 98 stands on the page having drawn what it draws under the press, shown reached by the frames at line 97; the reads at lines 108 and 109 stand on the kept answer taken, shown reached by the closed dialog at line 105 and the frames at line 107; the close at line 171 stands on the answer drawn, shown reached by the wait at line 169; the reads at lines 176 and 177 stand on the click and the answer, both run in the page's one evaluation at line 175.
- `apps/desktop/test/held-dialogs.test.ts` "closes the dialog where the daemon refuses its request during the press": the three presses stand on the daemon's refusal, shown reached by `answerKept` at lines 90 and 200; the press of the listing at line 199 stands on the repository's files drawn and on the mark answered, shown reached by the waits at lines 195 and 196.
- `apps/desktop/test/held-dialogs.test.ts` "asks the daemon nothing more for a closed dialog": the answers handed over at lines 238 and 244 stand on the page's own request sent, shown reached by the wait at line 235; the press at line 226 stands on the files drawn, shown reached by the wait at line 224; the reads of what the page sent at lines 240 and 245 stand on the evaluation before each, which ends after the answer is taken.
- `apps/desktop/test/held-dialogs.test.ts` "does at a press of a dialog's main button what the person saw under it": both presses stand on the kept answer, shown reached by `answerKept` at line 90; the reads after them stand on the answer drawn after the click, shown reached by the waits at lines 255 and 265.
- `apps/desktop/test/held-dialogs.test.ts` "opens no dialog again and draws nothing where the lists that arrive after the answer": the press at line 275 stands on the kept answer, shown reached by `answerKept` at line 90; the lists handed over at line 277 stand on lists the page noted, shown reached by the wait at line 146; the reads after the release stand on the lists drawn, shown reached by the waits at lines 280 and 281; the next case stands on the daemon's lists, shown reached by the wait at line 285.
- `apps/desktop/test/held-dialogs.test.ts` "keeps an open menu of the form open where the plan arrives": the menu opened at line 296 stands on the plan of the name answered, shown reached by `answerKept` at line 294; the answer at line 298 stands on the open menu, shown reached by the wait at line 297; the read at line 301 stands on the hold having asked for the menu more than once, which only the span at line 300 shows, and a slower page makes the read weaker and fails nothing; the end stands on the plan drawn, shown reached by the wait at line 304.
- `apps/desktop/test/late-answers.ts`, the helper that hands a kept answer to the page: `answerKept` waits until the daemon's answer to the last request of a type stands among the kept ones; `handAnswerTo` and `hand` stand on that or on `keptBack`, which the case awaits first.
- `apps/desktop/test/held-answers.test.ts` "draws the lines of the files a drag reaches before its release": the changed lines hand over the `started` of a pane, which stands on the daemon's answer, shown reached by `keptBack` at line 336, during a drag whose lines are drawn, shown reached by the wait at line 341; the read at line 344 stands on the frames at line 343; the close of the pane at line 348 stands on the pane in front, shown reached by the wait at line 346.
- `apps/desktop/test/held-answers.test.ts` "puts the inspection sheet in front at a press of its tab": the press stands on the kept answer to the tree's read, shown reached by `keptBack` in `toTree`; the read stands on the sheet in front, shown reached by the wait for the tab and the frames after it.
- `apps/desktop/test/held-answers.test.ts` "raises the notification of a chain that stopped at once": the press stands on the finding drawn, shown reached by the wait for `DRAWN`; the read of the notifications stands on the lists handed over in the evaluation before it; the last reads stand on the line drawn anew, shown reached by the wait for its new name.
- `apps/desktop/test/held-answers.test.ts` "opens the dialog of the records place for a repository registered by a folder inside it": the press stands on the kept answer to the registration, shown reached by `keptBack(1)`, and on the lists that hold the repository, shown reached by the wait for its folder in them; the end stands on the dialog of the records place, shown reached by the wait for it.
- `apps/desktop/test/held-answers.test.ts` "keeps the view of a work item the lists dropped until the release": only the name of its helper changed, `toTree`, which waits for the worktree's top and for the kept answer.
- `apps/desktop/test/carry-dialog.test.ts` "says in the settle's dialog how a carry ended whose own dialog was closed before": the press at line 333 stands on the plan the page asked after the carry, held back, shown reached by the wait at line 332; the release at line 336 stands on the daemon's plan in the page, shown reached by the wait at line 335.
- none in `apps/desktop/test/answers.test.ts`, `apps/desktop/test/press.test.ts`, `apps/desktop/test/sign-in-pane.test.ts`: units called in the case's own process, on a clock and a document of the case
