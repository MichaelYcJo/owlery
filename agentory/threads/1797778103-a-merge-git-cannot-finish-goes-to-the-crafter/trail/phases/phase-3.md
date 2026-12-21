# Phase 3: 1797778103-a-merge-git-cannot-finish-goes-to-the-crafter

## What this phase found

**The frame holds for this phase.** G9 stands as it says: `apps/desktop/package.json` holds the scripts `role:run` and `role:run:<role>`, each sets `OWLERY_ROLE_RUN` and runs a file of real role sessions, and `apps/desktop/test/role-session.test.ts` allows one real session 300 seconds. The names `trail/phases/phase-1.md` and `trail/phases/phase-2.md` hand this phase (row 19 of `frame/plan.md` *Alternatives considered*) stand at HEAD: `chain/prompts.ts#MERGES_LINE`, `chain/record-names.ts#mergePassSubject` and `BUILT_BY_TRAILER`, `merge-record.ts#readMergeRecord` and `record-blocks.ts#isSessionId`. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**H3's case stands in a file of its own, `apps/desktop/test/role-session-merge.test.ts`, which the script `role:run:merge` runs.** H3 names the script and the variable and no file. `apps/desktop/test/role-session.test.ts` held 872 lines at `ad1b3f2fe`, where this phase started, and `scripts/file-sizes.mjs` refuses a file past 1000 lines, so the case and its reads would have passed that limit there. `apps/desktop/test/role-session-proposal.test.ts` is a run of real sessions that stands in a file of its own the same way. No other program reads which file the script runs: `scripts/gate-skipped.mjs` names a skipped file by the scripts of `package.json` that run it. Judged against `docs/architecture.md` *Overall layout*. The reader is the proofer of the next round.

**The world of the merge moves out of `apps/desktop/test/daemon-merge-pass.test.ts` into `apps/desktop/test/merge-pass-world.ts`, which both files start from.** `directoryOf`, `handedCleared`, `baseMoved`, `mergeUnderWay`, `unmerged` and `mergesPrompt` move with their bodies unchanged. The world part of the case file's `conflicting` becomes `movedIntoConflict(cleanups, from, roleAdapter, { stored, daemon })`, which takes the role adapter and the daemon's further options, and the fake roles that record the crafter's and the proofer's prompts stay in the case file. The case file's five cases are the proof of the move: they pass at the new place in the runs below. Census: `git grep -n "function handedCleared\|function baseMoved\|const mergeUnderWay\|const mergesPrompt\|const unmerged = \|function directoryOf" -- apps/desktop/test` prints each of the moved units in `merge-pass-world.ts` alone, and a `function baseMoved` of `apps/desktop/test/daemon-bring-up.test.ts`. That one is #1657's (commit `c496169b6`), with the same body: phase 2 copied it into the case file, and this phase leaves the bring-up's file as it stands. The reader is the proofer of the next round, which judges whether the two are one fact.

**The run starts two real sessions and refuses every other.** The crafter's session of the merge pass (a stage `fix-pass` whose prompt is the merge pass's) and the proofer's session of a round reach the person's `claude`. Every other session the chain owes after the round, the inspector's or a fix pass's, is refused, which stops the chain, as the proofer's run of `role-session.test.ts` refuses every session after its round. A11 asks for two sessions, and the plan's bound of 20 minutes is counted from two. The daemon is given the built bundle, from which it reads each stage's model as the app's daemon does, and the clock, so the ledger gives each session's time. The run prints the chain, each stage's time, model and cost from the ledger, the merge commit's parents and the two records. Judged against `frame/design.md` A11 and H3.

**What the case holds, as A11 states it.** The crafter was handed the merge once. The merge record names the merge commit, whose parents are the head before the merge and the base's commit, and no merge stands under way. Owlery's commit of the record changes the record alone and names a session. The record's reader refuses no line, and the account reads. The verifying round's prompt names the record and holds the first lines of the text `git show --remerge-diff` prints for the merge. The record of round 2 is committed, and its target is the commit of the merge record. The round's session ended by itself. Each of the two sessions' ledger entries ends after it starts.

