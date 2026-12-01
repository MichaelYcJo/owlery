# Inspection: 1796100366-the-chain-and-its-cases-stand-in-two-huge-files

The audit read HEAD `df376b69` against the base `origin/release/v0.3.1`, which resolves to `39d33ea2`. The release branch has no local ref here and no upstream, so `origin/release/v0.3.1` was the first ref that resolved.

Step 1 holds. `trail/gate.md` names the run `e81bc0cb against 39d33ea2`. That commit is an ancestor of HEAD. `git log --ignore-submodules=none --no-merges --name-only e81bc0cb..HEAD ^39d33ea2` lists one commit, `df376b69`, which touches only `trail/gate.md` of this work item (executed).

Step 2 holds. `agentic pr-body <item> --body <scratch>/pr-body.md --base 39d33ea2 --check` exited 0 and printed `matches` (executed).

No `agentory/parity.json` is tracked, so no comparison with an original is owed (executed, `git ls-files`).

The code holds every promise this part makes. All the claims re-run below hold. The verdict is withheld for one reason only: three rows of `gaps.md` `## Not verified` are still open. The rows are the orchestrator's account of the runs it took on the real path. `agents/inspector.md` step 4 makes an open row a reason to withhold, unless the row names a person whose run needs a platform the orchestrator's machine also lacks, and `frame/questions.md` holds that row as the person's. None of the three rows is such a row.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| S4 and H1. Each of the base's 216 top-level definitions of `chain.ts` stands once in `chain.ts` or `chain/*.ts`, with its text and attached comment. The only change is a leading `export` on `listed`, `listedWords`, `firstRefusal`, `afterBatch`, `diffGiven`, `openingLine` and `blocksOf`. `chain.ts` exports the base's 173 names, values as values and types as types. | `trail/phases/phase-1.md` *The proof of the move*; `trail/phases/phase-2.md` *The proof of the move*; `trail/rounds/round-1.md` *Confirmations* | `node test_tmp_s4.cjs <HEAD> <at-base clone>`, the inspector's probe on TypeScript 5.9.3's parser and checker, in `<scratchpad>/<item>/inspector/` | holds (executed). It printed `base defs 216, head defs 216, export added 7` with those seven names, `chain.ts at head: 0 statements besides imports, all re-exports: true`, `base exports 173, head exports 173, export departures 0`, `unit departures 0`, exit 0. The probe was shown failing on a copy of the HEAD files with `ROUNDS_CEILING = 6` changed to `7` and `BASE_NAMED_IN_A_PANE` removed from its re-export line. It printed `UNIT found 0 times`, `EXTRA in step.ts`, `MISSING BASE_NAMED_IN_A_PANE`, and exit 1. |
| S2. The suite lists the same 3,455 case names at the base and at HEAD. Sorted, both lists hash to `3e856ced…0d6b`. | `trail/phases/phase-1.md` *`frame/questions.md` Q1*; `trail/phases/phase-5.md` *The proof of the move* | `ELECTRON_RUN_AS_NODE=1 node_modules/.bin/electron node_modules/vitest/vitest.mjs list --json=<file>` in `apps/desktop`, once in the worktree at HEAD and once in the at-base clone at `39d33ea2`; then `LC_ALL=C sort`, `shasum -a 256` and `cmp` | holds (executed). HEAD lists 3,455 names in 117 files and the base lists 3,455 names in 103 files. Both hash to `3e856ced4242024511e32c8a243f983da4243958c7c09f3edb9fdb25a04a0d6b`, and `cmp` exits 0. Each base file's names equal the names of the files cut from it: 209 for `chain.test.ts`, 38 for `chain-handover.test.ts`, 40 for `role-bundle.test.ts`. With one name changed in a copy of the HEAD list, `cmp` exits 1. `git status --short` in the worktree printed nothing before and after. |
| S3. Every line of the three base test files stands in a file cut from it, except import lines and opening comments. | `trail/phases/phase-3.md`, `phase-4.md`, `phase-5.md` *The proof of the move* | a multiset comparison: the non-blank lines of each file at `39d33ea2` against the union of the files cut from it at HEAD | holds (executed). The lines that are missing are the names of the base's import of `chain`, import lines, and opening-comment lines: lines 2 to 8 of `chain.test.ts`, lines 8 to 10 of `chain-handover.test.ts`, and line 5 of `role-bundle.test.ts`. No other line is missing. |
| S6 and S7. `chain.ts` holds no definition, and no module of `chain/` imports `../chain`. | `frame/design.md` S6, S7; `trail/phases/phase-2.md` | the two searches of `frame/design.md`, run from the top of the repository | holds (executed). Both print nothing and exit 1. At `39d33ea2`, the first search prints 216 lines. |
| S1. Outside this work item's records, the diff names only `chain.ts`, the folder `chain/`, the files of H3, and the files of H4. | `frame/design.md` S1; `trail/rounds/round-1.md` *Confirmations* | `git diff --name-only 39d33ea2..HEAD -- . ':(exclude)agentory/threads/'` | holds (executed). It names the workflow, `apps/desktop/package.json`, `chain.ts`, the ten modules of `chain/`, and the seventeen test files of H3's table, and nothing else. `chain/index.ts` does not exist. |
| S5 and #532 *Done when*, for this part's files. No file stands past 800 lines. | `trail/phases/phase-5.md` *S5* | `wc -l` on `chain.ts`, `chain/*.ts` and the test files the diff names | holds (executed). The sizes run from 75 (`chain.ts`) to 767 (`role-bundle.test.ts`). |
| G1, and the line counts the changelog gives for release 0.3.0 | `frame/design.md` G1; `changelog.md` | `git show 39d33ea2:<path> \| wc -l` on the four files | holds (executed). The counts are 2,770, 4,168, 1,092 and 1,151. |
| H3. Each file holds the groups its row gives. | `frame/design.md` H3 | `grep -n '^describe\|^  describe'` on the cut files at HEAD | holds (executed). The divided groups *a work item's chain* and *the role bundle* repeat their opening line, as *Scope* item 4 allows. |
| *Scope* item 5. Each file names its layer. | `trail/phases/phase-3.md` to `phase-5.md` *The layer each file names* | `head -1` of each test file the diff names, at HEAD and at the base | holds (executed). The lines read as the phase records state them. At the base, `chain.test.ts` and `chain-handover.test.ts` named `pty` and `role-bundle.test.ts` named `app`. |
| Phase 6's `seen red`. With `package.json` at 0.3.1 and the workflow still at 0.3.0, the case of G12 fails and the other 47 cases pass. | `trail/phases/phase-6.md` *The move, and the case seen red* | in the at-base clone, with `apps/desktop/package.json` taken from `df376b69` and nothing else changed: `node scripts/test-in-electron.mjs test/records-place.test.ts` | holds (executed). The run printed `Tests 1 failed \| 47 passed (48)`, exit 1. The failing case was *holds Owlery's own workflow to the one a setup writes for the app's version…*. Its diff expected `0.3.1` and received `0.3.0` on the step name and on both `--branch` lines. The clone's file was restored afterwards. |
| The cases pass at HEAD. This is a sample of the `logic` and `process` files, with the case of G12. | `trail/phases/phase-3.md`, `phase-5.md`, `phase-6.md` runs; `trail/rounds/round-1.md` *Probes* | `node scripts/test-in-electron.mjs test/records-place.test.ts test/chain.test.ts test/chain-store.test.ts test/chain-routing.test.ts test/role-bundle.test.ts test/role-bundle-review.test.ts test/layers.test.ts` in `apps/desktop` | holds (executed). The run printed `Test Files 7 passed (7)`, `Tests 154 passed (154)`, exit 0. |
| H4 and the version row of `## Removes`. The last release's number leaves both files and stands nowhere else that G12 does not keep. | `frame/design.md` H4, *Removes*; `trail/phases/phase-6.md` | `git grep -n '0\.3\.0' -- . ':(exclude)agentory/threads/' \| grep -v '^docs/\|view.test.ts'`; `git diff 39d33ea2...HEAD -- .github apps/desktop/package.json` | holds (executed). The search prints nothing. The diff moves `version`, the step name and both `--branch` lines to 0.3.1. |
| The broad gate passed at `e81bc0cb`. | `trail/gate.md` | none re-run, by rule 2 | read. The record names `e81bc0cb against 39d33ea2`, and only that record follows the run (step 1). |
| S8. The built app runs on the split. | `trail/phases/phase-1.md`, `phase-2.md`, `phase-6.md` | none re-run | read. The phase records report the built-app batch passing, and the gate's suite covers it. |
| S12's run on the real path: the `inspection` check fetching the check at the new pin | `gaps.md:9` | none. This needs a pull request event. | unverified, and the row is open (below). `git ls-remote origin` shows `refs/heads/release/v0.3.1` at `39d33ea2` and no tag `v0.3.1` (executed), so the workflow's first clone fails and its fallback clone has a ref to fetch. |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| The design | `chain.ts` is cut by caller into ten modules of `chain/` and keeps every export. The three test files are cut by subject, and every case keeps its name and body. The version moves to 0.3.1. Nothing else changes. | The diff, every claim re-run above, and the issue's *Scope* for the chain's part. The folds after phases 4 and 5 placed `chain-start-stopped`, `chain-handover-pane` and `role-bundle-review` in H3. G10 now reads 22 cases, and S1 includes H4's files. Design and plan agree with each other and with HEAD. | none |
| The build | Six phases, each with its record and its Status commit, and every move proved by S3 or S4. | `routing.md` reads `Implementation` `crafter`, and each of the plan's six phases has its `trail/phases/phase-N.md`. The probes above agree with the records' counts and hashes. | none |
| The last round | Round 2 opens no finding, confirms both findings of round 1, and leaves the runs on the real path to the orchestrator. | Its `target:` is `c07e9306`. After it come only this work item's records (`git diff c07e9306..HEAD -- agentory/threads/<item>/` shows round 2's record, one plan row and `trail/gate.md`). The record has no `fixed` finding that is left for the inspector to read. | none |
| The changelog | The chain's modules by subject; the cases kept with their names; the version and the check's pin at 0.3.1. | The diff, G1's base counts, and S2. | none |
| The orchestrator's part of the pull request body (`pr.md`) | `Part of #532`, with the title prefix `refactor:` quoted from the plan's row. | `routing.md` (the bound part closes the issue) and the plan's row *Which prefix the pull request's title takes*, quoted exactly. | none |
| The orchestrator's account in `gaps.md` `## Not verified`, and the plan's row of 2026-12-01 on `role:run` | Three rows stay open. The two rows on `test/role-session.test.ts` are left unrun on a cost judgment. S12's row is to be read at the pull request. | Its facts about the code hold. S4 holds (re-run above), and `test:app` collected the file in phases 1, 2 and 6 (read). | Each of the three rows stands open (`gaps.md:7`, `:8`, `:9`). No row names a person, and `frame/questions.md` holds none of them. See the reason in the verdict below. |

