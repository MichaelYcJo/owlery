# Review round 2: 1797483324-a-reopened-pull-request-starts-its-failed-checks-over

```iadd
target: 70ce4454f, fixes ba5f4f96e..8597d0d3f
```

This is a verifying round. It read round 1's record first, then issue #1346 through `gh issue view`, `routing.md`, and the fix diff `ba5f4f96e..8597d0d3f` with the code it calls. It read the frame, the closing memo, the changelog and the phase record after that. It worked in the branch's worktree, written `<root>`, which held no uncommitted change, and wrote its outputs to its scratch directory, written `<scratch>`. The crafter's scratch directory, which holds the copy of the probe on the real path and its outputs, is written `<crafter-scratch>`.

Carried from round 1, and not established again: the three places that store through `storeRead` (`daemon-pull-request.ts:282`, `daemon-pull-request.ts:665`, `daemon-open-pull-request.ts:181`), and round 1's breaks of the seam between each place and `storeRead`. The fix diff changes neither the three calls nor what `storeRead` does.

The check refuses round 1's two close blocks, and this round does not judge them, because the check reads the field exactly. Both blocks read `verdict: fixed b7691e6e5`. HEAD does not descend from `b7691e6e5` or from `2178b99aa`, which finding 1's `answer:` also names. The branch carries the same changes as `841ba5ff4` and `8597d0d3f`. `git range-diff ba5f4f96e..b7691e6e5 ba5f4f96e..8597d0d3f` shows `841ba5ff4` as it was, and `8597d0d3f` as `2178b99aa` and `b7691e6e5` joined into one commit, with the other owner's names taken out of `gaps.md`. `chain_check.py --worktree` prints, at `trail/rounds/round-1.md:55` and `:81`, "HEAD does not descend from `b7691e6e5`: a `fixed` names a commit on this branch". The orchestrator owns that correction.

## Findings

The round found no defect in the fix diff.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the address test now stands in `check-failures.ts`, where row A6 placed the judgment. `failuresCarried` (`apps/desktop/src/daemon/check-failures.ts:70`) returns `stored?.url === url ? stored.failedChecks : undefined`. That is the expression that stood at `daemon-pull-request.ts:687`, moved unchanged, so no behaviour changed and no mechanism was replaced. `storeRead` calls it at `daemon-pull-request.ts:688`. The docstring of `storeRead` (`daemon-pull-request.ts:678`), the doc of `failuresAfter` (`check-failures.ts:39`) and the doc of `commentsCarried` (`comment-events.ts:50`) name it. `git grep -n -e "storeRead" -e "stored?.url === read.url" -e "failuresCarried" -- apps/desktop/src docs` at `<root>` prints no other copy of the expression and no sentence that places the address test in the store path. The class the fix owed is the statements of where the address test stands, and the fix reached each one. The finding held no `recurs:` line, and the fix is not of a race. The case at `apps/desktop/test/check-failures.test.ts:25` holds each branch of the unit: the same address, another address, `null` and `undefined`. The crafter's `agentic mutate` output at `<crafter-scratch>/mutants-cf` shows two mutants, both red, each failing on the assertion of the branch it removes (lines 27 and 26). The seam, `storeRead` calling the unit, is held by the build's break at `<crafter-scratch>/mutants-seam/mutant-1.txt`: the look's `#1346 R1, R4` case failed with `since` 7 for 3 and `output` `unread` for `kept`, which is the result of a carry of `undefined`. The replaced text is the seam, and the cases ran the modules on both sides of it, so the round did not run the break again. Read.

```iadd
confirms: round-1#2
```
What holds: the look's run on the real path was taken, and its outputs agree with `gaps.md` row 1 on what the promise needs. `<crafter-scratch>/real/c/result.json` holds the pull request stored `open` at the head the record names. The carried event, the check `Pages changed` of the first of the pull request's two sites, keeps `since` 3, `taken` 2 and output `kept`, and the kept text reads `kept text of the first failure`. Seven new events carry the clock's `since`. `<crafter-scratch>/real/c/probe.txt` shows the probe file passing once against the real `Daemon` of the worktree's tree. `<crafter-scratch>/real/c/gh.log` and the wrapper `<crafter-scratch>/real/c/bin/gh` show that only reads reached GitHub. The wrapper refuses a write before it calls `gh`, and logs that refusal first, so a write could not escape its log, and the log holds no `REFUSED-WRITE` line. No read was made of the carried failure. `daemon-pull-request.ts#readOutputs` starts owed reads in the order of the read's list, up to 4 at once, and reads only an event that stands `unread` in the store. The output reads that started, the one the log holds and the four that the daemon's close ended in `probe.txt` lines 8 to 17, skip the carried event, which stands between two of them in that order. The first attempt, at `<crafter-scratch>/real/result.json`, found the head moved and checks `passed`, and the record does not count it. The probe file is gone from `<root>/apps/desktop/test`. Phase 1's cell gives the run to the build, and the row's party, "closed by the crafter, in the fix pass of round 1", is the build's. Read; the re-run of the finding's `evidence: executed` line is in `## Probes`.

What matched: whether the fixes still do what the issue asks. The fix moves an expression and rewrites comments. The three places store through `storeRead` as at round 1's target, and `storeRead` judges against the same events as before. The issue's second *Done when* item still holds: the docs the fix changed say what the code does. Read.

