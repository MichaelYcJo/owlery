# Phase 3: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

## What this phase found

### The traced case after the merge of #53

`7d9e080c` merges the release branch, which carries #53. After that merge, `Daemon#tookOf` passes the base branch to `worktrees.ts#takenWork` with the read of where the branch stands, and calls no `commitNamed` (`apps/desktop/src/daemon/daemon.ts:6052-6062` at `7d9e080c`, read). `trail/phases/phase-2.md` *Where this phase meets #53* predicted that the traced case's expectation of one `rev-parse --verify --quiet main^{commit}` would then read none.

- At `7d9e080c`, under the machine's lock, `node scripts/test-in-electron.mjs test/chain.test.ts -t 'reads where the worktree stands with one git process'` failed at `chain.test.ts:2118`: "expected [] to have a length of 1 but got +0" (executed). That is the predicted failure.
- `01c41068` changes that expectation to `toEqual([])`, which is what the release branch's version of the case asked, and its comment now says why no process reads the base's commit. The case passed after the change (executed, the same command).
- The new expectation asserts a read that does not happen, so it was shown red with the read put back. `agentic mutate src/daemon/daemon.ts --replace 'const branch = baseNamed && item.baseBranch !== null ? [item.baseBranch] : [];' '<the same line>; if (item.baseBranch !== null) await commitNamed(item.worktree, item.baseBranch);' --tests "node scripts/test-in-electron.mjs test/chain.test.ts -t 'reads where the worktree stands with one git process'"`, at `01c41068` and under the lock, read `red`. The failing line was `chain.test.ts:2118`, "expected [ [ 'rev-parse', '--verify', …(2) ] ] to deeply equal []" (executed).
- `gaps.md` *Not verified* had the row of this case for the orchestrator at the merge of the base. That row is now closed, and it names `01c41068`.

### The frame, judged before the build

The frame was read at `7d9e080c`. `frame/design.md` *What each cause is*, #466, and *Scope* item 3 hold there. The stand-in's session is at `approval-line.test.ts:125`, where `owed` writes into `stand-in-owed` through the shell's redirection. The deadline loop and the parse are at `:406-409` (read). `owed` tells the daemon its stage and then prints its line, so the stage can arrive while the file is still empty. The build follows the frame and departs from it nowhere.

### What the build settled

- **The loop waits for the stage and for the line, and the parse reads the line it waited for.** `owedLine` takes the file's text up to and including its first line end, and gives nothing while no line end stands. The loop at `approval-line.test.ts:409` runs until the stage is `round` and `owedLine` gives a line, or until its 20 s pass. Judged against `docs/testing.md` *Waits*, "A case waits on a state it can read": the line end is the state, and no pause stands in for it.
- **A stand-in that never writes the line fails with the file's text.** After the loop, `expect(owedLine(), says).toBeDefined()` carries the same message as the stage's expectation: what the stand-in's `start` and `owed` printed. That is the failure `frame/plan.md` *Alternatives considered* chose for #466. Before this phase, that failure read `SyntaxError: Unexpected end of JSON input` and named nothing.

### The case, seen red, and the mutation

Every run below used `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/approval-line.test.ts`, in `apps/desktop` and under the machine's lock (executed). The stand-in's write was delayed in the working tree and never committed: `"$OWLERY_CHAIN" owed ${base} 2>&1 | { sleep 2; cat; } > '<base>/stand-in-owed' 2>&1`. The shell opens and empties the file before the pause, so the stage stands for 2 s while the file stays empty.

- With the delayed write and the old read, the file's case failed at `approval-line.test.ts:409`, `SyntaxError: Unexpected end of JSON input`. That is the runner's failure of #466. The other 8 cases passed.
- With the delayed write and the new wait, all 9 cases passed in 19.6 s.
- With the stand-in as committed and the new wait, all 9 cases passed in 17.9 s, at `5075e51b`.
- `agentic mutate test/approval-line.test.ts --replace ' || owedLine() === undefined)' ')' --tests "node scripts/test-in-electron.mjs test/approval-line.test.ts -t 'marks the proofer'"` ran at `5075e51b`, with the delayed write in the working tree, and read `red`. The failing line was `approval-line.test.ts:412`, the new `toBeDefined`, with the message "the stand-in's start printed {…} and its owed : expected undefined to be defined". So the wait is the guard that holds the case. Without the wait, the case fails at its own expectation, and the message names the empty file. The delay was then removed, and the tree was clean after (executed, `git status --short`).

### The runs of the phase

- The phase changed two test files, `test/chain.test.ts` and `test/approval-line.test.ts`, and no source. No test file reads either of them: `git grep -n -e 'approval-line.test' -e 'chain.test' -- test scripts` printed only `test/test-times.test.ts`, which writes the name into its fixtures, and a comment of `daemon-work-items.test.ts` (executed). `docs/testing.md` names no tree-wide test file (`trail/phases/phase-2.md`).
- `node scripts/test-in-electron.mjs test/chain.test.ts`, the whole file, at `5075e51b` under the lock: 151 cases passed in 72.0 s. The load was `3.98` before and `5.94` after (executed).
- `test/approval-line.test.ts` under its suite's command: the runs above (executed).
- Each changed file typechecked with `tsc --noEmit` and the compiler options of `apps/desktop/tsconfig.json` on the command line: exit 0 for each (executed). The repository configures no linter or formatter (`apps/desktop/package.json`, read).
- `frame/plan.md` *Phases* row 3 names no run under load and no run of `pnpm run test:app`, since the phase changes nothing the built app is built from. Neither was made.
