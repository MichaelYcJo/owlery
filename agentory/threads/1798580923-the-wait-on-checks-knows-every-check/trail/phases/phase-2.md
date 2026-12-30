# Phase 2: 1798580923-the-wait-on-checks-knows-every-check

## What this phase found

**How a phase finds the files, which the frame left open.** The rule gives a search over the names the changed part draws, `git grep -lE '<id>|<class>|<words>' -- apps/desktop/test`, and the listing `apps/desktop/scripts/tests-reading.mjs` for a helper the search finds. Nearly every failure of `frame/grounding.md` F10 was a case that held what a view drew before the change, so the search takes the names from before the change too. The rule is judged against A11 of `frame/design.md`. The searches it was tried on, at `51e32a7ba`:

- `records-dialog`: with the files its two helpers bring, 10 built-app files, `apps/desktop/test/records-dialog.test.ts` among them.
- `app-settings-dialog|app-settings-budget`: `apps/desktop/test/settings-budgets.test.ts` is among them, the file whose failure the first gate of a work item of 0.19.1 found (F12). Those are names of the case that failed, and no part of that work item's change held them, so this search does not show that the rule finds the file: the change was in what the daemon keeps of the budgets, and only `budgets\.json|BUDGETS_FILE` finds the file from it. The rule as this phase wrote it asked for no such name.
- `summary-screen`: 46 built-app files, and `inbox-lines` 24, since cases pass both on the way to another view. So the rule has the search take the part that changed for these.
- `Checks running`, words of `apps/desktop/src/renderer/view/line.ts`: no built-app file, so a change of those words alone owes none.

**Three departures from the frame's words.**

- The second row of *Rule changes* named the broad gate and a person as those who take the run of `test:app`. The job `app` of `check` takes it too, as `.github/workflows/check.yml` shows, so the rule and the row name it.
- The first row gave the count two or three sentences. The rule gives it one, and the row says so.
- R2 marks as standing the rest of the paragraph on `test:app`, that the listing names no built-app file for a path the build copies among it. That clause ended on "those paths", which the removed words had named, so it now names the entry `test:app` of `Check inputs` and the later gate that reads it.

**A gap of the frame, filled.** `CLAUDE.md` *Work items across sessions and machines*, the bullet "A heavy check runs where its input changed", has an agent run a test file where its change touches what the file reads. Every built-app file reads the app's bundle, so the bullet alone still owed all of them. It now points to the rule of `docs/testing.md` for those files. R2's search does not print it. The round reads the result.

**No case holds the rule**, which is an agent's to follow, so it has no `check:` line. Its proof is the orchestrator's run, an open row of `gaps.md`.

**The search for statements of the removed rule.**

```
git grep -nE 'test:app|in one batch|한 번에 돌' -- . ':!agentory/threads' ':!apps/desktop/test'
git grep -nE "end of (a|the|its) (phase|pass)|(phase|pass)'s end|(단계|페이즈)(의|가 끝날) ?끝" -- . ':!agentory/threads' ':!apps/desktop/src' ':!apps/desktop/test'
git grep -nE "building stage runs at its end|Heavy commands|heavy command" -- CLAUDE.md docs apps/desktop/role-bundle
```

The list is a sample. What it printed and the build leaves, beside the places R2 marks as standing:

- `docs/roadmap.md` and `docs/roadmap.ko.md`, the row 0.0.4, "an agent runs them in one batch at the end of a phase", and the row 0.2.2: each states what a published release held.
- `docs/architecture.md` and `docs/architecture.ko.md` *Code runs the order, the orchestrator judges*, "A building stage runs at its end each heavy command", and the texts of `apps/desktop/role-bundle/` on a heavy command the prompt names: the product's rule for every repository, which `frame/design.md` *Cases left out* leaves.
- `.github/workflows/check.yml` and `apps/desktop/package.json`: each runs or names the command.
- The other lines on heavy commands, in `CLAUDE.md`, `docs/aicd.md`, `docs/architecture.md`, `docs/design.md`, `docs/roadmap.md`, `docs/testing.md` and their Korean editions: each tells of a command's turn, its input, a check of a module or a folder of a run, and none of what a phase owes.
- `apps/desktop/measurements/built-app-launch.md` and `apps/desktop/measurements/suite-times.md`: dated measurements.

**The runs**, at `51e32a7ba`:

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/load-rule.test.ts test/citations.test.ts test/tests-reading.test.ts` in `apps/desktop`: 29 passed.
- `node scripts/documents-check.mjs` exited 0.

The listing prints six more files for the changed paths: `case-candidates-new.test.ts`, `case-candidates.test.ts`, `chain-gate.test.ts`, `gate-course.test.ts`, `gate-reruns.test.ts` and `repository-gate.test.ts` of `apps/desktop/test/`. They were not run. The one source file the phase changed, `apps/desktop/scripts/tests-reading.mjs`, changed in a comment alone, and the broad gate runs every file.

Cases that drive another program: none