The plan's row on `role:run` (`frame/plan.md:87`) has two grounds that do not hold as written:

- **The cited source.** The row cites `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* for a run the orchestrator takes "where it judges that run worth its cost". That section has no such condition. It says the orchestrator takes each run that a phase handed back `unverified`. It also says a row stays `unverified` until the orchestrator closes it with the command it ran and the commit it ran at (read).
- **Who found S4.** The row says "rounds 1 and 2 found" that each definition was placed with its body unchanged. Round 2 says it carried the S4 probes from round 1 and did not establish them again (`trail/rounds/round-2.md`, the paragraph on facts it carried). This second point is recorded here and is not a reason for the verdict, because S4 holds by this inspection's own run.

S12 needs GitHub's runner, which the orchestrator does have. A `pull_request` event of type `opened` starts `owlery-inspection.yml` (`.github/workflows/owlery-inspection.yml`, `on.pull_request.types`), and a draft pull request sends that event. The rule in `agents/inspector.md` step 4 therefore applies to S12's row with no exception.

What the orchestrator owes, and nothing else:

- **S12's row (`gaps.md:9`).** Take the run on the real path. Opening the pull request as a draft starts the workflow. Then close the row with the run and the commit it ran at. The other way is to hold the run as a person's row in `frame/questions.md` and name that person in `gaps.md`, if the orchestrator finds that the run needs a platform its machine lacks.
- **The two `role-session` rows (`gaps.md:7`, `:8`).** Take `pnpm run role:run` in `apps/desktop` and close each row with the command and the commit. The other way is to place the rows as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* places a run the orchestrator does not take, which is a person's row in `frame/questions.md`.

Closing a row is a commit to `gaps.md` alone, so the broad run at `e81bc0cb` still counts (step 1). The next inspection re-reads those rows and the parties, and re-runs only the claims whose coordinates that commit touches.

Not judged here: round 2's question on the daemon part's overlap row (`frame/plan.md:67`), and the comment conflict with the daemon part at `chain/prompts.ts:69` and `:375`. Both concern another work item's branch and the order of merges. Neither is a fact of this HEAD. The orchestrator answers them, as rounds 1 and 2 name it.

```iadd
target: df376b69 against 39d33ea2
Verdict: withheld reason: the orchestrator's gaps.md Not verified rows stand open with no person named and no frame/questions.md row: gaps.md:9 (S12's run on the real path, the inspection check at the new pin, which a draft pull request's opened event starts) and gaps.md:7 and gaps.md:8 (the role-session cases, left unrun on a cost judgment at frame/plan.md:87 whose cited section, skills/implement/orchestration.md Orchestrator: the order inside a ticket, holds no such condition); close each row with the run and its commit, or place it as a person's row
```

## Second run, at `0482c4f6`

This run audits HEAD `0482c4f6` against `39d33ea2`, which `origin/release/v0.3.1` still resolves to.

Two commits follow the block above. `f3a5c5fd` commits `inspection.md`. `0482c4f6` changes `gaps.md` and `frame/plan.md` and nothing else. `git diff --stat df376b69..HEAD -- . ':(exclude)agentory/threads/'` prints nothing (executed), so no code, test or policy file changed. Each claim of the first run's `## Claims re-run` keeps its result, and none is run again. This run re-reads the three rows the first verdict named, and the parties.

