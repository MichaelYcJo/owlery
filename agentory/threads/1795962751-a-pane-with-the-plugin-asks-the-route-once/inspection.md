# Inspection: 1795962751-a-pane-with-the-plugin-asks-the-route-once

The audit ran at `90b7177e`. The base `release/v0.3.0` resolved through `origin/release/v0.3.0` to `1f591805` (executed: `git rev-parse --verify --quiet`; `release/v0.3.0@{upstream}` and `release/v0.3.0` answered nothing). The newest run of `trail/gate.md` names `e6c5186a`, an ancestor of HEAD. `git log --ignore-submodules=none --no-merges --name-only e6c5186a..HEAD ^1f591805` printed one commit, `90b7177e`, and one path under the work item's directory, `trail/gate.md` (executed). `agentic pr-body <item> --body <the prompt's file> --base 1f591805 --check` exited 0 (executed). `git show --cc 6fcad2a8` printed no hunk, so the merge of the base resolved nothing by hand (executed). Git carries no `agentory/parity.json` (executed: `git ls-files`), so no comparison with an original is owed.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Each new case was seen red before the code: the `paneHead` case fails at line 33, the `toEqual` of the last three lines, and the `directHead` case at line 45, the `toBe` (seen red) | `trail/phases/phase-1.md:9` | In a `git clone --no-local` of the branch at `90b7177e`, `<scratchpad>/1795962751-…/at-base/`, `pane-chain.ts` restored from the base `1f591805` and HEAD's cases kept, then `node scripts/test-in-electron.mjs test/pane-chain.test.ts` in `apps/desktop` | Holds. Exit 1, 2 failed and 7 passed: `paneHead` at `test/pane-chain.test.ts:33:40` and `directHead` at `test/pane-chain.test.ts:45:26`, the guards each case names. Executed |
| The fix pass's changed case was seen red against `pane-chain.ts` as it stood at `fa55f8c3`, at `pane-chain.test.ts:33` (seen red) | `trail/rounds/round-1.md:49` | The same clone, `pane-chain.ts` restored from `fa55f8c3`, then `node scripts/test-in-electron.mjs test/pane-chain.test.ts -t paneHead` | Holds. Exit 1, 1 failed and 8 skipped, at `test/pane-chain.test.ts:33:40`. The file was then restored to HEAD and `git status --short` showed only the two `node_modules` links. Executed |
| `pane-chain.test.ts` with `chain-command.test.ts`, which imports `DIRECT_SAYS` from the changed file, passes with 52 cases (executed) | `trail/phases/phase-1.md:15`, `trail/rounds/round-1.md:49` | The same clone at HEAD, `node scripts/test-in-electron.mjs test/pane-chain.test.ts test/chain-command.test.ts` | Holds at `90b7177e`: exit 0, 2 files and 52 cases passed. Executed |
| Each `from` of `## Rule changes` stands once in the edition it names | `trail/rounds/round-2.md:37` | A count of each `from` text in `docs/architecture.md` and `docs/architecture.ko.md` at HEAD | Holds: 1 for each of the four. Executed |
| The three commits of phase 1 carry no `IADD-Routing:` trailer, and the chain check refuses none of them | `frame/plan.md:58` | `git log -1 --format=%B <c> \| grep -c '^IADD-Routing:'` for `b01496e8`, `c8208698` and `0b6dbb07`; `chain_check.py --baseline 1f591805 --root <worktree> --worktree` | Holds: 0 for each. The chain check exited 0 and named only the missing inspection. Executed |
| The heads' new text is *Data & interfaces*' text, word for word | `frame/design.md:57-63`, `trail/rounds/round-1.md:80` | Read `apps/desktop/src/daemon/pane-chain.ts:59` and `:42` against `frame/design.md:59` and `:63` | Holds. Read |
| Q1 is deferred to the owner's walk of the built app in #57 | `frame/questions.md:13` | `gh issue view 57 --json comments` | Holds: a comment of 2026-11-29T15:21Z (2026-11-30 in the owner's zone) asks the walk to open a pane with the plugin enabled and to see one route question and no `routing.md` before `start`, and a direct-route pane asking none. Executed |
| The beyond-the-issue items are filed (`frame/design.md:69-72`, *Scope* *Out* `:39`) | `frame/design.md:69-72` | `gh issue view 467`, `gh issue view 468`, `gh issue list --search` over several wordings | #467 holds the two `AskUserQuestion` spellings, and #468 holds the routing comparison and the count of a pane's questions. No issue for "the rest of the plugin's order in a pane on the Owl Chain" (`frame/design.md:72`) was found. A sample of searches, and a filing the frame leaves to the orchestrator, not a claim of a record. Executed |
| `## Removes` names nothing, and the changelog names no removal | `frame/design.md:111`, `changelog.md` | Read | Nothing to confirm absent. Read |

