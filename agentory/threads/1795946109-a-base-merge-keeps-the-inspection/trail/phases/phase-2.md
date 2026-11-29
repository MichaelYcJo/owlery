# Phase 2: 1795946109-a-base-merge-keeps-the-inspection

## What this phase found

### The frame against the tree

The phase started at `b360046a`, the frame folded after phase 1. `scripts/gate.mjs` and `apps/desktop/test/repository-gate.test.ts` stand as `frame/design.md` G15 and *Scope* item 8 read them at `a372da03`: no commit after it changed either (`executed`: `git log --oneline a372da03..b360046a -- scripts/gate.mjs apps/desktop/test/repository-gate.test.ts` printed nothing).

*Scope* item 8 says "Otherwise it decides as today". The build reads it as: where no run of the work item applies, the gate decides from the nearest base as before. Where a run applies, the gate decides from the run alone, on both sides. A change since the run can hold code the change since the nearest base does not, a base's code that a merge brought, which is S4. It can also hold documents alone where the branch's own change holds code that the run already passed, which is S5.

### Q2 takes its default: the gate reads the two forms itself

The readers that stand are the daemon's, `decision-record.ts#workItemDirectories` and `inspection-records.ts#readGate` on `record-blocks.ts`, which are TypeScript that `scripts/` cannot load without the app's build, and the check's, `pr-check/lib/routing.py` and `pr-check/lib/fields.py`, which are Python (`read`). So `scripts/gate.mjs#newestRun` reads each form in the one spelling its writer gives. The `routing.md` row is `| Branch | <name> |`, the spelling of `templates/records/sdd-routing.md` and of every routing of this repository (`executed`: `git grep -h '^| Branch' -- 'agentory/threads/*/routing.md'`). The run is the one line `run: <commit> against <commit>` of the last `iadd` block of `trail/gate.md`, which `inspection-records.ts#gateText` writes. The routing is read from the working tree, as the daemon finds a work item, and the gate's record as HEAD holds it, as `chain.ts#standingOf` reads a run. Anything else, a second `Branch` row, a second routing that names the branch, an open fence, a block of another shape, a run of a commit HEAD does not hold, and a HEAD on no branch, is no run, and the gate decides from the nearest base. That fallback is the gate as it was, and `gaps.md` names what it costs for records written by hand.

### Departures from the frame

- **The gate's sentence names the run by its record**: "The change since the newest run of `agentory/threads/<id>/trail/gate.md` at `<commit>` …", where *Scope* item 8 says the gate names the run's commit as its base. The sentence names both.
- **Two cases beside *Scope* item 8's two**: one holds the fallback for each history of the paragraph above, and one holds that the run's own record commit is a change of documents alone and that a code change in the working tree after the run runs the suite.
- **`git` failures in `newestRun` answer no and end nothing**, through a helper of its own (`asked`), where every other call of git in the gate ends it at 1. The head comment says so.

### Seen red

*Scope* item 8's two cases and the case of the run's own record failed against the gate at `b360046a` (`executed`: `node scripts/test-in-electron.mjs test/repository-gate.test.ts` from `apps/desktop`, 3 failed of 14): the old gate read from `origin/release/v0.2.2` and ran the suite after the merge of `CLAUDE.md`, ran no suite after the merge of `y.ts`, and named the release branch where the run's commit is the base. The fallback case passes against the old gate, which read from the nearest base in every history, so each of its histories was shown red by the guard it names alone (below). The three histories it holds beyond the first draft, a run block of a second line, a fence left open below the run block and a `Branch` row written twice, were added after the first mutation plan named guards no case reached.

### Mutation

`agentic mutate ../../scripts/gate.mjs` over the cases of `describe("a change since the work item's newest run")`, from the committed file (`executed`): 8 mutants, 8 red. Each of these was broken alone: the run's base taken at all (`if (run !== null)`), the one `Branch` row, the one routing that names the branch, the test that HEAD holds the run's commit, the run line read from the last block rather than from any line, the open fence, the block of one line, and the sentence that names the run's record.

### What the phase ran

Each test command ran from `apps/desktop` once no other worktree's `vitest`, `agentic gate` or screenshot run showed in `ps`, through a waiter under the crafter's scratch directory, but the first: the red run started while two processes of another worktree's `vitest` still showed (`executed`, `ps` counted 2 just before it). At `3289baa4`'s code, `node scripts/test-in-electron.mjs test/repository-gate.test.ts test/documents-check.test.ts` passed 21 cases, before the three histories were added, and `node scripts/test-in-electron.mjs test/repository-gate.test.ts` passed 14 cases with them (`executed`). `node --check scripts/gate.mjs` and `node scripts/documents-check.mjs` from the top level passed: "8 documents, each with its Korean twin" (`executed`). The gate itself, `node scripts/gate.mjs`, did not run: it is the broad gate, the orchestrator's (`gaps.md`).

No other test file reads `scripts/gate.mjs`: `git grep -l 'gate.mjs' -- apps/desktop/test` names `repository-gate.test.ts`, `documents-check.test.ts`, which ran, and `own-repository.ts`, a helper they load (`executed`). The policy text the change amends, `docs/testing.md` *The runs of a work item* and its Korean edition, is the settle's, from `frame/design.md` *Rule changes* (G14).

### The merge of the release branch that took #52

`b4dc48b9` merges `d8964bee`, the release branch's commit that holds #52's frame stage, into `ebe68251`. Their merge base is `d475473f`. Git conflicted in `apps/desktop/src/daemon/chain.ts` (two hunks) and `apps/desktop/test/chain.test.ts` (one hunk), at the places `trail/phases/phase-1.md` *#52's lines beside this phase's* names. Each hunk keeps both sides' meaning, judged against `frame/design.md` *Scope* item 6 for this side and against #52's diff, read with `git diff d475473f d8964bee -- apps/desktop/src/daemon/chain.ts`, for the other.

- **`standingOf`'s comment.** It keeps this side's sentence: the branch's own commits after the last record's target, `droppedSinceGate` and the paths at which the cleared commit's inspection lapsed by the head. It takes #52's `Planning` into the list of the routing's rows. The sentences #52 added after that list, on `frame/design.md` and on where the build is read, merged without a conflict.
- **`standingOf`'s body.** #52's lines read the build where a step reads it (`planning`, `reads`, `forked`, `built`, `framed`). They replace the old `forked` and `built`, which this side did not change. This side's `clearedCommit`, `droppedSinceGate` and `sinceCleared` follow them. `against` stays above `last`, where phase 1 moved it, and #52's `forked` reads it there.
- **`NOTHING` in `chain.test.ts`.** The literal holds both sides' fields: `droppedSinceGate: []` and `sinceCleared: null` from this side, `planning: null` and `framed: false` from #52's.
- **#52's case "reads a frame Owlery's frame stage committed …" in `pr-check.test.ts`.** Git merged it with no conflict. Its `Standing` literal took `droppedSinceGate: []` and `sinceCleared: null`, which the typecheck requires. The literals were listed by `git grep -n -w sinceGate -- apps/desktop`, since `Standing` requires that field. Besides `chain.ts`'s interface, `gateHolds` and `standingOf`'s return, the list holds whole literals at two places: `NOTHING` and this case. The other lines of the list are in `chain.test.ts`, and each is a partial object laid over a spread of `NOTHING` (`executed` for the list, `read` for the lines).

Git merged the rest of both sides with no conflict, and the merged text was read against the two sides (`read`). `Standing` holds #52's `planning` and `framed` and this side's `droppedSinceGate` and `sinceCleared`. `stepOwed` holds #52's line for `frame` and `framed` after the route's line, and this side's inspection condition and `cleared` at the end. `gateHolds` stands as this side wrote it. `inspection-state.ts#owedSays` holds #52's `frame` and `framed` sentences below this side's `lapsedSays`. `worktrees.ts`, and with it the fork that `pathsOfCommits` takes, is this side's alone: #52's diff does not touch the file.

The merge's message carries no `# Conflicts:` line (`executed`: `git log -1 --format=%B`). Each command ran from `apps/desktop` once no `vitest`, `agentic gate`, `agentic mutate` or screenshot run showed in `ps`, through a waiter under the merge's scratch directory (`executed`).

- `node scripts/test-in-electron.mjs test/chain.test.ts` passed 137 cases in 52.6 s.
- `node scripts/test-in-electron.mjs test/chain-gate.test.ts test/chain-inspection.test.ts test/inspection-state.test.ts` passed 53 cases.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pr-check.test.ts` passed 31 cases in 57.9 s, #52's frame case and this side's merge case among them.
- `tsc -p` over a scratch `tsconfig.json` that extends `apps/desktop/tsconfig.json` passed. It names `chain.ts`, `inspection-state.ts`, `worktrees.ts`, `test/chain.test.ts` and `test/pr-check.test.ts`, and it read 62 files of `src` and `test` with their imports.

The whole suite, the project's typecheck and the broad gate did not run (`unverified`). They are the orchestrator's.