Step 1 holds. `git log --ignore-submodules=none --no-merges --name-only e81bc0cb..HEAD ^39d33ea2` lists `0482c4f6` (`frame/plan.md`, `gaps.md`), `f3a5c5fd` (`inspection.md`) and `df376b69` (`trail/gate.md`). All three paths are under this work item's directory (executed).

Step 2 holds. `agentic pr-body … --body <scratch>/pr-body.md --base 39d33ea2 --check` exited 0 and printed `matches`, for the body rewritten at `0482c4f6` (executed).

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The workflow's step *the check, at Owlery 0.3.1*, run as written, fails at `v0.3.1` and fetches `release/v0.3.1` at `39d33ea2`. The cloned `chain_check.py` then reads the work item's records. | `gaps.md:9` (closed) | in `<scratchpad>/<item>/inspector-2/`, the step's two `git clone` lines with `RUNNER_TEMP` set to that directory; then `python3 <clone>/pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.1` in the worktree, without `--post` | holds (executed). The first clone printed `Remote branch v0.3.1 not found`, and the fallback exited 0 at `39d33ea2`. The check exited 0. It read `inspection.md` and named it as behind HEAD and withheld. It judged no ready pull request, because none exists. `git status --short` printed nothing afterwards. |
| `pnpm run role:run` at `f3a5c5fd`: `test/role-session.test.ts` passed 1 case and skipped 5, exit 0. | `gaps.md:7`, `gaps.md:8` (closed) | none re-run: the run starts a real `claude` on the owner's login | read. The log `<scratchpad>/<item>/role-run.log` ends with `Tests  1 passed \| 5 skipped (6)`. The case that passed is *answers from its definition, from the appended rules and from a file of the bundle…*. |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| The design, the build, the last round, the changelog, the orchestrator's part of the pull request body | Unchanged since the first run. | The first run's rows. `pr.md` and the changelog did not change, and the body check matches. | none |
| The orchestrator's account in `gaps.md` `## Not verified` | All three rows are closed, each with the command or step it ran and the commit it ran at. | The tree and the runs above. Each closing cell states what the run reached and what it left: 5 skipped cases, and the step on GitHub's runner to be read on the pull request. | none |
| The plan's row on `role:run` (`frame/plan.md:87`) | Rewritten in place. The run was taken at `f3a5c5fd`, and the row now cites the section without the condition it does not hold. | `gaps.md:7` and `:8`, and the log. | none |

