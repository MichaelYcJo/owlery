# Review round 2: 1795946109-a-base-merge-keeps-the-inspection

```iadd
target: 454a6799, fixes 198687a9..454a6799
```

This round answers round 1's two closed findings. It read the range `198687a9..454a6799` by hunk: `6e54a8f1`, `0616b93b`, `3daed90d`, `988ea05c`, `85c47291` and `454a6799`. The range holds no merge (`git rev-list --merges 198687a9..HEAD` printed nothing), and each commit carries this work item's trailer alone (executed). The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-1.txt`, `gaps.md`, `changelog.md`, both phase records and `trail/rounds/round-1.md` whole at the target. Round 1's probes ran again, written anew from its `## Probes` row, in a fresh `git clone --no-local` of the worktree under `<scratchpad>/1795946109-a-base-merge-keeps-the-inspection/round-2/clone`. The round carried the coordinates of round 1's findings and re-derived each verdict.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: both readers now lapse a cleared inspection at a path the head took back where the base never moved it. `chain_check.py:1154-1161` returns `differs` at each path of `moved` (D1a) that is no closing record and not in `based` (D3a). The loop above it has already returned at every path of D1a that D2a names, the closing records aside. So the close's `answer:` is right that the paste-ready `kept` set changed no answer (read: `chain_check.py:1145-1161`). `worktrees.ts:1633-1637` adds the same paths, `on` `head`, after the D2a list, and the order the two readers name a first path is the same (read). The probe ran round 1's histories against the target (executed), and the code under review is unchanged between `198687a9` and `6e54a8f1` (executed: `git diff --stat 198687a9 6e54a8f1 -- apps pr-check scripts` printed nothing):

- P3, a merge whose resolution writes `shared.txt` back to the base's lines: both readers lapsed at `shared.txt`. Round 1 read `cleared` and exit 0 here.
- P4, a merge whose resolution removes `x`: both readers lapsed at `x`. Round 1 read `cleared` and exit 0 here.
- P1, P2, P5a, P5b and P5c gave round 1's answers.
- P6, the `-X theirs` merge over a file both sides changed, still keeps the inspection in both readers, the one loss that `frame/design.md` D5 now names.

The straight-route form that round 1 read without a probe now lapses in both readers. P7 removed `x` and P8 wrote `shared.txt`'s base line back, each under `Review` `straight to the PR` with a gate run after. The daemon lapsed at the path and the check exited 1 at `inspection.md` naming the path (executed). This answers the `gaps.md` row that fix pass 1 gave the proofer: the check's guard on that route is the line `MERGES`'s P3 and P4 rows already pin, and the route changes nothing `since_cleared` reads. No case is missing for it.

The fix pass's claim of red holds for the case it added under that route. With `apps/desktop/src/daemon/worktrees.ts` taken from `6e54a8f1` in the clone, `node scripts/test-in-electron.mjs test/inspection-state.test.ts -t "straight to the PR"` failed: the received `why` was `null` where `` `feature.txt` changed after the cleared commit `` was expected. At the target the case passed, and so did the case of `pathsSinceCleared` in `worktrees.test.ts` (executed). The red runs of `MERGES`'s P3 and P4 rows were not repeated. Round 1's P3 and P4 read `cleared` against that same code, which is the answer those rows refuse (executed in round 1).

The statements the finding listed now state the taken-back path. They are `pr-check/README.md:5`, the row *Failed* of `README.md:54` and `README.ko.md:54`, `changelog.md:7`, the docstrings of `chain_check.py#since_cleared` and `#inspection` and the module's *inspection* line, `worktrees.ts#pathsSinceCleared`, `chain.ts#stepOwed`, and in the frame D1, S3, *Out of scope*, *Scope* items 3 and 6 and *Removes* (read). Phase 1's search of `frame/plan.md` printed only `frame/keep-1.txt`'s line at the target (executed), so S7 still holds.

