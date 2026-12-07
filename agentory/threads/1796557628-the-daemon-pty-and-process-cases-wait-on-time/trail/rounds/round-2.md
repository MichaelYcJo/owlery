# Review round 2: 1796557628-the-daemon-pty-and-process-cases-wait-on-time

```iadd
target: db1b7294, fixes 374dc93a..db1b7294
```

This round verifies the four closes of round 1 and reads the fix range `374dc93a..db1b7294`, as `agentic range <dir> --from 374dc93a --fix-pass` printed it. The range holds the fix commits `f41a15a4`, `0439e2d3`, `47446b1a`, `2024b368`, `547bf176`, `850843ab`, `e94f1df0` and `cc74dd92`, the fold `d02949a4`, and the record commits `076a4c7e`, `5d263edb`, `95193667`, `78f51a5f` and `db1b7294`. It holds no merge of the base: `origin/release/v0.5.0` stands at `809dce22`, the merge base. The round read every hunk of the range in full, each changed function at `db1b7294`, and the records a later step acts on as the fold changed them: `frame/design.md` (G18, *Scope* items 5 and 6, *Scope*, out, rows A5 and A7, H3, the two *Waits* operations of `## Rule changes` and the new row of `## Removes`), `frame/plan.md` (the four rows on the layer `logic`, the row left to the build, the paragraph under *Phases*, *Operational impact* and the dated row of *Judgments of the run*), `frame/questions.md`, `gaps.md` and `changelog.md`.

Carried from round 1, not re-established: where each subsystem lives (`daemon-pull-request.ts#mergeRead`, `daemon-route.ts`'s commit of a route change, `daemon-chain-start.ts`'s `chains.set` after three awaits), the census coordinates of round 1's probes, and that the rest of the diff outside the fix range was read there by the sample its record names. Every verdict below is this round's own.

## Findings