**The case's reads ran on the fake adapter in place of the two sessions, as a probe.** A copy of the case file under the layer `daemon`, its two sessions given to the fake adapter's crafter, which concluded the merge and handed back an account, and to its proofer, which found nothing, ran once and passed. The chain stopped at the inspector's refused session after the gate, and the run printed each read. The copy was removed after the run. It does not show what a real session does, which is the orchestrator's run.

**The case's last assertion, that each session's entry ends after it starts, is seen red** against the daemon given none of the case's options, which runs on the fixed clock of the suite's worlds. Two probe copies ran in one call, the first with the clock and the second with no option given:

```
node scripts/test-in-electron.mjs test/test_tmp_merge_clock.test.ts test/test_tmp_merge_noclock.test.ts
      Tests  1 failed | 1 passed (2)
```

The second failed at that assertion, with `expected [ [ 'fix-pass', false ], …(1) ] to deeply equal [ [ 'fix-pass', true ], …(1) ]`. Both copies were removed after the run.

**The seams this phase touches**, each broken with `agentic mutate` under `test/daemon-merge-pass.test.ts`. The case file's call of `merge-pass-world.ts#movedIntoConflict`, without the wrap of the role adapter and without the store's change:

```
agentic mutate test/daemon-merge-pass.test.ts --replace 'movedIntoConflict(cleanups, handedWork, wrap(roleAdapter), { stored })' 'movedIntoConflict(cleanups, handedWork, roleAdapter, { stored })' --replace 'movedIntoConflict(cleanups, handedWork, wrap(roleAdapter), { stored })' 'movedIntoConflict(cleanups, handedWork, wrap(roleAdapter), {})' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts --bail=1" --out <scratch>/mut-call
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (168.8s)
```

`movedIntoConflict`'s change of the store, and its pass of the daemon's further options to `standing`:

```
agentic mutate test/merge-pass-world.ts --replace 'map((item) => stored({ ...item, pullRequest }));' 'map((item) => ({ ...item, pullRequest }));' --replace '{ ...given.daemon, world: from, roleAdapter }' '{ world: from, roleAdapter }' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts --bail=1" --out <scratch>/mut-world
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (81.3s)
```

The survivor is the pass of the daemon's options, which only H3's case gives. No case of the suite holds it. H3's run holds it by the assertion on each session's time, which the probe above showed red with no option given (commit `3fd935297`). The model the bundle gives is printed and asserted by nothing. `<scratch>` is the crafter's scratch directory of this phase, `<scratchpad>/1797778103-a-merge-git-cannot-finish-goes-to-the-crafter/phase-3/`, and each command ran in `apps/desktop`.

**What row 12 of *Alternatives considered* left to this phase: the places that list the scripts `role:run`, the files of the role bundle and the folders of `trail/`.** Method: `git grep -n -I "role:run:proofer\|role:run:cut\|role:run:proposal" -- . ':(exclude)agentory/threads'`, then `git grep -n -I "role:run\|OWLERY_ROLE_RUN" -- docs README.md CLAUDE.md apps/desktop/scripts scripts`. It is a sample of the spellings searched. The first printed `apps/desktop/package.json`, which gains the script, and the headers of `role-session.test.ts`, `role-session-proposal.test.ts` and `cut-daemon.ts`, each of which lists only the scripts that run its own file, so none changes. The second printed nothing. The phase adds no file to the role bundle and no folder to `trail/`.

**The phase's runs**, each in `apps/desktop` at `3fd935297`. H3's file without the variable, where it runs no case:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-session-merge.test.ts
      Tests  1 skipped (1)
```

The file the phase changed, then slowed once:

```
node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts
      Tests  5 passed (5)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts
      Tests  5 passed (5)
```

```
pnpm run typecheck
> tsc --noEmit
```

The typecheck exited 0. `test/role-session-merge.test.ts` ran slowed in no run, since without its variable it runs no case. `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed printed 624 test files, nearly all of them for `apps/desktop/package.json`. This is the plan's last phase, and the broad gate runs each of those files, the built-app files among them since `package.json` is an input of `test:app`, so they are the broad run's (the plugin's `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, the row *Phase boundary*). The run of H3 with real sessions is the orchestrator's, as the plan's row gives it. No path of the `screenshots` entry of `Check inputs` changed, so no screenshot run is owed. The records root's `config.json` names no `Fast checks` key, so no run of one was taken.
