# Phase 3: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

## What this phase found

**Choices the frame left to the build:**

- `chain/should-weighing.ts#weighingSplit` gives each open `should` to Owlery or to the orchestrator before a session starts. `chain/finding-chains.ts#inRecordsAlone` is the one test of a finding located in the work item's records alone, and the count of a chain's findings reads it too.
- Owlery's weighing is a decision block like the orchestrator's. Where Owlery decides every finding, the block reads `by: owlery` and the chain lists no stage for it. Where the orchestrator is asked about the others, one block by `orchestrator` holds both, with Owlery's own grounds on the findings it took. H3 and *Alternatives considered* both speak of a decision and grounds by Owlery.
- The fix pass's prompt lists each `fix` finding still open with its grounds, under the number of the decision. The weighing and the settlement share the function that writes those lines.

**Gaps of the frame, filled, for the proofer of the round to read:**

- With no inspection on the route, a `should` in the records alone owes a round as any other fix does. Owlery sends it on where only `should` findings are open, and the orchestrator is asked about it where another finding is open.
- A finding that names no place is weighed by the orchestrator, since nothing shows it stands in the records.
- The prompt names the findings Owlery gives the pass itself on a line apart from the other open findings, so the orchestrator does not count them toward a round.
- `docs/aicd.md` and its Korean edition said that an open `should` goes to a follow-up issue "unless the orchestrator judges its fix small", as `## Rule changes` words it. Owlery now decides some with no such judgment, so the sentence reads "unless its fix is small". `docs/architecture.md`'s prose on the judgment of convergence and on the weighing changed for the same reason.

**The two behaviours phase 2 kept from the settlement:**

- **After a `no`, the settlement sends on a `should` weighed `fix`: it holds, and stays.** S6 has the settlement decide once the rounds end. It is now met only where a finding other than a `should` is open, because no judgment of convergence follows over `should` findings alone. The fix pass's prompt names only findings still open, so it never names one the settlement closed. The orchestrator's definition says what the settlement does.
- **A daemon that dies between writing the decision and its commit: it holds, and is not repaired here.** A weighing that sends a finding on does not stand at the head, so it is made again. The first decision and its filing step stay in the worktree beside the second, and the next commit of a record carries both. A weighing of `fix` alone writes no close block, so it is read from the worktree and not made again: the fix pass goes on from it, and a later commit of a record carries it. A person can then see a filing step twice, or one for a finding the second weighing gave to the fix pass. No finding is lost and no round is added. Every judgment that `daemon-chain-run.ts#recordJudgment` writes has this window, the settlement's among them. A repair belongs there for all of them, and has to keep a word a person may already have put on the stale block, so it is a work item of its own.

**For phase 4.** Nothing new: a filing step by `owlery` has the wording of one by the orchestrator's weighing.

**The run on the real path, for the orchestrator.** It covers the first *Done when* item. The records below were tried with a login shell that names no `claude`, so no agent started: the daemon continued the chain at its start and reached the weighing by itself.

It needs a new folder `<run>` outside this repository, with:

1. `<run>/project`, a git repository on `main`. `agentory/README.md` opens with the line `# What AICD keeps in agentory/`. `agentory/config.json` holds `Commit and pull request language` and `Record language` `English`, and a `Broad gate` that runs in seconds, such as `node --test`. It declares no `Small change`, so the bound is 50 lines.
2. `<run>/worktree`, a worktree of it on a branch such as `feat/notes`, with one commit of a small program and its test.
3. In the worktree, `agentory/threads/<id>/routing.md`, committed: `Review` `through the review chain`, `Inspection` `the inspector`, `Destination` `stop before the pull request`, `Planning` and `Implementation` `the session`, `Automation` `yes`, and `Branch` the branch.
4. `agentory/threads/<id>/trail/rounds/round-1.md`, committed next. Its `target:` line reads `<the routing's commit> against main`. It holds two open findings of `severity: should`, each located in the program and none in the records: one whose fix changes a file format several functions read, and one whose fix is a line and a case.
5. `<run>/app/run/repositories.json`, in the shape `test/repositories.ts#writeStore` writes, with one work item on that worktree and branch, `ownsBranch` `true`, `baseBranch` `main`, and `chain` `{"state": "running", "says": "The chain runs.", "stages": [], "since": <now in ms>}`. The folder's mode is 700 and the file's 600.

