# Phase 2: 1797234241-nothing-shows-at-a-glance-which-account-has-room

## What this phase found

### The frame holds

The frame was read against the tree at `360a2a7be` before the build. `frame/plan.md` *Judgments of the run* holds no correction row, so the frame is read as its sections state. Each coordinate of *Technical context* that phase 2 builds on stands as G1, G4 and G8 of `frame/design.md` describe it: the limit values are drawn only in the Accounts dialog, `apps/desktop/src/renderer/shared.ts` holds the accounts, the panes and the headless sessions with their accounts and `viewing`, `apps/desktop/src/renderer/screens.ts` holds the pane in front, and the work item's account dialog stands in `apps/desktop/src/renderer/work-item-dialogs.ts`. Phase 1's `Account.keyed` and `handsLimits` stand as `trail/phases/phase-1.md` *What phase 2 reads* says. H5 was built as stated: the meter is `#usage-meter` in `#sidebar-foot`, before `#accounts-button`, the panel is `#usage-panel`, each block carries `data-account`, and the last item is `#usage-accounts`.

### `## Rule changes`, and the edits of `docs/`

No operation of `frame/design.md` `## Rule changes` is written into `docs/`, and no `from:` text of one was changed there. `52e219d19` wrote the two `add` operations of the usage meter's and the usage panel's rows into `docs/design.md` *Components and their states* and `docs/design.ko.md` *부분과 그 상태*, and the `change` of the row of *The patterns of the nearest products* in both editions. `59388c864` took each of them back, on the orchestrator's correction to the spawn: in this repository the settle applies `## Rule changes` at the release, and the settle and the inspector read each `from:` text in `docs/`. The change makes no sentence of `docs/` false outside the operations' `from:` texts: a search of `docs/` for the sidebar's foot, the Accounts entry and the account dialog's words found the theme's and the appearance's controls alone, which the meter leaves true. This departs from `trail/phases/phase-1.md` *A gap of the frame, filled*, which had phase 2's builder write the operations of the meter and the panel.

### Decisions

- **The words of a window, of a status and of a refresh, the sentence on what a refresh spends, which headless sessions run under an account, and where "Refresh usage" stands, now live in `apps/desktop/src/renderer/view/usage.ts`, and `apps/desktop/src/renderer/view/accounts.ts` imports them.** *Scope* item 3 moves the words; the two rules moved with them because the panel and the dialog both read them until phase 3, and one source keeps the dialog from going out of step. The import runs one way, `accounts` to `usage`, so the two modules hold no cycle. `limitWords`, the dialog's one sentence for a value, stays in `view/accounts.ts`, built from `windowWords` and `statusWords`: phase 3 removes it with the dialog's usage lines. Judged against `frame/design.md` *Scope* item 3 and `## Removes`, and `skills/core/SKILL.md` *A fact has one source*.
- **The account dialog's sentence is rewritten, not added to.** It said "A session that runs keeps the account it started under", which the sentence of *Scope* item 6 states more exactly. It now reads "The work item's next stage and each new pane run under it. Its running panes keep their account, and its running stage ends under the account it began with." The app-layer case pins it. Judged against `frame/design.md` *Scope* item 6 and contract rule 14.
- **An account the window no longer holds is passed over for the next in the order of *Scope* item 5.** A pane whose process ended can name an account removed since. Nothing outside the window reads the choice. Judged against `frame/design.md` *Scope* item 5.
- **The meter follows the pane and the place in front through a hook of `apps/desktop/src/renderer/screens.ts`.** `setFront` and `putInFront` call what `whenFrontMoves` was given, which the view's entry and its leave also pass through, and `apps/desktop/src/renderer/renderer.ts` draws the meter at `ready`, in `drawLists` and at each `headless`. A place in front leaves no pane in front once `showView` has run, so the meter reads the pane in front alone; the mutation run below showed a guard on the place in front held by no case, and `b6dbc37a7` took it out.
- **A refusal of the panel's refresh is said in the panel's own line, `#usage-error`, and the panel stays open.** The app-layer case provokes the refusal with a double press, whose second refresh the daemon refuses as already running.

### Choices taken from a `left to the build` row

- `frame/plan.md` *Alternatives considered* row 11: the meter and an open panel are drawn at each message that changes what they read (`ready`, `inbox`, `accounts`, `machine`, `headless`) and at each change of the screen, the pane or the place in front, and at no timer. An age or a reset passed in between shows at the next drawing.

