# Implementation Plan: 1797602924-built-app-cases-fail-where-the-page-loads-anew

## Technical context

The tree as read at `180d4abe6`.

- `apps/desktop/test/built-app.ts`, the harness every built-app file starts the app through: its start reads and marks the first page the port lists (`frame/design.md` G1), which is what produces the symptom (G5). It stands past the size guide (G10).
- `apps/desktop/src/main/main.ts`, which loads the window's own page and refuses every other navigation but a reload (G2). The work changes no file under `apps/desktop/src`.
- `apps/desktop/test/built-app-navigation.test.ts`, whose cases hold the harness's reload and the clause, and read the mark (G9, H2, H3).
- `apps/desktop/test/korean-input.test.ts` and `apps/desktop/test/keyboard-trail.ts`, which read the focus the start reports (G9).
- `docs/testing.md` *Waits* and `docs/testing.ko.md` *기다림*, which take the rule of `frame/design.md` `## Rule changes`.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The harness's start waits until the window shows the page the app's main process loads and that page has loaded, and only then returns (`frame/design.md` *Scope* item 1). | A window whose page never loads fails its start at the bound for a state, naming what it waited for (S4), where it failed before at a case's first read. Each start waits for the page's load, which each case's first wait or press waited for anyway. | chosen: it changes what produces the symptom (G5), and every built-app file takes it through the one harness. |
| Each built-app file waits for a state of its window after its start, before its first press or read. | The start still marks the empty first document, so every failure of such a file still says that the page loaded anew, whether or not it did, and a file that adds no wait keeps the race. The fix lands in 49 files at `180d4abe6` (G9) and in each file written after. | rejected: it answers the symptom file by file and leaves its producer in the harness. |
| The gate's run of the failed files again, or a longer bound for the first wait of a case. | The race is between the start and the window's first load, and its rate rose with the load in G4: a run that meets it again fails again, and a longer bound does not move the mark from the empty document. What produces the failure is the harness's start (G5), which stands in the repository. | rejected: a retry and a longer limit answer the symptom, and the producer stands in the repository. |
| The start picks the port's target by the address it lists, and waits until that address is the window's own page. | The port lists the window's page at the address of the window's own page before that page's document is in place (G6), so the start still reads and marks the empty first document. | rejected: the listed address does not tell the two documents apart. |
| The app's main process shows or lists its window only after its page has loaded. | The port lists a page as soon as the window exists, whatever the main process waits for, and the change moves product code for a read only the suite makes. | rejected: it changes the product and leaves the harness's read as it is. |
| Keep the mark in the window's global (`frame/design.md` H3), set in the same read that finds the window's own page. | A document the harness did not wait on carries no mark, and only the window's own page, once found, carries it: G4 and G5 show that the one defect was where the mark was set. | chosen: the premise that keeps the mark holds once the mark is set in the right page, and `apps/desktop/test/built-app-navigation.test.ts` reads it (H3). |
| Replace the mark with a record of the page's navigations, read from the port's `Page` events with each navigation's type. | The events arrive apart from the answers of the calls, so a call's failure and the navigation it met are paired by time; a session opened after the window's first load hears no event of it; and the case of `apps/desktop/test/built-app-navigation.test.ts` that waits for a page with no mark loses what it reads. | rejected: it adds an ordering of two streams to answer what the mark already answers once it stands in the right page. |
| Set the mark in a read of its own, after the read that finds the window's own page. | A reload of the page between the two reads puts the mark in a page the start did not wait on, which is how the start's mark went wrong (G5). | rejected: the reload's wait already sets its mark in the read that finds its page (`docs/testing.md` *Waits*), and the start takes the same form. |
| Place the wait, the mark and the clause in a module of their own, `apps/desktop/test/page-documents.ts` (`frame/design.md` *Scope* item 2). | The module's reads go through a session it is given, so its case runs at the layer `logic` with a stand-in session, and the harness keeps the app's start, its stop and its calls. | chosen: telling the window's documents apart is a judgment of its own, and `apps/desktop/test/built-app.ts` already stands past the size guide (G10). |
| Add the wait, the mark and the clause to `apps/desktop/test/built-app.ts`. | The file grows further past its guide, and the wait can be held only through a started app, where the race shows in a few starts of many (G4). | rejected: the module of its own above. |
| The clause a failure adds says how the new page came: by a reload the page asked for, or by a load of the window's page (S3, H2). | A later failure under a case names whether the window's renderer reloaded the page (G3) or the window loaded it, so the next sighting tells this work's cause from another without a probe. | chosen: the issue asks that what reloads the window be found once, and a clause that names how the page came keeps it found. |
| Keep the clause as it stands. | A later failure says the page loaded anew and nothing of how, and each part's next sighting needs a probe again, as #1315 did. | rejected: the chosen row above. |
| How the start tells that the window's own page has loaded: by its address and its `document.readyState`, or by an element of the page. | Either reads the window's own page only; every case waits for its own state after the start. | left to the build: no case, no other program and no later phase reads which of the two the start reads. |
| Whether the reload's wait, in `apps/desktop/test/built-app.ts`, takes its read and its mark from the new module. | Either keeps the reload's behaviour, which `apps/desktop/test/built-app-navigation.test.ts` holds. | left to the build: no reader breaks on either way, since the reload's callers read its return alone. |
| The words of the clause after its opening words (H2), and of the start's failure in S4. | The cases match the opening words and the absence of the clause, and no reader matches past them. | left to the build: no case and no program reads those words. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The built app's harness returns from a start only once the window shows its own page, marks that page, and says how a later page came where one loaded under a case. `frame/design.md` *Scope* items 1 to 4; H1, H2 and H3. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/page-documents.test.ts`; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts`, and once slowed, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts`, where the phase changes a case of it; each file that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>`, run from the repository's top, prints, its built-app files in one batch with `OWLERY_BACKGROUND=1 pnpm run test:app`; `pnpm run typecheck`. Runs on the real path, each the crafter's, on the owner's Mac, through the suite's own harness and the built app: for S1 and S5, three starts in a clone under the crafter's scratch directory whose main process holds the window's `loadFile` by 600 ms, an edit of the clone that no commit holds, each start failing at its first read at `180d4abe6` (G5) and returning with the mark in the window's own page at the phase's head; for S6, 40 starts at full speed, ten at once under `OWLERY_TEST_ALONE=1`, none returning with the mark off the window's own page, where 4 of 40 did at `180d4abe6` (G4). The second run stands within the Mac's 10 cores and the load other sessions put on it (G12), which its record names. S2 and S3 are held by the cases of `apps/desktop/test/built-app-navigation.test.ts`, S4 by the logic case. | `65ee1ef64` |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1517, korean-input's case that failed once with nothing kept of its message | `apps/desktop/test/korean-input.test.ts` and `apps/desktop/test/keyboard-trail.ts` read the focus this work's start reports (G9), and both items' cases run under `apps/desktop/test/built-app.ts`, which this work changes. #1517's branch held no pushed commit when this frame read the remote on 2026-12-18. | #1517 | This work merges the release branch after #1517's merge, so its rounds and its broad gate read korean-input's case under the changed start, and #1517's rounds, which also carry the release's version move, spend nothing on a harness that moves under them. |

