# Phase 4: 1797893289-a-repository-names-the-check-that-runs-its-suite

## What this phase found

Another build of this phase was cut before it committed anything. This one read its draft against `frame/design.md`, kept its design, and answers for all of it. The cases are this build's, and so are the corrections named below.

### Where the frame's words no longer fit

- **The hold on an open row of `gaps.md` stands before the inspection by itself.** #1792 merged after the frame was written. `apps/desktop/src/daemon/memo-hold.ts#inspectionRowsStop` runs at the gate's step and at the inspection's, so a chain that owes no gate still meets it. Nothing was built for it.
- **`agents/inspector.md` *Owlery holds that the gate passed on the audited commit's input* reads otherwise since #1790 and #1793.** It says the order owes the inspection only where the newest run of `trail/gate.md` stands at the audited commit's input. That is false under a named check until phase 5 rewrites it. Until then the prompt's own line says that no such run is owed. The paragraph is unchanged here.

### Departures from the frame

None from rows 24 to 32 and 36. Row 36 has the prompt say that the check may run from a changed path. The prompt says that the paths may hold the steps of the check, because `apps/desktop/test/chain-prompts.test.ts` reads "may run" in an inspector's prompt as an order to run something (#1790).

### Gaps of the frame filled

Each is judged against `frame/design.md` H1 and *Scope* items 8 and 9, and the proofer reads the result.

- **Which bases the order reads the key at.** Round 1's recorded base comes first, then the bases the work item stores, as the inspection sheet reads them. A route with no review round has no recorded base, so the stored ones answer there, in the daemon's chain and in a pane's.
- **The commit the inspection is owed on.** No run marks where the closing records begin, so it is the newest commit since the branch left its base that changes another path.
- **A failure record of the broad gate that stands open when the base comes to name a check.** The gate's step is no longer owed, so no pass is handed the failure. The named check answers for the suite at the pull request's head.
- **A run of the broad gate in the record under a name.** It is read by no step. One that failed in files failing at the base too stops no chain, and its notes are named to no inspector. An unreadable `trail/gate.md` still stops the chain, since the runs of the module's other checks stand in it.
- **A base git cannot read.** The order takes the local run and says why, as it does for a value that does not read. The merge stays held, as phase 1 built it.
- **A repository that names a check and no `Broad gate` command.** The chain still refuses to start. The named check runs that command, and the local run comes back when the key stops reading.
- **Where a pane says that a value did not read.** On the error output of `gate`, before the command starts. The daemon's chain says it in its sentence while the gate waits and while it runs.

### Choices the plan left to the build

- **Row "Each further place outside the policy root" of *Alternatives considered*.** The search read `apps/desktop/src`, both editions of `README.md` and `pr-check/` for the broad gate. Rewritten: the headers and docstrings of `chain/step.ts`, `chain/standing.ts`, `chain/says.ts`, `inspection-state.ts`, `workflow.ts`, `memo-openings.ts`, `test-runner.ts` and `shared/protocol-skeletons.ts`; the texts `records-place.ts` writes into a new records root and prints for an empty command; the refusal of a module that names the broad gate twice; the paragraph of both `README.md` editions on naming the check; and the sentence of a head that moved during the inspection.
- **The sheet's row and the pull request body's line** (`shared/test-runner-says.ts`) now say that the check runs the suite in the place of a run on this machine. The frame's row 20 asks for that after this phase.
- **Left as they stand:** the orchestrator's route wording in `chain/judgments.ts`, and the route hints in `shared/protocol-route.ts` and `chain/routing.ts`. They name the broad gate as a part of a route and not who runs it.
- **Row "Where a unit goes".** The prompt's lines stand in `chain/test-runner-lines.ts` and the reading of the branch's changes in `test-runner-changes.ts`. No file is past its limit. `node scripts/file-sizes-notice.mjs --grew` names four test files past the guide, which the proofer judges.

### What phase 5 needs

These places say that the broad gate runs, or has passed, before the inspection, with no word of a named check. Each stands in both editions where a Korean one exists.

