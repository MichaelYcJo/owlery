# Phase 1: 1796003276-farewell-and-greetings

## What this phase found

- The frame holds against the tree at `main`. `src/greeting.mjs` exports `greet` alone. `test/greeting.test.mjs` is the only case file. The repository has no `package.json`, and `node --test` (Node v22.14.0) runs from the top with no dependency installed. Judged against `frame/design.md` *Grounding* and `frame/plan.md` *Technical context*.
- `farewell` stands beside `greet` in `src/greeting.mjs`. Its case, `bids the name given farewell`, joins the existing group in `test/greeting.test.mjs`, as `frame/design.md` *Grounding* places it. No other case covers `farewell`, so the case adds coverage its group lacked.
- Seen red: before `farewell` existed, `node --test` exited 1. The case file failed to load with `SyntaxError: The requested module '../src/greeting.mjs' does not provide an export named 'farewell'` (executed).
- Break by hand, after commit `2900e00`: the committed file passed both cases first. Changing the returned text to `Goodbye, ${name}!` made `bids the name given farewell` fail with `expected: 'Goodbye, Ada.'` and `actual: 'Goodbye, Ada!'`, while `greets the name given` stayed green. The break was undone with one `Edit`, and `git -C <worktree> diff --quiet -- src/greeting.mjs` exited 0 (executed).
- Phase boundary: the set is `test/greeting.test.mjs`. It is the only test file the phase changed, the only one that reads `src/greeting.mjs`, and the only one in the repository. The cell's command `node --test` and the narrow form `node --test test/greeting.test.mjs` both ran 2 tests, 2 passed, and exited 0 (executed). In this tree the cell's command is also the `Broad gate` of `agentory/config.json`, so it covers the same one file. That run is no broad gate pass, since the gate's run at its input is still to come.
- The repository configures no lint, formatter or typechecker, so nothing ran before the commit on those axes.
- No departure from the frame. No keep file applies, since the phase's *Verified by* cell names no content search.