**The run that closed the two `role-session` rows does not reach the chain's modules.** This is recorded and is not a reason for the verdict.

- **What the run covered.** `pnpm run role:run` sets `OWLERY_ROLE_RUN` to `1`, and that value takes one case, `test/role-session.test.ts:1033`. That case starts a `Daemon` and a work item, then gives the file's own fixed prompt to `Daemon#startRoleSession` as the proofer at a round. It starts no chain, and the case itself calls no unit of `chain.ts` (read, `test/role-session.test.ts:564-620`).
- **What it did not cover.** The four cases that run through the daemon's chain are `:626`, `:704`, `:786` and `:915`. They need `role:run:framer`, `role:run:crafter`, `role:run:cut` and `role:run:proofer`, and they stay skipped, as the closed rows say. The refusal case also stays skipped.
- **What holds the chain's lines instead.** The lines those four cases would reach are held by S4, re-run in the first run by the inspector's parser probe, which can fail. They are also held by S8's built-app batch and the broad gate, both read.
- **What the rows promised.** No promise of the frame names a run of those four cases. The rows' answer cell named `pnpm run role:run`, and the first verdict asked for that run without reading which case it takes.

Whether the four chain runs are owed for a move that changes no line is left to the orchestrator, and through it to the owner. They cost real `claude` sessions.

```iadd
target: 0482c4f6 against 39d33ea2
Verdict: cleared
```
