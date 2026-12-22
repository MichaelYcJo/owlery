# Closing memo: 1797936494-a-window-case-reads-before-the-window-has-settled

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite, the repository-wide lint and the typecheck over the tree after the build and any rounds, which no agent runs (contract rule 2) | ran `node scripts/gate.mjs` at `4dac5e257`: the typecheck and 264 test files passed, on a run of every test file that passed at `f4210673e`, as `trail/gate.md` holds |

## Not done

- No case of the built app dispatches a `blur` and holds the button past a second. It would add that time to each run of the suite, and `apps/desktop/test/press.test.ts` holds the bound under fake timers.
