# Phase 8: 1796100364-the-daemon-holds-every-subject-in-one-class

## What this phase found

### The frame held for this phase

Each unit *Scope* item 3 gives the chain's run and the gate stood in `daemon.ts` at `db1dafdd`, the head this phase built on: the loop `runChain`, its wait `sessionsIdle`, the stages it runs, `runStage`, the broad gate's `runGate` and `gateRun`, `stopGate` and the units of the gate's output, and the two arms of the `switch` the gate answers, `stopGate` and `readGateOutput`. No name this phase moved was exported, so no file imported one (*Scope* item 5, G3), and no case reads one of them on the instance (G5). The fold `db1dafdd` widened *Scope* item 6 to a document's citation of a moved unit. No document under `docs/` cites a unit this phase moved: `git grep -noE 'Daemon#[A-Za-z]+' -- docs` at `cdbf2b59` prints `Daemon#judgeRoute` and `Daemon#startChain` on each edition's lines 339 and 351, and nothing else. So this phase adds no operation to `frame/design.md` `## Rule changes`. The phase met no keep file, since the frame has none.

The handoff named `sessionsIdle` among what phase 8 meets in the root. Phase 7's record leaves it "in the root for phase 8" and lists it among the chain's run, and `runChain` alone calls it. The build read that as a unit this phase moves, and moved it with `runChain`. Judged against `trail/phases/phase-7.md` *What this phase left in the root, and for which phase* and `frame/design.md` *Scope* item 3.

### Three modules, in the form phase 1 set (H3)

The two subjects stand in three modules under `apps/desktop/src/daemon/`, each a class whose module declares its options and what it uses, and whose constructor copies each entry into a private field of the same name. Each reads the mark that the daemon closed through a private getter `closed`, as in phases 1 to 7, and none imports from `./daemon`.

- `daemon-chain-run.ts`, `ChainRunSubject`: `runChain`, `sessionsIdle`, `chainDirectory`, `chainBase`, and the stages the loop runs, `runFrame`, `runBuild`, `framesBeside`, `runRound`, `runFixPass`, `runRoute`, `runConvergence`, `runFold`, `runReframe`, `runRuling` and `runInspection`. 691 lines.
- `daemon-chain-stage.ts`, `ChainStageSubject`: `runStage`, `envFiles`, `chainCommit`, `placeOf`, `turnOf` and `listing`, with the constants `OWLERY_DECIDES` and `ENV_GROUNDS` beside the class. 263 lines.
- `daemon-gate.ts`, `GateSubject`: `runGate`, `gateRun`, `stopGate`, `gateOutputFile`, `keepGateOutput`, `dropGateOutput` and `gateOutput`, the interface `RunningGate` beside the class, the maps `gates` and `gateOutputs`, which only the gate's units and the root's `close` read, and the handlers of the two kinds the gate answers. 377 lines.

The chain's run alone would stand past about 800 lines: the loop and its stages are about 540 lines of bodies, and the stage's mechanics about 170 more. The `left to the build` row of `frame/plan.md` *Alternatives considered* on where a subject is cut lets the build cut it, and asks this record to name the cut. The seam is between the loop with the stages it runs, which `daemon-chain-run.ts` holds, and one stage's session, its commit and where its records are written, which `daemon-chain-stage.ts` holds. That seam crosses in five acts (`runStage`, `chainCommit`, `placeOf`, `turnOf`, `listing`), and the gate calls two of them (`placeOf`, `turnOf`). The other seam the build weighed, the loop alone apart from every stage, crosses in thirteen. Judged against `frame/plan.md` that row, and *Scope* item 3.

### How the parts reach each other (H3)

A moved body keeps each line that calls an act which now stands in another part, and the part receives that act under the same name, as an arrow typed `OtherSubject["member"]`, which the root builds over the other part. So `this.runStage(...)`, `this.placeOf(...)`, `this.turnOf(...)`, `this.chainCommit(...)` and `this.listing()` in the chain's run, `this.placeOf(...)` and `this.turnOf(...)` in the gate, and `this.runGate(...)` in the chain's run read as they read in the root. `this.decided(...)` in `runConvergence`, `runFold` and `runRuling` reaches the record's `decided` through an arrow of the same name, which `Daemon#decided` hands its call to too, and the root's `checkIdle` and `commitBounds` reach the parts as arrows. A body line that calls another subject as `this.<subject>.<act>` keeps it, and the part receives that subject under the name the root holds it by, as a `Pick` of the acts it calls: the work items, the route, the record, the word, the machine, the reads, the pull request, the role sessions and the chain's start. These are the forms phases 3 to 7 took. The arrow over `runStage` keeps its type parameter: the typecheck reads `ChainStageSubject["runStage"]` as the generic method's type, and R1 passed with the root's arrow over it.

