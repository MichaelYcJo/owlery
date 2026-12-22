# Phase 2: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

## What this phase found

The frame holds, and the phase builds it with the four gaps below filled.

**Gaps of the frame, with what the build took.** The round reads each.

- *S7c names no line.* A line of its own, `Owlery sends SIGTERM to <n> processes the run left: <items>.`, names each process directly before its `SIGTERM` goes out, or at the first signal where it had gone out by then. The items are those of H2 without what became of the process. Past the tenth, each process is named by its id alone. H2 then names the same processes with what became of each. Saying it before the signal, and not once a process has gone, leaves no moment in which a second signal can cut the command between an ending and its line. Judged against the row of `frame/plan.md` *Judgments of the run* on S7c and the owner's answer on #1761 that each ended process is recorded.
- *What earlier runs left.* #1760 also says what became of the leftovers of earlier runs where a signal comes while they are being ended before a second run. The frame names neither that promise nor its case. The build keeps it on the same path: that ending goes on to its end too, by the `chosen` row that a signal cuts no ending under way, and its words (`apps/desktop/src/daemon/gate-leftovers.ts#earlierLeftWords`) are said after H2. An ending of them that had not begun does not begin, since no second run follows. The case of it in `apps/desktop/test/chain-command-gate-leftovers.test.ts`, which held that no `SIGKILL` follows, now holds that the ending is completed. *Removes* of `frame/design.md` names only the case beside it.
- *S7b and a commit under way.* The signal's path does not wait for the commit. It says H2 and ends the command, as a signal during the commit ended it before. Where the commit stands by then, the processes are said once more on the error output. Judged against *Scope* item 3 of `frame/design.md`.
- *A new module.* The one ending that the run's own end and the signal's path share stands in `apps/desktop/src/daemon/chain-command-run-end.ts`, with a `logic` file of its own, and not in `apps/desktop/src/daemon/chain-command-stages.ts`, which stands near the guide of `docs/architecture.md` *Overall layout*. The `check:` lines name the new test file beside the one of `## Rule changes`.

**Choices taken from the rows `left to the build`:**

- *How the two paths share the ending, and where H2 is composed.* `chain-command-run-end.ts#paneRunEnd` reads and ends once, whichever asks first. H2 is `gate-leftovers.ts#leftParagraph` with a third value for the run it names.
- *The words of the line at the signal*: `The chain command got <signal>: it ends the check's command where that still runs, ends the processes the run left and removes the run's folder, and then ends by <signal>. A second signal ends it at once and leaves what still stands.` It is also true of a signal that comes once the command has ended.
- *The commands and waits of the new cases.* The case of the second signal has to send it within the 2 s that the command waits after `SIGTERM`. It holds that wait open with a process that ignores `SIGTERM`, and fails with what the program printed where the wait is over first.
- *Further comments*: those of `gate`, `gateRun`, `chain-command-here.ts#CommandContext.signals`, `chain-main.ts` and `leftover-ends.ts#Ending.stopped`, which a daemon alone now gives.

**A departure from the row of phase 2:** `user-flow.md` is not drawn here. It is drawn once the review rounds end, as the method gives it.

**The document's sentences**, beside those of `## Rule changes`: the paragraph's sentences on a signal while Owlery ends processes, which #1760 wrote for the daemon and a pane together, now speak of the daemon alone. What a pane does stands in the rewritten sentence, with S7, S7b and S7c.

**The cases, seen red.** Under the code before the phase, the new cases of these files fail, S4, S7, S7b, S7c, S8, S9, S10 and the case of earlier runs' leftovers among them, and the cases of phase 1 pass. `<scratch>` stands for a folder outside the repository, and the runs below were taken in a clone there. `|` stands for a line's end in a break.

```
agentic red --from 169522548 --timeout 600 --tests "node scripts/test-in-electron.mjs test/chain-command-gate-leftovers.test.ts test/chain-command-real-signals.test.ts test/gate-leftovers.test.ts test/leftover-ends.test.ts test/chain-command-signals.test.ts" src/daemon
agentic red: red (exit 1 with the paths as 16952254 holds them, exit 0 at HEAD 781f90a6; ...)
```

