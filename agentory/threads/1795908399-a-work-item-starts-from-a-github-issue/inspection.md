# Inspection: 1795908399-a-work-item-starts-from-a-github-issue

Audited `3207c3ee` against `5467eda3` (`origin/release/v0.3.0`; `release/v0.3.0@{upstream}` and `release/v0.3.0` resolve to no commit in the worktree). This run follows the run whose verdict block, below, withheld at `18dd94e9`; that run's tables stand in git at `65f6845c`. Since `18dd94e9` the commits are `65f6845c` (`inspection.md`) and `3207c3ee` (`gaps.md`), and `git diff --stat 18dd94e9 HEAD` lists those two files of this work item alone. Under *The inspection covers HEAD, and a re-run audits what came after*, this run reads the fix against the verdict it answers, re-runs the claims `gaps.md:17` and issue #441 make, lists the runs of `check.yml` on the branch since that run, and reads the parties again; the earlier runs' executed rows over the code are carried as theirs.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate ran at a commit that only this work item's records follow | `trail/gate.md:8` (`run: 678e0037 against 5467eda3`) | `git log --ignore-submodules=none --no-merges --name-only 678e0037..HEAD ^5467eda3`; `git merge-base --is-ancestor 678e0037 HEAD` | holds (executed): `acbd356e` (`trail/gate.md`), `510e7904`, `4603ec59` and `65f6845c` (`inspection.md`), `bf5b0483`, `18dd94e9` and `3207c3ee` (`gaps.md`) follow, each under `agentory/threads/<item>/` alone; ancestor, exit 0 |
| The body's copy of the records is what `agentic pr-body` composes at HEAD | the body file the prompt names | `agentic pr-body --body <file> <item>`, then `agentic pr-body <item> --body <file> --check` | holds (executed): compose exit 0; check exit 0, "matches"; the body's line 344 is `gaps.md:17`, which names issue #441 |
| Issue #441 finds the cause of `daemon-restart.test.ts:356`'s failure, "by `docs/roadmap.md` *A case that fails under load or on the hosted runner and passes alone gets an issue that finds its cause*" | `gaps.md:17` *Who must answer* | `gh issue view 441`; `sed -n 103p docs/roadmap.md` | holds (executed, read): #441 is open, created 2026-11-29T06:41:44Z, in milestone 3, and names the case, `:356`, run 46229132361 at `b441bfc4` and "expected [] to have a length of 1 but got +0". Its *Done when* reads "The cause is named with a run that shows it." and "The daemon writes the line before its process ends, or the case waits for the line, and the case passes in ten runner runs in a row.", so the issue closes only with the cause read, which `docs/roadmap.md:103` asks, in the words #440 uses for the form case of `gaps.md:16` |
| #441's coordinates: the case saw the daemon gone at `:354` (`untilGone`), read `daemon.log` for " stopped at " at `:355`, and failed at `:356`; the line is written by `main.ts:63` through `stop-record.ts:23`; "#50 changes neither", and `gaps.md:17`'s "this work changes nothing on that path" | issue #441's body; `gaps.md:17` | `sed -n 340,358p apps/desktop/test/daemon-restart.test.ts`; `sed -n 58,66p apps/desktop/src/daemon/main.ts`; `sed -n 18,26p apps/desktop/src/daemon/stop-record.ts`; `git diff --stat 5467eda3...HEAD -- apps/desktop/src/daemon/main.ts apps/desktop/src/daemon/stop-record.ts apps/desktop/test/daemon-restart.test.ts` | holds (executed): `:354` is the `untilGone` expectation, `:355` the `logLines` read, `:356` `expect(lines).toHaveLength(1)`; `main.ts:63` builds `stopRecord` with `console.log` as its writer, and `stop-record.ts:23` returns `stopLine`'s text; the diff prints nothing for the three files, exit 0. The earlier run's mapping of `daemon.ts`'s hunks away from `close` and `stopCounts` is carried (read) |
| The case passed in every later run whose `app` job ran | `gaps.md:17`; issue #441's body | `gh run view <run> --json jobs` for each run after 46229132361; `gh run view --job <id> --log-failed` for the two `app` jobs that failed | holds (executed): `app` concluded `success` in 46230166681, 46230443460, 46233137693, 46233392408, 46233935878 and 46234342978; in 46231649387 (job 141248608037) and 46232787639 (job 141252252927) its `FAIL` lines name four cases of `test/work-item-form.test.ts` alone, the failures `gaps.md:16` gives to #440 |
| No failure of PR #439's `unit` or `app` jobs since the run at `18dd94e9` stands without a record or an issue | the earlier run's list of runs at `65f6845c` `inspection.md:15` | `gh run list --branch feat/50-a-work-item-starts-from-a-github-issue --workflow check.yml`; `gh run view <run> --json jobs`; `gh api repos/MichaelYcJo/owlery/check-runs/<job>` and its `annotations` | holds (executed) for the jobs that completed. 46234342978 at `18dd94e9`, in progress at the earlier listing, concluded `cancelled`: `changes`, `unit (1)`, `unit (3)` and `app` `success`; `unit (2)` cancelled at 2026-11-29T06:42:11Z with "Canceling since a higher priority waiting request for check-439 exists", the push of `3207c3ee`, so no test failed in it; `inspection` failed with "Not cleared: no inspection at the head commit" on the block at `bf5b0483`, the verdict check's, and `check` failed after it with exit 1. 46234641828 at HEAD is queued, so whether HEAD's runner jobs pass is unverified, and the orchestrator answers it by that run; HEAD's code is the code `unit (2)` passed in 46233935878 and 46233392408 |

