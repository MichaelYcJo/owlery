# Review round 2: 1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops

```iadd
target: 1ce74928, fixes 5841b603..1ce74928
```

This is a verifying round over the fix pass of round 1. The range holds four kinds of commit:

- the framer's fold `1bc33d28`;
- the fix `3883d38c` and its close `a0e23f50`;
- the orchestrator's records `9fda54fa`, `70c001f1` and `205c5fac`;
- the merge of the base `1ce74928`.

The merge is clean: `git show --cc 1ce74928` prints no resolution. The base brought in #1153 and #1162. Neither changes `apps/desktop/test/slowed-page.test.ts`, `slowed-page.ts`, `built-app.ts` or `recorded-times.ts`, and neither changes a document that cites this file (executed: `git diff --stat 58fb0116 1ce74928` over those four files shows only the fix's comment). So this round reviews none of the merged-in text. It holds this work item's diff and records against the merged tree.

The round carried from round 1 where to look: Chromium's `HandleSignal`, the four hosted records of G2, and `loops` at `slowed-page.test.ts:64-81`. It reached its own verdict on each.

## Findings

### 1. The closed hosted row says attempt 5 ran out a 10-minute test limit and is unread, where no runner ever took that attempt

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops/gaps.md:7`
evidence: executed `gh api repos/MichaelYcJo/owlery/check-runs/148194051732/annotations`; executed `gh api repos/MichaelYcJo/owlery/actions/jobs/148194051732`, whose `steps` list is empty; executed `gh api repos/MichaelYcJo/owlery/actions/jobs/148194051732/logs`, HTTP 404 `BlobNotFound`; executed `gh api repos/MichaelYcJo/owlery/actions/runs/48263925065/attempts/<n>/jobs` for attempts 1 to 9; read `.github/workflows/check.yml:180-224`
```

Why it matters: the row says "Attempt 5 was cancelled at the test step's 10-minute limit, keeping no log and no record, so what it held is unread". It concludes that "no five consecutive whole `app` jobs passed, since attempt 5 is unread and attempt 9 failed another file". Both parts misstate what attempt 5 was. Two readers act on the row:

- The orchestrator records the hosted runs on #1160, whose second *Done when* item is "Consecutive hosted runs pass the file. They are recorded here."
- The inspector reads the closing memo.

Each would record an unread attempt where none ran, and might look for a hang in a step of the built-app files. A person who then reads the issue would do the same.

The grounds:

- **No runner took the attempt.** The check run of attempt 5's `app` job, `148194051732`, carries the annotation "The job was not acquired by Runner of type hosted even after multiple attempts". A second annotation notes queue times for macOS arm64 runners. The job lists no step, and its log does not exist (HTTP 404). Its 15 minutes, 09:37:14 to 09:52:16, were spent waiting for a runner. No step ran, so the job held no run of the file. Nothing was left unread.
- **There is no 10-minute limit on the test step.** In `.github/workflows/check.yml`, the `app` job's one 10-minute limit is on the step `install`, at line 198. The step `the built-app files` carries no limit of its own, and the job's limit is 30 minutes, at line 183.
- **What the eight attempts that ran show.** This round downloaded `case-times-app-1` to `-4` and `-6` to `-9`. Every attempt that took a runner ran the file and passed its 3 cases. Attempts 1 to 4 and 6 to 8 passed their whole job. Attempt 9 failed `test/pane-links.test.ts` alone. The rest of the row holds:
  - the order's share read 2.69 to 8.85 over the sixteen slowed cases, at 1-minute loads of 42.2 to 83.2 at the jobs' starts;
  - attempt 9 failed `pane-links.test.ts`, and #879 is that file's issue.

So the row's own reason for "no five consecutive whole `app` jobs" falls. The attempts that ran passed the file eight times in a row, and passed their whole job seven times in a row before attempt 9. The phase's *Verified by* cell asks for "five consecutive hosted `app` jobs of `check.yml`". Whether an attempt that no runner took breaks "consecutive" is the orchestrator's to state, and the row should state it from the cause above.

The row's answer cell, in place of the sentences from "Attempt 5 was cancelled" to the cell's end:

```markdown
Attempt 5 was never taken by a runner: its check run carries "The job was not acquired by Runner of type hosted even after multiple attempts", it lists no step and keeps no log, so it ran no case. Attempt 9's job failed `pane-links.test.ts`, which this change does not read (#879). The order's recorded share read 2.69 to 8.85 across the sixteen slowed cases of the eight records, each above 1. So every attempt that took a runner ran the file and passed it, eight in a row, and seven of them in a row, attempts 1 to 4 and 6 to 8, passed their whole `app` job
```

The cell's earlier sentence "the last four consecutive after attempt 5" stands on the same cause, and the same fix owes it. The fix pass reads it against the text above. `frame/plan.md`'s judgment row of 2026-12-09 on the prefix, and `pr.md`'s copy of it, say "the file passed every attempt that ran to its end". That holds, and they need no change.