The cases of `apps/desktop/test/chain-command-run-end.test.ts`, whose unit is new, seen red by a break each: what was signalled is not said at the signal, a later one is not said, an ending that is over is still said as under way, the ending runs twice, H2 is not said, and the folder is not removed.

```
agentic mutate apps/desktop/src/daemon/chain-command-run-end.ts --cwd apps/desktop --timeout 600 --replace "      if (unsaid !== null) say(unsaid);|" "" --replace "            if (signalled) say(line);|            else unsaid = line;" "            unsaid = line;" --replace "      unsaid = null;|      return got;" "      return got;" --replace "(reading ??= (async" "(reading = (async" --replace "      if (said !== null) say(said);|" "" --replace "      await folder.remove();|" "" --tests "node scripts/test-in-electron.mjs test/chain-command-run-end.test.ts" --out <scratch>/m-re
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (10.8s)
```

The seams of `chain-command-stages.ts#gateRun` and `#gate`: the hold released before the commit, seen red by the case of S7b; a signal that no longer keeps the ending of earlier runs' leftovers from beginning, by the case of S7; the hand of `paneRunEnd#atSignal` to the hold, by the case of S8 of #615 in `apps/desktop/test/chain-command-gate-folders.test.ts`; and the release after the record, by the case beside it.

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --cwd apps/desktop --timeout 1200 --replace "    if (!passed) held?.release();" "    held?.release();" --replace "(late ? GATE_LIMIT_SAYS : signalled())" "(late ? GATE_LIMIT_SAYS : null)" --replace "hold(ending.atSignal)" "hold(() => started.stop())" --replace "  } finally {|    passed.release();|  }" "  }" --tests "node scripts/test-in-electron.mjs test/chain-command-gate-leftovers.test.ts test/chain-command-gate-folders.test.ts --bail 1" --out <scratch>/m-st
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (151.4s)
```

The entry's handler of a failed write, seen red by the case of S9, which then reads exit code 1:

```
agentic mutate apps/desktop/src/daemon/chain-main.ts --cwd apps/desktop --timeout 1200 --replace "  process.stderr.on(\"error\", () => undefined);|" "" --tests "node scripts/test-in-electron.mjs test/chain-command-real-signals.test.ts" --out <scratch>/m-ma2
red: the cases failed against the mutation (exit 1) (61.6s)
```

The hook of `leftover-ends.ts#Ending.sending`, not called and called for no process, over the one case with stand-in signals; and the words of `gate-leftovers.ts`, the ids past the tenth process and the run H2 names:

```
agentic mutate apps/desktop/src/daemon/leftover-ends.ts --cwd apps/desktop --timeout 600 --replace "  if (ends.length > 0) sending(ends.map(({ process }) => process));|" "" --replace "  if (ends.length > 0) sending(" "  sending(" --tests "node scripts/test-in-electron.mjs test/leftover-ends.test.ts -t S7c" --out <scratch>/m-le
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (395.5s)
agentic mutate apps/desktop/src/daemon/gate-leftovers.ts --cwd apps/desktop --timeout 600 --replace "const more = processes.slice(LEFTOVERS_NAMED);|  return `Owlery" "const more = processes.slice(processes.length);|  return `Owlery" --replace "ended: \"the run\" }[run]" "ended: \"the run below\" }[run]" --tests "node scripts/test-in-electron.mjs test/gate-leftovers.test.ts test/chain-command-run-end.test.ts" --out <scratch>/m-gl
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

**The runs, each with exit code 0:**

- `pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs`.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `apps/desktop` at `781f90a61`, over the test files the phase changed with `test/citations.test.ts` and `test/file-sizes.test.ts`. The file of H1 among them is the run on the real path.
- The files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, in five calls, at the phase's first commit. The later commit changes two test files alone.
- `OWLERY_TEST_SLOW=1`, over the changed files of the layers `process` and `app`, at the phase's first commit. The phase changes no file of the layer `daemon`.

Of the built-app files the listing prints, the phase ran the one it changed. The broad gate runs the others.
