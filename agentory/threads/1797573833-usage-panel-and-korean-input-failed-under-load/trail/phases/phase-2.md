# Phase 2: 1797573833-usage-panel-and-korean-input-failed-under-load

## What this phase found

`<scratch>` below stands for the phase's scratch directory outside the repository. Each command ran from `apps/desktop` unless it starts with `node apps/desktop/`.

**The frame holds, read against the tree before the build.** The two cases of G7's class that phase 2 changes stood as `frame/design.md` *Grounding* G7 states them, and `BuiltApp#press` stood as phase 1's record states it. *Judgments of the run* holds no correction row. `agentory/follow-up.md` does not stand. The phase made no choice from a `left to the build` row and filled no gap of the frame.

### Decisions

- **The Rename button of the Accounts dialog keeps its mark and is pressed through it.** The case in `theme-controls.test.ts` marks the button `data-pressed-here` before the press, as it did, and `app.press("#accounts-list button[data-pressed-here]")` reads that mark. Unlike usage-panel's cases, nothing draws the dialog between the mark and the press: the daemon's message that adds the account comes after the press. Judged against `frame/design.md` *Scope* item 3, which asks for the press alone to change.
- **`inspection-sheet-view.test.ts` presses its line by the line's own selector**, `#repositories button[data-work-item="<id>"]`, and its box read goes. Judged against *Scope* item 3.
- **Each case's comment on its press says what it now sends**, as *Scope* item 2 asks of usage-panel's cases and phase 1 did for them.

### Seen red and mutation claims

Both cases are changed from a raw press to the held press, so no case is new. Each is shown to name where a missed release landed by a break of the release `built-app-held-press.ts#holdPress` hands back, which sends it at the window's point 1, 1 in place of the pressed point. Run at `7f51f38b4`, in two calls whose cases the first call's `--bail 1` split, since it stopped `inspection-sheet-view.test.ts` before its case ran.

`theme-controls.test.ts`'s case went red with `the window never showed the rename field of the account the login named; the last click aimed at #accounts-list button[data-pressed-here] and its press arrived on it, its release landed on dialog#accounts-dialog saying "Accounts Each account is a Claude Code c", and no click reached it`. The line below the command is the verdict line, the first the call printed.

```
agentic mutate apps/desktop/test/built-app-held-press.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mutants2 --replace 'await call("Input.dispatchMouseEvent", mainButton("mouseReleased", at));' 'await call("Input.dispatchMouseEvent", mainButton("mouseReleased", { x: 1, y: 1 }));' --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts test/theme-controls.test.ts --bail 1'
red: the cases failed against the mutation (exit 1) (55.4s)
```

`inspection-sheet-view.test.ts`'s case went red with `the window never showed the view of the work item whose line was pressed; the last click aimed at #repositories button[data-work-item="1"] and its press arrived on it, its release landed on div#sidebar-top, and no click reached it`.

```
agentic mutate apps/desktop/test/built-app-held-press.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mutants3 --replace 'await call("Input.dispatchMouseEvent", mainButton("mouseReleased", at));' 'await call("Input.dispatchMouseEvent", mainButton("mouseReleased", { x: 1, y: 1 }));' --tests 'env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts'
red: the cases failed against the mutation (exit 1) (90.2s)
```

A first call of the same mutation, with `-t` selecting the two cases alone, ended `no baseline`: `theme-controls.test.ts`'s case needs the account an earlier case of its file adds, which `-t` skipped, so its unmutated run failed at its line 447. The break was never written in that call. The calls above run the whole file.

The seam, the call `built-app.ts#BuiltApp.press` makes of `holdPress`, the held press's wait and its refusals were broken in phase 1 (`phase-1.md`), and phase 2 touches no file of the seam. Phase 2's two cases are two more callers of that seam, and the break above reaches each through the release it hands back.

### The suites, at `7f51f38b4`

- `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run test:app`, the whole built-app layer, once: exit 0, 53 files passed and 7 skipped, 395 cases passed and 13 skipped. The run beside other sessions' runs, as the launcher places them. `test/inspection-sheet-view.test.ts` and `test/theme-controls.test.ts` passed in it.
- Slowed, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>`: `inspection-sheet-view.test.ts` one run, 7 cases passed; `theme-controls.test.ts` one run, 11 cases passed.
- The files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/theme-controls.test.ts` printed besides the two, `test/citations.test.ts` and `test/file-sizes.test.ts`, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts`: 24 cases passed. The documents' leg of phase 1's cell has no run here: no document changed since phase 1's run.
- `pnpm run typecheck` in `apps/desktop`: exit 0.
- `agentory/config.json` declares no `Fast checks` key, so no such run was taken.
