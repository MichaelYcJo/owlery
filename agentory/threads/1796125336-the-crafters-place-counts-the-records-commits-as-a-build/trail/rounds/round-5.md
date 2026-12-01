# Review round 5: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

```iadd
target: 9b5a683a, fixes 66117a2b..9b5a683a
```

The round reviewed the range `66117a2b..9b5a683a`. It holds three commits: `545853b7`, which records round 4; `cd404307`, the fix pass's change of one sentence at `apps/desktop/measurements/daemon-git.md:103`; and `9b5a683a`, which appends the close block to `trail/rounds/round-4.md`. `git diff 545853b7 9b5a683a -- trail/rounds/round-4.md` shows the close block alone added, and `git diff --stat 66117a2b 9b5a683a` names `round-4.md` and `daemon-git.md` alone. `git log --merges 66117a2b..9b5a683a` printed nothing, so the range holds no merge of the base. `git merge-base HEAD origin/release/v0.3.2` printed `932b5e45`, and `git ls-remote origin` printed `9b5a683a` for this branch and `5e71528b` for `release/v0.3.2`, the commit the local `origin/release/v0.3.2` names. The round ran no `git fetch`.

The round read every record a later step acts on at `9b5a683a`, each to its end: `routing.md`, `pr.md`, `changelog.md`, `gaps.md`, `frame/questions.md`, `frame/plan.md`, and `frame/design.md` from *Scope* to `## Removes`. None of them changed in the range. `Commit and pull request language` in `agentory/config.json` is English, so no `pr.<lang>.md` is owed. The round also read `apps/desktop/measurements/daemon-git.md` from line 60 to its end, `branch-since-base.ts#buildCommits`, and the body of issue #622 through `gh issue view 622`.

Facts carried from rounds 1 to 4 and not re-established: the twelve other `git log` calls of the daemon, which are issue #583's; that the repository has no contribution guide; that the test files declare no `TARGET`; the table's medians and process counts, which round 3 re-derived; and that the probe's range of 500 commits holds 500 paths, which rounds 3 and 4 read from the probe's `chain`.

Every count in this round was taken with Python or `/usr/bin/grep`, never the shell's `grep`, which is a function that runs `ugrep` and miscounted round 3's figure (issue #623).

## Findings

None.

## Confirmations

```iadd
confirms: round-4#1
```
What holds: `daemon-git.md:103` now gives Owlery's range of 528 commits up to `5e71528b` as 10,969 paths in 667,343 bytes, and the fix changed that one number and nothing else in the sentence. The round re-ran the finding's `evidence: executed` line without the shell's `grep`. `git log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H 064fd00e..5e71528b --`, written to a scratch file, held 667,343 bytes, and `python3 -I` split it into 528 hashes and 10,969 paths. `git log --no-show-signature --no-renames --name-only --diff-merges=first-parent --format= 064fd00e..5e71528b -- | /usr/bin/grep -c -v '^$'` printed 10969. `git rev-list --count 064fd00e..5e71528b` printed 528, and `git rev-list --max-parents=0 5e71528b` printed `064fd00e` alone. The arguments of this log are those of `branch-since-base.ts:217`, so "the same `log`" holds, the format included.

What holds of the class: the finding owed every statement of the count. `git grep -n -F -e '11,652' -e '11652' HEAD -- .` at `9b5a683a` prints `trail/rounds/round-3.md:57`, the earlier fix pass's account, and lines of `trail/rounds/round-4.md`, the finding's own text and its close. No later step acts on either, so neither is owed. `git grep -n -i -E '[0-9][0-9,]* paths'` over `apps/desktop/measurements`, `docs` and the work item's directory outside `trail/rounds/` printed `daemon-git.md:103` alone. Both searches are a sample: a statement of the count in other words escapes them. Outside the tree, the body of issue #622 now reads "Owlery's own range of 528 commits up to `5e71528b` printed 10,969 paths (667,343 bytes)", so the row of round 4's *Not judged* that the orchestrator owed is answered. The fix replaced no mechanism and is no race's, and the finding's block holds no `recurs:` line, so the close owes none of the lists of a fix that covers its class. Executed and read.

What matched: the close's `answer:` names "this round's own lines 15, 21, 27, 31 and 72" of `round-4.md`. At `cd404307`, the commit it describes, the probe's row stood at line 72; the close block that `9b5a683a` added moved it to 77. The answer is the fix pass's account, which no later step acts on, so the shift grounds no finding. Read.

What matched: the records a later step acts on, at `9b5a683a`. `changelog.md` says the measurement "records the git processes the count costs for one read of the branches", which still holds. The row of 2026-12-02 in `frame/plan.md` *Judgments of the run* cites `0078217e` for the bound of the time's claim to commits that change one path each, and that bound stands unchanged at `daemon-git.md:75`, `:86` and `:103`. `gaps.md` keeps the word `closed` in the row on the read's time, and no row of *Not verified* left the file. `routing.md`, `pr.md`, `frame/questions.md`, `frame/design.md` and the rest of `frame/plan.md` hold no statement the range contradicts. Read.

What matched: the runs the range owes. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/daemon-git.md` exited 0 and printed no test file, so no narrow run is owed. The range changes no path that the `screenshots` or `test:app` entry of `Check inputs` in `agentory/config.json` selects. `daemon-git.md` is a path the `Broad gate` entry selects, and the broad gate has not run for this work item, so its run after the rounds settle covers it. Executed and read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, run from the worktree's top, exited 0 and printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So no file is weighed for its subjects, and no `One subject:` line is owed. `agentory/config.json` holds no `File length` key. Executed.

The round leaves nothing open. What comes due is the orchestrator's: its runs on the real path that `gaps.md` *Not verified* names, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The time of one read over a range whose commits change many paths, carried from rounds 3 and 4 and deferred by the orchestrator's row of `frame/plan.md` *Judgments of the run* | `apps/desktop/src/daemon/branch-since-base.ts`, `apps/desktop/measurements/daemon-git.md` | issue #622 |
| Whether a signature's check breaks each of the daemon's other `git log` calls, carried from rounds 1 to 4 | `apps/desktop/src/daemon/commit-reads.ts` and the other calls round 1's finding lists | issue #583 |
| The broad gate over the work item's tree, the whole suite and the typecheck | `node scripts/gate.mjs` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `git rev-list --count 064fd00e..5e71528b`; `git rev-list --max-parents=0 5e71528b` | 528; `064fd00e` alone |
| `git log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H 064fd00e..5e71528b --` to a scratch file, then `python3 -I` over it, split on NUL and newline | 667343 bytes, 528 hashes, 10969 paths |
| `git log --no-show-signature --no-renames --name-only --diff-merges=first-parent --format= 064fd00e..5e71528b -- \| /usr/bin/grep -c -v '^$'` | 10969 |
| `git grep -n -F -e '11,652' -e '11652' HEAD -- .` | `trail/rounds/round-3.md:57` and lines of `trail/rounds/round-4.md` alone |
| `gh issue view 622` | the body gives 10,969 paths (667,343 bytes) |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/daemon-git.md` | exit 0, no file printed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` | exit 0, no file past the guide |
