# Phase 1: 1796195984-the-built-app-files-fail-when-the-window-navigates

## What this phase found

**The frame holds, read against the tree at `4e83e1b6`.** Each coordinate of `frame/design.md` *Grounding* opened as stated (read): the two places that reload and poll at once, the case's `location.href` that the window's guard refuses, and `keptModels` in scenario 10. No `chosen` row and no handover is changed.

**Choices taken from the rows of `frame/plan.md` *Alternatives considered* that are left to the build.**

- How the reload waits past the navigation: by reading the navigation answer inside its own wait as the old page leaving, in `apps/desktop/test/built-app.ts#BuiltApp.reload`. It turns on no `Page` domain, so a JavaScript dialog of the page never waits for the port. The reload marks the old page with `window.__builtAppLeaving`, sends `location.reload()`, and asks again each time the port answers with the navigation error, until the new document is complete, shows `shown`, and carries no mark of the old page. One evaluate tests that and sets the new document's mark, so the mark and the test cannot part. Every other call keeps the error (`apps/desktop/test/built-app-navigation.test.ts` "fails the call that meets a navigation no case asked for").
- How S5 is shown once: scenario 10's first wait was made to fail with `agentic mutate` (the wait's expression replaced by `false`), and the file restored from the mutate's copy. The message of the failed wait read, as typed: `the window never showed the Settings dialog closed at Save; stage-models.json holds {"round":"sonnet"}, the refusal line reads "" and Save is disabled`. The daemon took the request and the dialog stayed on Save, which is the state the message exists to tell apart.

**Where the new units stand.** `BuiltApp.reload` and the page's document mark stand in `apps/desktop/test/built-app.ts`, which `frame/design.md` *Scope* item 1 names. `PortError`, which names the call, stands beside `DebugSession` in the same file. The cases of S1, S3 and S4 stand in a new file, `apps/desktop/test/built-app-navigation.test.ts`, since the subject is the harness's behaviour at a navigation and no file holds it. It starts the app through `startApp` of `apps/desktop/test/terminal-pane.ts`: a bare `BuiltApp.start` gave a page so light that the old sequence passed ten reloads on a page throttled 20 times (`agentic mutate` reported SURVIVED), and the terminal files' page is the one probe 3 failed on. `apps/desktop/test/terminal-basics.test.ts` holds the helper of S5 beside `keptModels`, because the dialog's state is read only there.

**A navigation error on a call is named with the page's state.** `BuiltApp.evaluate` appends `; the page loaded anew under the case, since the app's start or the case's last reload through \`reload\`` where the page's document mark is not the one `start` or the last `reload` set, and appends nothing where the page cannot be read. A failed `until` appends it too. A wait of `reload` that ran out does not, since a reload loads a page anew by its own act.

**Each new case was seen red (executed).**

- The case of S1, the slow page: `agentic mutate test/built-app-navigation.test.ts --cwd apps/desktop` replaced `await app.reload(SHOWN, SHOWN_WHAT);` with the old sequence, an evaluate that sets the mark and calls `location.reload()` and then `app.until(...)`. The case failed with `Runtime.evaluate of "Boolean(window.__builtAppLeaving === undefined && [...": {"code":-32000,"message":"Inspected target navigated or closed"}`, and the file was restored. The first draft of the file started the app with `BuiltApp.start({})` and this mutant survived there. The run quoted is the second draft's, on `startApp`.
- The cases of S3 and S4, each by the mutant of the guard it names, in the table below.

**Every unit that adds behaviour was mutated after `5261b6c3`, and every mutant was red (executed).** One batch, `agentic mutate test/built-app.ts --replace ... --tests "node scripts/test-in-electron.mjs test/built-app-navigation.test.ts"` in `apps/desktop`: 7 mutants, 7 red, none survived.

| Mutant | Verdict |
|---|---|
| the wait of `reload` throws where the port answers with the navigation error | red |
| `until` leaves out the note that the page loaded anew | red |
| `evaluate` rethrows with no note | red |
| the note is always added | red |
| the call's name leaves out the expression | red |
| `reload` does not set the new document's mark | red |
| the port's error is no `PortError`, so it names no call | red |

**The boundary run (executed), in `apps/desktop`.**

- `pnpm run typecheck`: exit 0.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app.test.ts test/chain-gate.test.ts test/citations.test.ts test/daemon-client.test.ts test/daemon-panes-claude.test.ts test/file-sizes.test.ts test/gate.test.ts`: the files of the other layers that `node apps/desktop/scripts/tests-reading.mjs` lists for the four changed paths. 7 files, 110 cases passed.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: 24 files passed and 3 were skipped, 262 cases passed. It ran `test/pane-links.test.ts` (9 cases) and `test/terminal-basics.test.ts` (17 cases) with the new reload, three files at a time.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-links.test.ts` and the same for `test/terminal-basics.test.ts`, on the real path of the issue's first *Done when*: both exit 0.

The ten hosted `app` jobs of S6 are not run here, and `gaps.md` names the orchestrator for them.

**The sizes.** `apps/desktop/test/built-app.ts` stands at 664 lines, grown from 572. No file grew past 700.

**Another place that states the sequence.** `git grep -n -e "__beforeReload" -e "location.reload" -- apps docs` leaves `keep-awake.test.ts`, `notification-click.test.ts`, `role-bundle-app.test.ts` and `theme-controls.test.ts` with their own `__beforeReload` mark after a `Page.reload`. Probe 4 shows `Page.reload` meets no navigation error, and `frame/design.md` *Out of scope* leaves them. The list is a sample of the words, and the frame's own grep is the whole list of places that navigate.

## The fix pass for the inspector's withheld reason 2 at `a1627d9a`

This repair is no round finding. The inspection at `a1627d9a` withheld, in its reason 2, because the S1 case "reloads a page that is slow, again and again" passed against the old sequence in 5 of 8 re-runs, and its comment gave about one run in 80. No close block is owed.

**What changed.** `apps/desktop/test/built-app-navigation.test.ts` makes 60 reloads and not 10, and its comment gives the measured rates. No other file changed, and no behaviour of `apps/desktop/test/built-app.ts` changed.

**Why the number of reloads and nothing else.** Probes of the old sequence on the case's page (a scratch `test_tmp_*` file, deleted), 30 reloads each, on 2026-12-02: 6 failures at 20 times throttle, 8 at 50 times and 8 at 100 times, so the rate of the throttle does not move the chance of one failure much. A `beforeunload` handler that spins 100 ms before each reload gave 8 failures of 30 and one that spins 300 ms on an unthrottled page gave 0, so holding the navigation open that way adds nothing. The chance of one failure stays at some tenths and the inspector's runs of 10 reloads imply a lower one, so the case takes the count of reloads as the lever.

**The two counts (executed), each run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <file> -t "slow"` in `apps/desktop`, taking its turn in the launcher.**

- The old sequence: a copy of the case file with `await app.reload(SHOWN, SHOWN_WHAT);` replaced by `await app.evaluate("void (window.__builtAppLeaving = true, location.reload())"); await app.until(...)`, run 10 times. It failed 10 of 10, each time with `Inspected target navigated or closed` in the log. The copy is deleted.
- The case at HEAD with 60 reloads: 5 runs, 5 passed, each in about 23 to 26 s.
