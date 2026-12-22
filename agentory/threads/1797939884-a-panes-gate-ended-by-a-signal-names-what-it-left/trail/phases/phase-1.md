# Phase 1: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

## What this phase found

The frame holds for this phase, and no part of it was departed from. No source and no document changed.

**Choices the frame left to the build**, for the round:

- The check's command of S1 writes its shell's id into the case's folder and then waits while the folder of its `HOME`, the case's own, stands. The case reads whether that shell runs from `ps`, not with the signal 0 other cases use, so S3 holds for every signal the file's code sends.
- The run's folder is found by its name under `/tmp`, which holds the id of the program the case started. A folder of that name that stood before the start is not taken for the program's. The names a removal of earlier runs' folders gives, which hold the program's id too, do not match.
- In S2 the case serves the turn socket itself, over the daemon's own giver with a limit of one turn, and holds that turn. The state it waits for is the ask in the giver's queue, and not the line the runner says.

**What phase 2 needs from the file `apps/desktop/test/chain-command-real-signals.test.ts`:**

- `started` starts the built program and gives `meets`, which waits for a state and fails at once with the program's exit and what it printed where the program ends first, and `endedBy`, which sends one signal and waits for the end. S10 sends a second signal while the program still runs, and S9 closes the reader of the error output. Neither `endedBy` nor the pipes `started` opens allow for that yet, and what the program printed is not given to the case, which H2 needs.
- The cleanup of `started` ends the program alone. A process that S4's check's command leaves has to end by itself once the case's folder is gone, as S3 asks.
- The case of S1 starts `gate` with no daemon listening, so the end of a turn is met with no wait there. S8 needs a turn socket of its own.
- `OWLERY_TEST_SLOW=1` slows the app's page and the processes of the layers `process`, `daemon` and `pty` (`docs/testing.md` *The runs of a work item*). This file is of the layer `app` and starts no app, so its slowed run runs as any other.
- The `check:` line of `docs/architecture.md` and of its Korean edition does not name the file yet, as `frame/plan.md` *Overlap with the release* leaves it to phase 2.

**The cases, seen red.** The first break takes `signals` out of the entry's hand, and the case of S1 fails, with the check's command still running and the folder still standing, while the case of S2 passes. The second takes `signalTarget` out, and the case of S2 fails on the folder that still stands, while the case of S1 passes. The third has the program end before its signal, and both cases fail with its exit and what it printed. The run was taken at `206f287ee`; the commit after it changes the file's opening comment alone. `<scratch>` stands for a folder outside the repository.

```
agentic mutate apps/desktop/src/daemon/chain-main.ts --cwd apps/desktop --timeout 1800 --replace "  signals: signalEnds(signalTarget, say),\n" "" --replace "  signalTarget,\n" "" --replace "chainCommand(process.argv.slice(2), {" "chainCommand(process.argv.slice(9), {" --tests "node scripts/test-in-electron.mjs test/chain-command-real-signals.test.ts" --out <scratch>/mutants
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (164.0s)
```

Each `\n` above was typed as a line's end.

**The runs, each with exit code 0**, at `d9752eaf5` but the slowed one, which was taken at `206f287ee`:

- `pnpm --filter @owlery/desktop run typecheck`
- `node scripts/test-in-electron.mjs test/chain-command-real-signals.test.ts test/citations.test.ts test/file-sizes.test.ts` in `apps/desktop`, the files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-command-real-signals.test.ts` printed
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-command-real-signals.test.ts` in `apps/desktop`
- `node scripts/documents-check.mjs`, over the tree that holds these records