None. The round found no defect in the fix range or in the records the fold changed.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `mergeRead` reads the branch's head again after its last read and just before `gh pr merge`, and returns without a merge where that head moved or where `mergeWaits` holds (`apps/desktop/src/daemon/daemon-pull-request.ts:490-492`). `mergePullRequest` has one caller, this one (executed: `git grep -n "mergePullRequest(" -- apps/desktop/src`). `branchHead` gives null and never throws where the branch is gone (`apps/desktop/src/daemon/branch-since-base.ts:153-159`), so a failed second read also merges nothing, and the `.catch(() => null)` beside it never runs. The skipped merge sets no entry of `mergeAsks`, so the next read of the watch asks again, as the docstring says (read). The close's `answer:` is a claim, read against its class as a fix of a race: the new case of `apps/desktop/test/chain-pull-request.test.ts:866-918` opens the window. A pre-commit hook holds the route change's commit while a read of the watch starts, `gh repo view` holds that read after it took the old head, and `heldGit` holds the restarted chain at `rev-list --count <base>..refs/heads/<branch>`, so the change is cleared and `chains` is empty when the read is released (read). The `answer:` says the case was seen red at `374dc93a`. The fix pass's red run shows the case failing on `expected [ [ 'pr', 'merge', …(4) ] ] to deeply equal []`, and its mutation run shows the mutants that drop `now !== head` or `this.mergeWaits(item.id)` each red and none surviving (read: the fix pass's scratch files `fix-1/f1-red.txt`, `fix-1/mutate-merge.txt`). Both #705 cases pass at `db1b7294` (executed: `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts -t 705`, 2 passed). *Scope* item 10, row A10 and the `docs/iadd.md` operation of `## Rule changes` still state what the code does: the head check is a further guard before the merge, and none of them says the `mergeWaits` check is the only one.

```iadd
confirms: round-1#2
```
What holds: the waits of the layer `logic` now go through `waits.ts`. The evidence command of round 1's finding 2, run again at `db1b7294`, prints only `daemon-control.test.ts:35` and `fake-adapter.test.ts:194`, the two one-turn timers that wait for no state (executed). A wider search over the 110 files whose first line is `// layer: logic`, for timers, `setInterval`, `while` and `for (;;)` loops, `Promise.race`, `setImmediate`, `vi.waitFor`, `testTimeout`/`timeout:` keys and numeric limit arguments, printed the same two timers and no limit or wait of a file's own (executed; the search reads spellings and is a sample). Each `pause` of `fake-adapter.test.ts` (`:166`, `:197`, `:247`, `:296`, `:346`) stands under a comment that opens "A wait that measures time on purpose" (read). `machine-turns.test.ts` no longer defines `within`, and its case calls `waits.ts#within` over `settledOf`, a read that defines no wait (`apps/desktop/test/machine-turns.test.ts:43-48`, `:206-226`). Its short bounds sit under the comment that names them as the case's fact, which *Scope* item 6 allows (read). `github-answers.test.ts:89` waits through `until` (read). The `logic` project takes `testTimeout: CASE_MS` (`apps/desktop/vitest.config.mts:38`), and `session-log.test.ts`'s copy went. The fixture `logic-limit.test.ts` of `waits.test.ts:123` and its case at `:150-154` hold that limit. The fix pass's red run of that case shows `[ '5000', '60000', '60000', '60000' ]` against four `'60000'` before the configuration changed, and its mutation run of the configuration shows 2 red and none surviving (read: `fix-1b/a5-logic-red.txt`, `fix-1b/mutate-config.txt`). The five changed `logic` files and the launcher's file pass at `db1b7294` (executed: `node scripts/test-in-electron.mjs test/fake-adapter.test.ts test/github-answers.test.ts test/machine-turns.test.ts test/session-log.test.ts test/launcher-list.test.ts`, 49 passed). The fold's records agree with the code: *Scope* items 5 and 6, A5, A7, H3, both *Waits* operations, the `## Removes` row on `machine-turns.test.ts#within`, *Operational impact* and the changelog bullet each state the limit for every layer, and `waits.ts` and `state-bound.mjs` say the same in their headers (read; executed: `grep -n` over the work item's records for "`process`, `pty` and `app`", which printed only the slowed run's rows, H2 and the *Phases* rows dated to their phases).

```iadd
confirms: round-1#3
```
What holds: the evidence command of round 1's finding 3, `git grep -n -E 'until\(.*, (60|90|120)_000\);' -- 'apps/desktop/test/*.ts'`, run again at `db1b7294`, prints `memory.ts:550`, `:571` and `:594` alone (executed). Each stands under the comment that names its measured time (read). The seven waits of the finding name no bound now, so each takes `STATE_MS` (read: the range's hunks of `diff-view.test.ts`, `hand-git-view.test.ts`, `new-inspection-view.test.ts` and `open-pull-request-way-back-view.test.ts`). The close's slowed run of the four files puts its longest case at 12.5 s (read: `fix-1/run-app-slowed.txt`, not run again by this round).

```iadd
confirms: round-1#4
```
What holds: `launcherWords` takes the test files from Vitest's `parseCLI` and loads that reader only for words without `--all` (`apps/desktop/scripts/test-in-electron.mjs:131-142`). The launcher hands vitest `run` and its words, the same form the reader parses (`:194`, read). A probe over the launcher at `db1b7294` gave `null` for `[]`, `--reporter=verbose`, `--reporter verbose`, `-t <name>`, `--project app -t <name>`, `--bail 1`, `--exclude <file>`, `--root .` and `-- <file>`. Each of these makes vitest run every file. It handed back the words for a bare file, for `-t x <file>`, for `--project app <file>`, and for `--silent <file>`, which the reader refuses (executed, `## Probes`). The close names what the replaced lines decided and which case holds each: `--all`, no word, a bare file, the word after `--project`, and an option with `=`. Each item stands as a row of the cases at `apps/desktop/test/launcher-list.test.ts:89` and `:100-108` (read). The red run and the mutation run the close names show the new rows failing against `374dc93a` and 3 mutants red, none surviving (read: `fix-1/f4-red.txt`, `fix-1/mutate-launcher.txt`). `launcher-list.test.ts` passes at `db1b7294` (executed, in the run under round-1#2). `launcherWords` has no caller but `main` (executed: `git grep -n launcherWords`). So its change to `async` reaches no other reader.

What matched: words that hold `--help` and no file now print Vitest's help from `parseCLI` before the launcher's line of the empty list and its exit 1, as the close says. A14 and H5 ask for that one line and the exit, which still come (read: `parseCLI` and `createCLI` in vitest 4.1.12's `dist/chunks/cac.*.js`).

What matched: the sentence `db1b7294` writes under `frame/plan.md` *Phases*, that the listing names for `apps/desktop/vitest.config.mts` the files that import it and the files `scripts/suite-reads.mjs` gives, and none for a project's limit, holds at `db1b7294`. The listing prints 9 files, the six `suite-reads.mjs:95` names among them, and none of the 110 `logic` files (executed: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/vitest.config.mts`). So the `gaps.md` row that leaves every `logic` file under the new limit to the broad gate names a run the pass did not take, and names the orchestrator as its answerer.

What matched: the `## Not done` paragraph that `076a4c7e` added to `gaps.md` and `95193667` removed is no row of `## Not verified`. Over the range, `gaps.md` gains one row and loses none (executed: `git diff 374dc93a db1b7294 -- <dir>/gaps.md`).

The new case of `chain-pull-request.test.ts` was read against the file's other #705 case. That case holds the merge while the change is stored and while the chain runs, and the new one holds the span between them, so it covers what its group did not.

One subject: `apps/desktop/test/chain-command-stages.test.ts` (927 lines against 925 at the merge base) is unchanged by the fix range and still holds the chain command's subcommands of the stages in the one `describe` its header names.

One subject: `apps/desktop/test/chain-pull-request.test.ts` (953 lines against 846) grew in this range by the second #705 case, which belongs to the merge watch of the pull request stage, the one subject its header names.

One subject: `apps/desktop/test/fixtures/rerun-unstarted/github.json` (808 lines against 202) is unchanged by the fix range and holds GitHub's answers for the one script `rerun-unstarted.mjs`.

One subject: `apps/desktop/test/role-session.test.ts` (871 lines against 870) is unchanged by the fix range and still holds the role sessions of the person's own `claude` in its one `describe`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at `db1b7294`, at full speed and slowed, every `logic` file under the new limit among it. This round ran the five files and the two cases its confirmations name, and no other. The build's label `unverified` is honest: `gaps.md` *Not verified* names the runs the fix pass did not take. With no finding open, the orchestrator's runs on the real path come due next, then its broad run, then the inspector's spawn. | `agentory/threads/1796557628-the-daemon-pty-and-process-cases-wait-on-time/gaps.md` | the orchestrator, by its runs on the real path and then its broad run, in the order of `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| The hosted runs of rows A13, A17 and A18, and the hosted failures of the flaky built-app files, carried from round 1. | `frame/questions.md` Q1 and Q2 | the orchestrator, from the draft pull request's `check` jobs; a person for Q2 |
| The runs only a person's login or a person's script takes, carried from round 1. | `gaps.md` *Not verified*, phase 6, 9 and 10 rows | a person, with the scripts those rows name |
| The test files of the diff outside the fix range, beyond round 1's sample. This round stayed inside the fix range. | `apps/desktop/test/` | none owed unless a later fix pass changes one of them |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_launcher.mjs <worktree>/apps/desktop/scripts/test-in-electron.mjs`, in `apps/desktop`, the probe in the round's scratch folder `round-2/` | Exit 0. `null` for `[]`, `["--reporter=verbose"]`, `["--reporter","verbose"]`, `["-t","Scope item 10"]`, `["--project","app","-t","A23"]`, `["--bail","1"]`, `["--","test/press.test.ts"]`, `["--exclude","test/a.test.ts"]` and `["--root","."]`. The words back for `["test/press.test.ts"]`, `["-t","x","test/press.test.ts"]`, `["--silent","test/press.test.ts"]` and `["--project","app","test/press.test.ts"]`. |
| `node scripts/test-in-electron.mjs test/fake-adapter.test.ts test/github-answers.test.ts test/machine-turns.test.ts test/session-log.test.ts test/launcher-list.test.ts`, in `apps/desktop`, under the session's lock | Exit 0. 5 files, 49 cases passed. |
| `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts -t 705`, in `apps/desktop`, under the session's lock | Exit 0. 2 passed, 29 skipped. |
| Round 1's evidence command of finding 2, over the files whose first line is `// layer: logic` | 2 lines: `daemon-control.test.ts:35` and `fake-adapter.test.ts:194`. |
| `xargs grep -n -E 'setTimeout\|setInterval\|while \(\|for \(;;\)\|Promise\.race\|\b(eventually\|sleep\|waitFor)\(\|Date\.now\(\) \+\|vi\.waitFor\|vi\.waitUntil\|setImmediate\|timeout:\|, [0-9_]{4,}\);'` over the 110 `logic` files | The same two timers, and numeric arguments of `record-times`, `issue-record`, `test-times` and `timer-bounds` cases that are inputs of the unit under test and not limits. A probe over these spellings, not a proof. |
| `git grep -n -E 'until\(.*, (60\|90\|120)_000\);' -- 'apps/desktop/test/*.ts'` | 3 lines, `memory.ts:550`, `:571` and `:594`. |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/vitest.config.mts` | Exit 0. 9 files: `citations`, `gate-reruns`, `layers`, `reach-guard`, `running-case`, `slowed-process`, `test-failures`, `tests-reading` and `waits` test files. |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <worktree> --worktree`, with the plugin's copy of the script, over this record | Exit 0. It printed no gate record and no inspection, both still to come, and no line for the `File length` key or for a test pin of `frame/design.md`. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | Exit 0. It named `chain-command-stages.test.ts` (927 against 925), `chain-pull-request.test.ts` (953 against 846), `fixtures/rerun-unstarted/github.json` (808 against 202) and `role-session.test.ts` (871 against 870). |