In `apps/desktop`, `node build.mjs` builds the app, and this starts it in the background:

```
env -u ELECTRON_RUN_AS_NODE OWLERY_BACKGROUND=1 node_modules/.bin/electron . --user-data-dir=<run>/app
```

The sessions run on the login the person's login shell names. The chain goes on by itself through the fix pass, the broad gate and the inspection, so the app is ended once the step after the fix pass has begun. The daemon outlives the window: end the app's process, then the process whose `pid` `<run>/app/run/daemon.json` holds.

What the run reads, in order:

1. The branch's next commit, `chore: record the orchestrator's judgment after round 1`. It holds the decision `Round 1's open `should` findings are weighed: round-1#1 follow-up and round-1#2 fix.`, the block `verdict: deferred decision 1` under finding 1 alone, and one step that files it.
2. `repositories.json`'s `chain.stages`: one `judgment` of round 1, then `fix-pass`, with no second judgment between them.
3. Finding 2 closed `fixed <commit>`, and the program's change for it alone.
4. The step the chain owes. Where the fix pass's lines stand within the bound, no second round starts.

**Claims.** `<breaks>` stands for the `--replace` pairs of a call, and `<scratch>` for the builder's scratch directory. The calls ran in `apps/desktop` at cc2dd99e7, and the one over `finding-chains.ts` at 6020a2525. Each `<cases>` is `node scripts/test-in-electron.mjs test/<file>`.

```
agentic mutate src/daemon/chain/should-weighing.ts --tests "<cases: should-weighing.test.ts>" --out <scratch>/m-weigh <breaks>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (20.6s)
agentic mutate src/daemon/chain/finding-chains.ts --tests "<cases: chain-finding-chains.test.ts, should-weighing.test.ts>" --out <scratch>/m-fc2 <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.9s)
agentic mutate src/daemon/chain/step.ts --tests "<cases: chain.test.ts>" --out <scratch>/m-step <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (8.2s)
agentic mutate src/daemon/chain/prompts.ts --tests "<cases: chain-prompts.test.ts>" --out <scratch>/m-pr <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.1s)
agentic mutate role-bundle/agents/orchestrator.md --tests "<cases: role-bundle-texts.test.ts>" --out <scratch>/m-def <breaks>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (7.0s)
agentic mutate src/daemon/daemon-chain-run.ts --timeout 900 --tests "<cases: chain-judgments.test.ts> -t weighing" --out <scratch>/m-run <breaks>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (106.8s)
agentic mutate src/daemon/build-stages.ts --timeout 900 --tests "<cases: chain-judgments.test.ts> -t weighing" --out <scratch>/m-bs <breaks>
red: the cases failed against the mutation (exit 1) (569.3s)
```

A first call over `finding-chains.ts` left one mutant alive, a finding that names no place read as one in the records. The case added at 6020a2525 kills it.

**Runs at 6020a2525.** `node apps/desktop/scripts/tests-reading.mjs` names 310 files for the phase's paths. Each run below exited 0.

- The 57 `logic` files passed whole, 904 cases.
- Of the 181 files of `process`, `daemon` and `pty`, the 19 whose text names what the phase changed passed, 352 cases: `build-stages`, `chain-command`, `chain-command-setup`, `chain-command-stages`, `chain-command-workflows`, `chain-gate`, `chain-handover`, `chain-handover-cut`, `chain-judgments`, `chain-standing`, `chain-start`, `daemon-reads-records`, `daemon-word-questions`, `gate-failure-stages`, `inspection-sheet-records`, `pr-check-records`, `role-bundle`, `stages-before-build` and `tests-reading`. `chain-gate` did not fail as it did in phase 2.
- `chain-judgments` passed once under `OWLERY_TEST_SLOW=1`, 29 cases.
- `pnpm run typecheck` and `node scripts/documents-check.mjs` passed.

The other 162 files, `daemon-bring-up` among them, and the 72 of the layer `app` are left to the broad run.
