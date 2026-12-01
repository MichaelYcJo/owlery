# Review round 4: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

```iadd
target: 66117a2b, fixes 95e838f2..66117a2b
```

The round reviewed the range `95e838f2..66117a2b`. It holds three commits: `dc0c01d6`, which records round 3; `0078217e`, the fix pass's change to `apps/desktop/measurements/daemon-git.md` and `gaps.md`; and `66117a2b`, which appends the close block to `trail/rounds/round-3.md` and adds a row to `frame/plan.md` *Judgments of the run*. `git diff dc0c01d6 66117a2b -- trail/rounds/round-3.md` shows the close block alone added. The range holds no merge of the base. `git merge-base HEAD origin/release/v0.3.2` printed `932b5e45`, and `git ls-remote origin` printed `5e71528b` for `release/v0.3.2` and `66117a2b` for this branch, so the remote branch is this round's target. The round ran no `git fetch`.

The round read every record a later step acts on at `66117a2b`: `routing.md`, `pr.md`, `changelog.md`, `frame/questions.md`, `frame/plan.md` and `gaps.md` whole, and `frame/design.md` at its H2 row, *Scope* item 5, S8 and *Grounding* lines 11, 25 and 27. `git diff --stat 95e838f2 66117a2b` over `frame/design.md`, `routing.md`, `pr.md`, `changelog.md` and `frame/questions.md` printed nothing, so round 3's whole read of those files at `95e838f2` is carried and not re-established. `Commit and pull request language` in `agentory/config.json` is English, so no `pr.<lang>.md` is owed. The round also read the probe's `chain` and `measure` functions in the crafter's scratch file `phase-2-2/test_tmp_branch_read_cost.test.ts`, and `gh issue view 570` and `gh issue view 622`.

Facts carried from rounds 1 to 3 and not re-established: the twelve other `git log` calls of the daemon, which are issue #583's; that the repository has no contribution guide; that the test files declare no `TARGET`; and the table's medians and process counts, which round 3 re-derived from `probe-before.jsonl` and `probe-after.jsonl`.

## Findings

### 1. The measurement gives Owlery's range of 528 commits as 11,652 paths, where its log prints 10,969

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/measurements/daemon-git.md:103`
evidence: executed `git log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H 064fd00e..5e71528b -- | wc -c` (667343); executed the same log through `tr '\0' '\n' | /usr/bin/grep -c -v -E '^$|^[0-9a-f]{40}$'` (10969), through a Python split on NUL and newline (10969 paths, 528 hashes), and `git log --no-show-signature --no-renames --name-only --diff-merges=first-parent --format= 064fd00e..5e71528b -- | /usr/bin/grep -c -v '^$'` (10969); executed the fix pass's own `tr '\0' '\n' | grep -c -v -E '^$|^[0-9a-f]{40}$'` through the session's `grep` shell function (11652); executed `git grep -n -F -e '11,652' -e '11652' HEAD -- .`; read `daemon-git.md:103`, `trail/rounds/round-3.md:57`
regression: round-3#1
```

Why it matters: the paragraph at `daemon-git.md:103` is the one statement in the tree of how far a real range departs from the probe's shape. H2 of `frame/design.md` names a later work item that weighs the read as this file's reader, and issue #622, which `frame/plan.md` *Judgments of the run* files for that run, quotes the same figure. A reader who sizes a probe from it, or re-runs the command to check it, meets a count the log does not print.

The grounds. The fix pass's `answer:` (`trail/rounds/round-3.md:57`) claims the log over `064fd00e..5e71528b` printed 11,652 paths, counted with `grep -c -v -E '^$|^[0-9a-f]{40}$'` after turning each NUL into a newline. The log's output holds 12,553 lines: 528 commit hashes, 1,056 empty lines and 10,969 paths. The system's `/usr/bin/grep`, a Python split of the raw output, and the same `log` with an empty `--format=` each give 10,969. The figure 11,652 comes from the `grep` of the agent's shell, a shell function that runs `ugrep`. With `-E '^$|^[0-9a-f]{40}$'` it matched 901 lines in place of 1,584, and missed the empty line that follows each hash, as `grep -n` against `/usr/bin/grep -n` over the same file showed (line 1, 3, 6, 8, 11 and on). On a six-line input it counted correctly, so the miss depends on the input. The other figures the fix wrote hold: `git rev-list --count 064fd00e..5e71528b` printed 528, the byte count printed 667,343, `064fd00e` is the one root commit `git rev-list --max-parents=0 5e71528b` prints, and the probe's range of 500 commits holds 500 paths, one for each of its 499 `fast-import` commits and one for the routing commit.