The sample took the two `seen red` claims that the build and the fix pass rest on, the one `executed` count the phase and both rounds cite, and the claims of the fold's judgment row. Phase 1's `agentic mutate` runs (`trail/phases/phase-1.md:11`), its `daemon-word.test.ts` and `role-bundle.test.ts` runs (`:17`) and its scoped `tsc` (`:19`) were not re-run: the broad gate at `e6c5186a` ran the suite over them, and the mutations are covered by the base-code run above.

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| The design | Option (b): each of Owlery's two heads says the route the person answered in Owlery is the work item's, and the session takes no routing step another text names at the start; the choice reaches `docs/architecture.md` through `## Rule changes` at the settle; Q1 is a measurement | The build, the last round, the changelog, the orchestrator's part, the issue's options | None |
| The build | `pane-chain.ts#paneHead` gains two sentences and `#directHead` a paragraph, with the docstrings, and the two cases pin them whole | The design's *Scope* items 1 to 4, the tree at HEAD | None |
| The last round | Round 2 confirms both of round 1's closes and opens no finding | The tree at `bc4e8d6a`, whose code is HEAD's | None |
| The changelog | The chain head and the direct head say the route is Owlery's; the heads name no product; the docs rewrite is left to the settle | The design, the build | None |
| The orchestrator's part of the pull request body | `Closes #455`, quotes of *Scope* items 1, 2 and 5 and *Judgments of the run* row 1, each at its coordinate | The design and the plan at HEAD | None |
| The closing memo, a record that states the present | `gaps.md:9`: whether a real pane with the plugin enabled asks the route once is answered by "the orchestrator, in the built app, with `frame/questions.md` Q1" | — | `frame/questions.md:13`, changed at `e6c5186a` after round 2's target, defers Q1 "by the orchestrator to #57, the owner's walk of the built app by hand", and #57's comment holds it. `gaps.md:9` still names the orchestrator in the built app as the one who answers, and the pull request body copies both under *Not verified* and *Questions* |

`routing.md`'s `Implementation` row reads `crafter`, and the plan's one phase with a commit in its Status cell, `b01496e8`, has `trail/phases/phase-1.md`. *Why this way* gives the orchestrator's grounds for each row under the routing answer `agentic`: the grounds name what a pane's session reads before its first edit, and the diff changes those two heads and their cases and nothing else of the code. The last round names no `fixed` finding, so no fix stands for this inspection to read as a round would. The diff `bc4e8d6a..HEAD -- agentory/threads/<item>/` adds `trail/rounds/round-2.md`, `trail/gate.md` and Q1's new Status, and the statements of that Status's fact in the records that state the present were listed with `git grep -n -F -e 'in the built app' -e 'Q1' -- agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/` (a sample). Of those, `gaps.md:9` disagrees, and `frame/questions.md:13`'s *Options* cell, which offers either the orchestrator's run or #57's walk, stands as the options and not as the Status.

Two notes outside the verdict. The issue's *Done when* 1 is a behaviour no party measured. The design, the plan, `gaps.md` and Q1 all say so, and `Closes #455` takes effect only where the release branch merges into `main`, which stays the owner's act. *Done when* 2 is met through the settle, as `frame/questions.md:9` decided from the tree.

```iadd
target: 90b7177e against 1f591805
Verdict: withheld reason: gaps.md:9 (the closing memo) names "the orchestrator, in the built app" as who answers whether a real pane with the plugin enabled asks the route once, while frame/questions.md:13 at e6c5186a defers that measurement, Q1, to the owner's walk of the built app by hand in #57; the row's answerer is to name #57's walk
```

