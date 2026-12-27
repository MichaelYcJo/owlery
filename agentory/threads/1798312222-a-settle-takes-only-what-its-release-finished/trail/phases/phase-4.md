# Phase 4: 1798312222-a-settle-takes-only-what-its-release-finished

## What this phase found

### Departures and gaps filled

- **The count travels as a read beside the standing, and `Standing` gained no field, the row `left to the build`.** `apps/desktop/src/daemon/chain/part-bounds.ts` gives the bounds of a part from the base's commit the standing names, and `apps/desktop/src/daemon/merged-rounds.ts#earlierRound` and `#earlierUndecided` read what that commit holds. So only the steps that compare a round or a verdict with a ceiling ask git for it, and the window's reads of a standing cost what they did. Judged against H5, which keeps the count inside the daemon.
- **Both ceilings are numbers of the whole record.** H5 says it of the rounds. The ceiling of rulings is given the same way, the earlier part's `undecided` verdicts plus the ceiling, so `apps/desktop/src/daemon/chain/step.ts#inspectionBefore` counts as it did.
- **A read that git fails on stops the step with git's words, a gap of the frame.** H5 gives 0 where the base's commit does not read. `apps/desktop/src/daemon/chain/standing.ts#standingOf` names no commit there (`baseHead` null), and that gives 0. Where the commit reads and git then fails on its tree or on a record of it, 0 would settle a later part's round for a ceiling it has not reached, so the reader throws, as the standing's own reads do.
- **The fix pass's prompt names a finding at a chain's second finding where only an earlier part was settled, a gap of the frame.** `apps/desktop/src/daemon/build-stages.ts#fixPassStage` left the finding out once any settlement stood, because the rounds then no longer fix every finding. Under S17 an earlier part's settlement does not do that to a later part, so the prompt has to name it again. The crafter's session and a pane's session read the prompt.
- **The comment on the ceiling in `apps/desktop/src/daemon/daemon-gate.ts` is rewritten, where R3 has it stand.** It said that the ceiling is the option's number, and it is the part's round now. One line of the comment on the chain's run in `apps/desktop/src/daemon/daemon-chain-run.ts`, which R3 also has stand, said "after each later round once a settlement stands", and says it of the part now.
- **The base is read at `Standing.baseHead`, and the closes of an earlier part at the commit the branch last shared with the base.** H5 names the first. The two differ where the base gained rounds of the work item after the branch was cut, which takes two parts of one work item under review at once.
- **`apps/desktop/test/shipped-release.ts` no longer exports a type no other file reads**, phase 1's, which `apps/desktop/scripts/case-candidates.mjs` names. It names nothing else of the work item's cases.

### What each step decides by

| The value | The step that acts on it | What the step after it reads |
|---|---|---|
| The part's ceiling of rounds and the earlier part's last round | `daemon-chain-run.ts`, before the fix pass, and with the same reading in the settlement it starts | the fix pass reads the earlier part's last round again, of the same `baseHead` and records, for the note on a second finding |
| The part's ceiling of rounds | `daemon-chain-run.ts`, before a check | `failed-gate.ts#afterFailure`, handed that number after the check ended |
| The part's ceiling of rounds | `chain-command-stages.ts`, at `owed` | `fix-pass` reads it again by the same function, at its own call |
| The part's ceiling of rulings | `daemon-chain-run.ts`, before an inspection or a ruling | the ruling, handed the answer |

### The runs

