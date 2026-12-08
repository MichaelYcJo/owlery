# Closing memo: 1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's suite as a whole: the builder ran each of the 40 files it changed or added alone, and the 7 files that read `scripts/suite-reads.mjs`'s maps. It did not run the 346 files `tests-reading.mjs` lists for the change of `scripts/suite-reads.mjs`, which reaches every test file through `own-repository.ts`. | The orchestrator, at the broad gate, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* places that run. |
| The broad gate (`node scripts/gate.mjs`) at the phase's head. | The orchestrator, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* places it. |
| Whether `gate.test.ts`, `accounts.test.ts` and `claude-accounts.test.ts`, whose After ran above their Before (`trail/phases/phase-1.md` H2), are as fast as before at a matching load. Each pair of runs stood at loads 3 to 4 apart, and no second run was taken. | Phase 2's Before runs of the same files, which R8 reads, or the orchestrator. |

## Not done

- The 35 files of G7 this phase did not change keep G9's sort as it stands. The phase did not read each of their cases' bodies again. None of them holds a row G9 sorts `function now`, and phase 2 reads each kept case's body for its waits (Scope item 4).
- The `check:` lines of `docs/architecture.md`, `docs/iadd.md` and `docs/product.md` that name a file whose cases moved still name the old file. The crafter writes no policy document. The hand-back of phase 1 lists each line with the file it would add.
