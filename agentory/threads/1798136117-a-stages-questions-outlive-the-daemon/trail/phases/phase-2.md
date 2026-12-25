# Phase 2: 1798136117-a-stages-questions-outlive-the-daemon

## What this phase found

**Departures from the frame, each a place and no rule:**

- **Q19's case stands in `apps/desktop/test/chain-command-ruling.test.ts`**, a file the frame does not name. `chain-command-stages.test.ts` holds 996 lines, and `scripts/file-sizes.mjs` stops a file at 1000. Phase 3's Q12, which the frame gives to a chain command's test file, meets the same limit there.
- **`apps/desktop/test/chain-turn.test.ts`, `judgment-records.test.ts` and `stages-before-build.test.ts` gained cases**, since the act of the step, the opening of a ruling's grounds and the commit of what a judgment of the route owes are decided in the units those files hold.

**What the rows `left to the build` of `frame/plan.md` *Alternatives considered* took:**

- The order learns which questions lack a ruling from a value of the standing, `chain/step.ts#Standing.unruledQuestions`, which `chain/standing.ts` reads from the record at the head whichever copy the rest is read from (H6). The step is `{ is: "ruling", at, asks }`, and `chain/skeletons.ts` passes it through as it passes `parked` and `route`.
- Q17's sentence is "The orchestrator's ruling on a stage's question is owed after the cleared commit ...", and Q19's is `chain-command-stages.ts#RULING_IN_A_PANE`.
- The cut of `daemon-chain-run.ts`, which held 987 lines: the ruling's run left it for `daemon-ruling.ts`, with the step's own act beside it (`runOwedRuling`). The file holds 955 lines.

**Gaps of the frame, filled. The round reads each:**

- **Some of a stage's rulings stand in the worktree and the rest do not (Q6).** The chain commits those that stand first, with no session, and asks for the rest at the next turn, in a commit of their own. The other reading, one commit for both, would hold written rulings uncommitted through a whole session. Judged against Q6, "commits the rulings that stand, asks only for a question whose ruling the worktree's record lacks".
- **What a judgment of the route owes the record is committed before the ruling runs, and waits where it waited before.** `stages-before-build.ts#commitRouteOwes` does nothing at the steps `parked` and `route`, and the ruling now stands in front of both. It reads the step the records owe after the ruling, so a batch the head lacks is not put off behind a ruling and none is written that a judgment still owed would rewrite. Judged against `docs/architecture.md` *Code runs the order, the orchestrator judges*, which has what the judgment owes committed before a later stage starts.

**What phase 3 needs:**

- `daemon-ruling.ts#runRuling` takes the asks with an optional `id`, and a ruling on an ask with none opens its grounds as before. The calls in `daemon-chain-run.ts` that follow a stage give no id. They, and `daemon-merge-pass.ts#MergePassUses.ruling`, go once the stage's commit holds the block, since the step then rules at the next turn.
- The ruling is a turn of its own, so a bring-up of the base at a head that owes it takes no base in that turn, as at any first step but `cleared`.
- `chain-stage-questions.test.ts#asks` commits a question by hand. A case of a stage that writes its own does not need it.
- Q17's case needs a verdict that clears the question's commit, which the daemon's chain never writes. It writes one with `chain-roles.ts#commitVerdict`.

**R3 and R4 were searched again by their own commands at the phase's commit.** Each statement they list as rewritten is rewritten, and they print no statement the frame does not list.

**Each new case was seen red with the change taken out.** Each run is from the repository's top, `<suite>` being `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs`. The order without its first item turns 12 cases red in six files, every case of `chain-stage-questions.test.ts` and the new case of each other file among them:

```
agentic mutate apps/desktop/src/daemon/chain/step.ts --replace 'if (asked !== undefined) return' 'if (asked !== undefined && asked.id < 0) return' --timeout 1700 --tests "<suite> test/chain-stage-questions.test.ts test/chain-command-ruling.test.ts test/inspection-state.test.ts test/chain.test.ts test/chain-skeletons.test.ts test/stages-before-build.test.ts"
red: the cases failed against the mutation (exit 1) (201.2s)
```

The parts of the change, one mutation or more for each:

```
agentic mutate apps/desktop/src/daemon/chain/step.ts --replace ... --tests "<suite> --bail 1 test/chain.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (17.3s)
agentic mutate apps/desktop/src/daemon/chain/skeletons.ts --replace ... --tests "<suite> --bail 1 test/chain-skeletons.test.ts"
red: the cases failed against the mutation (exit 1) (11.3s)
agentic mutate apps/desktop/src/daemon/judgment-records.ts --replace ... --tests "<suite> --bail 1 test/judgment-records.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (24.5s)
agentic mutate apps/desktop/src/daemon/chain/standing.ts --replace ... --tests "<suite> --bail 1 test/inspection-state.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (107.7s)
agentic mutate apps/desktop/src/daemon/inspection-state.ts --replace ... --tests "<suite> --bail 1 test/inspection-state.test.ts"
red: the cases failed against the mutation (exit 1) (68.2s)
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --replace ... --tests "<suite> --bail 1 test/chain-command-ruling.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.5s)
agentic mutate apps/desktop/src/daemon/daemon-ruling.ts --replace ... --tests "<suite> --bail 1 test/chain-stage-questions.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (1274.9s)
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --replace ... --tests "<suite> --bail 1 test/chain-stage-questions.test.ts"
red: the cases failed against the mutation (exit 1) (81.7s)
agentic mutate apps/desktop/src/daemon/chain/standing.ts --replace ... --tests "<suite> --bail 1 test/chain-stage-questions.test.ts -t Q17"
red: the cases failed against the mutation (exit 1) (46.5s)
agentic mutate apps/desktop/src/daemon/stages-before-build.ts --replace ... --tests "<suite> --bail 1 test/stages-before-build.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (91.1s)
agentic mutate apps/desktop/src/daemon/chain-turn.ts --replace ... --tests "<suite> --bail 1 test/chain-turn.test.ts"
red: the cases failed against the mutation (exit 1) (3.6s)
```

A first form of the case on what a judgment of the route owes let one mutant of `commitRouteOwes` survive. The case was rewritten, and the run above is of its new form.

**The suite's runs, each in `apps/desktop`, exit 0.** `tests-reading.mjs` prints 357 test files for this phase's paths. The phase ran every file of the layer `logic` among them, and of the layers `process` and `daemon` each whose name holds the chain, a stage, a merge, a cut, a judgment, a ruling, an inspection or a decision (118 files, 1687 cases), the six files of the phase's *Verified by* cell among them. `test/chain-stage-questions.test.ts`, `test/chain-command-ruling.test.ts`, `test/inspection-state.test.ts` and `test/stages-before-build.test.ts` ran once more under `OWLERY_TEST_SLOW=1`. The rest is the broad gate's, as a row of `gaps.md` says.
