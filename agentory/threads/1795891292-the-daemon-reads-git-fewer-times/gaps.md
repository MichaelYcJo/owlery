# Closing memo: the daemon reads git fewer times

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the broad gate at the build's last commit: the whole suite, the repository's typecheck and the documents' leg. The phase ran its set file by file at `6105b963` and typechecked only the files it changed and what they import, with a `tsconfig.json` in its scratch folder | the orchestrator |
| Phase 1: the read of the branches on a real git older than 2.41. The case puts a stand-in first on `PATH` that refuses the atom with git's sentence and exit 128, and no older git was run | the orchestrator, or a person with such a git |
| Phase 2: the broad gate at the build's last commit. The phase ran its set file by file at `c7e907cf` and typechecked only the files it changed and what they import, with a `tsconfig.json` in its scratch folder | the orchestrator |
| Phase 3: whether the reporter `scripts/test-times.mjs` reads `chain.test.ts` above the `pty` layer's 60 s in a whole run after the build. W1's span of the file in the JSON report is 59.5 s, and W1 printed no reporter's table, whose time of a file adds its collection and its setup to the span (`apps/desktop/measurements/suite-times.md` *Issue #379's two files in W1*) | the orchestrator, from the reporter's table of the broad gate's run |
| Phase 3: the broad gate at the build's last commit. The phase changed documents and records alone, which no test file reads, and ran no suite after its commit | the orchestrator |
| The fix pass of round 1: the broad gate at its last commit, and each test file that imports `test/repositories.ts` other than `chain-command.test.ts`, `chain.test.ts` and `worktrees.test.ts`. The pass changed `traced` alone in that file, which at `bcd9398b` only those three call (`git grep -n "traced(" -- apps/desktop/test`), ran those three in one command at `bcd9398b`, and typechecked only the two test files it changed, with a `tsconfig.json` in its scratch folder | the orchestrator |
| The fix pass of the inspection's withheld verdict: the broad gate at its last commit. The pass changed one case of `worktrees.test.ts` and no code, ran that file alone at `fa1d5007`, and typechecked only that file, with a `tsconfig.json` in its scratch folder | the orchestrator |

## Not done

- **A branch that is gone still costs the fallback at every read of its repository.** The one process fails while any open work item's branch is gone (`trail/phases/phase-1.md` *The frame, judged before the build*, the second bullet). Reading the refs first and then counting with atoms of commit ids alone would avoid it, at two processes for every read. `frame/plan.md` *Alternatives considered* rejects that read as the first one, so the phase built the design's read. The orchestrator kept it, since such a read starts no more than today's (`frame/plan.md` *Judgments of the run*, 2026-11-29).
- **`migrate`'s read of where its worktree stands has no case that counts it.** The chain command's case counts `round`'s processes, and the chain's case counts a whole chain's. `migrate` runs once for a worktree whose records stand in the earlier form, so a count there would hold a read that runs once in a worktree's life (`trail/phases/phase-2.md` *For phase 3*).
