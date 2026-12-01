# Review round 3: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

```iadd
target: 95e838f2, fixes b016eb04..95e838f2
```

The round reviewed the range `b016eb04..95e838f2`, which holds `95e838f2` alone: a crafter's measurement run that rewrites in place `apps/desktop/measurements/daemon-git.md` *The read of the build's commits, issue #570*, appends a section to `trail/phases/phase-2.md` and closes row 2 of `gaps.md` *Not verified*. The range holds no merge of the base. The round read every record of the work item at `95e838f2` to its end: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, the four phase records, `trail/rounds/round-1.md` and `trail/rounds/round-2.md`. `Commit and pull request language` in `agentory/config.json` is English, so no `pr.<lang>.md` is owed. The round also read the run's scratch, which the commit does not hold: `run.sh`, `run.log`, `probe-before.jsonl`, `probe-after.jsonl`, `probe-after-run.txt`, the probe `test_tmp_branch_read_cost.test.ts` and the two clones `measure-before` and `measure-after`, under the crafter's scratch directory `phase-2-2`.

Facts carried from rounds 1 and 2 and not re-established: the twelve other `git log` calls of the daemon, which are issue #583's; that the repository has no contribution guide; and that the test files declare no `TARGET`. Re-established: `git log --oneline 932b5e45..origin/release/v0.3.2` printed `5e71528b` and `91e2c352` alone, so the release branch, as this worktree's remote-tracking ref holds it, has not moved since round 1. The round ran no `git fetch`. `ls .github/PULL_REQUEST_TEMPLATE*` matched nothing.

## Findings

### 1. The measurement says a range's length does not show in the read's time, from a probe whose commits each change one short path

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/measurements/daemon-git.md:75`, `apps/desktop/measurements/daemon-git.md:86`, `apps/desktop/measurements/daemon-git.md:103`, `agentory/threads/1796125336-the-crafters-place-counts-the-records-commits-as-a-build/gaps.md:8`
evidence: executed `git grep -n -F -e 'does not show in the time' -e 'the same time for branches of 500' -e 'costs no more here' 95e838f2 -- .`; executed `git log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H <first commit>..origin/release/v0.3.2 -- | wc -c` over 528 commits, which printed 667343; read the probe's `chain` function in `phase-2-2/test_tmp_branch_read_cost.test.ts`, `frame/design.md:25`, `apps/desktop/src/daemon/branch-since-base.ts:217`
regression: round-2
```

Why it matters: a later work item that weighs the daemon's read of the branches, which H2 names as this file's reader, reads that the `log` of a long range costs no more than that of a short one, and so leaves the count's cost out of any change to the read. On branches whose commits change many paths, that conclusion is not what the run measured.

The grounds. H2 of `frame/design.md` asks for the time of one read for a branch of two commits and a branch of five hundred. Phase 2 recorded those times at a load of 15 to 27 and said they did not separate the builds. This run took them again at a quiet load and drew a wider conclusion: the section's opening sentence at `daemon-git.md:75` says "That read took the same time for branches of 500 commits as for branches of 2", and `:103` says "The length of the range does not show in the time" and "The `log` of the paths of 500 commits costs no more here than that of 2". The probe's `chain` function builds each of the 499 commits with `git fast-import`, and each commit changes one line of one of fifty files under `src/`. So the count's `log` (`branch-since-base.ts:217`) prints one short path for each commit. The paragraph at `:86` describes those commits as "commits of code that `git fast-import` made" and does not say what they change. The `log` prints every path of every commit, so its output grows with the paths a range's commits change. Over the 528 commits from this repository's first commit to `5e71528b`, the same arguments printed 667,343 bytes. The frame's first reading (`frame/design.md:25`, 2026-12-01) timed a `log` of the same paths over 523 of those commits at 38.3 ms, against 12.1 ms over one commit. The probe's 500 commits print one path each, and the run does not give the read's time over such a range. The table's numbers are not in question: this round re-derived each median, range, process count and final count from `probe-before.jsonl` and `probe-after.jsonl` (`## Confirmations`).

The fix beside the frame: H2 asks for the two times, and the run gave them. The defect came from the conclusion drawn beyond the probe's commit shape, which the run's rewrite added and phase 2's text did not state.

The statements the search printed are `daemon-git.md:75` and `:103`, `gaps.md:8` and `trail/phases/phase-2.md:74`. The phase record is the build's account, which no later step acts on, so the fix does not owe it. The commit message of `95e838f2` says the same and stays. A statement in other words escapes this search. The snippets below cover the other three, and `:86`, which states the probe.

At `daemon-git.md:75`, the opening sentence's second half becomes:

```markdown
That read took the same time for branches of 500 commits as for branches of 2, where each commit changes one file.**
```

