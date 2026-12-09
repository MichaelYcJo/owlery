# Phase 2: 1796777355-the-daemons-decisions-on-the-chains-turn-are-tested-through-a-running-daemon

## What this phase found

The phase's base is `204f203a`, phase 1's last commit, and the build is `4f7850c3` (executed: `git log --oneline 204f203a..HEAD` before this record's commit, and `git merge-base --is-ancestor 4f7850c3 HEAD` exits 0). `daemon.ts`, `chain-start.test.ts`, `chain-workflow.test.ts` and `chain-pull-request.test.ts` change by no line (executed: `git diff --stat 204f203a HEAD` over them prints nothing). The hunks of `daemon-chain-run.ts` touch its imports, `runFrame` with its docstring, and the private `framesBeside`, which goes, and no name H4 keeps (executed: the hunk headers of `git diff 204f203a HEAD -- apps/desktop/src/daemon/daemon-chain-run.ts`).

### The frame judged before the build

The frame holds for the build, with one departure. It was judged against `skills/implement/SKILL.md` *The frame is judged before it is built to* (AgenticSeal 0.52.0).

- **Departure: the row G5 sorts `moved` stays `kept`.** G5 moves `chain-start.test.ts` "reads round 1 against the commit the branch was cut at where the round" to `chain.test.ts`'s case of `roundBase`. G3's O7 mutant gives `chainBase` the stored base branch as the name, with no `roundBase`. It ran at `204f203a` through `agentic mutate` with `--bail=1`, over `chain-start.test.ts`, `chain-pull-request.test.ts`, `chain-workflow.test.ts`, `chain-frame.test.ts` and `chain.test.ts` (executed):
  - With every case of those files, it was red. "where the round" failed, at its wait for the chain to rest.
  - With that one case left out by `-t ^(?!.*round.block.s.target.line)`, it survived, and 124 cases passed.

  `chain.test.ts` calls `roundBase` directly, and no case of those files reads `chainBase` handing its name to `roundBase`. Moving the case would leave a wiring the base read with no reader at the commit, which H3 sends back to a daemon case. So the case stays, with what it asserts unchanged. `frame/design.md` *Data & interfaces* gives this record's H1 standing over G5.
- **The store's work items are a read the choice calls, not a value `runFrame` hands it.** `framesBeside` at the base read the store only where the work item has a base branch. `workItemsBeside` takes the store's read as a function and calls it after that check, so a work item with no base branch still takes no read of the store.

### Choices taken from `left to the build` rows

- *Whether `ChainRunSubject.framesBeside` stays as a method that hands the reads to the choice, or `runFrame` calls the choice itself*: `runFrame` calls `stages-before-build.ts#workItemsBeside` itself, and the private method goes. No other module read it (G9).
- *The names, the arguments and the shape of the values*: the choice is named `workItemsBeside`. It takes the work item and its repository's folder as values. It takes the store's work items, `decision-record.ts#workItemDirectory` and `commit-reads.ts#fileAt` as functions. It gives `Beside[]`, which `frameStage`'s `others` now names as its type.
- *Whether a case H1 sorts `cut` keeps its title*: no row is cut, so no choice was taken.
- *Each further place outside the policy root that cites a unit a phase moves*: `node apps/desktop/scripts/citations.mjs` from the repository's top printed "Each citation of a unit names a file that declares it." and exited 0 at `4f7850c3` (executed). `git grep -n "framesBeside"` over `apps` and `docs` prints nothing at `4f7850c3` (executed).

### H1, the sort of phase 2's rows

Every row is `kept`. Each body was read against the split, and each holds a read through git, a commit, a store an older build wrote or a call of gh beyond the decision. The phase changed no case's body: `chain-frame.test.ts` changed its header comment alone (executed: `git diff 204f203a HEAD -- apps/desktop/test/chain-frame.test.ts`), and the other three files changed by no line.

#### `apps/desktop/test/chain-workflow.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "writes where nobody chose a route" | kept | `chain-workflow.test.ts` (`daemon`) | `apps/desktop/src/daemon/stages-before-build.ts#declaredDirectory` | The skeleton read from the records root's `config.json` at the head where nobody chose a route, in `chainDirectory`, which the phase did not change, and the chain running under the routing written; this case | Its fact is a routing the daemon writes and commits at the chain's first start, and the stages run under it. |

#### `apps/desktop/test/chain-frame.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "names in the frame stage's prompt" | kept | `chain-frame.test.ts` (`daemon`) | `stages-before-build.ts#workItemsBeside` | The store's work items, the other work item's directory and the files at its branch, handed to `workItemsBeside`, and its result handed to `frameStage`; the phase's daemon files (Q1 to Q7 red at both trees) | Its fact is another work item's branch whose head holds its files, read through git. |

#### `apps/desktop/test/chain-start.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "reads round 1 against the commit the branch was cut at where the work" | kept | `chain-start.test.ts` (`daemon`) | `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.chainBase` | A store an older build wrote, with a base branch git no longer holds, and the round's prompt reading its diff against the commit the branch was cut at; this case | Its fact spans two daemons and a store file. |
| "reads round 1 against the commit the branch was cut at where the round" | kept | `chain-start.test.ts` (`daemon`) | `chain/standing.ts#roundBase`, inside `ChainRunSubject.chainBase` | `chainBase` handing its name to `roundBase`; this case alone among the files the O7 probe ran (O7 red at `204f203a` and at `4f7850c3`, surviving where the case was left out) | Its fact is the wiring of `roundBase` inside `chainBase`, which no call reads. |

#### `apps/desktop/test/chain-pull-request.test.ts`

| Case | Sort | Stands in | Function | Wiring | Grounds |
|---|---|---|---|---|---|
| "follows the base round 1's record" | kept | `chain-pull-request.test.ts` (`daemon`) | `chain/standing.ts#baseOf` and `#recordedBase` | The base handed to the inspector's target and to `gh pr create --base`; this case | Its fact is a call of the stand-in for gh. |

### H2, the time of each changed file

Each run is `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, alone, with the 1-minute load read by `sysctl -n vm.loadavg` before it (executed). The base's runs put the base's `daemon-chain-run.ts`, `stages-before-build.ts`, `chain-frame.test.ts` and `frame-batch.test.ts` in the worktree as contract rule 22 states, and `git status --porcelain` printed nothing before and after.

| File | At `204f203a` | At `4f7850c3` |
|---|---|---|
| `test/frame-batch.test.ts` | 13 passed in 0.27 s, load 7.47, 0.0 s of waiting for the machine's slots | 17 passed in 0.31 s, load 13.84, 0.1 s of waiting |
| `test/chain-frame.test.ts` | 5 passed in 3.44 s, load 7.47, 0.0 s of waiting | 5 passed in 2.96 s, load 13.84, 0.0 s of waiting |

| Source file | Lines at `204f203a` | Lines at `4f7850c3` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-chain-run.ts` | 884 | 863 |
| `apps/desktop/src/daemon/stages-before-build.ts` | 530 | 584 |
| `apps/desktop/test/frame-batch.test.ts` | 163 | 227 |
| `apps/desktop/test/chain-frame.test.ts` | 152 | 154 |

No saving is stated. The phase moved no case out of a daemon file, and each difference stands inside the spread H2 names.

### H3, the mutation and order account

**The new decision.** At `4f7850c3`, in `apps/desktop`:

```
agentic mutate src/daemon/stages-before-build.ts --replace … (15 pairs) --tests "node scripts/test-in-electron.mjs test/frame-batch.test.ts --bail=1" --cwd apps/desktop
```

It printed `15 mutants, 15 red, 0 SURVIVED` (executed). The clauses the mutants took out or changed in `workItemsBeside`:
- the end for a work item with no base branch;
- the work item itself, another repository's, an archived one, one of another base branch and one with no branch, each no longer passed over;
- the directory read in the framed work item's worktree in place of the other's;
- the directory not made relative to the other's worktree;
- the routing read where no directory stands;
- the routing read in the other's worktree, and at `HEAD` in place of the other's branch;
- the directory named where its routing does not stand;
- the design read where the routing does not stand, and in the other's worktree;
- the store's order reversed.

No guard survived a mutant, and no line of the function was left without one, other than its declarations and its `return`.

**Each new case seen red.** Each of the 15 pairs ran again in a call of its own without `--bail=1`, and the cases each turned red were read from its output (executed). Each of the four new cases of `frame-batch.test.ts` failed under at least one mutant of a clause its title names.

**G3's O7, at `4f7850c3`.** The mutant ran over `chain-start.test.ts` and `chain.test.ts` with `--bail=1` and was red: "reads round 1 against the commit the branch was cut at where the round" failed (executed). G3's result at the base was the same case. Because that case stays (*The frame judged before the build*), the plan cell's "where the row it pinned is moved" did not come about.

**The handings the phase moved.** Each handing of a read to `workItemsBeside`, and the hand-on of its result to `frameStage`, was mutated by hand at `4f7850c3`, with its counterpart at `204f203a`, each changing one thing. Each ran through `agentic mutate` with `--bail=1` over the phase's daemon files and `chain.test.ts`: `chain-frame.test.ts`, `chain-start.test.ts`, `chain-workflow.test.ts`, `chain-pull-request.test.ts` and `chain.test.ts` (executed). No other test file ran with these mutants.

| # | Handing | Base | Commit |
|---|---|---|---|
| Q1 | `workItemsBeside` handed no work item of the store | red | red |
| Q2 | `workItemsBeside` handed no directory | red | red |
| Q3 | `workItemsBeside` handed a git read that finds no routing | red | red |
| Q4 | `workItemsBeside` handed a git read that finds no design | red | red |
| Q5 | The choice not handed to `frameStage` | red | red |
| Q6 | `workItemsBeside` handed no repository | red | red |
| Q7 | `workItemsBeside` handed the work item with no base branch | red | red |

No mutant survived at either tree, so phase 2 adds no place of #1074's class. The O7 probe above is the moved row's wiring, and its result kept the row.

### The runs of the phase

- The files `node apps/desktop/scripts/tests-reading.mjs` listed for `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/stages-before-build.ts`, `apps/desktop/test/chain-frame.test.ts` and `apps/desktop/test/frame-batch.test.ts`: 177 files, 44 of them of the layer `app`. The 133 others, with `chain.test.ts`, which the listing does not name and phase 2's *Verified by* cell does, ran in one command, `node scripts/test-in-electron.mjs <134 files>` in `apps/desktop`, at `4f7850c3`. The run printed `Test Files 134 passed (134)` and `Tests 1447 passed (1447)` and exited 0 (executed). `frame-batch.test.ts`, `chain-frame.test.ts`, `chain-start.test.ts`, `chain-workflow.test.ts`, `chain-pull-request.test.ts`, `citations.test.ts` and `file-sizes.test.ts` are among the 134. The 44 built-app files are the broad gate's, and did not run.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-frame.test.ts`, the one changed file of the layer `daemon` or `pty`, at `4f7850c3`: 5 passed in 12.48 s, exit 0 (executed).
- `pnpm run typecheck` in `apps/desktop` at `4f7850c3`: exit 0 (executed).
- `node apps/desktop/scripts/citations.mjs` from the repository's top at `4f7850c3`: exit 0 (executed).
- The broad gate did not run (contract rule 2).

### Frame statements HEAD contradicts

- `frame/design.md` G5, the row `chain-start.test.ts` "reads round 1 against the commit the branch was cut at where the round", sorts it `moved`. It stays `kept`, as the departure above states.
- `frame/design.md` *Removes*, the third row, names "the daemon's form of the case 'reads round 1 against the commit the branch was cut at where the round'" as removed. The case stands, and no row of phase 1 or phase 2 is sorted `moved` or `cut`.
- `frame/design.md` G3's paragraph after its table says O7 "is the one wiring that the row G5 moves reads beyond its decision". The probe shows that no case of the files it ran reads that wiring but that row.
- `frame/plan.md` phase 2's *Verified by* cell says O7 runs again "where the row it pinned is moved". The row is not moved.