This is the plan's last phase, so its run holds the files it changed and those that read the units it changed. The listing of `apps/desktop/scripts/tests-reading.mjs` for its paths names nearly every file of the suite, and the rest of it is row 4 of `gaps.md`, judged against the plugin's `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*. The files were found by a search of `apps/desktop/test` for each unit changed, and for the counts of git's processes in the chain command and the chain's start.

They ran in one command at `efe25a5d9`, `node scripts/test-in-electron.mjs` with `TMPDIR` unset, 40 files and 815 cases, and passed: `build-stages`, `chain-failed-gate`, `chain-inspection`, `chain-judgments`, `chain-settlement`, `chain-turn`, `chain`, `merged-rounds`, `settle`, `release-settle-judgment-git`, `daemon-release-settle-judgment`, `chain-command`, `chain-command-stages`, `chain-command-ruling`, `chain-command-comments`, `chain-command-drops`, `chain-command-memo`, `chain-command-workflows`, `chain-gate`, `chain-gate-failures`, `chain-standing`, `chain-start`, `chain-judgment-cut`, `judgment-left`, `chain-finding-chains`, `chain-prompts`, `chain-pull-request`, `chain-orchestrator`, `chain-memo`, `gate-stage`, `stage-records`, `pr-check-merged-parts`, `commit-reads`, `role-bundle-texts`, `role-bundle-review`, `role-bundle-frame`, `workflow`, `citations`, `file-sizes`, `layers`, each `apps/desktop/test/<name>.test.ts`. The two of the promise of #2010's second *Done when* item are the case of `merged-rounds.test.ts` that opens "stops a later part's fix passes at the ceiling its own rounds reach", which runs the chain command on a history of two parts, and the case of `chain-judgments.test.ts` that opens "counts the rounds of a later part alone toward its ceiling", which runs the daemon.

`pnpm run typecheck` in `apps/desktop` and `node scripts/documents-check.mjs`, the command of `Fast checks`, passed at the same commit.

### The cases shown able to fail

Each new case was seen to fail on a break of the unit it holds. Each command ran in `apps/desktop`, with `TMPDIR` unset.

Which settlements stand before a round, the gate that asks it and the daemon's act that hands it the earlier part's last round:

```
agentic mutate src/daemon/chain/part-bounds.ts --replace 'each.round > earlier && ' '' --replace ' && each.round < round' '' --tests "node scripts/test-in-electron.mjs test/chain-settlement.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.4s)
```

```
agentic mutate src/daemon/chain/step.ts --replace 'settledBefore(frame?.settlements ?? [], round, run.earlier)' 'settledBefore(frame?.settlements ?? [], round, 0)' --replace ' || settledBefore(frame?.settlements ?? [], round, run.earlier)' '' --tests "node scripts/test-in-electron.mjs test/chain-settlement.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.7s)
```

```
agentic mutate src/daemon/chain-turn.ts --replace 'earlier: run.earlier' 'earlier: 0' --tests "node scripts/test-in-electron.mjs test/chain-turn.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
red: the cases failed against the mutation (exit 1) (6.9s)
```

The round at the ceiling, in the gate and in the stop of a failed check, which `chain/failed-gate.ts` names as it is given:

```
agentic mutate src/daemon/chain/step.ts --replace '(round >= ceiling || frame' '(round > ceiling || frame' --tests "node scripts/test-in-electron.mjs test/chain-settlement.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
red: the cases failed against the mutation (exit 1) (10.8s)
```

```
agentic mutate src/daemon/chain/failed-gate.ts --replace 'run.round >= run.ceiling' 'run.round > run.ceiling' --replace 'round: run.round, ceiling: run.ceiling }' 'round: run.round, ceiling: 6 }' --tests "node scripts/test-in-electron.mjs test/chain-failed-gate.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.6s)
```

The second break of the first command of this section survived the case as it first stood, which then gained the settlement of the round itself.

The sums of the two ceilings, and what the base holds: a base that names no commit, a record of another target, the last round and not the first, and a verdict of another target or another word:

```
agentic mutate src/daemon/chain/part-bounds.ts --replace 'ceiling: earlier + ceiling' 'ceiling' --replace '(await earlierUndecided(worktree, standing)) + ceiling' 'ceiling' --tests "node scripts/test-in-electron.mjs test/merged-rounds.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (511.8s)
```

```
agentic mutate src/daemon/merged-rounds.ts --replace 'baseHead === null || rounds.length === 0' 'rounds.length === 0' --replace '.target?.commit === target.commit) return round' '.target !== undefined) return round' --replace 'rounds.toReversed()' 'rounds' --replace 'baseHead === null || !verdicts' '!verdicts' --replace 'held[at]?.target !== target || ' '' --replace ' || held[at].is !== is' '' --tests "node scripts/test-in-electron.mjs test/merged-rounds.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (629.4s)
```

The chain command's stop, the step it prints and its refusal, and the fix pass's note on a second finding:

```
agentic mutate src/daemon/chain-command-stages.ts --replace 'gateBefore(step, [], ceiling,' 'gateBefore(step, [], ROUNDS_CEILING,' --replace 'ceiling: bounds.ceiling, open' 'ceiling: ROUNDS_CEILING, open' --replace 'ceilingRefusesSays(step.round, bounds.ceiling)' 'ceilingRefusesSays(step.round, ROUNDS_CEILING)' --tests "node scripts/test-in-electron.mjs test/merged-rounds.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (585.2s)
```

```
agentic mutate src/daemon/build-stages.ts --replace 'await earlierRound(place.worktree, standing)' '0' --tests "node scripts/test-in-electron.mjs test/build-stages.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
red: the cases failed against the mutation (exit 1) (17.9s)
```

The daemon's run. The first break gives the bounds the run had before the phase, the others leave out the earlier part before the act, before the settlement's reason and before a check. The last command gives the inspection the ceiling it had:

```
agentic mutate src/daemon/daemon-chain-run.ts --replace 'return roundBounds(worktree, standing, this.options.roundsCeiling ?? ROUNDS_CEILING);' 'return Promise.resolve({ earlier: 0, ceiling: this.options.roundsCeiling ?? ROUNDS_CEILING });' --replace 'earlier: bounds.earlier }' 'earlier: 0 }' --replace 'settledBefore(standing.settlements, step.round, earlier)' 'settledBefore(standing.settlements, step.round, 0)' --replace '{ skeleton, ceiling });' '{ skeleton, ceiling: this.options.roundsCeiling ?? ROUNDS_CEILING });' --tests "node scripts/test-in-electron.mjs test/chain-judgments.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (73.3s)
```

```
agentic mutate src/daemon/daemon-chain-run.ts --replace 'await rulingsCeiling(item.worktree, standing, this.options.undecidedCeiling ?? UNDECIDED_CEILING)' 'this.options.undecidedCeiling ?? UNDECIDED_CEILING' --tests "node scripts/test-in-electron.mjs test/chain-inspection.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
red: the cases failed against the mutation (exit 1) (57.5s)
```

### The account of the search

The facts the work item's commits changed are the bound of a release, what keeps a directory at a settle, the count of the ceilings and the openings of a memo's open row. They were searched for by the commands of R1 to R4 of `frame/design.md`, run again at the phase's code, and these two, for a settlement that ends the rounds and for a work item in parts:

```
git grep -n -E "second finding|settlement stands|later round" -- apps/desktop/src apps/desktop/role-bundle docs
git grep -n -E "merged in (parts|more than one)|나눠 머지" -- docs apps/desktop/src apps/desktop/role-bundle CLAUDE.md
```

- `apps/desktop/src/daemon/chain/settlement.ts`, "a settlement stands after an earlier round", twice in a comment and once in the prompt: true of a later part too, since the caller says so of the part's own settlements alone.
- `apps/desktop/src/daemon/merged-of-branch.ts` and `docs/architecture.md`, the rule on the pull request a chain opens, with "a work merged in parts": which pull request is the work item's, and no count.
- `apps/desktop/src/daemon/chain/finding-chains.ts`, and `docs/architecture.md`, the rule on a chain's third finding, on a chain's second finding: chains run across the parts (S19).
- `docs/roadmap.md`, the row of a past release: what it shipped.
- `apps/desktop/src/daemon/chain/step.ts`, the head comment, and `apps/desktop/role-bundle/skills/inspection/SKILL.md`, "round 2 or a later round below the ceiling": the judgment of convergence, which is still asked from round 2 of the record.
- `apps/desktop/src/daemon/round-record.ts`, `apps/desktop/src/daemon/chain/judgments.ts`, `docs/aicd.md`, `docs/product.md`, `docs/testing.md` and `apps/desktop/role-bundle/docs/forms/the-round-record.md`: the words alone, on another subject.

Each other line the searches printed is one that `frame/design.md` has stand or that this work item wrote. Three sentences that no row names said the old fact of a settlement and are rewritten, a gap of the frame: the rule of `docs/architecture.md` that opens "The daemon runs a work item's review rounds", with the Korean edition's, on when the daemon reads the chains of findings; `apps/desktop/role-bundle/agents/orchestrator.md`, the paragraph that opens "A round's open findings are settled"; and the comment on the fix pass's prompt in `apps/desktop/src/daemon/chain/prompts.ts`.

Cases that drive another program:

- `apps/desktop/test/chain-judgments.test.ts` "counts the rounds of a later part alone toward its ceiling": the reads of the chain's stages, of the prompts the roles were given and of the chain's sentence stand on the daemon having stopped the chain at the failed check, shown reached by `c.chain(a.id, "stopped")`, which waits under the harness's own bound
- `apps/desktop/test/chain-inspection.test.ts` "rules on the first two undecided verdicts of a later part": the reads of the prompts stand on the daemon having brought the chain to rest, shown reached by `c.chain(a.id, "rested")`, under the same bound
- none in `apps/desktop/test/merged-rounds.test.ts`, `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/later-part.ts`: git and the chain command's functions, each run to its end; `apps/desktop/test/chain.test.ts`, `apps/desktop/test/chain-turn.test.ts`, `apps/desktop/test/chain-settlement.test.ts`, `apps/desktop/test/chain-failed-gate.test.ts`: values; `apps/desktop/test/shipped-release.ts`: a type
