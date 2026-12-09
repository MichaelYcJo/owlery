# Inspection: 1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon

The audit read HEAD `75ab5514` against the base `release/v0.6.0`, which resolves here to `origin/release/v0.6.0` at `b458d483`. `trail/gate.md`'s one run names `ace0b45d`. That commit is an ancestor of HEAD, and `git log --ignore-submodules=none --no-merges --name-only ace0b45d..HEAD ^b458d483` lists two commits, `d2cf4277` and `75ab5514`. They touch `trail/gate.md` and `gaps.md` alone, both under the work item's directory (executed). `agentic pr-body <item> --body <scratch>/pr-body.md --base b458d483 --check` exited 0 (executed). The re-runs below ran in a clone of HEAD under the inspector's scratch folder, with the worktree's installed dependencies linked in. Nothing under audit changed, and `git status --porcelain` of the clone printed the two links alone.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at a commit that only records follow | `trail/gate.md`, `run: ace0b45d against b458d483` | `git merge-base --is-ancestor ace0b45d HEAD`; the `git log` above | holds (executed): the gate commit is an ancestor of HEAD, and only `trail/gate.md` and `gaps.md` follow it |
| 40 mutants of `pull-request-press.ts`, 40 red | `trail/phases/phase-1.md` *Seen red and mutation*; `trail/rounds/round-1.md` *Probes* | `python3 -I <scratch>/inspector/mutants-1.py`, the crafter's script with its folder set to the clone | holds (executed): `agentic mutate: 40 mutants, 40 red, 0 SURVIVED, 0 with no verdict (40.1s)` |
| 46 mutants of `pull-request-watch.ts`, 46 red | `trail/phases/phase-2.md` *Seen red and mutation*; `trail/rounds/round-1.md` *Probes* | `python3 -I <scratch>/inspector/mutants-2.py`, the same | holds (executed): `agentic mutate: 46 mutants, 46 red, 0 SURVIVED, 0 with no verdict (39.4s)` |
| The two new files run in the layer `logic`, with 15 and 23 cases | `frame/design.md` A2; the phase records' H2 | `head -1` of each file; `node scripts/test-in-electron.mjs test/pull-request-press.test.ts test/pull-request-watch.test.ts` in the clone's `apps/desktop` | holds: each file opens `// layer: logic` (read). The run exited 0 with 2 files and 38 tests, and `scripts/layers.mjs` named both under `logic` (executed) |
| Close of `round-1#2`, re-run: the delegated merge's case fails where the subject hands no `recordsRead` to `unreadBeforeMerge` | `trail/rounds/round-1.md:74` | `agentic mutate src/daemon/daemon-pull-request.ts --replace "read: this.recordsRead.get(item.id)," "read: undefined," --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts --testNamePattern=merges.nothing.the.person.delegated"` in the clone | holds (executed): `red: the cases failed against the mutation (exit 1)`. It failed at `chain-pull-request.test.ts:398:30`, the assertion before the look that the fix added, on `expected [ [ 'pr', 'merge', …(4) ] ] to deeply equal []`. The case passes at HEAD, in the broad gate's run |
| Close of `round-1#1`, re-run: "sends no merge while the person's change of the route to the merge is stored" holds a merge the person did not choose, and "merges nothing from the person's change" does not | `trail/rounds/round-1.md:42`; `frame/design.md` G9, the rows of rule 7 and of a work item's route | `agentic mutate src/daemon/daemon-pull-request.ts --replace "const chosen = mergeChosen(item);" "const chosen = true;" --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts --testNamePattern=the.person.s.change"` in the clone | holds (executed). Under the mutant, "sends no merge while the person's change…" failed at `chain-pull-request.test.ts:632:30`, the assertion after its first three reads. "merges nothing from the person's change", "commits at once the person's change" and "sends no merge from a read of the watch" passed |
| The fix pass of round 1 is small: one file outside its tests and records, or none, under 50 lines | `skills/code-review/scripts/chain_check.py --inspecting` | `python3 …/chain_check.py --baseline b458d483 --root <worktree> --inspecting` | holds (executed): exit 0, and it names `round-1#1` and `round-1#2` as owing the inspector's confirmation and no verifying round. `git show --stat 662f212f` lists `chain-pull-request.test.ts` and `phase-2.md` alone (executed) |
| *A small change*, the first judged clause, for `662f212f` | `skills/implement/orchestration.md` *A small change* | read against the fix's diff | holds (read): the fix's code change is the case's new wait and assertion, and that case fails with the wiring it holds taken out, as re-run above. Its other change is a comment, which changes no behaviour |
| *A small change*, the second judged clause, for `662f212f` | the same | read against the fix's diff | holds (read): a test file and a phase record, so no message, stored file or field a check reads |
| `## Rule changes` applies after the merged work items' operations | `frame/design.md` G9, its last paragraph; `trail/rounds/round-1.md` *Probes* | `python3 -I <scratch>/inspector/test_tmp_rules.py`, the round's probe set to the clone, over #1029's, #1020's and #1044's designs, then this one | holds (executed): 2, 94, 6 and 8 operations parsed with no error and no unread line, `refused 0` |
| `## Removes`: `PullRequestSubject.unreadOf` is gone; the press's refusals no longer stand inline; the moved cases left their daemon files | `frame/design.md` `## Removes` | `grep -rn "unreadOf\|PullRequestSubject.owesMerge" src test` in `apps/desktop`; `git diff 14d85305 HEAD` of `daemon-open-pull-request.ts`; `grep -n` of the moved cases' titles over `apps/desktop/test` | holds: the grep prints nothing (executed). `press` calls `pressTurn` and `pressPlan` in place of the inline refusals (read). The two moved titles stand only in `pull-request-press.test.ts:109` and in a `pull-request-offer.test.ts` case that was there before (executed) |
| Every read, `gh` call, push, merge, store and message of the press and the watch stands in the same place under the same condition as at `14d85305` | the spawn prompt; `trail/rounds/round-1.md` *Confirmations*; `changelog.md` | `git diff 14d85305 HEAD` of `daemon-open-pull-request.ts` and `daemon-pull-request.ts`, read against `pull-request-press.ts:59-122` and `pull-request-watch.ts:37-179` | holds (read). The press reads the store, `whyNoRun`, the chains and the pane's stage in their old order. It reads the head, then the inspection and the prefix together, then the reading and the listed item, the directory only past the offer's refusals, and `commitNamed` only where a base branch stands. In the watch, `rewriteOf` keeps `followHead`'s old guard. `unreadBeforeMerge` reads `recordsRead` and the look after `recordText`. `mergeTurn` runs outside the read's `try` as before. The second head read, `mergeWaits`, `gh pr merge` and every store stay in the subject. This is a read of two diffs, not a run of each arm |
| The kept cases' assertions are unchanged | #1051 *Done when*, item 2; `frame/design.md` *Scope* item 4 | `git diff 14d85305 HEAD` of the three daemon test files, its hunks and its `it(` and `expect` lines | holds (read): each hunk falls in the file header or in a case H1 sorts `moved` or `cut`. The G3 cases "sends no merge while…" and "sends no merge from a read of the watch" are unchanged |
| The screenshot run is not owed | `frame/plan.md` *Judgments of the run*, 2026-12-09 | `git diff --stat b458d483...HEAD`, its paths read against the `screenshots` entry of `Check inputs` in `agentory/config.json`; `git diff b458d483...HEAD -- apps/desktop/src/shared/pull-request-offer.ts` | holds (executed; read): the entry selects only `apps/desktop/src/shared/pull-request-offer.ts` among the diff's paths, and its diff is one hunk of its opening comment. The press's sentences come from `pressSays`, which gives the old words |
| The repository has no lint | `gaps.md:8`, `:11` | `grep -n lint package.json apps/desktop/package.json` | holds (executed): neither file holds a `lint` script |
| The closed rows' second cell: at `ace0b45d` "the typecheck and every test file, the built-app files among them, passed" | `gaps.md:7`, `:8`, `:10`, `:11` | `node apps/desktop/scripts/tests-reading.mjs` over the paths `9e34d632` changed; the gate's kept output, `suite.txt` under the directory its log names; `grep` of each skipped file's guard | does not hold. The listing names 151 files, 44 of the layer `app`, and `role-session`, `screenshots`, `pane-session`, `launch` and `memory`, each `.test.ts`, are among the 44 (executed). The gate's run printed `Test Files  384 passed \| 7 skipped (391)`. 39 files of `app` ran and passed. Those five were skipped whole (`↓ \|app\|`), and so were `pane-memory.test.ts` and `pane-first-start.test.ts` of `pty` (read). Each of the five runs only where its own script sets a variable the gate does not set: `OWLERY_ROLE_RUN`, `OWLERY_SCREENSHOTS`, `OWLERY_PANE_RUN`, `OWLERY_MEASURE_LAUNCH` and `OWLERY_MEASURE_MEMORY` (read). The cell claims five of the row's 44 files passed in a run that never ran them |
| G3 item 7's first order has no case | `gaps.md` *Not done*; `trail/phases/phase-2.md` *Departures* | read | holds as a row of work not done, which the round left to the orchestrator. It is not a row of `## Not verified` |