The fix beside the frame: H2 of `frame/design.md` and phase 2's row of `frame/plan.md` ask the measurement for the times and processes of one read over branches of 2 and 500 commits, and round 3's finding asked the fix pass only to bound the time's claim to the probe's shape. The fix pass also added a count of the paths of Owlery's own range, which neither H2 nor the finding's snippet held, and the defect came from the command it counted with.

`git grep -n -F -e '11,652' -e '11652' HEAD -- .` printed `daemon-git.md:103` and `trail/rounds/round-3.md:57`. The close block is the fix pass's account, which no later step acts on, so the fix does not owe it. The search is a sample: a statement of the count in other words escapes it. Outside the tree, the body of issue #622 says "printed 11,652 paths (667,343 bytes)"; the snippet below does not reach it, and the orchestrator, who filed the issue, owes its correction.

At `daemon-git.md:103`, the fifth sentence becomes:

```markdown
On 2026-12-02 the same `log` over the 528 commits after Owlery's first commit up to `5e71528b` printed 10,969 paths in 667,343 bytes, where the probe's range of 500 commits holds 500 paths.
```

```iadd
verdict: fixed cd404307
answer: The finding holds. The pass applied the round's sentence at `daemon-git.md:103` as written, changing 11,652 to 10,969 and nothing else; it states a measurement dated 2026-12-02 over the named commit `5e71528b`, so contract rule 19 lets it stand. Before the edit, at `545853b7`, the pass recounted with no shell `grep`: `git log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H 064fd00e..5e71528b --` written to a scratch file gave 667343 bytes by `wc -c`, and `python3 -I` split it on NUL and newline into 528 hashes and 10969 paths; `git rev-list --count 064fd00e..5e71528b` printed 528; `git log --no-show-signature --no-renames --name-only --diff-merges=first-parent --format= 064fd00e..5e71528b -- | /usr/bin/grep -c -v '^$'` printed 10969. After the commit the evidence's `git grep -n -F -e '11,652' -e '11652' HEAD -- .` prints `trail/rounds/round-3.md:57`, the earlier fix pass's account, which no later step acts on, and this round's own lines 15, 21, 27, 31 and 72, so no file outside the round records states the count; `git grep -n -i -E '[0-9][0-9,]* paths'` over `apps/desktop/measurements` and the work item's directory outside `trail/rounds/` printed `daemon-git.md:103` alone. Both searches are a sample: the count in other words escapes them. The body of issue #622, outside the tree, still quotes 11,652, and the orchestrator who filed it owes that edit. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/daemon-git.md` exited 0 and printed no test file, so no narrow run is owed; the change adds no behaviour, so no mutation run is owed. `changelog.md` says the measurement records the git processes the count costs, which still holds, so it does not change. The read of the range at `cd404307`: `agentic range agentory/threads/1796125336-the-crafters-place-counts-the-records-commits-as-a-build --from 66117a2b --out <scratch>/range.txt` printed `agentic range: 66117a2b2ce26bb9c3d3833151cfbb74dc15d3c5..cd404307a433c1561b323c47376d9c06fd85acad`, `wrote: <scratch>/range.txt, 464 lines` and `bound: 40 lines, printed hunks cut at it: 0`; the pass read the file to its last line, which holds the hunks of `trail/rounds/round-4.md` and `daemon-git.md:103` and `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole, and found no statement HEAD contradicts.
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: the time's claim is bounded to the probe's shape at each place round 3's search named. `daemon-git.md:75` closes its bold sentence with "where each commit changes one file", `:86` says each of the 499 `fast-import` commits "writes one line to one of fifty files under `src/`", which the probe's `chain` does with one `M 100644 inline src/file-<i % 50>.txt` of the text `line <i>`, and `:103` opens with "Where each commit changes one file" and ends with "This measurement does not give the time of a read over such a range". `gaps.md:8` adds "each of whose commits changes one file, so the range's length does not show in the time over such commits", and the row keeps `closed` in its first cell. `git grep -n -F -e 'does not show in the time' -e 'the same time for branches of 500' -e 'costs no more here' HEAD -- .` printed those three places, `trail/phases/phase-2.md:74`, the build's account, and round 3's own text. The path count the fix added at `:103` is finding 1, a regression of this fix, and does not touch the bound. Executed and read.

What matched: the row of 2026-12-02 in `frame/plan.md` *Judgments of the run* answers round 3's *Not judged* row on the read's time over a range of many paths. It decides that this work item takes no such run, on the issue's fourth *Done when* item, which asks the cost of the new count measured, and on the measurement's process count of one `git log` for each work item whose head moved. `gh issue view 622` shows the issue open in the milestone *hardening: boundaries and edge cases*, asking the same probe over a range shaped like a real branch's at a load near 2 to 4. `docs/architecture.md` *Measure before building*, which the row is judged against, states no shape a measurement must take, so the row's grounds hold. Read and executed.

What matched: the timed reads where the heads moved run over ranges that hold up to ten empty commits beyond the 2 or 500, which `daemon-git.md:101` names. An empty commit prints no path, so the bound "where each commit changes one file" still bounds the log's output over those ranges. Read.

What matched: the runs the range owes. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/daemon-git.md` exited 0 and printed no test file. The range changes no path the `screenshots` or `test:app` entry of `Check inputs` in `agentory/config.json` selects. `daemon-git.md` is a path the `Broad gate` entry selects, and the broad gate has not run for this work item, so its run after the rounds settle covers it. Executed and read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, run from the worktree's top, exited 0 and printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So no file is weighed for its subjects, and no `One subject:` line is owed. `agentory/config.json` holds no `File length` key. Executed.

