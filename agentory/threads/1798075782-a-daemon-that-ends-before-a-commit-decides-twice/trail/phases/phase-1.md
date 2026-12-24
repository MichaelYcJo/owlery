# Phase 1: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

## What this phase found

**What phase 2 builds on (H3).** `apps/desktop/src/daemon/judgment-left.ts` gives `closingLeft`, the settlement or the weighing a record's text holds, and `stepLeft`, the filing step. The act that records a judgment moved out of `apps/desktop/src/daemon/daemon-chain-run.ts` into `apps/desktop/src/daemon/record-judgment.ts`, as `recordJudgment` and `recordSettlement`, which is what makes the room under the file's bound. A write of `judgment-records.ts#JudgmentWrite` that carries `found`, the id of a block the record holds, is not written, and no failure takes it back. A ruling that is found is therefore a `rulingRecord` whose one write carries `found`, handed to `recordJudgment` with no change there. `record-judgment.ts#closingFound` is the read of the worktree's record beside it, and a ruling's read stands best in the same place.

**A gap of the frame, filled.** `frame/plan.md` *Alternatives considered* matches a settlement or a weighing by its sentence alone, and that sentence can also stand in a block a person wrote or rewrote by hand, which the spawn asked to be told apart. `closingLeft` therefore also asks that the `by:` line names the orchestrator or Owlery, that each finding holds grounds, that a `heavy:` line stands where a finding is deferred and only there, and, for a settlement, that each value is one this settlement could give the finding: `follow-up` for each open `should` and for no other, and otherwise one of the values `settlementOffers` gives after that round. The grounds of the last part are that a found value closes a finding in the round's record, so a value the judgment does not offer would close a `must` to a follow-up issue. A block that fails one of them stays in the record, and the judgment is asked. The round and the inspector read the result in `apps/desktop/test/judgment-left.test.ts` and in the S9 case of `apps/desktop/test/chain-judgment-cut.test.ts`.

**What no text tells apart.** A person who rewrote a settlement's `fix` to `reject` or back by hand, or a weighing's `fix` to `follow-up` or back, leaves a block that reads as the daemon's own, and it is taken as it then stands. The docstring of `closingLeft` says so.

**Choices taken from the rows `left to the build`:**

- What left `daemon-chain-run.ts`: the two acts above.
- How the cases make a cut: a `commit-msg` hook copies the work item's directory while git holds the judgment's commit, then refuses. The daemon is closed and the copy is put back, so the tree is the one the daemon had written when it asked for the commit. S4 then takes the step out and puts the round's record back. S10 ends a process, `apps/desktop/test/cut-judgment-daemon.ts`, in the same hook. The layer is `daemon`, since the subject is what a second daemon does.
- What the chain says while it commits a judgment it found: nothing of its own.
- The comments that said a cut settlement or weighing is asked again: `Standing.settlements` and `Standing.weighings` of `apps/desktop/src/daemon/chain/step.ts`, and the two comments beside them in `apps/desktop/src/daemon/chain/standing.ts`. The comments that say so of a ruling are phase 2's: `inspectionBefore` of `chain/step.ts`, `rulingRecord` of `judgment-records.ts`, and `runRuling` and `runInspection` of `daemon-chain-run.ts`.

**The filing step is looked for at each settlement and weighing, asked again or not.** So a settlement that is asked again over a block a person rewrote writes no second step where the record holds the step for the same findings, as `frame/design.md` *Scope* item 2 states.

**The close blocks of a found judgment carry the grounds as the decision's `grounds:` line holds them**, which `settlementGrounds` cuts to a share where the line would pass the record's bound. A close block written in the run that asked carries them whole.

**The cases seen red against the code before the change**, each of the eight of `chain-judgment-cut.test.ts`, S10 among them:

```
agentic red --from c051634dd --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts'" apps/desktop/src/daemon/daemon-chain-run.ts apps/desktop/src/daemon/judgment-records.ts
agentic red: red (exit 1 with the paths as c051634dd holds them, exit 0 at HEAD c291192e6; 0 of 2 paths did not stand at c051634dd, and 0 files of HEAD's were taken out; 48.1s)
```

**Mutants of `judgment-left.ts`**, one for each condition of `closingLeft`, `wrote` and `stepLeft` and one for each choice of the last match. `<pairs>` stands for the `--replace` pairs, here and below:

```
agentic mutate apps/desktop/src/daemon/judgment-left.ts <pairs> --tests "node scripts/test-in-electron.mjs test/judgment-left.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (19.2s)
```

**Mutants of `record-judgment.ts`**: a found block written again, a found block taken back, a block written not taken back, the closes named from the written blocks alone, the decision's id not handed on, and the record's text not handed on:

```
agentic mutate apps/desktop/src/daemon/record-judgment.ts <pairs> --tests "node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (94.8s)
```

**The seams in `daemon-chain-run.ts`**: the call of `recordSettlement` for a found settlement in `runSettlement`, the one for a found weighing in `runWeighing`, and the values `runSettlement` hands `closingFound`:

```
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts <pairs> --tests "node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (61.0s)
```

**The marks `closingRecord` puts on a found decision and a found step**:

```
agentic mutate apps/desktop/src/daemon/judgment-records.ts <pairs> --tests "node scripts/test-in-electron.mjs test/judgment-records.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.2s)
```

**S10 leaves no process where it fails.** With the case made to throw while the hook held the commit, neither the daemon's process nor the hook ran after the run.