`trail/gate.md` holds no line that names a file `failing in one run of two`, so no such reading was owed. The sample did not re-run the phases' H2 times, the slowed runs, or each case of the 109 files each phase listed. The broad gate's pass covers those files at `ace0b45d`.

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | The press's and the watch's decisions move into `pull-request-press.ts` and `pull-request-watch.ts` with `logic` cases. G5 keeps the one-condition judgments, `runPullRequest` and `sendHead` in place. G6 sorts the class 2 `moved`, 8 `cut` and 8 `kept`. `## Rule changes` adds the new files to eight `check:` lines | the issue's two *Done when* items; the diff; H1 of both phases; the round. G9's rows of rule 7, of a work item's route and of **A review that does not converge**, as folded at `fccc643e` and `ef9d68e3`, match the cases at HEAD (read; the two mutants above, executed) | none. G6's "holds the merge the person delegated" row names what stays and omits the wait before the look the fix added, which it does not deny. The names of cut cases the build retitled stand in sections dated to the framer's commit, which the build may leave unfolded |
| the build | Two phases, `9e34d632`, `7d9c9726` and `a570e6ad`, then `4b744d88`. Each phase has its record, with H1 and H2. The fix pass `662f212f` adds the wait before the look and moves the comment | the diff; the design; the mutation counts (executed) | none that acts on the work. `trail/phases/phase-2.md:78` says that after the cut no case holds the merge end to end while a heavy decision stands unread or a step left. That was true at `4b744d88`, and since `662f212f` the case holds both before the look. The fix pass's close at `trail/rounds/round-1.md:74` names this, and no later step acts on a phase record |
| the last round | Round 1 at `619e9809` opened two `should` findings. The fix pass closed both `fixed 662f212f`. The round confirmed the order of effects and both mutation batches | the re-runs above confirm both closes and both batches (executed) | none |
| the changelog | The decisions are functions with `logic` cases, the daemon keeps its order of effects, no time saving is claimed, and the policy documents change at the settle | the diff; the phase records' H2; `## Rule changes` | none |
| the orchestrator's part of the pull request body | `Closes #1051`, `Part of #1011`, and two quotes of the prefix row of *Judgments of the run* | #1051's body, which names itself part of #1011, and both *Done when* items met at HEAD. `frame/questions.md` holds no row a person answers, and no row of *Alternatives considered* stands against the orchestrator, so `pr.md` owes no other line (read). `config.json` names English for both language keys, so no `pr.<lang>.md` is owed | none |
| the orchestrator's account in `gaps.md` `## Not verified` | Four rows closed by the broad gate at `ace0b45d`. Two rows of `## Rule changes` stand open for the settle after the release that carries the work, by the settling session | the two open rows clear: phase 2's *Verified by* cell gives all of `## Rule changes` a reading before the merge (the round's probe, which ran) and the settle after the release as its later act. Each row's `Item` and `Who must answer` cells name that act and party (read) | `gaps.md:7` and `:10` close the 44 built-app files the phases did not run with "the typecheck and every test file, the built-app files among them, passed". Five of those 44 were skipped whole in that run. `gaps.md:8` and `:11` carry the same words, and the run skipped 7 of its 391 files. The rows claim more than the run showed |
| `routing.md` | crafter, the review chain, a pull request into the release branch, the orchestrator merges; *Why this way* gives the grounds the orchestrator chose under `agentic` | the diff, which changes the daemon's code; both phases' records stand | none |

```iadd
target: 75ab5514 against b458d483
confirms: round-1#1
confirms: round-1#2
Verdict: withheld reason: the orchestrator's closed rows gaps.md:7 and gaps.md:10 say the broad gate at ace0b45d ran and passed every built-app file, though role-session, screenshots, pane-session, launch and memory, each .test.ts, are among the 44 the rows name and the gate's run skipped each whole (its suite output: 384 passed, 7 skipped of 391 files), since each runs only under its own script's variable; gaps.md:8 and gaps.md:11 carry the same words, so each cell should name the 39 files that ran and either leave the five open in a row of their own or close them with what was read of them
```

## Second run, at `4b5f1e36`

Since the first block's target, `75ab5514`, two commits landed. `bae1be45` commits the first block, unchanged from what the inspector wrote (`diff` against the working file printed nothing, executed). `4b5f1e36` rewrites the second cell of `gaps.md:7`, `:8`, `:10` and `:11`. `git diff --stat 75ab5514 HEAD` names `gaps.md` and `inspection.md` alone (executed), so no code, test or other record changed. The first run's re-runs stand at HEAD. The broad gate's run is still `ace0b45d`, and `git log --ignore-submodules=none --no-merges --name-only ace0b45d..HEAD ^b458d483` names `trail/gate.md`, `gaps.md` and `inspection.md` alone (executed). `agentic pr-body … --base b458d483 --check` on the body file written again exited 0 (executed).

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| 39 of the 44 built-app files the listing names ran and passed at `ace0b45d` | `gaps.md:7`, `:8`, `:10`, `:11` | the gate's `suite.txt`, its `✓ \|app\|` and `↓ \|app\|` lines, compared with `comm` against the `tests-reading.mjs` listing of phase 1's paths | holds (executed): 39 files of `app` passed and 5 were skipped, and the 44 are the listing's 44 |
| The five run only under their own script's variable | the same rows | read each file's guard | holds (read), as the first run read them |
| None of the five sends a message of this work's subjects | the same rows | `grep -c -E "openPullRequest\|mergePullRequest"` over the five files and the three `screenshots-*.ts` helpers | holds as worded (executed): every count is 0. The screenshot run does reach the watch, though, without any message. `screenshots.test.ts:135-137` and `:277-279` have the daemon read the stored open pull request again through a stand-in `gh` and assert that every `gh` call was a read (read). The row does not rest the screenshot file on the grep alone. It also rests it on the plan's judgment that no screenshot run is owed, and that judgment holds by `CLAUDE.md`'s rule opening **A heavy check runs where its input changed** (first run). So this is no reason to withhold |
| At `ace0b45d` "the typecheck and every test file passed, the built-app files among them but five" | `gaps.md:7`, `:8`, `:10`, `:11` | the gate's `suite.txt`, its `↓` lines; the guards of the two `pty` files | does not hold. The run skipped seven files whole: the five built-app files and `pane-memory.test.ts` and `pane-first-start.test.ts` of the layer `pty` (read). Those two run only where `OWLERY_PANE_MEMORY` and `OWLERY_PANE_FIRST_START` read `1` (`pane-memory.test.ts:47,62`, `pane-first-start.test.ts:48,107`, read). The listing names neither for this work's paths (executed: `grep -c` over the listing of phase 1's paths, and over the listing of phase 2's paths, prints 0 each time). Each cell says every test file passed but five built-app files, and then cites the `7 skipped` it accounts for only five of. That counts two skipped files as passed |
| `round-1#1` and `round-1#2` closes | `trail/rounds/round-1.md:42`, `:74` | the first run's mutants of `662f212f` | hold. The code they ran is HEAD's code, since `git diff --stat 75ab5514 HEAD` touches no file under `apps/` (executed). `chain_check.py --inspecting` exits 0 and names no confirmation owed beyond them (executed) |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the orchestrator's account in `gaps.md` `## Not verified` | The four closed rows now name the 39 built-app files that ran, the five skipped with why, and the grep of their messages | the gate's output for the layer `app`; the five files' guards; the plan's screenshot judgment | `gaps.md:7`, `:8`, `:10` and `:11` each say "every test file passed, the built-app files among them but five", but the gate's run also skipped `pane-memory.test.ts` and `pane-first-start.test.ts` of `pty` whole |
| the design, the build, the last round, the changelog, the orchestrator's part of the pull request body, `routing.md` | unchanged since the first run | as the first run's table gives | none new: no commit since `75ab5514` touched them |

```iadd
target: 4b5f1e36 against b458d483
confirms: round-1#1
confirms: round-1#2
Verdict: withheld reason: the orchestrator's closed rows gaps.md:7, gaps.md:8, gaps.md:10 and gaps.md:11 each say that at ace0b45d every test file passed but five built-app files, though the gate's run also skipped pane-memory.test.ts and pane-first-start.test.ts of the layer pty whole (its suite output's 7 skipped, which the cells cite and account for only five of); each runs only where OWLERY_PANE_MEMORY or OWLERY_PANE_FIRST_START reads 1, and the listing names neither for this work's paths, so each cell should name all seven skipped files with why, and claim no pass for the two
```

## Third run, at `6e9de4e4`

Since the second block's target, `4b5f1e36`, two commits landed. `398fd505` commits the second block, which matches what the inspector wrote (`diff` against the working file printed nothing, executed). `6e9de4e4` rewrites the second cell of `gaps.md:7`, `:8`, `:10` and `:11`. `git diff --stat 75ab5514 HEAD -- apps docs scripts` prints nothing (executed), so the code, tests and documents are the ones the first run re-ran. The broad gate's run is still `ace0b45d`, and only `trail/gate.md`, `gaps.md` and `inspection.md` follow it (executed). `agentic pr-body … --base b458d483 --check` on the body file written again exited 0. `chain_check.py --inspecting` exited 0 and names no confirmation owed beyond `round-1#1` and `round-1#2` (both executed).

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Every test file passed but seven, which the gate's run skipped whole: five built-app files and `pane-memory.test.ts` and `pane-first-start.test.ts` of `pty`, with `Test Files 384 passed \| 7 skipped (391)` | `gaps.md:7`, `:8`, `:10`, `:11` | the gate's kept `suite.txt`, its summary and `↓` lines | holds (read): the summary reads so, and the seven `↓` lines are exactly the seven files the cells name |
| The listing for this work's paths names neither `pty` file, and neither ran in any run of this work | the same rows | `grep -c` over the `tests-reading.mjs` listings of phase 1's and phase 2's paths; the files each phase's, the round's and the fix pass's runs name | holds. Each grep prints 0 (executed). Each phase ran its listing's 107 files with `layers.test.ts` and `reach-guard.test.ts`. The round ran the eight files of G3 and the two new files, and the fix pass ran `chain-pull-request`, `citations` and `file-sizes` (read). No cell claims either file passed |
| Neither `pty` file sends a message of the press or the watch | the same rows | `grep -c -E "openPullRequest\|mergePullRequest\|pullRequest"` over both | holds (executed): 0 and 0 |
| Each `pty` file runs only where its variable reads `1`, "with a signed-in `OWLERY_PANE_ACCOUNT`" | the same rows | read each file's guards | holds for the file's `describe.skipIf(!RUN)` (`pane-memory.test.ts:47,62`, `pane-first-start.test.ts:48,107`). The account condition is narrower than the cell says. It gates only the cases at `pane-memory.test.ts:249,258` and `pane-first-start.test.ts:177`, and the first case of each file (`:70`, `:115`) runs on its variable alone against a stand-in model (read). This is no reason to withhold. The cell claims no run of either file, and with neither variable set, as in every run of this work, every case of both skips |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the orchestrator's account in `gaps.md` `## Not verified` | The four closed rows name the seven files the gate skipped, with why. They claim a pass only for the 384 files that ran, and they cite the gate's kept output for the counts | the gate's kept output; the files' guards; the listings of this work's paths; the phases', the round's and the fix pass's runs | none that gives a verdict. The words "with a signed-in `OWLERY_PANE_ACCOUNT`" are narrower than the two files' guards, as the claims table reads |
| the design, the build, the last round, the changelog, the orchestrator's part of the pull request body, `routing.md` | unchanged since the first run | as the first run's table gives | none: no commit since `75ab5514` touched them |

Every claim the first run sampled stands at HEAD, since the code and the records it read are unchanged. The broad run was read at a commit that only records follow. Each party was compared again, and each close of round 1 was confirmed by its mutant in place of a verifying round.

```iadd
target: 6e9de4e4 against b458d483
confirms: round-1#1
confirms: round-1#2
Verdict: cleared
```

## Fourth run, at `0b69b97b`, after the merge of the base

The base `release/v0.6.0` now resolves to `origin/release/v0.6.0` at `a79eae63`. `82a2a1c8` commits the cleared block, which matches what the inspector wrote (`diff` printed nothing, executed). `a714003f` merges `a79eae63`. `git show --remerge-diff --ignore-submodules=none --name-only a714003f` prints nothing, so git made the merge on its own and no path was resolved by hand (executed). The merge brings #1052, #1053, #1043, #1030 and #1057. Of this work's files, it changes `apps/desktop/test/pull-request.test.ts` alone: 12 lines added and 404 deleted, because #1043 moved `pullRequestOwed`'s and `mergeOwed`'s cases to `pull-request-owed.test.ts` (executed: `git diff --stat 6e9de4e4 HEAD` over the press's and the watch's sources and tests, `chain/pull-request.ts` and `pull-request.test.ts`). `trail/gate.md`'s newest run is `a714003f against a79eae63`. Only `0b69b97b` follows it, and that commit touches `trail/gate.md` alone (executed). `agentic pr-body … --base a79eae63 --check` on the body file written again exited 0 (executed).

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at a commit that only records follow | `trail/gate.md`, `run: a714003f against a79eae63` | `git log --ignore-submodules=none --no-merges --name-only a714003f..HEAD ^a79eae63` | holds (executed): only `trail/gate.md` follows |
| The closed `gaps.md` rows on the gate at `ace0b45d` and its seven skipped files | `gaps.md:7`, `:8`, `:10`, `:11` | read against `trail/gate.md`'s first run | holds (read): each row states what a named run at a named commit did, and the merge changes neither the run nor its kept output |
| `## Rule changes` places after the merged work items' operations | `frame/design.md` G9, its last paragraph; `frame/plan.md` *Overlap with the release*, the #1043 row | `python3 -I <scratch>/inspector/test_tmp_rules_4.py` at the worktree, with the designs of #1029, #1020, #1044, #1052, #1053, #1043, #1030 and #1057 in the order their design reached `a79eae63`'s first-parent history, then this one | does not hold (executed). The eight merged designs parse and apply, with 2, 94, 6, 10, 4, 108, 28 and 4 operations. Four of this design's eight operations are refused: `frame/design.md:173`, `:178`, `:183` and `:188`, each with "the `from` text is not in section". They are the `check:` lines of **The check posts its verdict** (*Records are committed to the repository*) and **A review that does not converge** (*Code runs the order, the orchestrator judges*), in both editions. #1043's operations rewrote those lines (`agentory/threads/1796730552-…/frame/design.md:348-350` and `:418-420`, read), and this design's `from` still quotes the lines as they stood before #1043 |
| Where #1043 merges first, this design's operations on **A review that does not converge** name `pull-request-owed.test.ts` in place of `pull-request.test.ts`, and so does H1's citation of those cases | `frame/plan.md:44` | `git ls-tree HEAD apps/desktop/test/`; `git grep mergeOwed` over `pull-request.test.ts` at HEAD | does not hold (executed). #1043 merged first: `pull-request-owed.test.ts` stands, and `pull-request.test.ts` holds no `mergeOwed` case. Yet the operations at `frame/design.md:183` and `:188` still add `pull-request.test.ts`, and so does G9's row at `frame/design.md:97` |
| A merge the person did not choose: "The other holds of the merge are `mergeOwed`'s, in `pull-request.test.ts`" | `frame/design.md:99` (G9, rule 7's row, whose `none` rests on it) | the same | does not hold at HEAD (executed): those cases now stand in `pull-request-owed.test.ts`. Whether rule 7's `check:` line names that file after #1043's operations, so that G9's `none` stays, is the framer's to read |
| `changelog.md` names `pull-request.test.ts` for the rule opening **A review that does not converge** | `changelog.md:11` | the same | does not hold at HEAD: it repeats the operation that the plan's #1043 row moves to `pull-request-owed.test.ts` |
| The press's and the watch's code, the new modules and the cut cases are as the first run audited them | the first run's table | `git diff --stat 6e9de4e4 HEAD` over those files | holds (executed): only `pull-request.test.ts` changed, and the broad gate at `a714003f` passed every test file the change since `ace0b45d` reaches |
| Round 1's closes | `trail/rounds/round-1.md:42`, `:74` | as the first run re-ran them | hold: `daemon-pull-request.ts` and `chain-pull-request.test.ts` are unchanged since `6e9de4e4` (executed) |

`trail/gate.md` holds no line that names a file `failing in one run of two`.

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | `## Rule changes` adds this work's files to eight `check:` lines, and `pull-request.test.ts` to **A review that does not converge**. G9's rule 7 row places the merge's other holds in `pull-request.test.ts` | the tree before the merge | HEAD after #1043's merge. Four operations no longer place (`frame/design.md:173`, `:178`, `:183`, `:188`). `pull-request.test.ts` no longer holds `mergeOwed`'s cases (`:97`, `:99`, `:183`, `:188`) |
| `frame/plan.md` *Overlap with the release* | Where #1043 merges first, the work that merges second writes each `from` as #1043's `to`, and names `pull-request-owed.test.ts` | the merge order at `a79eae63` | the design, which neither repair has reached |
| the changelog | the policy documents gain `pull-request.test.ts` on **A review that does not converge** | the design as it stands | the plan's #1043 row and HEAD (`changelog.md:11`) |
| the build, the last round, the orchestrator's part of the pull request body, `routing.md`, the closed rows of `gaps.md` | unchanged since the cleared run | as the earlier tables give | none new |

```iadd
target: 0b69b97b against a79eae63
confirms: round-1#1
confirms: round-1#2
Verdict: withheld reason: the design's ## Rule changes no longer places after the merge of the base: four of its eight operations (frame/design.md:173, :178, :183, :188, the check: lines of The check posts its verdict and A review that does not converge, both editions) are refused because #1043's merged operations rewrote those lines and each from still quotes them before #1043, and the operations on A review that does not converge, with G9 at frame/design.md:97 and :99 and changelog.md:11, still name pull-request.test.ts for mergeOwed's holds, which #1043 moved to pull-request-owed.test.ts, though frame/plan.md:44 says that where #1043 merges first they name pull-request-owed.test.ts; a fold by the framer owes each from written as #1043's to, the file swap, and a fresh reading of G9's none for rule 7
```

## Fifth run, at `13f1dbaa`

The base still resolves to `origin/release/v0.6.0` at `a79eae63`. `cb42e387` commits the fourth block, which matches what the inspector wrote (`diff` printed nothing, executed). The repair has two commits.
- `b4d4068a` is the framer's fold of `frame/design.md` and `frame/plan.md`.
- `80519f89` corrects `changelog.md`, `gaps.md`, `trail/phases/phase-2.md`, and two comments in `apps/desktop/test/chain-pull-request.test.ts` at `:499` and `:570`.

`trail/gate.md`'s newest run is `80519f89 against a79eae63`, and only `13f1dbaa` follows it, which touches `trail/gate.md` alone (executed). `agentic pr-body … --base a79eae63 --check` on the body file written again exited 0 (executed).

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at a commit that only records follow | `trail/gate.md`, `run: 80519f89 against a79eae63` | `git log --ignore-submodules=none --no-merges --name-only 80519f89..HEAD ^a79eae63` | holds (executed) |
| `## Rule changes` places after the 256 merged operations | `frame/design.md` G9, its last paragraph | `python3 -I <scratch>/inspector/test_tmp_rules_4.py` with the eight merged designs in merge order, then this one | holds (executed): 2, 94, 6, 10, 4, 108, 28 and 4 operations, then this design's 8, `refused 0` |
| The operations on **A review that does not converge** add `pull-request-owed.test.ts` and `pull-request-watch.test.ts`, and G9 cites `pull-request-owed.test.ts` for `mergeOwed`'s holds | `frame/design.md:97`, `:99`, `## Rule changes` | `git diff --word-diff 0b69b97b HEAD` of the records; `grep` of `pull-request-owed.test.ts` | holds. Each `from` now carries #1043's files, and each `to` adds this work's files (executed). `pull-request-owed.test.ts:63` holds `mergeOwed`'s hold where the person did not choose the merge, and `:104` its hold on what the person has not read or taken (read) |
| Rule 7's `none` stands, since #1043's operations put `pull-request-owed.test.ts` on its line | `frame/design.md:99` | #1043's design, the operation on *What holds for every workflow* | holds (read): its `to` at `agentory/threads/1796730552-…/frame/design.md:562` names `pull-request-owed.test.ts` |
| No record that a later step acts on still places `mergeOwed`'s cases in `pull-request.test.ts` as the tree stands | `frame/design.md`, `frame/plan.md`, `changelog.md`, `gaps.md` | `grep -n -o` of `` `pull-request.test.ts` `` with its context over those files | holds (executed; a sample under rules 12 and 19, built from the file's name). The matches left are G3 item 1's case "pushes the commit it is given, by its id", which still stands at `pull-request.test.ts:194`; G4, which is dated `545e37ce`; the #1043 row of *Overlap*, which names the move; and a closed `## Not done` row of `gaps.md` that records phase 2 |
| `80519f89`'s change to the test file is two comments | the commit | `git diff 0b69b97b HEAD -- apps` | holds (executed). The broad gate at `80519f89` passed the 3 files its course chose. *A small change*: no finding names this change. It alters no behaviour, so no case is owed to hold it, and it alters no format another program reads (read) |
| `chain_check.py --inspecting` | the chain | `python3 …/chain_check.py --baseline a79eae63 --root <worktree> --inspecting` | holds (executed): exit 0, and it names no confirmation owed beyond round 1's |
| Round 1's closes | `trail/rounds/round-1.md:42`, `:74` | as the first run re-ran them | hold: the comments at `:499` and `:570` changed, and no line that either close's mutant reaches changed (executed) |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | `## Rule changes` on #1043's merged lines. G9 cites `pull-request-owed.test.ts` for `mergeOwed`'s holds | HEAD, the merged operations, and #1043's line for rule 7 | none |
| `frame/plan.md` *Overlap with the release* | #1043 merged first, and this design writes each `from` as #1043's `to`, with `pull-request-owed.test.ts` for `mergeOwed`'s cases | the design and HEAD | none |
| the changelog | the policy documents gain this work's files, and `pull-request-owed.test.ts`, which holds the merge's own holds | the design | none |
| the build, the last round, the orchestrator's part of the pull request body, `routing.md`, `gaps.md` | the phase record and `gaps.md` name both dates of where `mergeOwed`'s cases stood | the earlier tables; HEAD | none |

The broad run was read at a commit that only records follow. The sampled claims stand at HEAD, the operations were applied again, and each party was compared again.

```iadd
target: 13f1dbaa against a79eae63
confirms: round-1#1
confirms: round-1#2
Verdict: cleared
```

## Sixth run, at `810beea7`, after the merge of #1026's part 1

The base now resolves to `origin/release/v0.6.0` at `db614094`. `207d5a03` commits the fifth block, which matches what the inspector wrote (`diff` printed nothing, executed). `331fd77b` merges `db614094`. `git show --remerge-diff --ignore-submodules=none --name-only 331fd77b` prints nothing, so git made the merge on its own (executed). `git diff --stat 13f1dbaa HEAD` names #1145's records and five test files: `fixture-projects.ts`, `fixture-projects.test.ts`, `running-case.test.ts`, `running-case-projects.test.ts` and `waits.test.ts`. Besides those it names only this work's `inspection.md` and `trail/gate.md`, and nothing under `docs/` or `apps/desktop/src` (executed). So no file of this work's code, tests or frame changed. `trail/gate.md`'s newest run is `331fd77b against db614094`, and only `810beea7` follows it, which touches `trail/gate.md` alone (executed). `agentic pr-body … --base db614094 --check` on the body file written again exited 0. `chain_check.py --inspecting` against `db614094` exited 0 (both executed).

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at a commit that only records follow | `trail/gate.md`, `run: 331fd77b against db614094` | `git log --ignore-submodules=none --no-merges --name-only 331fd77b..HEAD ^db614094` | holds (executed) |
| `## Rule changes` places after every merged design, #1026's among them | `frame/design.md` G9, its last paragraph | `xargs python3 -I <scratch>/inspector/test_tmp_rules_4.py < <scratch>/inspector/order-6.txt`. The list holds the nine designs in the order each reached `db614094`'s first-parent history, and this design is applied last | holds (executed): 2, 94, 6, 10, 4, 108, 28, 4 and #1026's 6 operations, then this design's 8, `refused 0` |
| The #1026 row of *Overlap with the release*: whichever clears first, and the second merges the base | `frame/plan.md:45` | `git show --remerge-diff` of `331fd77b`; `git grep` of the row's `pause(500`, `pause(1500` and `commitPollMs: 60_000` | holds. #1026's part 1 merged first, and this branch took it by a clean merge (executed). The lines the row names still stand at `chain-pull-request.test.ts:370` and `:543`, and part 1 touched none of this work's files. The row is a reading dated 2026-12-08 at `e31be63e`, and nothing at HEAD contradicts it |
| Round 1's closes and every earlier re-run | the earlier runs' tables | `git diff --stat 13f1dbaa HEAD` | hold: the merge changed no file any of them ran or read (executed) |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design, the plan, the build, the last round, the changelog, the orchestrator's part of the pull request body, `routing.md`, `gaps.md` | unchanged since the fifth run | HEAD at `810beea7`; the merged designs' operations | none: the merge brought no file of this work, and its operations place with this design's |

The broad run was read at a commit that only records follow. The operations were applied again with every merged design, and each party was compared again.

```iadd
target: 810beea7 against db614094
confirms: round-1#1
confirms: round-1#2
Verdict: cleared
```