Not re-run: the earlier runs' code runs and seen-red re-runs, over code no commit since `acbd356e` touched; the broad gate, its record's (contract rule 2); `test/daemon-restart.test.ts` and every built-app file, which this run's prompt names under no command it allows (contract rule 3), so the case's cause is not established here, and #441 holds it. No `agentory/parity.json` stands in git, so no comparison with an original is owed.

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| The design | `frame/design.md`, unchanged since `48615b11`: *Scope* items 1-10, *Removes*, *Rule changes* | the issue's *Done when* (#50, updated 2026-11-28, before every earlier run); the product code, unchanged | none the tree contradicts |
| The build | the diff: the product code of phases 1 and 2, both with their `trail/phases/phase-N.md`, and the test helpers `remove-folder.ts`, `remove-folder.test.ts` and `repositories.ts#traced`, unchanged since `acbd356e`; `routing.md` *Why this way* gives the orchestrator's grounds under `agentic`, unchanged | the earlier runs' executed rows, carried; the `unit` and `app` jobs of 46233935878, and the `unit (1)`, `unit (3)` and `app` jobs of 46234342978 | none the tree contradicts; `daemon-restart.test.ts:356`'s one failure stands on a path the diff does not change (rows above) |
| The last round | `trail/rounds/round-6.md` (target `84d18b1b, fixes e6682ca2..84d18b1b`): no finding | `git diff --stat 84d18b1b..HEAD -- agentory/threads/<item>/` lists `gaps.md`, `trail/gate.md`, `trail/rounds/round-6.md` and `inspection.md`; `gaps.md:15-16` read at `65f6845c` and `4603ec59`, `:17` read above at HEAD | none |
| The changelog | `changelog.md:10`, unchanged: the trace folder's removal is retried (#410) | `repositories.ts:44`; `unit (1)` passing since `e6682ca2` | none |
| The orchestrator's part of the pull request body | `pr.md`: "Closes #50." and the quotes of *Scope* items 1, 3, 4 and 7, unchanged | each quote at `frame/design.md`, as the earlier runs read them; it closes none of #410, #440 and #441 | none |
| The closing memo, the fix of the earlier verdict | `gaps.md:17`: the daemon-restart case's one failure, given to issue #441, "which finds its cause", by `docs/roadmap.md:103` | #441's body and *Done when* (row above), and `docs/roadmap.md:103`: the verdict at `18dd94e9`'s one ground, that the issue `gaps.md:17` named closes with the case's cause unread, is answered. `gaps.md:21` and `changelog.md:10` still give #410 the `ENOTEMPTY` of `traced`'s folder alone, which is what #410 holds; `git grep -n -e '#410' -e '#441' -e 'daemon-restart' -- agentory/threads/<item>/` finds no other record that gives the daemon-restart case to #410 | none |

