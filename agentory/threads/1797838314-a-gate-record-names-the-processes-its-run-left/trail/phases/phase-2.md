# Phase 2: 1797838314-a-gate-record-names-the-processes-its-run-left

## What this phase found

**The frame holds at the build's start.** At `3b7a388f7` each path of `frame/plan.md` *Technical context* stood as the frame states it. `apps/desktop/src/daemon/chain-command-stages.ts` stood at 636 lines and `apps/desktop/test/chain-command-stages.test.ts` at 976, as **The bound on a file's size** states. The functions phase 1 names in `trail/phases/phase-1.md` stood as it names them. The `from` of each operation on `docs/aicd.md` and `docs/aicd.ko.md` in `frame/design.md` `## Rule changes` stood once in its section. `frame/questions.md` Q1 is still open, so the build takes its default, **A row and no reason**.

**Decisions the build took, each against H1 to H3 of `frame/design.md` *Data & interfaces*.**

- The chain command's `gateRun` reads the leftovers once the command has ended and the turn on the machine has been handed back, and before the `finally` that removes the run's folder. This is the order the daemon's chain keeps in `daemon-gate.ts#GateSubject.gateRun`. The run's folder is matched by the path `GateFolder.folder` holds, as the spawn asked, so the match holds whichever of this work and #615 merges first.
- A run that failed carries the clause of H3 in the failure `gateRun` gives. So the refusal of one failed run, and `chain/says.ts#twiceFailedWhy` in the refusal of two, carry each run's clause, as H3 states for the chain command's refusal.
- A pass whose record the reader refused is refused with the reader's sentence followed by the clause of H3. Phase 1 decided this for the daemon's chain (`trail/phases/phase-1.md`), and the pane follows it: no paragraph was committed, so the clause is the one place the leftovers are named.
- S8 in a pane has no case of its own. The pane hands the reading's result to `gate-leftovers.ts#leftParagraph` and `gate-leftovers.ts#withLeftClause` as it hands a listing. The words of a reading that failed are held by the cases of `apps/desktop/test/gate-leftovers.test.ts`, which S8's *Verifiable how* cell names.
- The inspector's paragraph on notes (`apps/desktop/role-bundle/agents/inspector.md`) now lists four cases of text above a run block, and names Owlery's paragraph of the processes a run left as a row and no reason, whatever the diff reaches. Its grounds are Q1's default and the `chosen` row *The inspector reads the paragraph as a row and no reason* of `frame/plan.md` *Alternatives considered*. The inspection prompt's line `chain/prompts.ts#NOTES_ABOVE_LINE` names the same kind. `inspection-records.ts#holdsNotes` already counts the paragraph as text above the block, so the prompt names the paragraph wherever it stands (S10).
- The paragraph of `docs/architecture.md` *Code runs the order, the orchestrator judges* states the reading for both runners, and its `check:` line in both editions now also names `apps/desktop/test/chain-command-gate-leftovers.test.ts`. The aicd operations' paragraph ends with a `check:` line that already names `apps/desktop/test/chain-prompts.test.ts` and `apps/desktop/test/role-bundle-review.test.ts`, which hold S10's cases.

**The `left to the build` row on the test file of the pane's cases** (its reader: none named; the check of `scripts/file-sizes.mjs` holds the bound). The cases of S9 stand in a new file, `apps/desktop/test/chain-command-gate-leftovers.test.ts`, of the layer `process`, as the chain command's other cases are. `apps/desktop/test/chain-command-stages.test.ts` grew by two lines only: its case that runs the command of `apps/desktop/test/left-child.ts` now reads the committed record for that child's paragraph, which is the real path of S9 (`docs/architecture.md` *Overall layout*, `skills/implement/SKILL.md` *A new test starts from its group*). The file now stands at 978 lines, under the limit of 1,000.

**A move of test helpers.** The commands phase 1 wrote in `apps/desktop/test/chain-gate-leftovers.test.ts` that leave a Perl process, and the patterns that name it, moved to `apps/desktop/test/left-processes.ts`, so that the daemon's cases and the pane's cases share one copy. The bodies are the same, with the case's cleanups passed in where the file's own list was read. The existing cases of `apps/desktop/test/chain-gate-leftovers.test.ts` passed at the new path in the narrow run below. The census of the old names in that file, at `621864d4f`, printed nothing and exited 1:

```
git grep -n -E "function pidOf|const PROGRAM|const TIMES|const leaves|const escaped" 621864d4f -- apps/desktop/test/chain-gate-leftovers.test.ts
exit 1
```

**Comments re-worded** (the `left to the build` row on further comments; its reader is the proofer): the docstrings of `chain-command-stages.ts#gate` and `chain-command-stages.ts#gateRun`, and the comment at the head of `gate-leftovers.ts`, which named the daemon's chain alone as its caller.