The state the parts share stays root fields passed by name. `chainStaged`, which `runStage` reads and adds to and `runChain`'s end deletes from, now has two readers, the chain's run and the chain's stage, so the root keeps it. `idleWaits`, `chains`, the ledger and the store were root fields already. `closes`, the promise that settles at the daemon's close, is passed as it stands: the root never replaces it, so a part reads the same promise the root's `close` settles (H3's rule for state passed by name). Judged against `frame/design.md` H3 and `frame/plan.md` A1 and A4.

The root builds the three parts after the pull request and before the table of handlers, in the order the chain's stage, the gate, the chain's run. None of them had a start-up act in the root's constructor, so H3's place for such an act names none, and the order of the daemon's start is unchanged. Every other part reaches them through arrows, which read the field at the call.

### What moved, and the lines that changed with it

Each body moved whole. The lines that changed beside the bodies are these:

- `private` went from the members another part or the root calls, and nothing else in their lines changed: `runChain` and `chainBase`, which the chain's start calls; `runStage`, `chainCommit`, `placeOf`, `turnOf` and `listing`, which the chain's run and the gate call; `runGate`, which the chain's run calls; `stopGate` and `dropGateOutput`, which the work items, the creation and the root call; and the field `gates`, which the root's `close` reads.
- The two arms of the `switch` became the gate's methods `stopAtRequest` and `readGateOutput`, each with a one-line docblock and the signature the earlier phases gave a moved arm. Each arm's `case` line, its last `return;` and its closing brace went, and its body lines moved two spaces left. The table of H1 holds `stopGate` and `readGateOutput` for them, and `daemon-handlers.ts` receives the gate among its subjects.
- In the root, the chain's start reaches `runChain` and `chainBase` through arrows over the chain's run, the work items and the creation reach `stopGate` and `dropGateOutput` through arrows over the gate, and `close` reads `this.gate.gates` and calls `this.gate.stopGate`.
- The imports that only the moved lines read left the root: the whole import from `./chain`, among them `heavyUnreadSays`, which phase 7 found unread and which went with the declaration, and the names of `node:fs`, `node:path`, `shared/stage-models.ts`, `shared/protocol.ts`, `decision-record.ts`, `gate.ts`, `heavy-runs.ts`, `machine-turns.ts`, `turn-socket.ts`, `agent-queue.ts`, `daemon-role-sessions.ts`, `daemon-chain-branch.ts`, `daemon-chain-start.ts`, `stage-records.ts`, `role-grants.ts`, `whole-file.ts` and `worktrees.ts` that no line of the root now reads. `pnpm exec tsc --noEmit --noUnusedLocals` at `cdbf2b59` names, in the root, `Verdict`, `commitNamed`, `whyNoCommit` and `startRequest` alone, which phase 7's record names as left.

### *Scope* items 5 and 6

Item 5: no file imported a name this phase moved, so no import line outside the root changed but `daemon-handlers.ts`'s import of the gate's type.

Item 6, each comment that cited a unit this phase moved, now citing it where it stands:

- in the form `Daemon#<unit>` or `daemon.ts#Daemon.<unit>`: `chain.ts` (`runChain`, `runGate`, `runInspection`), `chain/record-names.ts` (`runStage`), `chain/says.ts` (`runChain`), `chain-command.ts` (`daemon.ts#runGate`), `daemon-chain-start.ts` (`runChain` four times, `chainBase`), `daemon-pull-request.ts` (`runGate`), `daemon-reads.ts` (`chainBase`), `daemon-role-sessions.ts` (`sessionsIdle`), `daemon-route.ts` (`runChain`), `gate.ts` (`runGate`) and `stage-records.ts` (`runChain`, `runStage`);
- in the root, the bare citations of `sessionsIdle` in the comment of `idleWaits` and of `runStage` in `startRoleSession`'s docblock;
- in the moved lines, the bare citations of units that now stand in another part or stay in the root: `runGate` in `runChain`'s docblock, `listing` in `runBuild`'s, `broadcastInbox` in `sessionsIdle`'s and `close` in `listing`'s.

A citation of a member H2 keeps stays as it reads: `Daemon#decided` in the docblocks of `runConvergence` and `runRuling`. A citation of a member of the same class stays bare, as `runFrame`, `runBuild`, `runRoute`, `runFold`, `runReframe`, `runInspection`, `runRuling`, `framesBeside`, `sessionsIdle` and `runGate` in the moved docblocks.

### What the next phases need

- The `switch` of the root holds the arms of `readBackRecords`, `readRecordFile`, `looked` and `readLists`, with `recordsHead`, `backRecordsOf` and `insideDirectory` beside the class, which phase 9 meets.
- The root keeps `chainStaged`, `idleWaits`, `closes` and `closing` for the chain's parts, and the arrows over `checkIdle` and `commitBounds`.
- The sizes, executed with `wc -l` at `cdbf2b59`: `daemon.ts` 1,127 lines, `daemon-chain-run.ts` 691, `daemon-chain-stage.ts` 263, `daemon-gate.ts` 377.