```iadd
target: 70d2d846 against 5467eda3
Verdict: withheld reason: the fix pass ba853abd (round 3, finding 2), read by no round, wrote at agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:220 the op to docs/architecture.md "Records are committed to the repository" whose to says "The creation of a work item picked from an issue makes both at once, so its chain's first step finds them.", and apps/desktop/src/daemon/stage-records.ts:190-194 makes no directory and no routing.md where a directory already names a branch the person picked (pinned by apps/desktop/test/daemon-work-items.test.ts:740), so the sentence says every creation from an issue makes both where HEAD makes them only where no directory names the branch, and the Korean op at frame/design.md:225 keeps the same words inside that condition, so the two editions differ
```

```iadd
target: 50c847a9 against 5467eda3
Verdict: cleared
```

```iadd
target: 48615b11 against 5467eda3
Verdict: cleared
```

```iadd
target: acbd356e against 5467eda3
Verdict: withheld reason: PR #439's app job failed this work's own built-app case at apps/desktop/test/work-item-form.test.ts:342, which picks an issue and creates the work item from it, at create (:96) with "the window never showed the view of the work item The login redirect drops the query string; the form says: nothing", in run 46231649387 at e6682ca2 and run 46232787639 at 84d18b1b, and passed in runs 46233137693 and 46233392408 over the same product code, yet agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/gaps.md names no failure of the app job and no issue holds the case, which docs/roadmap.md "A case that fails under load or on the hosted runner and passes alone gets an issue that finds its cause" asks; and gaps.md:15 says the chain case failed in two runs of PR #439's unit (1), where the runner's runs show three, 46229132361 at b441bfc4, 46230166681 at 48615b11 and 46230443460 at 12f3b0a3
```

```iadd
target: bf5b0483 against 5467eda3
Verdict: withheld reason: bf5b0483 answers both grounds of the verdict at acbd356e (gaps.md:16 and issue #440 hold the form case, gaps.md:15 counts three runs with their ids), but the class of its first ground reaches one more case: PR #439's app job failed apps/desktop/test/daemon-restart.test.ts:356, "holds one line of a daemon that SIGINT stopped, with its process id, the time, the signal, and no pane alive and no agent working", with "expected [] to have a length of 1 but got +0" in run 46229132361 at b441bfc4, over the product code HEAD holds, and the case passed in the six later runs whose app job ran, yet agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/gaps.md names that failure nowhere and no issue holds the case, which docs/roadmap.md:103 "A case that fails under load or on the hosted runner and passes alone gets an issue that finds its cause" asks; the earlier run's account of the app failures at 510e7904 inspection.md:16 left it out
```

```iadd
target: 18dd94e9 against 5467eda3
Verdict: withheld reason: 18dd94e9 answers the verdict at bf5b0483 on its record, since gaps.md:17 now names the failure of apps/desktop/test/daemon-restart.test.ts:356 in run 46229132361 and issue #410's body has named the case under "Readings of 2026-11-29" since 2026-11-29T05:32:40Z, but gaps.md:17 gives the case to #410 by docs/roadmap.md:103 "A case that fails under load or on the hosted runner and passes alone gets an issue that finds its cause", and neither of #410's "Done when" sections asks for this case's cause: both ask for what writes into a folder a case removes and for a cleanup that waits on it, while the case failed on a stop line missing from daemon.log after the daemon ended, so #410 closes with that cause unread, where #440's "Done when" asks "The cause is named with a run that shows it." for the form case of gaps.md:16
```

```iadd
target: 3207c3ee against 5467eda3
Verdict: cleared
```