The other items of the release, #1509, #1510, #1223, #1205, #547 and #1242, change the pull request stage, the window's code and the daemon, and none changes `apps/desktop/test/built-app.ts` or a rule this work changes. Their built-app cases run under the changed start at whichever broad gate comes later, and none meets this work.

## Operational impact

No migration, variable, dependency or break of compatibility. The work changes the suite's harness and one rule of `docs/testing.md` and its Korean edition, and no code the app ships. It carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the reading of the frame against the issue at the spawn propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. | The frame as the framer handed it back, uncommitted on `180d4abe6`, read against #1315's body and its two comments: the milestone `release: 0.10.4` asks this item to find what reloads the window once, before each file's own fix, and the frame names it from probes and changes it in the harness's start; the parts' own *Done when* items stay with #1041, #654 and #305, and the pull request closes no issue. | The plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-18 | Is the route raised against `## Removes`? Raised to the default of three rounds. | The one row of `## Removes`, `apps/desktop/test/built-app.ts#BuiltApp.markDocument`, moves what every built-app case's start stands on into `apps/desktop/test/page-documents.ts`, so the change moves test code that every case of the `app` layer reads. | The paragraph of the plugin's `skills/implement/orchestration.md` *Under agentic* opening **A route is raised when the work outgrows it** |