- `docs/aicd.md`: *The root and its configuration*, the item of `agentory/config.json`, whose list of the key's readers lacks the order and the inspection's prompt; *A work item's route*, the row "The inspection alone"; *The inspection and its check*, the sentences that open "The key takes no run of `Broad gate` off the machine", the one on a daemon of an earlier release, and "since the gate has passed before the inspector starts"; *A workflow as data*, the rules that open "The gate's step runs the checks" and "The inspection's prompt names each check"; *What holds for every workflow* item 5; *What is the Owl Chain's alone*.
- `docs/architecture.md`: *Records are committed to the repository*, the sentence that opens "Where the base names a check in `Test runner`, the check's broad gate arm reads no run", whose half on the daemon is now false; *Code runs the order, the orchestrator judges*, the rules that open "In a pane the session runs each stage", "After the rounds settle", "Before the broad gate and the inspection" and "Where a work item's merge that Owlery owes waits only for the head"; *Where Owlery started*, the row of the four invariants.
- `docs/product.md`: *What we promise*; *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the rules that open "The app reads only what the inbox needs" and "What comes back from a pull request"; *The inspection*, its first sentence, the row `gate` and item 2; *File explorer and editor*, the sentence that opens "The inspection relies only on the result of rerunning"; *What an inspection guarantees and what it doesn't*.
- The role bundle: `agents/inspector.md` (the paragraph above, and lines on `trail/gate.md`, on an open row under `the broad gate`, on step order), `docs/forms/the-inspection.md`, `skills/core/SKILL.md` (the row *No inspection without the broad run at the gate's input*), `skills/verify/SKILL.md`, `skills/implement/SKILL.md` and `skills/agent-contract/SKILL.md` (the opening `the broad gate`), `skills/inspection/SKILL.md` (the row `gate`), `agents/crafter.md`, `agents/proofer.md`, `README.md` and `templates/records/sdd-gaps.md`.
- An open row whose answerer is `the broad gate` can now stand open at the inspection, since no run closes it. The bundle's texts have to say that the named check answers it.
- This work item's `changelog.md` says that the chain still runs the broad gate on the machine, and `user-flow.md` has a node that says the same. Both are false from this phase on.

### Runs

The built chain command was asked on this phase's first commit, `b71ffca50`, in two scratch clones that differ in the base's `config.json` alone. In each it wrote the routing and a round with no finding. With `"Test runner": "suite"` at the base:

```
chain.js owed
{"step":"inspection","round":1,"run":1,"commit":"0831b63ce5d6f2369ee7bfa512af37b5eb793526", ...}
chain.js gate
The records owe the inspector's session, and `gate` records a check of the inspector module. Ask `owed` for the step.
```

`owed` exited 0, `gate` exited 1, and the clone held no `trail/gate.md`. With no such key at the base, `owed` exited 0:

```
chain.js owed
{"step":"gate","round":1,"head":"53acb98d6f11764006f8bbf6500d347678ba1a52","check":"broad gate"}
```

The commits after it change tests alone. The round was written by hand and no agent ran.

The test files that `node apps/desktop/scripts/tests-reading.mjs` names for the change, but those of the layer `app`, ran at `b71ffca50` and exited 1. Two cases held the state before this phase, and `733126431` corrects both:

```
xargs node scripts/test-in-electron.mjs < <scratch>/run.txt
      Tests  2 failed | 4473 passed | 6 skipped (4481)
```

At `733126431` each test file the phase changed, with those that use the changed helper, exited 0. So did the cases of #1795 in the two files that wait on a process, slowed, the typecheck, and `node scripts/documents-check.mjs`:

```
node scripts/test-in-electron.mjs <the 23 files>
      Tests  462 passed (462)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-test-runner.test.ts test/chain-gate.test.ts -t "1795"
      Tests  15 passed | 23 skipped (38)
```

### Mutations

No census was needed: the phase renames and moves nothing. Each new case was seen red against at least one mutant below. `--bail 1` stops a run at its first failure, so the last two runs go without it.

```
agentic mutate apps/desktop/src/daemon/chain/step.ts --replace 'standing.testRunner !== null || gateHolds(standing)' 'gateHolds(standing)' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/gate-checks-values.test.ts test/chain.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-step
red: the cases failed against the mutation (exit 1) (6.5s)
```

```
agentic mutate apps/desktop/src/daemon/chain/prompts.ts --replace 'given.testRunner == null ? `- The broad gate' 'given.testRunner !== 0 ? `- The broad gate' --replace 'given.gate === null || given.testRunner != null ?' 'given.gate === null ?' --replace '...(given.runnerChanges ? runnerChangeLines(given.runnerChanges, given.testRunner ?? null, config) : []),' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-prompts.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-prompts
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (11.9s)
```

```
agentic mutate apps/desktop/src/daemon/chain/test-runner-lines.ts --replace 'name === null || workflows.length === 0' 'workflows.length === 0' --replace 'name === null || workflows.length === 0' 'name === null' --replace '${value(key.before)} at that commit, ${value(key.after)}' '${value(key.after)} at that commit, ${value(key.before)}' --replace 'said === null ? "absent"' 'said === null ? "`null`"' --replace ', and the absent run is no ground for \`withheld\` or \`undecided\`' '' --replace 'they may hold the steps' 'agents may run the steps' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-prompts.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-lines
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (10.3s)
```

```
agentic mutate apps/desktop/src/daemon/gate-stage.ts --replace 'return check === BROAD_GATE ? standing.testRunnerUnread : null;' 'return standing.testRunnerUnread;' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/gate-stage.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-gatestage
red: the cases failed against the mutation (exit 1) (1.9s)
```

```
agentic mutate apps/desktop/src/daemon/chain/standing.ts --replace 'testRunnerAt(worktree, [first, ...stored])' 'testRunnerAt(worktree, [head])' --replace 'testRunnerAt(worktree, [first, ...stored])' 'testRunnerAt(worktree, [first])' --replace 'testRunnerAt(worktree, [first, ...stored])' 'testRunnerAt(worktree, [...stored, first])' --replace 'if (check === null && testRunner !== null) continue;' '' --replace '(shared === null ? null : await newestCommitOutside(worktree, shared, head, closing)) ?? head' 'head' --replace 'clearedCommit === null || (gateCommit === null && testRunner === null)' 'clearedCommit === null || gateCommit === null' --replace 'runner.is === "unread" ? `At' 'runner.is === "x" ? `At' --replace 'runner.is === "unreadable" ? runner.says' 'runner.is === "x" ? runner.says' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-standing
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (52.4s)
```

```
agentic mutate apps/desktop/src/daemon/test-runner-changes.ts --replace 'const shared = await sharedCommit(worktree, target, base);' 'const shared = base;' --replace '[".github/workflows", ".github/actions"]' '[".github/workflows"]' --replace '[".github/workflows", ".github/actions"]' '[".github"]' --replace ':(top,literal)${folder}' ':(top,glob)**/${folder}/**' --replace 'key: before === after ? null : { before, after }' 'key: { before, after }' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-changes
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (51.5s)
```

```
agentic mutate apps/desktop/src/daemon/stage-records.ts --replace 'standing.testRunner === null || name !== BROAD_GATE_CHECK.name' 'true' --replace 'const runner = await runnerChanges(worktree, configPathOf(standing.directory), step.commit, base.reads);' 'const runner = { key: null, workflows: [] };' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-records
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (37.9s)
```

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --replace '"worktree", [runnerBase(base)]' '"worktree", []' --replace 'check === BROAD_GATE_CHECK.name && standing.testRunnerUnread' 'standing.testRunnerUnread' --replace 'if (check === BROAD_GATE_CHECK.name && standing.testRunnerUnread !== null) context.say(runnerUnreadSays(standing.testRunnerUnread));' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-pane
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (48.4s)
```

```
agentic mutate apps/desktop/src/daemon/inspection-state.ts --replace 'roundBase(item.baseBranch, item.baseCommit, head), [item.baseBranch, item.baseCommit], workflowOf)' 'roundBase(item.baseBranch, item.baseCommit, head), [], workflowOf)' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-test-runner.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-state
red: the cases failed against the mutation (exit 1) (22.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --replace '"worktree", [held.item.baseBranch, held.item.baseCommit]' '"worktree", []' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-gate.test.ts -t 1795 --bail 1'" --timeout 1500 --out <scratch>/mut-run
red: the cases failed against the mutation (exit 1) (42.5s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --replace 'says: withRunnerUnread(waiting.says, runner)' 'says: waiting.says' --replace 'withRunnerUnread(gateRunsSays(check, earlier?.again.left ?? null, unread), runner)' 'gateRunsSays(check, earlier?.again.left ?? null, unread)' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-gate.test.ts -t 1795 --bail 1'" --timeout 1500 --out <scratch>/mut-gate
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (21.0s)
```

```
agentic mutate apps/desktop/src/shared/test-runner-says.ts --replace 'in the place of a run on this machine' 'after a run' --replace 'in the place of a run by Owlery before the inspection' 'after a run' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/inspection-sheet.test.ts test/pull-request-sections.test.ts --bail 1'" --timeout 1500 --out <scratch>/mut-saysrow
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.2s)
```

```
agentic mutate apps/desktop/src/daemon/chain/step.ts --replace 'standing.testRunner !== null || gateHolds(standing)' 'gateHolds(standing)' --replace 'standing.testRunner !== null || gateHolds(standing)' 'true' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain.test.ts test/chain-test-runner.test.ts test/pr-check-records.test.ts test/chain-gate.test.ts -t \"1795|command composes|Test runner|chain command where|order where\"'" --timeout 1500 --out <scratch>/mut-each
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (98.4s)
```

```
agentic mutate apps/desktop/src/daemon/chain/standing.ts --replace 'testRunnerAt(worktree, [first, ...stored])' 'testRunnerAt(worktree, [head])' --replace 'const testRunner = namedCheck(runner);' 'const testRunner = namedCheck(runner) ?? "x";' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-test-runner.test.ts'" --timeout 1500 --out <scratch>/mut-base
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (39.4s)
```

No case holds the stored bases that `inspection-state.ts#routeAt` and `inspection-state.ts#refusedAt` pass on. They pass what `workItemInspection` there passes, which a case holds.
