# Review round 1: 1796100366-the-chain-and-its-cases-stand-in-two-huge-files

```iadd
target: 809f29e7 against origin/release/v0.3.1
```

The round read the branch against `39d33ea2`, the commit `origin/release/v0.3.1` stands at. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/phases/phase-1.md` to `phase-6.md` whole at the target. No `pr.<lang>.md` stands, since `Commit and pull request language` is English. No earlier round record stands. The work moves code and cases, so the axes this round walked are the promises of #532 *Done when* for this part, the frame's scenarios S1 to S12, the handovers H1 to H4, and whether any behaviour changed. The axes *Inputs*, *Authorization*, *Query scope*, *Exclusions & boundaries*, *State transitions* and *Security* meet no changed unit: no definition's text changed (S4 below). The round added one axis of this change's own: which runs of the suite still cover a case once its file names a lighter layer. Finding 2 comes from that axis.

Facts this round carried from the phase records and did not establish again: the typecheck's exit 0 at each phase, the built-app batch of phases 1, 2 and 6 (S8), and the run of `test/role-bundle-app.test.ts` in phase 5. Each is a claim the round read and did not run. `## Not judged` names who answers each.

## Findings

### 1. The plan sends the daemon part to re-point a comment to `chain-start-stopped.test.ts`, which holds none of the rows the comment names

```iadd
severity: should
location: `agentory/threads/1796100366-the-chain-and-its-cases-stand-in-two-huge-files/frame/plan.md:67`, `agentory/threads/1796100366-the-chain-and-its-cases-stand-in-two-huge-files/trail/phases/phase-4.md:20`
evidence: executed `git grep -n -F 'daemon-work-items.test.ts' -- agentory/threads/1796100366-the-chain-and-its-cases-stand-in-two-huge-files/` at 809f29e7, which printed `frame/plan.md:67` and `trail/phases/phase-4.md:20`; read `apps/desktop/test/daemon-work-items.test.ts:835`, `apps/desktop/test/chain-routing.test.ts:117-126`, `apps/desktop/test/chain-start-stopped.test.ts:107`
```

Why it matters: the daemon part acts on this row when it moves `daemon-work-items.test.ts`. The row says that part "re-points the one comment when it moves that test file", and names the file to re-point it to. Re-pointed as the row says, the comment names a file that holds none of the cases it means, and the next reader opens the wrong file.

The grounds. `frame/plan.md:67` says: "A comment of `daemon-work-items.test.ts` names `chain.test.ts` for the rows of a refused start, which this part moves to `chain-start-stopped.test.ts`." `trail/phases/phase-4.md:20` states the same and adds "so a re-pointed comment names that file". The comment, at `apps/desktop/test/daemon-work-items.test.ts:835`, reads: "A merge's destination is refused before the issue is read where the clone names no default branch, as this repository with no remote, so its rows are `chain.test.ts`'s." It stands in the case that commits the routing of each route the form offers, and its loop leaves out the destination `merge`. So "its rows" are the routing rows of a route whose destination is a merge. Those rows are pinned by the case *writes the rows of the route and the destination the person chose…* of the group *the routing a first start writes*, `rows("whole", "merge")` and its neighbours at `apps/desktop/test/chain-routing.test.ts:117-126`. That group moved to `chain-routing.test.ts` in phase 3 (H3). The group *a start that is refused*, now in `apps/desktop/test/chain-start-stopped.test.ts:107`, holds no routing row of a merge destination: `grep -n '"merge"' apps/desktop/test/chain-start-stopped.test.ts` names only a `git merge` at line 281. The search on the file's name is a sample under contract rules 12 and 19: a statement of the same fact that does not name `daemon-work-items.test.ts` escapes it.

The fix for `frame/plan.md:67`, the sentence in the row's *Where both change* cell:

```markdown
A comment of `daemon-work-items.test.ts` names `chain.test.ts` for the routing rows of a merge's destination, whose case this part moves, with the group *the routing a first start writes*, to `chain-routing.test.ts`.
```