### What phase 3 needs

- `apps/desktop/src/renderer/view/accounts.ts#accountRows` still fills `usage`, `refreshed` and `offersRefresh`, from `limitWords`, `refreshWords` and `offersRefresh` of `view/usage.ts`; `apps/desktop/src/renderer/accounts.ts#showAccounts` still draws them with `REFRESH_SAYS` from `view/usage.ts`. The cases of `apps/desktop/test/view-accounts.test.ts` that hold them stay where they stood, and the assertion of `REFRESH_SAYS`'s text moved to the case of `apps/desktop/test/view-usage.test.ts` opening "offers \"Refresh usage\" in an account's block".
- `apps/desktop/test/theme-controls.test.ts` imports `REFRESH_SAYS` from `view/usage.ts`.

### A unit shown red, and the mutation claims

No case of this phase holds code that stood before the change: each holds the meter, the panel, `handsLimits` or the account dialog's chosen account, which the change adds. So each new or changed case was shown red with `agentic mutate`, a break of the unit it holds, and each mutant's failing case and line were read from its file under the scratch directory.

The mutation run of `apps/desktop/src/renderer/view/usage.ts`, under `apps/desktop/test/view-usage.test.ts`: `headlessRuns`, `hasReset`, `offersRefresh` (two breaks), `runsUnder`'s live pane, `frontAccount` (three breaks), `fullestLimit` (two breaks), `holdsValue`, `noNumber` (two breaks), the meter's sentence where no share stands, a window row's status words, its own age and its share after a reset, `runsWords`, the live-pane filter of `usageBlocks`, the order with the account in front first, the work items each once, `inFront`, the block's age, `REFRESH_SAYS`'s text and `refreshed`. Mutant 5, the live pane of `runsUnder`, survived; `e8458c464` added an ended pane to the case opening "offers \"Refresh usage\" in an account's block", and the second run shows it red there:

```
agentic mutate src/renderer/view/usage.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-usage.test.ts --bail=1" --out "<scratch>/mutants-usage" --replace ... (25 pairs)
agentic mutate: 25 mutants, 24 red, 1 SURVIVED, 0 with no verdict (23.3s)
```

```
agentic mutate src/renderer/view/usage.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-usage.test.ts --bail=1" --out "<scratch>/mutants-usage-2" --replace 'session.alive && session.accountId === id) ||' 'session.accountId === id) ||'
red: the cases failed against the mutation (exit 1) (3.1s)
```

The mutation run of `apps/desktop/src/renderer/view/accounts.ts` under `apps/desktop/test/view-accounts.test.ts`: `heldAccounts`'s `handsLimits` read by `refreshesUsage` where absent (two breaks), each failing on the case opening "holds the accounts and the default a daemon sends". The same run breaks the seams of the move, each call of `accounts.ts` that wires in a unit the change moved into `view/usage.ts`: `accountRows` calling `offersRefresh`, failing on the case opening "offers \"Refresh usage\" on a row"; `accountRows` calling `refreshWords`, `limitWords` calling `statusWords` and `windowWords`, each failing on the case opening "says each limit value the CLI handed over"; and `lineAccount` calling `headlessRuns`, failing on the case opening "names on a line the work item's account":

```
agentic mutate src/renderer/view/accounts.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-accounts.test.ts --bail=1" --out "<scratch>/mutants-accounts" --replace ... (7 pairs)
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (8.6s)
```

The mutation run of `apps/desktop/src/renderer/usage.ts` under `apps/desktop/test/usage-panel.test.ts`: the pane in front read only where no place is in front, the track's status, the "In front" mark, "Refresh usage", the panel drawn again at a message, Escape, the refusal said, a press on an account with a work item's view, the hook that follows the pane in front, and "Accounts…". Mutant 1, the guard on the place in front, survived, since the view leaves no pane in front once a place is; `b6dbc37a7` removed the guard. Every other mutant failed on the case that names its unit:

```
agentic mutate src/renderer/usage.ts --cwd <root>/apps/desktop --timeout 600 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts --bail=1" --out "<scratch>/mutants-usage-dom" --replace ... (10 pairs)
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (217.0s)
```

The seams of the wiring, each broken under the app-layer case. `apps/desktop/src/renderer/renderer.ts`: the `error` handler's call of `takeUsageAnswer`, failing at "the refusal of the second refresh", and `drawLists`'s call of `drawUsage`, failing at "the refresh's end in System default's block":

