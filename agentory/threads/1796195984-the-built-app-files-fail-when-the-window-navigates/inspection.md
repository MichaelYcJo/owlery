# Inspection: 1796195984-the-built-app-files-fail-when-the-window-navigates

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at a commit that only the work item's records follow | `trail/gate.md`, `run: 17e67fbc against e57c5483` | `git -C <root> log --ignore-submodules=none --no-merges --name-only 17e67fbc..HEAD ^e57c5483` | holds: two commits follow, `4c0d2f5c` and `a1627d9a`, and each touches only paths under `agentory/threads/<item>/` (executed) |
| The pull request body is `pr.md` above the fold and the records' own text below it | the body file the prompt names | `agentic pr-body <item> --body <file> --base e57c5483 --check` | holds: exit 0, `matches: ... is pr.md above ## From the records and the records' text below it` (executed) |
| The four cases of `test/built-app-navigation.test.ts` pass at HEAD | `trail/phases/phase-1.md` *The boundary run*, `trail/rounds/round-1.md` *Probes* | `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` in `apps/desktop` | holds: 4 of 4 passed in 6.8 s (executed) |
| The case of S3, "fails the call that meets a navigation no case asked for", was seen red | `trail/phases/phase-1.md` *Each new case was seen red* | the same file with `app.reload(SHOWN, SHOWN_WHAT)` replaced by the old sequence, run in a clone at `e57c5483` (`<scratch>/inspector/at-base/`, built `dist` linked) | holds: the S3 case failed with `expected '{"code":-32000,...' to contain 'Runtime.evaluate of'`, and the S4 case "says in a failed wait ... the page loaded anew" failed too (executed) |
| The case of S1, "reloads a page that is slow, again and again", is red against the old sequence, and "passes all ten reloads in about one run in 80" | `apps/desktop/test/built-app-navigation.test.ts:15` (the `RELOADS` comment); `trail/rounds/round-1.md` *What holds, S1* ("a likely and not a certain failure") | the same copy at the base, `-t "reloads a page that is slow"`, run repeatedly | does not hold as stated: of the 8 runs read before this report, 3 failed with `Inspected target navigated or closed` and 5 passed against the old sequence (executed). One in 80 would have shown about one pass in 80 runs, not five in eight. The case can fail against the defect, and a return of the defect passes it more often than not on this machine |
| No call of the removed sequence stands in the two files | `frame/design.md` `## Removes` | `git grep -n "__beforeReload" -- apps/desktop/test/pane-links.test.ts apps/desktop/test/terminal-basics.test.ts` | holds: no match (executed). Both rows of `## Removes` land in `app.reload` at `pane-links.test.ts` `beforeAll` and the "stays on its own page..." case (read) |
| A line of `trail/gate.md` names a file `failing in one run of two` | `trail/gate.md` | `grep -n "failing in one run" trail/gate.md` | none stands there (executed) |
| Scenario 10's message names the Save's state (S5) | `trail/phases/phase-1.md` *What this phase found* | read `untilSaveAnswers` at `apps/desktop/test/terminal-basics.test.ts` | holds as read: it reads `stage-models.json`, the refusal line and Save's disabled state, each with a stated fallback. The forced failure's message is quoted in the phase record, and I did not run it again (read) |

Re-audit at `eced50ef`, the claims whose coordinates the commits since `a1627d9a` touched:

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed again at a commit that only records follow | `trail/gate.md`, `run: d864cc5a against e57c5483` | `git log --ignore-submodules=none --no-merges --name-only d864cc5a..HEAD ^e57c5483` | holds: only `gaps.md` and `trail/gate.md` of the work item follow (executed) |
| The body is the records' own text | the rewritten body file | `agentic pr-body <item> --body <file> --base e57c5483 --check` | holds: exit 0 (executed) |
| `pr.md` holds the list and no other quote | `pr.md` | read against `skills/code-review/orchestration.md` | holds: `Part of #636`; the `Judgment` and `Grounds` cells of the prefix row; `Question` and `Default until answered` of Q1 and of Q2; the attribution line; no row on #653 and #654 (read) |
| The S1 case at 60 reloads fails against the old sequence (withheld reason 2) | `trail/phases/phase-1.md`, last section: 10 of 10 | the file at HEAD with `app.reload` replaced by the old sequence, run in the clone at `e57c5483`, `-t "slow"`, 3 times | holds: 3 of 3 failed (executed) |
| The same case passes at HEAD | the same section: 5 of 5 | `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-navigation.test.ts` in `apps/desktop` | holds: 4 of 4 passed in 25.6 s (executed) |
| Round 2 found nothing over `a1627d9a..293752ae` | `trail/rounds/round-2.md` | `git diff --stat a1627d9a..HEAD -- apps` | holds: one file, two lines, `RELOADS` and its comment (executed) |