**The seams the change touches, broken.** Eight seams of `chain-command-stages.ts#gate` and `chain-command-stages.ts#gateRun` were broken in one call: the call of `gate-leftovers.ts#runLeftovers`, the group it is handed, the folder it is handed, the `left` paragraph handed to `stage-records.ts#recordGate`, the `earlierLeft` paragraph handed to it, the kind of the earlier run's paragraph, the call of `gate-leftovers.ts#withLeftClause` in `gateRun`, and its call on a refused record. Each went red. The cases that held them are the cases of `apps/desktop/test/chain-command-gate-leftovers.test.ts` opening "are named in the record a pass commits" (the call, the group and the `left` paragraph), "are named for each run of a gate run again for the load" (both `earlier` seams), "are named in the refusal of a run that failed" (the clause) and "are named in the refusal of a pass whose record the reader refused" (the clause on a refused record), and the case of `apps/desktop/test/chain-command-stages.test.ts` opening "runs the broad gate's command with `TMPDIR`" (the folder). The driver `<scratch>/mutate1.sh` called `agentic mutate src/daemon/chain-command-stages.ts` in `apps/desktop` with eight `--replace` pairs, `--timeout 0`, `--out` and `--tests "node scripts/test-in-electron.mjs test/chain-command-gate-leftovers.test.ts test/chain-command-stages.test.ts --bail=1 -t 'chain command.s .gate. left|S9 of #602'"`. `<scratch>` stands for the crafter's scratch folder. The block gives the driver's command and the last line `agentic mutate` printed. The driver then wrote the exit code 0.

```
sh <scratch>/mutate1.sh
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (40.9s)
```

**The new sentences, seen red with each sentence deleted.** The two sentences the phase added to the inspector's paragraph on notes were deleted one at a time, and the case of `apps/desktop/test/role-bundle-review.test.ts` opening "tells the inspector what a note above a run block of the gate's record is" went red on each. The driver `<scratch>/mutate2.sh` called `agentic mutate role-bundle/agents/inspector.md` with two `--replace` pairs and `--tests "node scripts/test-in-electron.mjs test/role-bundle-review.test.ts --bail=1 -t 'note above a run block'"`, and printed this last line:

```
sh <scratch>/mutate2.sh
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.9s)
```

The same driver then put the prompt's line back to its kinds before this work, and the case of `apps/desktop/test/chain-prompts.test.ts` opening "names the paragraph of the definition that reads a note above a run block" went red. The call was `agentic mutate src/daemon/chain/prompts.ts` with one `--replace` pair and `--tests "node scripts/test-in-electron.mjs test/chain-prompts.test.ts --bail=1 -t 'names the paragraph of the definition that reads a note above a run block'"`. A call of one mutant prints its verdict first and the cases' output after it, so the line below is the verdict. The call's last line is the launcher's line naming where it kept the run's failures.

```
agentic mutate src/daemon/chain/prompts.ts --replace '<the line's kinds>' '<the kinds before this work>' --timeout 0 --tests "<as above>" --out <scratch>/mutants-prompts
red: the cases failed against the mutation (exit 1) (3.3s)
```

**The runs of the phase**, each in `apps/desktop`. This is the plan's last phase, so the set is the cases its plan row names and each test file the phase changed. The test files that read a path the phase changed, the built-app files among them, and the tree-wide files are the broad run's, which `gaps.md` names. The typecheck and the first test run ran on the tree that commit `621864d4f` then committed, with no edit between the runs and the commit.

- `pnpm run typecheck` exited 0.
- `node scripts/test-in-electron.mjs test/chain-command-gate-leftovers.test.ts test/chain-gate-leftovers.test.ts test/chain-prompts.test.ts test/role-bundle-review.test.ts` exited 0 with `Tests  79 passed (79)`.
- `node scripts/test-in-electron.mjs test/chain-command-stages.test.ts`, at `621864d4f`, exited 0 with `Tests  39 passed (39)`.
- The files whose cases this phase added or changed in the layers `process` and `daemon` ran slowed once (`docs/testing.md` *The runs of a work item*). `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-command-gate-leftovers.test.ts test/chain-command-stages.test.ts test/chain-gate-leftovers.test.ts`, at `621864d4f`, exited 0 with `Tests  46 passed (46)`.

**The promises on the real path.** S9: the case of `apps/desktop/test/chain-command-stages.test.ts` opening "runs the broad gate's command with `TMPDIR`" ran in the runs above. It runs the chain command's `gate` subcommand in a worktree with the command `apps/desktop/test/left-child.ts` gives, which leaves a real `/bin/sh` script. The command reads that script with the machine's `/bin/ps`, and the case reads `trail/gate.md` as the head commits it. S10, the reading of the definition: the case of `apps/desktop/test/role-bundle-review.test.ts` above reads `apps/desktop/role-bundle/agents/inspector.md` in the tree. S10, the inspector's reading under that text, spawns an agent, so the *Verified by* cell gives it to the orchestrator, and `gaps.md` names it.

`agentory/config.json` declares no `Fast checks` key, so nothing ran in its place.
