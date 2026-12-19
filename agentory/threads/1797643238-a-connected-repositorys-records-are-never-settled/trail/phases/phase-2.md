# Phase 2: 1797643238-a-connected-repositorys-records-are-never-settled

## What this phase found

**The frame holds.** It was read against the tree at `7ff2e7e9e` before the build: G4's menu and its case in `apps/desktop/src/renderer/view/menus.ts` and `apps/desktop/test/view-menus.test.ts`, G3's dialog of the records place in `apps/desktop/src/renderer/records.ts` and `apps/desktop/src/renderer/view/records.ts`, which the new dialog is cut like, G8's `screenshots` entry of `Check inputs`, and each `from` of `## Rule changes`, which stood once in its file. `frame/plan.md` *Judgments of the run* holds no correction row. G6's sizes moved since the frame's commit: `apps/desktop/src/renderer/renderer.ts` held 912 lines at `7ff2e7e9e`, with phase 1's handler, and holds 920 after this phase; `apps/desktop/test/screenshots-views.ts` went from 914 to 918. Both stay under the bound of 1000, so the `left to the build` row on where the lines go past the limit took nothing. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**A departure from the frame: the built-app file holds two cases.** *Scope* item 6 names one built-app case, A1 and A2. `apps/desktop/test/settle-dialog.test.ts` holds that case, and a second one: a commit refused because the checkout moved after the plan was read (A7), a plan the daemon could not read because the repository's folder is gone (A13), and the dialog closing once the lists hold the repository with no records root. The second case holds the window's wiring of the two refusals and of the lists' redraw, which no other case fails on when it breaks. The first case also holds the commit in its hook until it has read that "Settle" is off while the commit's answer is awaited. Judged against `skills/implement/SKILL.md` *Break each seam the change touches*. Reader: the round.

**A departure from the frame: the dialog's row in `docs/design.md` has seven cells.** The `add` of *Components and their states* states two cells, the part and its form at rest, and the table has seven columns. The row as written is the `to` followed by `— | — | — | — | — |`, as the row of the dialog of a repository's shared workflows holds it, in both editions. The `to` stands in the row as the design states it. Judged against `docs/design.md` *Components and their states*. Reader: the round and the settle.

**Gaps of the frame, filled: what the design's row does not say of the dialog.**
- A refused commit stands above the dialog's foot, in the dialog's refusal (`#settle-error`), as every dialog's refusal of a press does, and the dialog then reads the plan again (A7).
- "Settle" is also off while a plan read again after the commit's answer is awaited, so the button is never on over a plan the commit made stale. The design names the wait for the plan before its first reading and the wait for the commit's answer.
- The sentence of a blocked plan is no refusal of a press, so it carries no `role="alert"` and the dialog does not scroll to it (`dialog.ts#refusalsInSight`).
- The foot's other button reads "Close", as the dialog of the records place reads where it offers nothing to commit.

Judged against `docs/design.md` *Components and their states*, the row "A dialog". Reader: the round, and the person through the view `settle` of the screenshot run.

**Choices the frame leaves to the build: the dialog's words.** The commit's subject and its branch stand as "Commit: <subject>" and "Branch: <branch>", and a row that keeps a directory opens with "Line <n>: " where it has a line, then the words Owlery's settle command gives it. The scope's sentence and the sentences of a part with no directory are `apps/desktop/src/renderer/view/settle.ts`'s. No other program reads them, and the cases of `apps/desktop/test/view-settle.test.ts` and `apps/desktop/test/settle-dialog.test.ts` hold them. Reader: the round.

**A choice from a `left to the build` row of *Alternatives considered*: the comments that state what the work changes.** The phase rewrote the head of `apps/desktop/src/renderer/renderer.ts`, which lists the window's dialogs and their modules; the comments of `MenuAction` and `repositoryMenu` in `apps/desktop/src/renderer/view/menus.ts`, which list the repository menu's entries; and the comment of `VIEWS` in `apps/desktop/test/screenshots.ts`, which lists the run's views. The search that listed the places: `git grep -n "records place is ./records\|Open a release…\", which opens" -- apps/desktop/src`, which printed the head of `renderer.ts` and the comment of `repositoryMenu`. It is a sample of the places that state it in other words. Reader: the round.