The audit ran again at `db440ba3`. The base `release/v0.3.0` resolved through `origin/release/v0.3.0` to `1f591805` again (executed: `git rev-parse --verify --quiet`; `release/v0.3.0@{upstream}` and `release/v0.3.0` answered nothing). The newest run of `trail/gate.md` still names `e6c5186a`, an ancestor of HEAD (executed: `git merge-base --is-ancestor`). `git log --ignore-submodules=none --no-merges --name-only e6c5186a..HEAD ^1f591805` printed three commits and one path under the work item's directory for each: `90b7177e` (`trail/gate.md`), `d6858627` (`inspection.md`) and `db440ba3` (`gaps.md`) (executed). `agentic pr-body <item> --body <the prompt's file> --base 1f591805 --check` exited 0 (executed). Since the earlier block's target `90b7177e`, `d6858627` touched only `inspection.md` and `db440ba3` only `gaps.md`, so the one coordinate of a claim a commit touched is `gaps.md:9`, and no claim of the code is re-run.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The row of whether a real pane with the plugin enabled asks the route once is answered by the owner's walk of the built app by hand in #57, to which Q1 is deferred | `gaps.md:9` at `db440ba3` | `git show db440ba3`; read `frame/questions.md:13`; `gh issue view 57 --json comments` | Holds. The commit changes that one cell and nothing else. Q1's Status reads "deferred 2026-11-30 by the orchestrator to #57, the owner's walk of the built app by hand", and #57 (open, "nobody has worked through milestone 3 in the built app by hand") holds the comment of 2026-11-29T15:21Z that asks the walk for a plugin-enabled pane with one route question and no `routing.md` before `start`, and a direct-route pane asking none. Executed |
| The statement of that answerer stands nowhere else in the records that state the present | the orchestrator's prompt | `git grep -n -F -e 'in the built app' -e 'Q1' -e '#57' -e 'the orchestrator, in' -- agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/` (a sample under rule 12) | Holds. The *Not judged* rows at `trail/rounds/round-1.md:103` and `trail/rounds/round-2.md:51` still name "the orchestrator, in the built app"; they state who answered at those rounds' targets `6fcad2a8` and `bc4e8d6a`, before Q1 was deferred at `e6c5186a`, and a round record is not among the records `agents/proofer.md` step 3 reads whole as the present. `frame/design.md:50`, `:70`, `frame/plan.md:17` and `:33` cite Q1 and name no answerer. `frame/questions.md:13`'s *Options* cell still offers the orchestrator's run or #57's walk, as the options and not as the Status. Executed |
| The frame's beyond-the-issue item "the rest of the plugin's order in a pane on the Owl Chain" is filed | `frame/design.md:72`, the orchestrator's prompt | `gh issue view 467 --json title,body,state` | Holds. #467 (open) says in its second paragraph that the plugin's order runs its own framer, crafter and review subagents beside the bundle's in such a pane and that #455 settles only the route, and its second *Done when* line asks which product's subagents run each stage to be written in `docs/architecture.md` with its grounds. Executed |
| The chain check refuses nothing but the inspection | `trail/gate.md`, `inspection.md` | `chain_check.py --baseline 1f591805 --root <worktree> --worktree` | Holds: exit 0, naming only the inspection behind HEAD and the earlier `withheld`. Executed |

The earlier block's re-runs of phase 1's and the fix pass's `seen red`, the 52-case run and the `## Rule changes` counts stand on code and docs no commit since `90b7177e` touched, so they were not re-run.

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| The design | As the earlier block reads it; unchanged since `90b7177e` | The build, the last round, the changelog, the orchestrator's part | None |
| The build | Unchanged since `90b7177e` | The design, the tree at HEAD | None |
| The last round | Round 2 confirms both of round 1's closes and opens no finding; unchanged | The tree at `bc4e8d6a`, whose code is HEAD's | None |
| The changelog | Unchanged since `90b7177e` | The design, the build | None |
| The orchestrator's part of the pull request body | `pr.md`, unchanged: `Closes #455` and four quotes at their coordinates | The design and the plan at HEAD | None |
| The closing memo, a record that states the present | `gaps.md:9`: the owner answers, by the walk of the built app by hand in #57, to which Q1 is deferred | `frame/questions.md:13`'s Status, #57's comment, and the body's *Not verified* and *Questions*, which copy both | None |