### The census of what moved, and why no case and no mutation run

The moved units are moves, so they owe no new case and no mutation run (the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row *Names or places only*). The methods keep their bodies, and the existing cases run each through a daemon a case started (*The runs* below).

The diff shows them as moves. `git show --color-moved=plain --color-moved-ws=allow-indentation-change cdbf2b59` over `daemon.ts` and the three modules marked 560 of the 691 lines of `daemon-chain-run.ts` as moved, 185 of the 263 of `daemon-chain-stage.ts` and 295 of the 377 of `daemon-gate.ts`, and 1,008 of the 1,118 lines removed from `daemon.ts`. The build took the moved ranges out of `daemon.ts` by their line numbers. A `comm -23` of the root's removed lines, sorted and with their indentation stripped, against the three modules' lines, sorted the same way, printed only the lines this record names as changed: the imports, the ten members that lost `private` and the field `gates`, the two `case` lines, the root's arrows of `runChain`, `chainBase`, `stopGate` and `dropGateOutput`, the two lines of `close` and the line that builds the table, which now name a part, and the six comment lines whose citation changed.

The census of the old spellings, run from the repository's top at `cdbf2b59`:

- `git grep -nP "(daemon\.ts#(Daemon\.)?|Daemon[#.])(<the names this phase moved>)\b" -- . ':!agentory/threads'`, with each method, field, constant and type of *Three modules* above in the group, printed no line and exited 1. At `db1dafdd` the same search printed 18 lines, those of item 6 above, so the pattern finds what stands.
- `git grep -nP` over `apps/desktop` for a backticked moved name outside the three modules printed two lines, neither a unit of the class: `gateOutput` in `shared/protocol.ts` line 1225, the kind of the daemon's answer, and `placeOf` in `test/role-session.test.ts` line 269, a function of that file.
- G9's search is under *The runs* below.

### The runs

Each run below was taken at the tree of `cdbf2b59`, the build's commit, from `apps/desktop` unless it says otherwise. The records of this phase were not yet committed, and no run reads them.

- R2: `node apps/desktop/scripts/tests-reading.mjs` over the sixteen paths that commit changed, from the repository's top, printed 48 test files, 9 of them of the layer `app`. The other 39, of which 9 are `logic`, 10 `process` and 20 `pty`, ran as `node scripts/test-in-electron.mjs <the 39 files>`: 39 files and 1,519 cases passed, exit 0. No file failed, so no failure needed a read against the base. The phase added no test file, so `test/layers.test.ts` was not owed. The layers' report named seven files of the layer `pty` past their budget, `daemon-word.test.ts` the longest at 97.7 s. The report gives the run's times and does not fail it.
- R1: `pnpm run typecheck` exited 0. It holds the table's two new entries against `ClientMessage` (H1) and each part's receipt of what it uses against the types its module declares (H3).
- R3: `OWLERY_BACKGROUND=1 pnpm run test:app` ran the 20 built-app files. 18 files passed and 2 were skipped, 257 cases passed and 11 were skipped, exit 0. The skipped cases are those whose own variable the run does not set, in `role-session.test.ts`, `pane-session.test.ts`, `korean-input.test.ts`, `launch.test.ts` and `screenshots.test.ts` (`docs/testing.md` *The layers*). The first two launch the person's `claude`, the phase's *Verified by* cell does not name them, and this phase did not take them.
- G9: `git grep --no-color --no-line-number -P 'from "\./daemon"' -- apps/desktop/src ':!apps/desktop/src/daemon/main.ts'`, from the repository's top at `cdbf2b59`, printed no line and exited 1.
- The real path of the phase's promise is R2's `pty` files and R3, whose cases start a daemon and reach the moved code through it with no stand-in: the two kinds the gate answers, sent through the daemon's dispatch and the table, in `test/chain-gate.test.ts` (`stopGate`, `readGateOutput`) and `test/gate.test.ts` (`readGateOutput`); the broad gate's run, its turn, its stop at its limit and at a request, and its output, in `test/chain-gate.test.ts`; the loop and each stage it runs in the `chain-*.test.ts` files of the layer `pty`, `test/chain-build.test.ts`, `test/chain-frame.test.ts`, `test/chain-judgments.test.ts` and `test/chain-inspection.test.ts` among them; the wait of `sessionsIdle` on a pane's session and on a worktree's setup command in `test/chain-handover-pane.test.ts`, whose cases read the sentence `chain.ts#paneWorksSays` gives; and the chain's start reaching `runChain` and `chainBase` in `test/chain-handover.test.ts` and `test/chain-handover-cut.test.ts`. Each of these files is among R2's 39.
- The whole suite, the repository-wide typecheck and the documents' leg belong to the broad gate. They are `unverified` here, in the row of `gaps.md` `## Not verified`.