The fix for `trail/phases/phase-4.md:20`, the paragraph's last two sentences:

```markdown
The group *a start that is refused* now stands in `chain-start-stopped.test.ts`. The rows the comment names are the routing rows of a merge's destination, which phase 3 moved with *the routing a first start writes* to `chain-routing.test.ts`, so a re-pointed comment names that file. The comment is that part's file, and this phase does not touch it.
```

```iadd
verdict: fixed e7e9a997
answer: The finding holds: the comment at `apps/desktop/test/daemon-work-items.test.ts:835` stands in the case whose loop leaves out the destination `merge`, `rows("whole", "merge")` and its neighbours stand at `apps/desktop/test/chain-routing.test.ts:117-126`, and `grep -n '"merge"'` over `chain-start-stopped.test.ts` names only the `git merge` at line 281 (each executed or read at `4cd3bd92`). The framer's fold `4cd3bd92` rewrote `frame/plan.md:67` to name `chain-routing.test.ts`. `e7e9a997` rewrites `trail/phases/phase-4.md:20`. The paste-ready text replaced the paragraph's last two sentences only, and left its first sentence saying that the overlap row names the rows of a refused start and `chain-start.test.ts`, which `frame/plan.md:67` no longer says at `4cd3bd92`. So the pass wrote the whole paragraph in its own words: it names the comment's rows as the routing rows of a merge's destination, says that `chain-start-stopped.test.ts` holds none of them, and keeps the paste-ready's last two sentences. The evidence command run again at `33525d1b`, `git grep -n -F 'daemon-work-items.test.ts' -- agentory/threads/1796100366-the-chain-and-its-cases-stand-in-two-huge-files/`, prints `frame/plan.md:67` and `trail/phases/phase-4.md:20`, which now name `chain-routing.test.ts`, and lines 18, 21, 23 and 28 of this record, which are the proofer's and stand.
```

### 2. A change of the role bundle's text no longer runs the cases that pin that text before the broad gate

```iadd
severity: should
location: `apps/desktop/test/role-bundle.test.ts:1`, `apps/desktop/test/role-bundle-review.test.ts:1`, `apps/desktop/scripts/tests-reading.mjs`, `agentory/threads/1796100366-the-chain-and-its-cases-stand-in-two-huge-files/gaps.md`
evidence: executed `node apps/desktop/scripts/tests-reading.mjs apps/desktop/role-bundle/agents/proofer.md apps/desktop/role-bundle/agents/inspector.md` in Electron's Node at 809f29e7 and at 39d33ea2, exit 0 with no file printed at either; executed `head -1` of each test file that names `role-bundle/` at both commits; read `agentory/config.json` (`Check inputs`, `test:app`), `apps/desktop/package.json:17`, `apps/desktop/vitest.config.mts`, `docs/testing.md` *The runs of a work item*
```

Why it matters: a later work item that edits a text of `apps/desktop/role-bundle/`, as the bound part of #532 edits `agents/framer.md`, runs what the daemon's prompt names for that change. It is told to run the heavy command `test:app`, since `Check inputs` gives `test:app` the folder `apps/desktop/role-bundle/`, and the test files `Tests reading paths` prints, which are none. At the base `role-bundle.test.ts` named `// layer: app`, so `test:app` (`node scripts/test-in-electron.mjs --project app`, `apps/desktop/package.json:17`) ran its 40 cases, among them every case that pins the bundle's text. At the target those cases stand in `role-bundle.test.ts`, which names `// layer: process`, and `role-bundle-review.test.ts`, which names `// layer: logic`. Neither is in the `app` project, and the listing names neither, since a case reads the bundle with `readFileSync` and no import reaches the text. So a sentence of the bundle that breaks a pinned case passes every run of the phase and every round, and first fails at the broad gate, after the rounds have settled.