The last round names no `fixed` finding, so no fix stands for this inspection to read as a round would. The diff `bc4e8d6a..HEAD -- agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/` (executed) changes `frame/questions.md`, `gaps.md`, `inspection.md`, `trail/gate.md` and `trail/rounds/round-2.md`; the one sentence it rewrote since the earlier block, `gaps.md:9`, reads true against HEAD. The earlier block's two notes outside the verdict stand: the issue's *Done when* 1 is a behaviour no party measured and #57's walk is to answer it, and `Closes #455` takes effect only where the release branch merges into `main`, the owner's act.

```iadd
target: db440ba3 against 1f591805
Verdict: cleared
```

The audit ran again at `be160782`. The base `release/v0.3.0` resolved through `origin/release/v0.3.0` to `cfaf1490` (executed: `git rev-parse --verify --quiet`; `release/v0.3.0@{upstream}` answered nothing), and `git ls-remote origin refs/heads/release/v0.3.0` printed the same commit (executed). The newest run of `trail/gate.md` still names `e6c5186a`, an ancestor of HEAD (executed: `git merge-base --is-ancestor`). `git log --ignore-submodules=none --no-merges --name-only e6c5186a..HEAD ^cfaf1490` printed five commits, each with one path under the work item's directory: `90b7177e` (`trail/gate.md`), `d6858627` and `43d39695` (`inspection.md`), `db440ba3` (`gaps.md`) and `be160782` (`frame/plan.md`) (executed). `agentic pr-body <item> --body <the prompt's file> --base cfaf1490 --check` exited 0 (executed). Since the earlier block's target `db440ba3`, `43d39695` touched only `inspection.md`, `e73b3610` merges the base at `cfaf1490` (#475, which closes #453), and `be160782` adds one row to `frame/plan.md` *Judgments of the run*. `git show --remerge-diff --ignore-submodules=none --format= --name-only e73b3610` printed no path, so the merge resolved nothing by hand (executed). Git carries no `agentory/parity.json` (executed: `git ls-files`).

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The branch's code is the same change against the new base | the orchestrator's prompt | `diff` of `git diff 1f591805...db440ba3 -- apps` with `git diff cfaf1490...HEAD -- apps` | Holds: identical, exit 0. The diff against `cfaf1490` changes `apps/desktop/src/daemon/pane-chain.ts` and `apps/desktop/test/pane-chain.test.ts` and nothing else outside `agentory/`. Executed |
| `pane-chain.test.ts` with `chain-command.test.ts`, which imports `DIRECT_SAYS` from the changed file, passes; the merge changed `chain-command.ts` and `chain-command.test.ts` | `trail/phases/phase-1.md:15`, `trail/rounds/round-1.md:49` | In the worktree at `be160782`, `node scripts/test-in-electron.mjs test/pane-chain.test.ts test/chain-command.test.ts` in `apps/desktop` | Holds at `be160782`: exit 0, 2 files and 53 cases passed, the one case more than the earlier 52 being the base's. `git status --short` then printed nothing. Executed |
| The merge's checks stand in for the broad run: `check.yml`'s `unit (1)`, `unit (2)`, `unit (3)` and `app` passed on `e73b3610`, not skipped | `frame/plan.md:59` | `gh run view 46279749533 --json jobs` | Holds: run `46279749533` at `e73b3610` lists `changes`, `app`, `unit (1)`, `unit (2)`, `unit (3)` and `check` as `success`, the four suite jobs running between 3 and 4.5 minutes each. Executed |
| `inspection / records` failed at the merge on a lapse read at a path the base's merge brought, by the check cloned at `v0.2.2` | `frame/plan.md:59` | `grep` of `.github/workflows/owlery-inspection.yml`; `gh run view 46280263540 --log-failed` | Holds: the workflow clones `--branch v0.2.2` (`:36`), and the job's error reads "the inspection lapsed: `agentory/threads/1795946049-the-orchestrator-judges-every-route/changelog.md` changed after the cleared commit `db440ba`", a path of #475's work item. Executed |
| The merge resolved nothing by hand | `frame/plan.md:59` | `git show --remerge-diff --ignore-submodules=none --format= --name-only e73b3610` | Holds: no path printed. Executed |
| The two paragraphs the row cites stand in the plugin | `frame/plan.md:59` | `grep -n -F` in `skills/code-review/orchestration.md` of the plugin at 0.42.1 | Holds: `:337` and `:371`. Executed |
| *Coordination* row #453: #453 merges first, changes `chain.ts#routeChoiceOf` and two rows of *The loop* of the bundle's `skills/inspection/SKILL.md`, and the heads take whatever route `choose-route` prints | `frame/plan.md:45` | `git diff 1f591805 cfaf1490 -- apps/desktop/role-bundle/skills/inspection/SKILL.md apps/desktop/src/daemon/chain-command.ts`; read `pane-chain.ts#carriedIn` and `daemon.ts#paneRoute` at HEAD | Holds. The base changes *The loop*'s `route` and `reviewed` rows and `chain-command.ts#routingStands` and `#standsSays`. `carriedIn` gives the direct head only where the person's stored answer is `direct` (`pane-chain.ts:144`, from `daemon.ts:3012`, which the base did not change), so the direct head's "The person chose this work item's route in Owlery" reaches no judged direct, and the chain head's "on every route but the direct one the chain command writes the work item's `routing.md`" stays true of a route left to the orchestrator. Read |
| *User scenarios & acceptance* row 3 names a case that stands | `frame/design.md:49` | `grep -n -F` in `apps/desktop/test/chain-command.test.ts` at HEAD | Holds: `:888`, in the file that passed in the run above. Executed |