What matched: the records a later step acts on, at `66117a2b`. `changelog.md` says the measurement "records the git processes the count costs for one read of the branches", which still holds. `routing.md`, `pr.md`, `frame/questions.md` and the rest of `frame/plan.md` hold no statement the range contradicts, and no row of `gaps.md` *Not verified* left without the word `closed`. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The time of one read over a range whose commits change many paths, which round 3 carried and the orchestrator's row of `frame/plan.md` *Judgments of the run* deferred | `apps/desktop/src/daemon/branch-since-base.ts`, `apps/desktop/measurements/daemon-git.md` | issue #622 |
| Whether a signature's check breaks each of the daemon's other `git log` calls, carried from rounds 1 to 3 | `apps/desktop/src/daemon/commit-reads.ts` and the other calls round 1's finding lists | issue #583 |
| The body of issue #622, which quotes the path count of finding 1 | `gh issue view 622` | the orchestrator, who filed it |
| The broad gate over the work item's tree, the whole suite and the typecheck | `node scripts/gate.mjs` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `git rev-list --max-parents=0 5e71528b`; `git rev-list --count 064fd00e..5e71528b` | `064fd00e` alone; 528 |
| `git log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H 064fd00e..5e71528b -- \| wc -c` | 667343 |
| the same log, `tr '\0' '\n'`, then `/usr/bin/grep -c -v -E '^$\|^[0-9a-f]{40}$'` | 10969 |
| the same, through the session's `grep` shell function, which runs `ugrep` 7.8.4 | 11652 |
| `python3 -I` over the raw log, split on NUL and newline | 528 hashes, 10969 paths, 12553 lines, 1056 of them empty |
| `git log --no-show-signature --no-renames --name-only --diff-merges=first-parent --format= 064fd00e..5e71528b -- \| /usr/bin/grep -c -v '^$'` | 10969 |
| `grep -n -E '^$\|^[0-9a-f]{40}$'` against `/usr/bin/grep -n` with the same pattern, over the log with its NULs turned to newlines | 901 lines against 1584; the session's `grep` missed the empty lines 1, 3, 6, 8, 11 and on |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/daemon-git.md` | exit 0, no file printed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` | exit 0, no file past the guide |