At `daemon-git.md:86`, the probe's second sentence becomes:

```markdown
It builds a repository whose `main` holds a records root, and 1 or 20 work items whose branches each hold a commit of their routing under their own directory, after 1 or 499 commits of code that `git fast-import` made, each changing one line of one of fifty files under `src/`, so each branch holds 2 or 500 commits after its base.
```

At `daemon-git.md:103`, the paragraph becomes:

```markdown
Where each commit changes one file, the length of the range does not show in the time. In the run at `b016eb04`, a read where twenty heads moved took a median of 312.9 ms for branches of 2 commits and 316.2 ms for branches of 500, and a read where one head moved took 34.3 ms and 28.6 ms. The `log` of the paths of 500 such commits costs no more here than that of 2. What the count adds is its process. The `log` prints each path of each commit, so over commits that change many paths its output grows with them. On 2026-12-02 the same `log` over the 528 commits from Owlery's first commit to `5e71528b` printed 667,343 bytes. This measurement does not give the time of a read over such a range.
```

At `gaps.md:8`, the answer cell's last clause becomes:

```markdown
a read where twenty heads moved took a median of 312.9 ms for branches of 2 commits and 316.2 ms for branches of 500, each of whose commits changes one file, so the range's length does not show in the time over such commits
```

```iadd
verdict: fixed 0078217e
answer: The finding holds: the probe's `chain` in `phase-2-2/test_tmp_branch_read_cost.test.ts` writes each of its commits with one `M` of `src/file-<i % 50>.txt`, so its range of 500 commits holds 500 paths, and `branch-since-base.ts#buildCommits` logs every path of every commit. The fix applies the round's text at `daemon-git.md:75`, `:103` and `gaps.md:8` as written, and at `:86` says the commits each write one line to one of fifty files, which is what the probe's `M` does to a file of one line. At `:103` it joins the round's "What the count adds is its process" to the sentence before, states the range as the 528 commits after Owlery's first commit up to `5e71528b`, since `<first>..<head>` leaves the first commit out, and adds that this range printed 11,652 paths against the probe's 500. The pass ran no measurement. It ran, at `dc0c01d6`'s tree, `git rev-list --count 064fd00e..5e71528b` (528), `git log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H 064fd00e..5e71528b -- | wc -c` (667343), and the same `log` with its NULs turned into newlines through `grep -c -v -E '^$|^[0-9a-f]{40}$'` (11652). After the commit it ran the evidence's `git grep -n -F -e 'does not show in the time' -e 'the same time for branches of 500' -e 'costs no more here' HEAD -- .`, which prints `daemon-git.md:75` and `:103` and `gaps.md:8`, each now bounded to commits that change one file; `trail/phases/phase-2.md:74`, the build's account, which the round left standing since no later step acts on it; and `trail/rounds/round-3.md:19`, `:25`, `:34`, `:46` and `:52`, this finding's own text. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/daemon-git.md` exited 0 and printed no test file, so no case of the suite reads the changed document and no narrow run is owed; the change adds no behaviour, so no mutation run is owed. The read of the range: `git diff --name-only 95e838f2 dc0c01d6` printed `trail/rounds/round-3.md` alone, and `git diff --stat dc0c01d6 HEAD` printed `gaps.md` and `apps/desktop/measurements/daemon-git.md`, 4 lines in and 4 out; the pass read `round-3.md`, `gaps.md`, `changelog.md` and `daemon-git.md` whole at HEAD and `frame/design.md` lines 20 to 30, and found no statement HEAD contradicts. `changelog.md` says the measurement records the processes the count costs, which still holds, so it does not change. The pass did not reread `routing.md`, `frame/plan.md`, `frame/questions.md`, `pr.md` or the phase records, which the range does not change.
```

## Confirmations

What matched: the table and the counts of `daemon-git.md` *The read of the build's commits, issue #570*, against the run's own output. A script over `probe-before.jsonl` and `probe-after.jsonl` gave, for each of the eight rows, the median of the ten timed reads and their least and greatest, to the table's figures: 6.78, 23.64, 10.96, 30.94, 19.63, 243.29, 20.82 and 246.24 ms before, and 9.46, 34.25, 9.35, 28.59, 18.30, 312.88, 20.75 and 316.23 ms after, with each range as the table gives it. The first read of each kind traced 1 process where the heads stayed, and 9 and 161 before, 10 and 181 after, where they moved. Before, that was two `log`, a `diff`, four `show` and an `ls-tree` beside the `for-each-ref`; after, three `log` with the others, as `:101` says. The last message held `newCommits` 13 with `buildCommits` 12, and 511 with 510, and before the work no `buildCommits`. The loads 3.31, 3.73, 3.73 and 7.90 are `run.log`'s, with the lock taken at 01:57:03 and given back at 02:22:49. Executed.

What matched: the *What was measured* form that H2 asks of the part. The `Date`, `Machine`, `Git`, `Before`, `After` and `Each run` rows stand, with the load and the command. `git -C <clone> log -1` gave `9a244f98` and `b016eb04` in the two clones, each with its two `node_modules` links to the worktree's, as `Each run` says. `git diff --stat 4bdabaef b016eb04 -- apps/desktop/src` printed nothing, so the `After` row's commit carries the round-1 fix's code, as the row and the phase record say. `$(xcrun -f git) --version` printed `git version 2.54.0 (Apple Git-157)`, the `Git` row's. The timing the probe paragraph describes, `performance.now()` from the send to the socket's `message` event of the `done`, with the first read of each kind traced and not timed, is the probe's `timedRead` and `readOnce`. Executed and read.

What matched: the sentence at `daemon-git.md:105` that "the two runs' ranges overlap, from 273.8 ms to 308.3 ms" holds where both lengths are taken together, as the paragraph's opening sentence takes them. For branches of 2 commits alone the two runs' ranges do not meet (220.5 to 263.3 ms before, 273.8 to 456.9 ms after). The paragraph already says this run does not tell how much of the 70 ms is the load's, so no reader of it is led to a wrong act. Read against the recomputed ranges.

What matched: the issue's fourth *Done when* item and *Scope* item 5. The cost of the count for each read is measured and recorded in `apps/desktop/measurements/daemon-git.md`, with the processes, which S8's case holds, and the times of H2, subject to finding 1. Read.

What matched: the close of `gaps.md` *Not verified* row 2. The row stays, marked `closed` in its first cell, and its answer cell names the run, its date, its two commits, its loads and the section of the phase record that holds it. No row of `## Not verified` left without the word `closed`. The phase record's appended section labels the run as the crafter's and names the lock, the load and the exit of both runs, which `run.log` and `probe-after-run.txt` show. Read and executed.