```
agentic mutate src/renderer/renderer.ts --cwd <root>/apps/desktop --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts --bail=1" --out "<scratch>/mutants-seam-renderer" --replace ... (2 pairs)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (70.0s)
```

`apps/desktop/src/renderer/screens.ts#setFront`'s call of the hook, failing at "the meter of Work":

```
agentic mutate src/renderer/screens.ts --cwd <root>/apps/desktop --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts --bail=1" --out "<scratch>/mutants-seam-screens" --replace $'  front = pane;\n  frontMoved();' '  front = pane;'
red: the cases failed against the mutation (exit 1) (36.7s)
```

`apps/desktop/src/renderer/work-item-dialogs.ts#openAccount`'s chosen account, failing on the dialog's chosen value in the case opening "opens at a press on an account the work item's account dialog":

```
agentic mutate src/renderer/work-item-dialogs.ts --cwd <root>/apps/desktop --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts --bail=1" --out "<scratch>/mutants-seam-dialogs" --replace 'String(chosen ?? workItem.accountId ?? "")' 'String(workItem.accountId ?? "")'
red: the cases failed against the mutation (exit 1) (7.0s)
```

The account dialog's sentence in `apps/desktop/src/renderer/index.html`, set back to the sentence it replaced, failing on the same case:

```
agentic mutate src/renderer/index.html --cwd <root>/apps/desktop --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts --bail=1" --out "<scratch>/mutants-seam-html" --replace 'Its running panes keep their account, and its running stage ends under the account it began with.' 'A session that runs keeps the account it started under.'
red: the cases failed against the mutation (exit 1) (7.1s)
```

The Accounts dialog's sentence on what a refresh spends, which `apps/desktop/src/renderer/accounts.ts#showAccounts` now takes from `view/usage.ts`, failing on the case of `apps/desktop/test/theme-controls.test.ts` opening "adds an account at one press of Add an account":

```
agentic mutate src/renderer/accounts.ts --cwd <root>/apps/desktop --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/theme-controls.test.ts --bail=1" --out "<scratch>/mutants-seam-accounts" --replace '...(row.offersRefresh ? [REFRESH_SAYS] : [])' '...(row.offersRefresh ? ["A refresh."] : [])'
red: the cases failed against the mutation (exit 1) (7.5s)
```

`<scratch>` is the crafter's scratch directory of this phase, outside the repository.

### The suite commands

The phase's set is each file that `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only 360a2a7be 59388c864)` printed, 60 files, `apps/desktop/test/view-usage.test.ts`, `apps/desktop/test/view-accounts.test.ts`, `apps/desktop/test/citations.test.ts` and `apps/desktop/test/file-sizes.test.ts` among them. The 7 files of the layers `logic` and `process` ran under `node scripts/test-in-electron.mjs <files>` in `apps/desktop`. The 53 built-app files ran under `OWLERY_BACKGROUND=1 pnpm run test:app`, which runs every built-app file.

The runs at `59388c864` and the last summary line each printed, in `apps/desktop`:

- `xargs node scripts/test-in-electron.mjs < <scratch>/nonapp.txt`, the 7 files, exit 0: `Test Files  7 passed (7)`.
- `pnpm run typecheck`, exit 0.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts`, the built-app file whose cases the phase added, run slowed as `docs/testing.md` *The runs of a work item* asks, exit 0: `Test Files  1 passed (1)`.
- `OWLERY_BACKGROUND=1 pnpm run test:app`, exit 0: `Test Files  46 passed | 7 skipped (53)`.

The real path of S1, S2, S8 to S11 and S14, as the *Verified by* cell names it, is `apps/desktop/test/usage-panel.test.ts`: it starts the built app on the real daemon, whose run folder's `accounts.json` holds the values, opens a second pane under another account, puts a place and a pane in front, opens the panel, presses an account with a work item's view and without one, presses "Accounts…" and refreshes. It passed in the runs above.

`agentory/config.json` holds no `Fast checks` key, so no fast check ran at this phase's close. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` names `apps/desktop/src/renderer/renderer.ts`, 864 lines against 853 at the merge base, past the guide of 800 and under the limit of 1,000, and `apps/desktop/src/renderer/index.html`, which `scripts/file-sizes.mjs` excepts. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed no line.
