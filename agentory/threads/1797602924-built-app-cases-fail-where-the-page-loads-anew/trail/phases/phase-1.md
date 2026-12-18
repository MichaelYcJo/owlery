# Phase 1: 1797602924-built-app-cases-fail-where-the-page-loads-anew

## What this phase found

The frame holds as built, read against HEAD before the build: `apps/desktop/test/built-app.ts` read and marked the first page the port listed (G1), `apps/desktop/src/main/main.ts` loads `index.html` beside the built main script (G2), and the four files G9 names read the mark, the clause and the focus as the frame says. `agentory/follow-up.md` does not stand, so no item waited on this work. In this record `<scratch>` is the phase's scratch directory, and `<clone>` is `<scratch>/clone`, a clone of this branch at `65ee1ef64` with its own install.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.** Each is read by the rounds.

- How the start tells that the window's own page has loaded: by its address and `document.readyState`. The start's read takes the page whose `decodeURIComponent(location.pathname)` is the real path of `apps/desktop/dist/index.html` and whose state is `complete`. The empty first document stands at `about:blank`, whose path is `blank`, and the window refuses every other address (G2). A check of the protocol beside the path was written first and taken out: no case could fail on its removal, and the path holds what it held.
- The reload's wait takes its read and its mark from the new module: `BuiltApp#reload` calls `page-documents.ts#PageDocuments.reload`, so the mark and the count of marks stand in one place, and `apps/desktop/test/built-app.ts` went from 801 lines to 767, under the guide of 800 (G10).
- The words after the clause's opening words: `, since the app's start or the case's last reload through \`reload\`, ` stays, then `by a reload the page asked for` for a navigation of the type `reload`, `by a new load of the window's page` for `navigate`, and `by a navigation of the type <the type as JSON>` for any other, `null` where the page names none. The start's failure (S4) reads `the window never showed its own page, <path>, loaded; ` and then what its last read found: `the last read found <address> in the state "<state>"`, `the last read met the page's navigation`, or `no read answered`.

**A gap of the frame, filled.** The frame does not say what bounds the start's wait for the window's own page. `apps/desktop/test/running-case.test.ts` computes its hooks' bounds from the start's wait for its window, `STATE_MS`, and would stand under the start's time where that wait took a second `STATE_MS`. The listing of the window's page and the wait for its load therefore share one deadline of `STATE_MS`, set before the listing, so each bound that file computes holds unchanged (`docs/testing.md` *Waits*, the rule opening **A limit, a bound or a timeout that encloses steps with bounds of their own**). The round reads it.

**A case the frame does not name, written for the seam.** The start's call of the module's wait is the seam this phase moves `markDocument`'s work across. No case of the frame failed on its break at full speed, since the window's own page is usually there at the first read. So `apps/desktop/test/built-app-navigation.test.ts` gained a first case, "starts in the window's own page, loaded and marked…", which reads the page the start left before any case reloads it (`skills/implement/SKILL.md` *Break each seam the change touches*). Its case of S3 now also asserts how the new page came.

**The module's units, shown able to fail.** `apps/desktop/test/page-documents.ts` is new, so its cases were shown red by its mutants, one batch over the logic file: the state and the path of the start's check, the mark set in the start's read, the focus read there (each constant), the start's handling of a navigation and of another error, its last-read message, its `took`, the clause's comparison of marks, each named type of navigation, the clause's unreadable page, the reload's handling of a navigation at its own call and in its reads, its leaving flag, its state and `shown` checks, its `took`, its mark, and the mark's count.

```
bash <scratch>/mutate-module.sh
agentic mutate: 22 mutants, 22 red, 0 SURVIVED, 0 with no verdict (71.0s)
```