**Where the operations stand.** The `add` of `docs/architecture.md` *Records are committed to the repository* stands as the section's last paragraph, after the rule on committed `.env` files, and so does its Korean edition. The rows of `docs/design.md` and `docs/design.ko.md` stand after the row of the dialog of a repository's shared workflows, the other dialog the repository's menu opens after "Records and check…".

**A case the phase changed: the list of the screenshot run's files.** `apps/desktop/test/screenshot-command.test.ts` holds the whole list of the run's files and their count, and failed once the view `settle` joined `VIEWS`. The case now names `night-watch-dark-settle.png` and `night-watch-light-settle.png` after the files of the view `release`, and counts 534 files of three themes.

Each new case was shown red by `agentic mutate`, with `<scratch>` the phase's scratch directory. The mutants of the dialog's words, under its logic case:

```
agentic mutate apps/desktop/src/renderer/view/settle.ts --replace 'enabled: planned.blocked === null && planned.removes.length > 0 && !awaiting' 'enabled: planned.removes.length > 0 && !awaiting' --replace 'enabled: planned.blocked === null && planned.removes.length > 0 && !awaiting' 'enabled: planned.blocked === null && !awaiting' --replace 'enabled: planned.blocked === null && planned.removes.length > 0 && !awaiting' 'enabled: planned.blocked === null && planned.removes.length > 0' --replace 'return row.line === null ? row.why : `Line ${String(row.line)}: ${row.why}`;' 'return row.why;' --replace 'reading: refusalSays(planned.refusal)' 'reading: planned.refusal.message' --replace 'none: planned.removes.length === 0 ? NONE_REMOVED_SAYS : ""' 'none: ""' --replace 'none: planned.keeps.length === 0 ? NONE_KEPT_SAYS : ""' 'none: ""' --replace 'branch: planned.branch === null ? "" : `Branch: ${planned.branch}`' 'branch: `Branch: ${String(planned.branch)}`' --replace 'blocked: planned.blocked ?? "",' 'blocked: "",' --replace 'if (planned === null) return { ...unread, reading: READING_SAYS };' 'if (planned === null) return { ...unread, reading: "" };' --replace 'rows: rows.map(rowSays)' 'rows: []' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-settle.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-view-settle
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (20.1s)
```

The menu's entry, under `apps/desktop/test/view-menus.test.ts`. The first call's mutant 2 survived because it was no break: it spread an empty list before the entry, which changes no entry. The entry taken out of the menu, in the second call, was red on the case of A11:

```
agentic mutate apps/desktop/src/renderer/view/menus.ts --replace 'action: { do: "settle" as const, id }, divides: false },' 'action: { do: "release" as const, id }, divides: false },' --replace '          { label: "Settle the records…",' '          ...[] as never[], { label: "Settle the records…",' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-menus.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-menus
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (7.0s)
```

```
agentic mutate apps/desktop/src/renderer/view/menus.ts --replace "{ label: \"Settle the records…\", description: \"See which work items' records a settle removes and which it keeps with why, and remove them in one commit you read first.\", action: { do: \"settle\" as const, id }, divides: false }," '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-menus.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-menus-2
red: the cases failed against the mutation (exit 1) (5.0s)
```