```iadd
verdict: fixed 128ba5bb
answer: the hosted row of `gaps.md` takes the round's text in place of the sentences on attempt 5 and the conclusion drawn from them: attempt 5 was never acquired by a runner and ran no case, so the eight attempts a runner took passed the file in a row, and the whole job passed seven in a row. The orchestrator reads a run no runner took as no run, so it breaks no consecutive count
location: `agentory/threads/1796800992-slowed-page-asserts-the-machines-speed-as-a-ratio-of-loops/gaps.md:7`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the premise that load leaves the throttled loops alone is gone from every statement round 1 named.

- The comment at `apps/desktop/test/slowed-page.test.ts:110-114` now says that load lengthens all three loops. It says the order turns only where the pairs' stretch, on its geometric mean, exceeds the own runs' by more than √6.
- `changelog.md:1`, `:3` and `:5` say the same. `:3` adds that the ratio of two single runs read how the load changed between them. `:5` adds that the old ratio turned at a stretch of 2 on the loop at 1 alone.
- The fold `1bc33d28` rewrote G2's second bullet, the paragraph under G2, *Scope* item 5, the `chosen` row and phase 1's *Delivers* cell to the same fact. It also rewrote the three `rejected` rows that stood on unequal absorption: the bound read from records, the widened bounds, and fewer files at once. It rewrote the `chosen` row of the absent case's state and the row that would flip the order for the absent case.

The fix replaced no mechanism, and the finding is no race. So the close owed no list of what replaced code handled, and no case that opens a window. This round's own search at HEAD, `git grep -n -i -E "throttled one does not|whatever the load|no longer fail|takes as long as the throttled|adds nothing, since the wait|absorb load unequally|unequal absorption"` over `apps`, `docs` and this work item outside its rounds, printed one line of this work item. That is `frame/plan.md:59`, the orchestrator's judgment of 2026-12-09. It reports what the G-rows said in the frame at `13b635d1`, which they did say. It is a record of that reading at that commit, not a statement of the present. The other lines it printed are the daemon's gate and its cases, on another subject (executed).

What matched: the fold's reasoning on the order of reads holds. Its new `rejected` row reads the page's own loop interleaved with the pairs. It says that after the case's first throttle, every later own run reads the throttle the case put back, and not the one the start set.

- The first slowed case: the slowing sets the throttle once (G9). The phase's m4 shows the put-back is what a later read sees. So an own run after the case's first `setCPUThrottlingRate` reads `rate`, and a start that set no throttle would pass it.
- The second slowed case, run alone: the same holds.
- The second slowed case in a run of the whole file: its own runs already read the first case's put-back. There, interleaving would lose nothing. But the case cannot tell which way it runs, and run alone it reads the start.

So the own runs stay first. The lever the row leaves to the build, the count of runs, is the one that remains (read: `slowed-page.test.ts:64-81`, `frame/design.md` G9, `trail/phases/phase-1.md` m4).

The fold's √6 matches round 1's model on both sides: the false fail under a rising load, and the false pass of a start with no throttle. G2 now adds that a moment the system takes past the 1000 µs cap lengthens the throttled loop by a smaller share. That only lowers L6 and own against L1 under a steady load, which moves the order away from 1 (read). The comment's "in proportion to their length" is the case of moments under the cap, and G2 names the other. That is no finding: the comment's reader acts the same either way.

The comment's last clause says the own runs "come first because only they read the throttle the start set". That is exact for the first slowed case, and for the second one run alone. In a run of the whole file, the second case's own runs read the first case's put-back, as `frame/design.md` A3 states. The clause gives the reason the helper orders the reads, and no reader acts otherwise on it.

What matched: the hosted run is at `a0e23f50`, and `slowed-page.test.ts` is the same at HEAD. The fix `3883d38c` came before `a0e23f50`, and nothing since changes the file (executed: `git diff --stat 58fb0116 1ce74928` over the file shows only `3883d38c`'s comment). So the eight hosted passes speak for the file as it stands.

What matched: the file-length notice of round 1 stands for this range. The fix changed four lines of comment, and the merge brought in no change to this work item's files.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether an attempt that no runner took breaks "consecutive" in phase 1's *Verified by* cell and in #1160's second *Done when* item, once the row states attempt 5's cause as finding 1 gives it | `frame/plan.md` *Phases*, phase 1's *Verified by* cell; `gaps.md:7` | the orchestrator |
| The whole suite, the lint and the typecheck at HEAD after the merge of the base | the work item's head | the orchestrator, by the broad gate (contract rule 2) |

## Probes

| Command | Result |
|---|---|
| `gh api repos/MichaelYcJo/owlery/actions/runs/48263925065/attempts/<n>/jobs`, for attempts 1 to 9, the `app` job | attempts 1 to 4 and 6 to 8 `success`, attempt 5 `cancelled` from 09:37:14 to 09:52:16, attempt 9 `failure` |
| `gh api repos/MichaelYcJo/owlery/check-runs/148194051732/annotations` | "The job was not acquired by Runner of type hosted even after multiple attempts", and a notice on queue times for macOS arm64 runners |
| `gh api repos/MichaelYcJo/owlery/actions/jobs/148194051732`, then its `logs` | an empty `steps` list; the log returned HTTP 404 `BlobNotFound` |
| `gh run download 48263925065 -R MichaelYcJo/owlery -p 'case-times-app-*'`, then each record's `slowed-page.test.ts` cases, its quotient readings and its failed files printed with `python3` | eight records, 1 to 4 and 6 to 9. All 3 cases of the file passed in each. Quotients 8.85 and 3.13, 5.69 and 2.69, 4.49 and 4.81, 8.82 and 5.55, 7.92 and 4.5, 7.31 and 6.71, 5.41 and 5.96, 5.13 and 7.67. The only failed file was `test/pane-links.test.ts`, in attempt 9 |
| `gh api repos/MichaelYcJo/owlery/actions/jobs/148217052430/logs`, the `FAIL` and summary lines | two cases of `test/pane-links.test.ts` failed, and 38 files passed |
| `git grep -n -i -E "throttled one does not\|whatever the load\|no longer fail\|takes as long as the throttled\|adds nothing, since the wait\|absorb load unequally\|unequal absorption" HEAD -- apps docs <this work item, its rounds excluded>` | `frame/plan.md:59`, the dated judgment, and lines of the daemon's gate and its cases on another subject |