What matched: the records a later step acts on, at `95e838f2`. `changelog.md` says the measurement "records the git processes the count costs for one read of the branches", which still holds; it now records the times too, and the sentence leads no reader to a wrong act. `pr.md`, `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md` are unchanged by the range and hold no statement the run contradicts. `trail/rounds/round-1.md:131` says the times "were taken at loads between 15 and 27", a statement of round 1's target, and `trail/phases/phase-2.md:56` says the same of phase 2's run, which the section appended at `:68` follows. Neither is a record a later step acts on by that sentence. Read.

What matched: the runs the range owes. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/daemon-git.md` printed no test file, so no file of the suite reads the changed document. The range changes no path the `screenshots` or `test:app` entry of `Check inputs` in `agentory/config.json` selects. `apps/desktop/measurements/daemon-git.md` is a path the `Broad gate` entry selects, and the broad gate has not yet run for this work item, so its run after the rounds settle covers it. Executed and read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, run from the worktree's top, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So no file is weighed for its subjects, and no `One subject:` line is owed. `agentory/config.json` holds no `File length` key. Executed.

The run's scratch holds the probe `test_tmp_branch_read_cost.test.ts` in each clone and under `phase-2-2`, all inside the crafter's scratch directory, which contract rule 7 lets stand. The machine's lock directory named in `run.sh` was given back at 02:22:49 by `run.log`. This round did not list the scratchpad for the lock.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The time of one read where the range after the base holds commits that change many paths, or thousands of commits, as a branch that merged a busy base holds. Carried from rounds 1 and 2, whose home, `gaps.md` *Not verified* row 2, this range closed; this run measured commits of one path each (finding 1) | `apps/desktop/src/daemon/branch-since-base.ts:217`, `apps/desktop/measurements/daemon-git.md` | the orchestrator, who decides whether this work owes such a run or files an issue for the daemon |
| Whether a signature's check breaks each of the daemon's other `git log` calls, carried from rounds 1 and 2 | `apps/desktop/src/daemon/commit-reads.ts` and the other calls round 1's finding lists | issue #583 |
| The broad gate over the work item's tree, the whole suite and the typecheck | `node scripts/gate.mjs` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `python3 -I -c '<median, least and greatest of the ten timed reads, and the first read's processes, for each row>' probe-<before or after>.jsonl` | each figure of the table at `daemon-git.md:92-99`, each process count, and the final counts 13 and 12, 511 and 510, as the confirmation gives them |
| `git diff --stat 4bdabaef b016eb04 -- apps/desktop/src` | printed nothing |
| `git log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H <first commit>..origin/release/v0.3.2 -- \| wc -c`, over 528 commits | 667343 bytes |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/daemon-git.md` | exit 0, no file printed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` | exit 0, no file past the guide |