The seams the window's root wires, `renderer.ts#HANDLERS`' `settlePlan`, its `done` and its `error`, each arm of the `error`'s line on its own, `renderer.ts#drawLists` calling `settle.ts#showSettle`, and the page's call of `settle.ts#initSettle`, under the built-app cases:

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace '    takeSettlePlan(message.requestId, message.plan);' '    void message;' --replace '    if (takeSettled(message.requestId, null)) return;' '' --replace '    if (takeSettlePlan(message.requestId, { refusal: message }) || takeSettled(message.requestId, said)) return;' '    if (takeSettled(message.requestId, said)) return;' --replace '    if (takeSettlePlan(message.requestId, { refusal: message }) || takeSettled(message.requestId, said)) return;' '    if (takeSettlePlan(message.requestId, { refusal: message })) return;' --replace '  if (settleDialogElement.open) showSettle();' '' --replace 'initSettle();' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-dialog.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-renderer
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (253.5s)
```

The dialog's module, under the built-app cases. Mutant 7, which passed the dialog's wait on an answer to the view as none, survived, and the first case gained the hook that holds the commit and the read of "Settle" off while it waits:

```
agentic mutate apps/desktop/src/renderer/settle.ts --replace '  SETTLE.error.textContent = refusal ?? "";
  askSettlePlan();' '  SETTLE.error.textContent = refusal ?? "";' --replace '  SETTLE.error.textContent = refusal ?? "";
  askSettlePlan();' '  askSettlePlan();' --replace 'stamp: plan.stamp });' 'stamp: "another" });' --replace 'byId("settle-parts").hidden = words.parts === null;' 'byId("settle-parts").hidden = false;' --replace '...rows.map((row) => Object.assign(document.createElement("span"), { className: "why", textContent: row }))' '' --replace 'if (!settles(repository)) {' 'if (repository === undefined) {' --replace 'const words = settleDialog(repository, settlePlan, planRequest !== undefined || settleRequest !== undefined);' 'const words = settleDialog(repository, settlePlan, false);' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-dialog.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-settle-dialog
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (198.8s)
```

Mutant 7 again, after the case gained the hook, red on the case's read that "Settle" is off while the commit's answer is awaited:

```
agentic mutate apps/desktop/src/renderer/settle.ts --replace 'const words = settleDialog(repository, settlePlan, planRequest !== undefined || settleRequest !== undefined);' 'const words = settleDialog(repository, settlePlan, false);' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-dialog.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-settle-dialog-2
red: the cases failed against the mutation (exit 1) (54.5s)
```

The seam of the menu's press, `menus.ts#pressMenu` calling `settle.ts#openSettle`, red on the built-app cases:

```
agentic mutate apps/desktop/src/renderer/menus.ts --replace '      openSettle(action.id);' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-dialog.test.ts --bail=1" --cwd apps/desktop --timeout 1500 --out <scratch>/mutants-menu-press
red: the cases failed against the mutation (exit 1) (43.6s)
```

The runs of the phase's boundary, at `38f75d97a`, each with its exit code and its line of the cases. The test files are the 74 that `node apps/desktop/scripts/tests-reading.mjs <the paths>` printed from the repository's top, the paths being those `git diff --name-only 7ff2e7e9e HEAD` printed at `532e718fc`, the phase's own `apps/desktop/test/settle-dialog.test.ts` among them. They are the paths `38f75d97a` changes since `7ff2e7e9e`, but `apps/desktop/test/screenshot-command.test.ts`, which is itself among the 74. The 12 of the layers `logic` and `process` ran by name, and the 62 of the layer `app` under `test:app`, which runs every file of that layer, as `docs/testing.md` *The runs of a work item* gives a phase that changes what the built app is built from. The repository's `agentory/config.json` declares no `Fast checks` key, so no such run was made.

```
pnpm run typecheck (in apps/desktop)
exit 0
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 12 files> (in apps/desktop)
exit 0:      Tests  139 passed (139)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app (in apps/desktop)
exit 1:  Test Files  3 failed | 52 passed | 7 skipped (62)
```

The three files that failed under `test:app` were run again. `machine-dialog.test.ts` and `role-bundle-app.test.ts`, which had each left an app's process after its stop, passed there; `unsaved-edit-kept.test.ts`, whose quit left the app's process past its bound, failed there too, beside the two others, and passed alone at `38f75d97a` and alone at `7ff2e7e9e`'s code of `apps/desktop/src`, the commit before this phase. Its failure follows the files beside it and the machine's load, not the change. Each of its failing reads waits on the app's own quit, which no code of this phase reaches.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts test/role-bundle-app.test.ts test/unsaved-edit-kept.test.ts (in apps/desktop)
exit 1:      Tests  2 failed | 38 passed (40)
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts (in apps/desktop, at 38f75d97a)
exit 0:      Tests  19 passed (19)
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts (in apps/desktop, with apps/desktop/src at 7ff2e7e9e through a scratch index)
exit 0:      Tests  19 passed (19)
```

The run on the real path of the issue's first *Done when* item and of A1 and A2 is the built-app file `apps/desktop/test/settle-dialog.test.ts`, run alone at `786733b1c`, and among the 62 above:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-dialog.test.ts (in apps/desktop)
exit 0:      Tests  2 passed (2)
```

The screenshot run, whose shots of the view `settle` the phase committed in the work item's `screenshots/`, at `38f75d97a`, with `<scratch>/shots` the folder it wrote:

```
OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots (in apps/desktop)
exit 0:      Tests  1 passed (1)
```