The grounds. The layer lines follow `docs/testing.md` *The layers*, which asks for the lightest layer, and *Scope* item 5 of this work. The frame weighed the move in `frame/plan.md` *Alternatives considered* row 11, whose failure scenario is a case's time and not the runs that cover it. The gap was in the tree before this work: at both commits the files `claude-adapter`, `round-record`, `stage-models`, `workflow`, `pr-check`, `daemon` and `daemon-inbox`, each `.test.ts` and of no `app` layer, name the folder `role-bundle`, and no listing names them for a change of a file in it. This work adds the two files that hold the bundle's own text cases to that set, and they were the ones the `app` batch covered. That list of readers comes from `grep -l '"role-bundle"\|role-bundle/'` over `apps/desktop/test` and is a sample: a case that builds the path another way escapes it. The fix the listing needs, naming the readers of `apps/desktop/role-bundle/` as `scripts/suite-reads.mjs` names the readers of a document, changes what `Tests reading paths` prints. That is new behaviour, outside this work's *Scope*, so this finding asks for the gap to be recorded and filed and leaves the code as it stands.

The fix for `gaps.md`, the section `## Not done`, which reads "nothing" at the target:

```markdown
## Not done

- The listing of the test files that read given paths (`apps/desktop/scripts/tests-reading.mjs`) names no test file for a change of a text under `apps/desktop/role-bundle/`, since the cases read those texts with `readFileSync` and no import reaches them. At 0.3.0 the `app` batch that `Check inputs` owes for such a change ran `role-bundle.test.ts`, whose cases pin the bundle's text. This work gave those cases the layers `process` and `logic` (*Scope* item 5), so the batch no longer runs them, and a change of the bundle's text runs them first at the broad gate. Naming the readers of the bundle in the listing changes what the listing prints, which this work's *Scope* leaves out. It is the follow-up issue the orchestrator files and names here.
```