Not re-run: the other `executed` claims of the phase record's boundary run (typecheck and the `app` batch), which the broad gate at `17e67fbc` covers and which the diff since it does not reach (read).

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | the harness gets one reload the page asks for, a message that names the call, a note where the page loaded anew, and diagnostics for scenario 10 and no fix for it; S6 and #636's second *Done when* stay with the orchestrator and a person | the diff, which changes `test/built-app.ts`, the two test files and one new test file and no product code; the issue's first *Done when* and Q1's default (b) | none. `docs/testing.md` *Waits* is not edited in the diff, which the design's `## Rule changes` leaves to the settle (read) |
| the build | `phase-1.md`: `BuiltApp.reload`, `PortError` and the document mark stand in `built-app.ts`; seven mutants red; the boundary run passed | the diff and the tree | the comment of `built-app-navigation.test.ts:15` and the round's "likely" failure of the S1 case, against the runs above |
| the last round | `round-1.md`: no finding, S1 to S5 held, the old sequence fails the S1 case | the tree for S2 to S5 | S1's strength: the round saw one failure of the old sequence, and the repeated runs above show it passing in most runs |
| the changelog | the reload, the named call, the "loaded anew" note, the diagnostics and the new file; scenario 10's cause still open | the diff and the design | none; its "failed 14 times in 40, and the new reload failed none" is the design's probe 3 and 4 and is read, not re-run |
| the orchestrator's part of the pull request body | `Part of #636`, quotes of the records | the issue (second *Done when* stays open by Q1's default) and `frame/questions.md` | the list `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared* gives for `pr.md`: see the reasons below |

`pr.md` against that list, line by line:
- the `Part of` line holds against the issue (read);
- the title's prefix owes two quote lines, the `Judgment` cell and then the `Grounds` cell, of the orchestrator's row in `frame/plan.md` *Judgments of the run*; `pr.md` quotes the `Judgment` cell and no `Grounds` cell;
- `frame/questions.md` Q1 and Q2 both answer to `a person`, and each owes its `Question` cell and then its `Default until answered` cell; `pr.md` quotes both cells of Q1, and for Q2 only the default;
- the row of *Judgments of the run* on the two issues #653 and #654 is no line of the list, and `pr.md` holds no other quote;
- the attribution line stands.

`config.json`'s two language keys read `English` and `English`, so no `pr.<lang>.md` is owed.

The frame read against itself and HEAD: no two statements of one fact disagree, and `frame/plan.md` phase 1's Status cell holds `5261b6c3`, with `trail/phases/phase-1.md` standing. `routing.md`'s `Implementation` row reads `crafter`, and its grounds describe a diff of test files and their harness, which the diff is. `gaps.md` holds no open row on a real-path run except the ten hosted `app` jobs, which Q2 gives the orchestrator on the pull request, and scenario 10's cause, which Q1 gives a person. `agentory/parity.json` is absent, so no comparison with an original is owed. Review round 1 left no finding, and every commit after its target touches the work item's records only, so no confirmation is owed.

```iadd
target: a1627d9a against e57c5483
Verdict: withheld reason: `pr.md` does not hold the list `skills/code-review/orchestration.md` gives it: it lacks the `Grounds` cell of the title-prefix row of `frame/plan.md` *Judgments of the run*, lacks the `Question` cell of `frame/questions.md` Q2 (only its `Default until answered` cell is quoted), and holds a quote of the row on issues #653 and #654, which no line of that list names; and the S1 case of `apps/desktop/test/built-app-navigation.test.ts` ("reloads a page that is slow, again and again") passes against the old sequence in 5 of 8 re-runs at `e57c5483`, which its own comment at line 15 ("passes all ten reloads in about one run in 80") and `trail/rounds/round-1.md` S1 do not hold
```

```iadd
target: eced50ef against e57c5483
Verdict: cleared
```

Re-audit at `29e3e2f9` after the merge of the base (`5f460565`, which brought #579):

| Claim | Source | Command | Result |
|---|---|---|---|
| The merge changed no path of this work | `e6d83005` | `git show --remerge-diff e6d83005` | holds: empty, a clean merge (executed). The paths between `eced50ef` and HEAD outside the work item are the base's (workflow, `pr-check/`, `record-blocks`, `suite-reads.mjs`), none of them a path of this diff (executed) |
| The broad gate passed at the merge, and only records follow | `trail/gate.md`, `run: e6d83005 against 5f460565` | `git log --ignore-submodules=none --no-merges --name-only e6d83005..HEAD ^5f460565` | holds: `gaps.md` and `trail/gate.md` alone (executed) |
| The body is the records' own text | the rewritten body file | `agentic pr-body <item> --body <file> --base 5f460565 --check` | holds: exit 0 (executed) |
| The work's diff against the new base is the same | `git diff --stat 5f460565...HEAD` | read | holds: the four test files of the earlier audits and the work item's records (read). No claim's coordinate was touched, so none is re-run |

```iadd
target: 29e3e2f9 against 5f460565
Verdict: cleared
```

Re-audit at `6efc35f6` after the merge of the base (`3be65ee7`, which brought #560 and #536):

| Claim | Source | Command | Result |
|---|---|---|---|
| The merge changed no path of this work | `18e017ae` | `git show --remerge-diff 18e017ae` | holds: empty, a clean merge (executed) |
| What the base brought does not reach this work's paths | `git diff --name-only 5f460565 3be65ee7` | read against the four test files of this diff | holds: the base's paths are the daemon's merge-resolution files, `pr-check/`, their tests, `screenshots-views.ts` and other work items' records; none is `test/built-app.ts`, `built-app-navigation.test.ts`, `pane-links.test.ts` or `terminal-basics.test.ts` (read) |
| The work's diff is the same against the new base | `git diff 3be65ee7...HEAD` and `git diff 5f460565...29e3e2f9` over the four files | compared by hash | holds: identical (executed); so no `executed` or `seen red` claim's coordinate was touched and none is re-run |
| The broad gate ran at the merge and only records follow | `trail/gate.md`, `run: 18e017ae against 3be65ee7` | `git log --ignore-submodules=none --no-merges --name-only 18e017ae..HEAD ^3be65ee7` | holds: `gaps.md` and `trail/gate.md` of the work item alone (executed) |
| The `gaps.md` change is a coordinate move only | `6efc35f6` | `git show 6efc35f6 -- <item>/gaps.md` | holds: the closed gate row now names `18e017ae` against `3be65ee7`, which `trail/gate.md` bears out; no other row changed (read) |
| No `failing in one run of two` line stands | `trail/gate.md` | `grep -n "one run of two"` | holds: none (executed) |
| The body is the records' own text | the body file on #659 | `agentic pr-body <item> --body <file> --base 3be65ee7 --check` | holds: exit 0 (executed) |
| `pr.md` still holds its list | `pr.md`, issue #636 | read; unchanged since the cleared audit | holds: `Part of #636` bears out against the issue, and the quote lines are those the earlier audit read (read) |
| The inspection lapsed only by `gaps.md` | `chain_check.py --inspecting` | run | holds: it names `gaps.md` after `29e3e2f` and no other path (executed) |

```iadd
target: 6efc35f6 against 3be65ee7
Verdict: cleared
```