The earlier blocks' re-runs of phase 1's and the fix pass's `seen red` stand on `pane-chain.ts` and its case, which no commit since `90b7177e` touched, so they were not re-run. The `## Rule changes` counts stand on `docs/architecture.md` and `docs/architecture.ko.md`, which the base's merge did not touch (executed: `git diff --name-only 1f591805 cfaf1490`), so they were not re-run either.

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| The design | Unchanged since `90b7177e` | The build, the last round, the changelog, the orchestrator's part, the base at `cfaf1490` | None |
| The build | Unchanged since `90b7177e`; the same diff against `cfaf1490` | The design, the tree at HEAD | None |
| The last round | Round 2 confirms both of round 1's closes and opens no finding; unchanged | The tree at `bc4e8d6a`, whose change is HEAD's | None |
| The changelog | Unchanged since `90b7177e` | The design, the build | None |
| The orchestrator's part of the pull request body | `pr.md`, unchanged since `90b7177e` | The design and the plan at HEAD | None |
| The plan's new judgment row | `frame/plan.md:59`: the merge resolved nothing, the pull request's checks passed on it and stand in for the broad run, and the inspection is owed again because the check cloned at `v0.2.2` reads it as lapsed | The runs and the workflow read above | None |

The last round names no `fixed` finding, so no fix stands for this inspection to read as a round would. Since the earlier block, the diff of the work item's records changes `frame/plan.md`, by the one row read above, and `inspection.md` (executed: `git diff --name-only db440ba3..HEAD -- agentory/threads/1795962751-a-pane-with-the-plugin-asks-the-route-once/`). The statements in the records of the facts the merge changed were listed with `git grep -n -e 'chain-command.ts' -e 'chain-command.test' -e '1f591805' -e 'inspection/SKILL' -e 'daemon-word' -e 'role-bundle.test'` over `frame/`, `gaps.md`, `changelog.md`, `pr.md` and `routing.md` (a sample), and each of `frame/design.md:17`, `:38`, `:49` and `frame/plan.md:45` reads true against HEAD. The `check` run at `be160782` was in progress when this audit read it; that the stand-in's `agentic pr-wait 476` exits 0 at HEAD is the orchestrator's to read after this block lands. The earlier blocks' notes outside the verdict stand.

```iadd
target: be160782 against cfaf1490
Verdict: cleared
```