```iadd
verdict: fixed 33525d1b
answer: The finding holds: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/role-bundle/agents/proofer.md apps/desktop/role-bundle/agents/inspector.md` printed no file and exited 0 at `4cd3bd92`, and the first line of `role-bundle.test.ts` reads `// layer: app` at `39d33ea2`, `// layer: process` at `4cd3bd92`, and that of `role-bundle-review.test.ts` `// layer: logic` (executed). `33525d1b` writes the row into `gaps.md` `## Not done`. The paste-ready text was applied with two changes. Its first sentence stated in the present what the listing prints, which #562's fix will make false with no edit of this row, so the row dates it to `4cd3bd92`, after contract rule 19. Its last sentence asked for the issue the orchestrator files, so the row names #562, which the orchestrator filed. The code at the finding's locations `role-bundle.test.ts:1`, `role-bundle-review.test.ts:1` and `scripts/tests-reading.mjs` stands as it is, since the finding asks for no change there, and #562 holds the listing's fix.
```

## Confirmations

What matched, S1 (executed): `git diff --stat 39d33ea2..809f29e7 -- . ':(exclude)agentory/threads/'` names `.github/workflows/owlery-inspection.yml`, `apps/desktop/package.json`, `apps/desktop/src/daemon/chain.ts`, the ten files of `apps/desktop/src/daemon/chain/`, and the seventeen test files of H3's table, and no other path. No helper file was written, as phases 3 to 5 claimed.

What matched, H1 and S4 (executed): a probe on TypeScript's parser read the base's `chain.ts` and the target's `chain.ts` and `chain/*.ts`. It found 216 top-level definitions at the base and 216 in the modules, each placed once, each with its statement's text unchanged but for a leading `export`. That word was added to `listed`, `listedWords`, `firstRefusal`, `afterBatch`, `diffGiven`, `openingLine` and `blocksOf`, as phases 1 and 2 claimed. `chain.ts` holds no statement but its ten re-export lines. They re-export the base's 173 exported names, each from the module that declares and exports it, with `type` on exactly the interfaces and type aliases, and no other name. A comparison of the line counts of the base's `chain.ts` against the target's eleven files left out only import lines, the banners and the lines of the opening comment, and added only import lines, opening comments, re-export lines and the seven `export` lines.

What matched, S6 and S7 (executed): both searches of `frame/design.md` print nothing and exit 1 at the target. The value imports among the modules of `chain/` form no cycle (read, `apps/desktop/src/daemon/chain/*.ts`, the import lines). So the modules load in an order no top-level line can meet half-made, which phase 2 claimed only of the cycle it removed.

What matched, S2 (executed): vitest's listing (`list --json`, run in Electron's Node as phase 1 recorded for `frame/questions.md` Q1) gives 3,455 case names in 103 files at `39d33ea2` and 3,455 in 117 files at the target. Sorted, both hash to `3e856ced4242024511e32c8a243f983da4243958c7c09f3edb9fdb25a04a0d6b`, the hash phase 1 recorded, and no name stands in one list and not the other.

What matched, S3 (executed): the same comparison of line counts, run for each of the three test files at the base against the files cut from it, found every line of the base among them. The only lines missing were import lines and lines of the opening comments. The added lines are import lines, layer lines, opening comments, the head constants and helpers that phases 3 to 5 name as repeated, and the repeated opening and closing lines of the divided groups *a work item's chain* and *the role bundle* (*Scope* item 4).

What matched, H3 (read): each file's top-level and nested groups, listed by `grep -n '^describe\|^  describe'`, are the groups H3's table gives it. The only case outside `role-bundle.test.ts` that names `agents/framer.md` is the pair `["agents/framer.md", "opus"]` at `apps/desktop/test/role-bundle-app.test.ts:67`, which reads the built bundle, as phase 5 claimed. No file of H3 imports `../src/daemon/chain` (*Alternatives considered* row 15; executed, `grep -ln`, exit 1).

What matched, S5 (executed): `wc -l` gives `chain.ts` 75 lines, the modules of `chain/` 108 to 447, and the files of H3 143 (`role-bundle-review.test.ts`) to 767 (`role-bundle.test.ts`). None stands past 800.

What matched, the cases pass at the target (executed): `node scripts/test-in-electron.mjs` in `apps/desktop` over the six `logic` files cut from `chain.test.ts`, `role-bundle-review.test.ts`, `role-bundle.test.ts` and `layers.test.ts` passed 166 of 166, under the layer each names. The same launcher over the eight `pty` files of H3 passed 122 of 122, the longest at 53.5 s of the layer's 60 s.

What matched, S12 and H4 (executed and read): `node scripts/test-in-electron.mjs test/records-place.test.ts` passed 48 of 48 at the target. The diff moves `apps/desktop/package.json` `version` to `0.3.1`, and the step name and the two `--branch` lines of `.github/workflows/owlery-inspection.yml` with it. `git grep -n '0\.3\.0'` outside the records names only `apps/desktop/test/view.test.ts` and lines of `docs/` that name release 0.3.0 in history, as phase 6 claimed.

What matched, the records against the code (read): `changelog.md` names each module with the subject it holds, and says each case keeps its name, options and body and the suite lists the same names; the probes above hold each. `gaps.md` *Not verified* names the orchestrator for each of its three rows. `pr.md` quotes the two cells of the plan's row on the title's prefix as the plan holds them.

One coordinate a reader meets is no finding. `apps/desktop/test/chain-start-stopped.test.ts:439`, a comment inside a case's body, says that `chain-handover.test.ts` holds the case of a chain stored running that the next daemon starts again, and that case now stands in `chain-handover-cut.test.ts`. Phase 5 names it and leaves it, since S3 and *Scope* keep every case's body byte for byte.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The project's typecheck at the target. Each phase record claims exit 0. Contract rule 2 gives it to the broad gate, so this round did not run it. | `apps/desktop` | the orchestrator, at the broad gate |
| The built-app files: the batch of S8 and `test/role-bundle-app.test.ts`. Phase 5 claims 5 of 5, and phase 6's batch 257 passed and 11 skipped. The round read that the file's cases moved unchanged (S3 above) and ran none of them. | `apps/desktop/test/role-bundle-app.test.ts` | the orchestrator, at the broad gate |
| S12's run on the real path: the `inspection` check fetching the check at the new pin from GitHub. | `.github/workflows/owlery-inspection.yml` | the orchestrator, at the pull request (`gaps.md` *Not verified*) |
| The cases of `test/role-session.test.ts` that need a real `claude` run. | `apps/desktop/test/role-session.test.ts` | the orchestrator, by `pnpm run role:run` where it judges the run worth its cost (`gaps.md` *Not verified*) |
| A merge conflict the plan's row on the daemon part does not foresee. That row says the two parts change no file in common. The daemon part's commit `426ae4c2`, on `origin/refactor/532-the-daemon-holds-every-subject-in-one-class`, rewrites two comment lines of `chain.ts` to cite `daemon-role-sessions.ts#withScratch`. This part moved those lines to `apps/desktop/src/daemon/chain/prompts.ts:69` and `:375`. Whichever part merges the base second meets the conflict, and that part's resolution owes the two citations in `chain/prompts.ts`. The row was read on 2026-12-01, before that commit, so this round opens no finding on it. | `apps/desktop/src/daemon/chain/prompts.ts:69`, `apps/desktop/src/daemon/chain/prompts.ts:375` | the orchestrator, which orders the merges, and the daemon part's build at its merge of the base |

## Probes

| Command | Result |
|---|---|
| `node h1.cjs` in the round's scratch directory, TypeScript's parser over `git show 39d33ea2:apps/desktop/src/daemon/chain.ts` and the target's `chain.ts` and `chain/*.ts` | `base decls 216 base exported 173`; `head re-exported 173 other statements in chain.ts 0`; `module decls 216 unplaced/differing 0 export added listed,listedWords,firstRefusal,afterBatch,diffGiven,openingLine,blocksOf`; `bad 0` |
| `python3 ms.py` in the round's scratch directory, the counts of non-blank lines at `39d33ea2` against the target, for `chain.ts` and for each of the three test files against the files cut from it | only import, comment, banner, re-export, layer, repeated head and repeated group lines differ (S3, S4 above) |
| `ELECTRON_RUN_AS_NODE=1 node_modules/.bin/electron node_modules/vitest/vitest.mjs list --json=<file>` in `apps/desktop`, at the target and at `39d33ea2` | exit 0 both; 3,455 names each, sorted hash `3e856ced…0d6b` both, no name in one list alone |
| `node scripts/test-in-electron.mjs` on `test/chain.test.ts`, `test/chain-prompts.test.ts`, `test/chain-orchestrator.test.ts`, `test/chain-answers.test.ts`, `test/chain-routing.test.ts`, `test/chain-store.test.ts`, `test/role-bundle-review.test.ts`, `test/role-bundle.test.ts`, `test/layers.test.ts` | exit 0; 9 files, 166 cases passed |
| `node scripts/test-in-electron.mjs` on `test/chain-build.test.ts`, `test/chain-frame.test.ts`, `test/chain-start.test.ts`, `test/chain-start-stopped.test.ts`, `test/chain-route-change.test.ts`, `test/chain-handover.test.ts`, `test/chain-handover-pane.test.ts`, `test/chain-handover-cut.test.ts` | exit 0; 8 files, 122 cases passed |
| `node scripts/test-in-electron.mjs test/records-place.test.ts` | exit 0; 48 cases passed |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/role-bundle/agents/proofer.md apps/desktop/role-bundle/agents/inspector.md`, in Electron's Node, at the target and at `39d33ea2` | exit 0 both, and no file printed at either |
