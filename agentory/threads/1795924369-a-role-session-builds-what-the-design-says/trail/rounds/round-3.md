# Review round 3: 1795924369-a-role-session-builds-what-the-design-says

```iadd
target: acd375dd, fixes 1a07e0c1..acd375dd
```

This round answers the close of round 2's one finding, and reviews the fix diff `1a07e0c1..acd375dd` as code. The diff holds the framer's fold `b8a78278` (*Scope* item 7, scenario 7, plan rows 29 and 38 to 40, and the last row of *Judgments of the run*), the fix `21f83d0e`, `changelog.md` (`9e1020e5`) and the close (`acd375dd`). It holds no merge of the base. Round 2's coordinates were carried and opened again at the target. Its probe was written again from its `## Probes` row and run again, as case A of this round's probe.

By the last row of *Judgments of the run* (`frame/plan.md`), this was the start rule's last fix pass in this work. So finding 1, an edge of the start rule, is written with its home, an issue the orchestrator files, and with no paste-ready fix. Finding 2 is a sentence of the frame, not the rule, and takes a fix.

The fix changed nothing outside `phaseCommits`' start, its docstring, two cases of `test/chain.test.ts`, and the records the fold and `9e1020e5` name. `buildStage`, `recordBuild` and `lineCommits` are as round 2 read them.

## Findings

### 1. A person's one commit of the routing and the frame is no start, so the first stage of a work item framed that way is refused at every start, with a sentence that blames the phase

```iadd
severity: should
location: `apps/desktop/src/daemon/stage-records.ts:693-696`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/plan.md:57`
evidence: executed `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_phase_start.test.ts` in `apps/desktop` of the round's clone at `acd375dd`, whose case B printed `{"alone":"buildStage refused: ChainStop: a commit of the phase changed a record the build does not write, at agentory/threads/1795388700-cleared-work/decisions.md and 4 more","after":"prompt built"}`; read `apps/desktop/test/chain.test.ts:3173-3177`, `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/plan.md:57-58`
regression: round-2#1
```

Why it matters: the builder reports this consequence, and the round was asked to weigh it. It is a finding. A person who frames a work item by hand, or in a pane, and commits the routing that names a crafter together with the frame under a subject of their own, hands Owlery's chain a work item it cannot build. The probe's case B shows it. Before the first closed phase, the start's candidates are commits that change `frame/plan.md` and nothing outside `frame/` (`stage-records.ts:693-696`). So that commit is no start. The start falls to the base, and the commit is among the phase's commits. Its subject is no record subject of Owlery's, so it is the crafter's, and `buildStage` refuses at every start: "a commit of the phase changed a record the build does not write, at …/decisions.md and 4 more". The sentence names the person's frame as a commit of the phase. The recovery is to commit the plan again alone, after which the prompt is built (case B's `after`), but no text tells the person so. The case of *Scope* item 10 held exactly this shape, one commit "chore: declare the routing and the plan by hand", and the fix split it in two to pass (`test/chain.test.ts:3173-3177`). That is the sign the shape is a natural one.

The grounds. `21f83d0e` made this unit's start rule, which round 2's finding 1 asked for. Plan row 39 names the consequence in its failure-scenario column ("a frame a person's pane committed with a record beside it … is no start … and the first stage is refused", `frame/plan.md:57`). Its verdict's grounds speak to round 2's finding and not to this cost. The frame of round 2's fix closed a crafter's route rewrite, and in doing so moved a refusal onto a person's ordinary frame commit. Under the daemon's own flow, the routing and the frame carry Owlery's subjects (`chore: declare the work item's routing`, `chore: record the frame of the work item`) and are left out as Owlery's, so the daemon's handover does not meet this. A person's hand does.

Home: an issue the orchestrator files, by the last row of *Judgments of the run*, which ends the start rule's fix passes in this work. The fix pass closes this finding `deferred` with that issue. The issue weighs two directions. One is the refusal's sentence telling a commit made before any build stage from a stage's, and naming the recovery. The other is the start's candidates admitting a commit that predates the first build stage of the work item, read from the stored chain or the ledger rather than from the tree. The issue also weighs that the recovery, a commit of the plan alone, is the same act as the leaving plan row 29 names, a crafter's commit of the frame's files alone.

