# Phase 2: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

## What this phase found

**The ruling's search stands in a module of its own, which departs from `frame/design.md` *Scope* item 1 and H3.** `apps/desktop/src/daemon/chain/inspector-ruling.ts` writes the opening H1 states (`rulingGrounds`) and reads it back (`holdsRuling`). `frame/design.md` gives that reading to `apps/desktop/src/daemon/judgment-left.ts`. The standing (`apps/desktop/src/daemon/chain/standing.ts`) reads the ruling too, and `judgment-left.ts` imports `apps/desktop/src/daemon/daemon-chain-stage.ts`, the run of a stage, which a read of the records has no use for. The opening is written and read in one file, as `apps/desktop/src/daemon/chain/carried.ts` does for a carried question. The logic cases stand in `apps/desktop/test/judgment-left.test.ts`, where H2 has them.

**`holdsRuling` answers whether, and gives no id.** The commit of a found ruling writes no block, so nothing reads which block it is, and `frame/plan.md`'s "The newest match counts" has nothing to choose between. The found ruling is a `rulingRecord` of no rulings, which gives the commit alone. `JudgmentWrite.found`, which phase 1 named for this, is not used for it.

**What an earlier build left (S9).** A ruling whose grounds name no run and that no commit carries is asked again, and the earlier block stays beside the new one. Where the ruling's own commit carries it, the question reads as ruled on by that commit's subject, and nobody is asked. Where a commit of something else carried it, it is asked again, as before this work. `apps/desktop/test/chain-judgment-cut.test.ts` holds the first two.

**A ruling a person rewrote by hand is taken as it then stands**, as long as its `by:` line and the opening of its grounds stand. No value of it is checked, because a ruling names no finding and closes none. `changelog.md` *What this does not cover* says so in plain words, with phase 1's limit on a settlement and a weighing.

**Two sentences of `## Rule changes` read wider or narrower than the code**, and stand in both editions as `frame/design.md` gives them. The grounds of a ruling do not open with the number itself but with `On the inspector's question of run <N>: `. A rewrite by hand is asked again only where the block no longer reads as the daemon writes one, and "as after a rewrite by hand" can be read as every rewrite. Both are for the orchestrator to keep or to amend.

**Comments that said a cut ruling is asked again**, now corrected: `inspectionBefore` and `Standing.unruled` of `apps/desktop/src/daemon/chain/step.ts`, `standingOf` of `apps/desktop/src/daemon/chain/standing.ts`, `rulingRecord` of `apps/desktop/src/daemon/judgment-records.ts`, and `runRuling` and `runInspection` of `apps/desktop/src/daemon/daemon-chain-run.ts`.

**The four ruling cases seen red against the code before the change**, each at its own assertion, a second ruling beside the first. The eight of phase 1 pass there, and `chain-judgment-cut.test.ts` loads no module of this phase:

```
agentic red --from 87c44a899 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts'" <the six changed paths under apps/desktop/src>
agentic red: red (exit 1 with the paths as 87c44a899 holds them, exit 0 at HEAD daaec969a; 1 of 6 paths did not stand at 87c44a899, and 1 files of HEAD's were taken out; 185.2s): a file HEAD holds under the paths did not stand at 87c44a899, so a case that loads one fails at its import whatever the change did; read the failing line above
```

**Mutants.** `<pairs>` stands for the `--replace` pairs. Of `inspector-ruling.ts`: the maker not read, the opening found anywhere in the grounds, the run not read, the decisions alone and the steps alone. Of `daemon-chain-run.ts`: a found ruling never committed, the run not handed on, and another run looked for. Of `standing.ts`: the head's record not read, the worktree's copy read in its place, and run 1 read whatever the run. Of `judgment-records.ts`: the opening left out of a step, of a carried question's decision and of a decision:

```
agentic mutate apps/desktop/src/daemon/chain/inspector-ruling.ts <pairs> --tests "node scripts/test-in-electron.mjs test/judgment-left.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (7.8s)
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts <pairs> --tests "node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts --bail=1 -t ruling" --cwd apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (139.2s)
agentic mutate apps/desktop/src/daemon/chain/standing.ts <pairs> --tests "node scripts/test-in-electron.mjs test/chain-standing.test.ts --bail=1 -t #1807" --cwd apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (14.5s)
agentic mutate apps/desktop/src/daemon/judgment-records.ts <pairs> --tests "node scripts/test-in-electron.mjs test/judgment-records.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.8s)
```

**One case failed once in the wide run and passed alone.** In a run of 104 test files, `apps/desktop/test/chain-gate-closed.test.ts` "is entered once, as the next daemon entered it, where the closing one waited for the command's end (H4 of #141)" read no stage at its line 72. The case waits there for a file the gate's command writes, and then reads the stage from what the client was sent, which can come later. This phase changes neither that file nor the gate's run. Why the stage was late was not measured.
