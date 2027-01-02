# Inspection: 1798715303-the-machine-figures-and-ends-hold

This inspection covers phase 5, for #2224. Phases 1 and 2 were inspected before, in the first three verdict blocks below, and are merged. `<scratch>` is the inspector's scratch directory, and `suite.sh` starts the suite's launcher in a clone there. The runs were made at `0a75d590c`, but for the two rows that name `82a0f992d`. What follows `0a75d590c` outside the work item's records is one comment, one sentence of `docs/architecture.md` in both editions and a merge of the base that git made alone.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The two cases of S12 are red against the code before the phase | `trail/phases/phase-5.md`, *Seen red* | `agentic red --timeout 0 --from bdb47fad2 --tests "<scratch>/suite.sh -t #2224 test/chain-command-gate-waits.test.ts test/chain-gate.test.ts" apps/desktop/src/daemon/daemon-gate.ts apps/desktop/src/daemon/chain-command-stages.ts apps/desktop/src/daemon/gate.ts apps/desktop/scripts/test-in-electron.mjs` | holds: both red there and green at HEAD. The pane's gate ended with "the command reached its time limit and was stopped", and the daemon's gate stage failed |
| The cases watch each unit of `gate-limit.ts` | `trail/phases/phase-5.md`, *Seen red* | at `82a0f992d`, `agentic mutate apps/desktop/src/daemon/gate-limit.ts` with six breaks: the 30 s a line may span, the run's start, each moment once, the wait left out, the next look, the limit's end; `--tests "<scratch>/suite.sh test/gate-limit.test.ts --bail 1"` | holds: 6 of 6 red |
| The cases watch what the launcher writes | `trail/phases/phase-5.md`, *Seen red* | `agentic mutate apps/desktop/scripts/suite-gate-wait.mjs` with three breaks: where a line begins, the variable taken out, the line as the wait ends; `--tests "<scratch>/suite.sh test/suite-gate-wait.test.ts --bail 1"` | holds: 3 of 3 red |
| The daemon's gate hands its limit the lines and ends the limit with the command | `trail/phases/phase-5.md`, *Seen red* | `agentic mutate apps/desktop/src/daemon/daemon-gate.ts` with both breaks; `--tests "<scratch>/suite.sh test/chain-gate.test.ts -t S12.of.#2224 --bail 1"` | holds: 2 of 2 red, each with the second run's gate stopped |
| The pane's gate hands its limit the lines | `trail/phases/phase-5.md`, *Seen red*, the break made by hand | `agentic mutate apps/desktop/src/daemon/chain-command-stages.ts`, `folder.waits` in place of which an empty text is read; `--tests "<scratch>/suite.sh test/chain-command-gate-waits.test.ts --bail 1"` | holds: red, with the gate stopped at its limit |
| The launcher takes the variable out of its environment and tells its wait | `trail/phases/phase-5.md`, *Seen red* | `agentic mutate apps/desktop/scripts/test-in-electron.mjs` with both breaks; `--tests "<scratch>/suite.sh test/suite-turn.test.ts -t S16.of.#2224 --bail 1"` | holds: 2 of 2 red, each on its own read |
| A pipe in place of the waits' file holds no read | `trail/rounds/round-5.md`, the close of finding 3 | `agentic mutate apps/desktop/src/daemon/repository-file.ts`, `O_NONBLOCK` taken out; `--tests "<scratch>/suite.sh test/repository-file.test.ts test/gate-folder.test.ts --bail 1"` | holds: red at the case of a pipe nobody writes to |
| A gate whose command is the suite's launcher waits past its limit and passes, on the tree that holds the merged base | `trail/phases/phase-5.md`, *The runs*, the real path | at `82a0f992d`, `<scratch>/suite.sh test/chain-command-gate-waits.test.ts` | holds: 1 passed, in 11.4 s |
| The variable reaches the launcher through the command this repository's gate runs | `docs/testing.md`, "Inside a gate that Owlery runs it also tells the gate how long it waited" | `OWLERY_GATE_WAITS=<scratch>/waits pnpm --config.verify-deps-before-run=false --filter @owlery/desktop run test test/gate-limit.test.ts` | holds: the launcher wrote its line there, and 6 cases passed |
| The merge of the base drops nothing of either side | `trail/rounds/round-7.md`, *Confirmations* | `git merge-tree --write-tree d9bd1fef1 3b45e66fd`, compared with the tree of `82a0f992d` | holds: both are `d11485cb8`, and `git show --remerge-diff 82a0f992d` names no path |

*Removes* of `frame/design.md` holds no row of phase 5, and the changelog's section on it names no removal.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| "The limit of Owlery's own gate does not count the time its command waited for the machine, and a case holds it." | `apps/desktop/src/daemon/gate-limit.ts`, its calls in `daemon-gate.ts` and `chain-command-stages.ts`, `apps/desktop/scripts/suite-gate-wait.mjs`; the cases of S12 in `chain-gate.test.ts` and `chain-command-gate-waits.test.ts` | holds, for the daemon's gate and for a pane's, with a case for each |
| "A set of breaks takes the machine's turn once, with a bound on how long it holds it." | the whole diff; `frame/questions.md` Q1, which is open; `docs/roadmap.md` *How a finding becomes an issue*, the rule on a pull request that closes an issue | not in this part, and no record says that it is met or dropped. The item stays open with the issue, which this part does not close, until the owner answers Q1, so it is no reason to withhold |
| The release note | `changelog.md`, the section on phase 5, read against HEAD and the issue | holds: no sentence is contradicted |
| The documents the diff changes | `docs/architecture.md` and `docs/testing.md`, both editions, and the comments of the changed modules, read against the code | holds. One sentence said that a gate stopped while it waited had run nothing, where this repository's gate runs its other checks before the suite waits; `d9bd1fef1` mends it in each place |

## Notes

No note.

```aicd
target: 305bdbb4ded25167b70d14894e73e7b3e41ae5ad against 3be446e8ee7124181d544bbf73133ddf621df424
Verdict: cleared
```

```aicd
target: ce27860e20b030558a690099cece8a8e479d44f8 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: no broad run at HEAD: the newest run of `trail/gate.md` is of 2e5cb0823, and 42a9c04c4 after it touches `apps/desktop/src/daemon/chain-command-stages.ts`; and two cases of `apps/desktop/test/chain-handover-cut.test.ts` act before their state: the kill of the group's leader at line 477 and the one at line 518 stand on the second shell of the stand-in `cutBuild`, which line 213 starts after the `echo set` that the case waits for, so with that shell started late both cases failed, at lines 485 and 528, and the claim of `trail/rounds/round-2.md:109` and `trail/rounds/round-3.md:47` does not hold for them
```

```aicd
target: ada99b6d2bf753ecd26608b8e0afea67d618b907 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: cleared
```

```aicd
target: 17516609610f365f112c8427d9201799716d2c35 against 3b45e66fd376aa58e48fbae4a3f5c2327e7a0008
Verdict: cleared
```