**The seams, broken.** Each seam of `apps/desktop/test/built-app.ts` with the module was broken under the built-app file that holds it: the start's call `documents.untilOwnPage` (red at the new first case of `built-app-navigation.test.ts`, "starts in the window's own page…"), `BuiltApp#evaluate`'s call `documents.loadedAnew` and `BuiltApp#until`'s call of it (each red at "says in a failed wait and in a failed evaluate that the page loaded anew…"), `BuiltApp#reload`'s call `documents.reload` (red at "reloads a page that is slow…"), and the harness's `navigated` given to the module (red at "reloads a page that is slow…" with `Inspected target navigated or closed`). The start's `started.focused = focused` was broken under `apps/desktop/test/korean-input.test.ts`, red at "stays in the background: no Dock icon, and no focus of the system's". Both calls stand in `<scratch>/mutate-seams.sh`, which runs `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <file> --bail=1` in `apps/desktop` for each.

```
bash <scratch>/mutate-seams.sh
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (539.6s)
```

```
bash <scratch>/mutate-seams.sh
red: the cases failed against the mutation (exit 1) (29.5s)
```

The changed case of S3 was seen red against the harness before the change, failing on the words of how the page came:

```
agentic red --from 21e4031a4 --tests "env OWLERY_BACKGROUND=1 pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/built-app-navigation.test.ts -t 'says in a failed wait'" --timeout 900 apps/desktop/test/built-app.ts
agentic red: red (exit 1 with the paths as 21e4031a4 holds them, exit 0 at HEAD 65ee1ef64; 0 of 1 paths did not stand at 21e4031a4, and 0 files of HEAD's were taken out; 20.8s)
```

**The runs on the real path (executed), each in `<clone>/apps/desktop` through `<clone>/apps/desktop/test/test_tmp_starts.test.ts`, a probe that starts the built app through the harness, reads the mark, the address, the state and the navigation type at once after the start returned and every 500 ms for 8 s, and stops the app.** The bound for the two together was 30 minutes from 23:48:20 on 2026-12-18; they ended at 23:54:39.

- S1 and S5, the window's load held 600 ms by an edit of the clone's `src/main/main.ts` that no commit holds: at `65ee1ef64` 3 of 3 starts returned with the mark in the window's own page, loaded, and kept it for 8 s; with the clone's `apps/desktop/test/built-app.ts` as `180d4abe6` holds it, 3 of 3 starts failed at their first read with `Runtime.evaluate of "document.hasFocus()": {"code":-32000,"message":"Inspected target navigated or closed"}`. The command, with `<n>` 3 and `<at>` 1: `PROBE_LOAD_DELAY_MS=600 PROBE_OUT=<file> PROBE_STARTS=<n> PROBE_AT=<at> OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_starts.test.ts`.
- S6, the clone's `src/main/main.ts` as `65ee1ef64` holds it: 40 starts at full speed, ten at once under `OWLERY_TEST_ALONE=1`, after 35 s of waiting for the machine's slots, at 1-minute loads of 10.1 to 17.0 on the Mac's 10 cores. 40 of 40 returned with the mark in the window's own page, loaded, and kept it for 8 s, each reported no focus, each start took 0.9 to 1.7 s, and no stop left a process standing. The command: `OWLERY_TEST_ALONE=1 PROBE_OUT=<file> PROBE_STARTS=20 PROBE_AT=2 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_starts.test.ts`. G4's runs at `180d4abe6` met their 4 starts of 40 at loads of 13.5 to 26.1, above most of this run's, and the held load above is the run that places the window's load late whatever the machine's load.

**The phase's suites (executed), in `apps/desktop`.** At `a7f558fe6`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` passed 5 of 5. At `65ee1ef64`: `node scripts/test-in-electron.mjs test/page-documents.test.ts` passed 12 of 12; `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` passed 5 of 5; the 20 files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's paths, run in one command, passed 236 of 236; `OWLERY_BACKGROUND=1 pnpm run test:app` ran the 60 built-app files, which the listing printed among its 80, and printed `Test Files  53 passed | 7 skipped (60)` and `Tests  398 passed | 13 skipped (411)`, the skipped files being those that start the app only where a variable of their own is set; `pnpm run typecheck` exited 0. The `Fast checks` key is absent from `agentory/config.json`, so no command of it ran.