```iadd
verdict: deferred #497
answer: The start rule took its last fix pass in this work (`frame/plan.md` *Judgments of the run*, the row of round 2's fix). #497 holds the finding with the round's probe, its two directions and *Scope* item 10's split case as its evidence.
```

### 2. Scenario 7 says the next stage's prompt names the refused commit, where `buildStage` refuses before any prompt is built

```iadd
severity: should
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:172`
evidence: read `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md:172`, `apps/desktop/src/daemon/stage-records.ts:720-725`, `apps/desktop/test/chain.test.ts:1895-1906`; executed the probe's case A, whose `prompt` printed `buildStage refused: ChainStop: a commit of the phase changed a record the build does not write, at agentory/threads/1795388700-cleared-work/frame/plan.md and 1 more`; executed `git grep -n -F "and its prompt named it" -- agentory/threads/1795924369-a-role-session-builds-what-the-design-says`, which prints `frame/design.md:172` alone
```

Why it matters: the fold `b8a78278` added to scenario 7: "Given a stage of a phase before the first closed one that committed one change to `frame/plan.md` and `routing.md`, was refused, and a next stage that commits code and its record. When the next stage ends. Then it is refused for that commit too, and its prompt named it". No next stage runs. `buildStage` reads the phase's commits and refuses before it builds a prompt (`stage-records.ts:720-725`), so no session starts, and the refusal's sentence names the paths. The regression case pins that refusal (`test/chain.test.ts:1895-1906`), and so does the probe. A reader of the scenario takes a session and a prompt that the daemon never makes. The builder's close says the same and leaves the sentence standing.

```markdown
Given a stage of a phase before the first closed one that committed one change to `frame/plan.md` and `routing.md`, and was refused. When the chain starts again. Then the next stage is refused for that commit before its session, with the sentence that names the paths, and so is a record of the phase that a stage commits after it (round 2, finding 1)
```

```iadd
verdict: fixed 4d3f5aec
location: `agentory/threads/1795924369-a-role-session-builds-what-the-design-says/frame/design.md`
answer: Scenario 7's cell takes the round's sentence: the next stage is refused for that commit before its session, with the sentence that names the paths, and so is a record of the phase that a stage commits after it.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: before the first closed phase, a commit that changes the plan beside another record is no start (`apps/desktop/src/daemon/stage-records.ts:693-696`, read). A stage's commit of the plan and the routing together is refused at its own record, at the next stage's `buildStage` and at the next stage's record. Round 2's probe, run again as case A, printed the same refusal three times: `first`, `prompt` and `second` (executed). The regression case in `test/chain.test.ts` passed in this round's run (executed). This branch's shape still holds: `67e4632b` changes `frame/plan.md` alone, as the fold says (read). `changelog.md:6`, Scope item 7, *What this work adds as a mechanism* and `phaseCommits`' docstring now state the rule and name the one leaving, a crafter's commit of the frame's files alone (read).

What matched: the case of scenario 7 now expects the base as the start of a phase whose frame's commit wrote the routing too, and that commit is left out as Owlery's by its subject (`apps/desktop/test/chain.test.ts:1879-1880`, executed).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck and the suite outside the two files this round ran; the suite is `unverified` | `gaps.md` | the orchestrator's broad gate, after the rounds settle |
| The built-app files whose app the fixes changed (#496), and `pnpm run role:run:crafter` | `gaps.md:17`, `gaps.md:18` | the orchestrator's runs on this machine |

## Probes

| Command | Result |
|---|---|
| `caffeinate -s -i node scripts/test-in-electron.mjs test/chain.test.ts test/chain-judgments.test.ts -t "#54"` in `apps/desktop` of the clone at `acd375dd`, under the machine's lock | 2 files, 13 passed and 196 skipped, exit 0 |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_phase_start.test.ts` in the same place and under the lock. Case A is round 2's probe. Case B is a person's one commit of the routing and the frame, then a commit of the plan alone | Case A: the stage, the next `buildStage` and the next record are each refused for the commit of the plan and the routing. Case B: `buildStage` refuses for the person's commit, and builds the prompt once the plan is committed again alone (finding 1) |
