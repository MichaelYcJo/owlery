# Review round 1: 1796195984-the-built-app-files-fail-when-the-window-navigates

```iadd
target: 7188b9fd against e57c5483
```

## Findings

No finding. Each promise of the frame's *User scenarios & acceptance* that this round owes is kept by the code and held by a test that can fail, and the round found no defect the plan did not foresee. The axes walked beyond the table: a navigation the new reload hides, a wait that passes on the old page, a message that names a page state wrongly, and a hang or a changed error in the failure path of a call.

## Confirmations

What holds, S1 (a reload asked for on a slow page): `apps/desktop/test/built-app.ts` `BuiltApp.reload` marks the old document with `window.__builtAppLeaving`, reads the port's navigation answer as the old page leaving, and ends only on a document that is complete, shows `shown` and carries no leaving mark, so no wait passes on the old page. The case at `apps/desktop/test/built-app-navigation.test.ts:30` passed, 4 cases in the file, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` in `apps/desktop`. It can fail: a copy of the file with `app.reload(...)` replaced by the old sequence, an evaluate that calls `location.reload()` and an `until` at once, failed that case at its first reload with `Inspected target navigated or closed`, and the other three cases passed. The copy is deleted. The old sequence passes all ten reloads in about one run in 80 by the case's own comment, so the case is a likely and not a certain failure of the old code.

What holds, S2 (the page's own reload keeps its fact): `apps/desktop/test/terminal-basics.test.ts` reloads through `app.reload` and keeps the assertions on the card, the URL and the tab list after it; the reload is the page's own `location.reload()`, which the window's guard lets through. Read, not run in this round: the phase record names the run of the file alone and of the `app` batch, and the build's label of it is `executed`.

What holds, S3 and S4: the cases at `apps/desktop/test/built-app-navigation.test.ts:44`, `:57` and `:67` hold a call failed by a navigation no case asked for, the message that names the call and the note that the page loaded anew, and the absence of that note after `reload` or where the page did not load anew. They passed in the run above. Each of the seven mutants of the phase record's table is a guard those cases name.

What holds, S5: `untilSaveAnswers` in `apps/desktop/test/terminal-basics.test.ts` reads `stage-models.json`, the refusal line and the Save button after a failed wait, and every read of it falls back to a stated unreadable state. Its once-shown message is quoted in `trail/phases/phase-1.md`, as `frame/plan.md` *Alternatives considered* asks. Read.

What holds, the navigation a case did not ask for: `reload` is the only call that reads the port's navigation answer as expected, and it calls `this.page.evaluate`, so every other call of `BuiltApp` still fails with it. The case at `apps/desktop/test/built-app-navigation.test.ts:44` holds that.

What matched: the subject placement of the frame. `BuiltApp.reload`, `PortError` and the document mark stand in `apps/desktop/test/built-app.ts`, which *Scope* item 1 names, at 666 lines. The cases of S1, S3 and S4 stand in a new file, and the helper of S5 stands in `terminal-basics.test.ts`, which holds scenario 10 and its `keptModels`. No file stands near the size guide, and `chain_check.py` printed no notice of a file the change grew past it, no refusal of the `File length` key, and no notice at a line of `frame/design.md` naming a test pin or a copy.

What matched: the new cases against their group. `apps/desktop/test/built-app.test.ts` is a `process` file that starts no app and holds none of these facts, so the four cases cover what no case did.

## Not judged

| What | Location | Who answers |
|---|---|---|
| S6, the ten hosted `app` jobs in a row that pass `pane-links.test.ts` and `terminal-basics.test.ts` | `gaps.md` `## Not verified`, `frame/questions.md` Q2 | the orchestrator, on the pull request once it opens |
| The broad gate and the whole `app` batch at HEAD | `gaps.md` `## Not verified` | the orchestrator, contract rule 2 |
| Scenario 10's cause, the issue's second *Done when* | `frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` in `apps/desktop` | 4 of 4 cases passed in 6.8 s |
| a copy of that file named `test_tmp_old_sequence.test.ts` with `app.reload(SHOWN, SHOWN_WHAT)` replaced by `app.evaluate("void (window.__x = true, location.reload())")` and an `app.until` at once, run the same way, then deleted | the slow-page case failed at its first reload with `{"code":-32000,"message":"Inspected target navigated or closed"}`; the other 3 cases passed |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.3 --root . --worktree` | printed only the absent round, gate record and inspection, which are not this record's; no notice of file length, a pin or a copy |