What matched: whether what worked before still works. `failuresCarried(stored, read.url)` gives `failuresAfter` the same argument for every value of `stored`: a pull request at the address, one at another address, one with no `failedChecks`, `null` and `undefined`. `commentsCarried` is unchanged, and only its comment changed. The store's format and the messages are unchanged. Read.

What matched: whether the tests protect the fixes. The one seam the fix diff touches is `storeRead` calling `failuresCarried`, and the build's break holds it, as the confirmation of round-1#1 says. The new case is the only case of `failuresCarried`. `comment-events.test.ts` holds the case of `commentsCarried`, which is another function. The look's `#1346` cases reach the unit only through a daemon, and none of them passes `null` or another address to it directly. So the new case covers what no case in its group covered. Read.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` grew by one line in the fix range, a docstring line of `storeRead`. Moving the address test out of it leaves the file with the one subject round 1 named, the work item's pull request as the daemon keeps it.

One subject: `apps/desktop/test/chain-pull-request.test.ts` is not changed by the fix range. It still holds the cases of the chain's pull request stage, as round 1 judged.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` prints is round 1's pair, `paired titles 27/35`, between `apps/desktop/test/daemon-open-pull-request.test.ts:274` (R3) and `apps/desktop/test/daemon-pull-request.test.ts:265` (R1, R4). Both cases stand. Each drives a different place that stores through `storeRead`, the person's open press and the look's adoption, and round 1's breaks showed each red only under its own place's break. The fix range changed neither case.

The header of `check-failures.ts` (lines 1 to 15), and the header of `check-failures.test.ts` (lines 2 to 8), list what each file holds and do not name the new unit. Neither header states anything false: the source header still says that the three places judge the events of the pull request stored at the same address against the read. This is no finding.

## Nits

| What differs | Location |
|---|---|
| The `left to the build` row says the inspector reads the pull request, the commit and what the run printed in `trail/phases/phase-1.md` under `## What this phase found`. A fix pass writes no phase record (`skills/implement/fix-pass.md` *A fix pass appends close blocks and writes no phase record*). So the run's account stands in `gaps.md` row 1 and in round 1's close of finding 2, and `trail/phases/phase-1.md:13` still reads "The run on the real path is not taken". The pull request is named by its role there and not by its address, on purpose. A correction row that points the inspector to `gaps.md` row 1, and says the pull request is named by its role, makes the two records agree. | `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/plan.md:27` |
| Row 1 says that the log "shows 3 calls" and that "The only `gh api …/check-runs` call was for the new event `Header rules`, none for `Pages changed`". The wrapper logs a call only after `gh` exits. `probe.txt` lines 8 to 20 show four more `check-runs` reads and one comments read that started and that the daemon's close ended, and one of those reads was for the check `Pages changed` of the pull request's second site. The row's check names leave out the site each check belongs to, so "none for `Pages changed`" now also reads false. No read was for the carried event, which is what the row needs to show. | `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/gaps.md:7` |
| Phase 1's *Verified by* cell starts the daemon as `docs/architecture.md` *Measure before building* says an agent starts the app. The run started the real `Daemon` class inside the suite's runner instead (`daemon-run.ts#daemon`, with the fake agent adapter), with the person's `gh` behind the wrapper first on the login `PATH`. That changes nothing the look reads or stores. | `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/plan.md:33` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is labelled `unverified` for the work item's change. The round ran no case. The broad run, and the two cases `gaps.md` names as failing in one run of two, are the orchestrator's. | `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/gaps.md` | the orchestrator's broad run |
| The build has not merged the base. Whether the cases pass after the merge is the merge's own run. | `apps/desktop/src/daemon/pull-request-checks.ts` | the orchestrator |
| The stage's and the press's runs on the real path, on a reopened probe pull request. | `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/questions.md` | the person, who answers Q1 |

This round leaves nothing open. Next come the orchestrator's corrections of the nits and of round 1's two `verdict:` lines, then its runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` at `<root>` | Exit 0, two lines: `apps/desktop/src/daemon/daemon-pull-request.ts: 827 lines, past the guide of 800, and 806 at the merge base with origin/release/v0.10.1.` and `apps/desktop/test/chain-pull-request.test.ts: 859 lines, past the guide of 800, and 836 at the merge base with origin/release/v0.10.1.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` at `<root>` | Exit 0, one line: `paired titles 27/35` between `apps/desktop/test/daemon-open-pull-request.test.ts:274` and `apps/desktop/test/daemon-pull-request.test.ts:265`. |
| `gh pr list --repo MichaelYcJo/owlery --state open --json number,headRefName,statusCheckRollup`, the re-run of round 1 finding 2's `evidence: executed` line | Three open pull requests, #1428, #1425 and #1417, none with a check failed. |
| `git range-diff ba5f4f96e..b7691e6e5 ba5f4f96e..8597d0d3f` and `git merge-base --is-ancestor b7691e6e5 HEAD` at `<root>` | `841ba5ff4` is the same on both sides. `2178b99aa` and `b7691e6e5` are joined into `8597d0d3f`, and the two differ in `gaps.md` row 1 alone. The ancestor test exits 1. |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.1 --root <root> --worktree`, before this record was written | It refuses round 1's two `verdict: fixed b7691e6e5` lines (HEAD does not descend from that commit). It reads the verifying round as owed, and finds no gate record and no inspection, which come later. |
