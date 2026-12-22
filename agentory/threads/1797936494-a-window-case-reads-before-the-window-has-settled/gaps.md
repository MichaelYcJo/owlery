# Closing memo: 1797936494-a-window-case-reads-before-the-window-has-settled

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide lint and the typecheck over the tree after the build and any rounds, which no agent runs (contract rule 2) | the broad run: each test file that reads apps/desktop/src/renderer/press.ts and is not named in trail/phases/phase-1.md is among them |

## Not done

- No case of the built app dispatches a `blur` and holds the button past a second. It would add that time to each run of the suite, and `apps/desktop/test/press.test.ts` holds the bound under fake timers.
- `apps/desktop/test/inspection-sheet-view.test.ts` got no note of a `blur` during its press, which would name the cause if the case fails again.