```iadd
confirms: round-1#2
```
What holds: the merge rule has one home after the settle. That home is the row `cleared` of `docs/iadd.md` *The three states, as Owlery reads them* (`frame/design.md:115`) and its Korean twin (`:120`). The `to`s at `frame/design.md:95`, `:100`, `:105`, `:110`, `:125`, `:130`, `:145`, `:150`, `:165`, `:170`, `:175` and `:180` cite it (read). The repository's check, run at the target, printed none of the eight notices of a repeated `to` that round 1 quoted (executed). `rule_changes.py#parse` read 24 operations from `frame/design.md` at the target, with no error and nothing unread, and found each `from` once in its file with runs of whitespace collapsed (executed). That answers `frame/design.md` G22's row left to this round. The anchors the new `to`s use, `#the-three-states-as-owlery-reads-them` and `#owlery가-읽는-세-상태`, are the ones `docs/iadd.md` and `docs/iadd.ko.md` already link at the target (executed: `grep -n "세 상태" docs/iadd.ko.md`).

What matched: the new unit of the fix diff, the case "is lapsed under `Review` `straight to the PR`" of `apps/desktop/test/inspection-state.test.ts`, holds a fact that no other case of its group holds. The group's other cases read the daemon under the review chain, where a round record lapses the inspection first. *Scope* item 6 states the fact, as folded (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository's typecheck and the broad gate at the target: `unverified` | `gaps.md` *Not verified*, the rows of phases 1 and 2 and of fix pass 1 | the orchestrator, at the broad gate |
| The built-app files that read the inspection's state, which run under `test:app`: `unverified` | `gaps.md` *Not verified*, phase 1's second row | the orchestrator, at the broad gate |
| The check's answer in CI, where `owlery-inspection.yml` clones the check at `v0.2.2`: `unverified` | `frame/plan.md` *Operational impact* | the orchestrator, at the first pull request whose workflow clones the release that carries this fix |
| Whether `frame/design.md` D5's narrowed loss, a merge that takes the base's side whole of a file both sides changed (P6), stands against the core's row *No pull request without a cleared inspection* | `frame/design.md` D5, G2, `frame/plan.md` A7 | the inspector, at its audit against the issue |
| The `gaps.md` row of fix pass 1 that names the proofer stands with no `closed` mark, though this round answers it under `confirms: round-1#1` | `gaps.md` *Not verified* | the orchestrator, who marks it |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_probe_454_r2.test.ts` from `apps/desktop` of the clone at `454a6799`. The file is a copy of `test/pr-check.test.ts` with one `it.only` case holding round 1's P1 to P6 and two histories more, P7 and P8. It ran once, with output at `<scratchpad>/1795946109-a-base-merge-keeps-the-inspection/round-2/probe-454-r2.json` | 1 passed, 31 skipped, 8.4 s. P1 and P2 lapsed in both readers at `trail/rounds/round-2.md`, with check exit 1. P3 lapsed at `shared.txt` and P4 at `x` in both readers, with exit 1. In P5a the daemon owed review round 2 and the check lapsed on the base's side at `README.md`. P5b and P5c both lapsed. P6 was `cleared` with exit 0. P7 lapsed at `x` and P8 at `shared.txt` in both readers, with exit 1, under a routing that holds `straight to the PR` |
| `node scripts/test-in-electron.mjs test/inspection-state.test.ts -t "straight to the PR"` in the clone, with `apps/desktop/src/daemon/worktrees.ts` taken from `6e54a8f1`, then restored with `git checkout HEAD --` | exit 1: 1 failed, 14 skipped. Received `why: null` against the expected sentence naming `feature.txt` |
| `node scripts/test-in-electron.mjs test/inspection-state.test.ts test/worktrees.test.ts -t "straight to the PR\|gives the paths at which a merge of the base"` in the clone at the target | exit 0: 2 passed, 135 skipped |
| `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` in the worktree, before this record | exit 0, and no notice of a repeated `to`. It printed that the pull request's state is unknown and that the check read the working tree, and the `not read:` line for the body. It printed that round 1's finding 1 reads `fixed 0616b93b` with no round after it, and that round 1's target is behind HEAD at `0616b93b`'s `README.ko.md`, each owing a verifying round. It also printed the two lines for the gate record and the inspection owed later |
| `rule_changes.parse` over `frame/design.md` at the target, with a count of each `from` in its file | 24 operations, no error, nothing unread, no `from` counted other than once |
