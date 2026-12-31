# Grounding: a shard of the release's check ends on a slow runner

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *`check` on GitHub* | The answer to a shard near its limit is a suite that does less, "in fewer or lighter cases, and by no fifth shard and no longer limit". It fixes the four refused answers of *Alternatives dropped*. |
| `docs/testing.md` *One world per file* | A chain's case starts from the world of its own stage. Scope item 3 adds where it ends, and holds the start for the pull request's cases. |
| `docs/testing.md` *The layers* | A daemon's case keeps one case end to end for each arm of a stage. So a lightened case's last stages must stay asserted by another case. |
| `docs/architecture.md` *Memory design* | What a feature holds is let go, and a feature costs nothing while nobody uses it. So what the daemon keeps has a bound and holds nothing before a chain is read. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | The daemon reads where a work item stands from its committed records before each stage. The work keeps every such read and changes only where a commit's answer comes from. |

## Facts

**What the time is.**

- `executed`: in run 52478716764 (release 0.22.0, attempts that passed, each shard on 3 cores) the files of the layers before the built app took 12,280 s in all: `daemon` 8,564 s in 186 files, `process` 3,287 s in 240, `pty` 326 s, `logic` 104 s. From the run's `test-times` and `case-times` artifacts.
- `executed`: the time is spread. The longest file took 360 s, and the 70 longest 7,442 s together.
- `executed`: the 279 cases that start a chain and wait for its rest, in 66 files, took 1,994 s of case time there. By a match of each case's body with its time; 59 cases that start a chain matched no time.
- `executed`: the same files summed to 2,985 s on 2026-12-09 (run 48066899725) and to 13,355 s as release 0.23.0's deal counted them, about 1,000 s more than one release before.

**What produces it.** The daemon starts one git process after another between the stages of a chain, and most of them read what a commit already read holds.

- `executed`: one chain on the fake adapter started 148 and 145 git processes on 2026-11-29 (`apps/desktop/measurements/daemon-git.md`), and 259, 266 and 330 today. A chain with a fix pass and a second round starts 451 to 514. Measured by a probe in a scratch clone that runs `apps/desktop/test/chain-run.ts#standing` and records each process the daemon starts, on the owner's Mac at 1-minute loads of 31 to 50.
- `executed`: the git processes' own time, summed, is 80 to 100 % of the chain's time, and the chain waits on no timer: outside its processes it was idle for 58 ms of 3,196 ms and 282 ms of 5,782 ms.
- `executed`: of the 488 git processes of the chain with a fix pass, 185 read a file or a folder under `agentory/` at a whole commit id, and only 77 to 83 of those reads differ. No other kind of read costs as much: `rev-parse` takes 12 % of git's time, `merge-base` and `diff` 7 % each, and these reads 33 %.
- `read`: the callers are the chain's standing, which `apps/desktop/src/daemon/chain/standing.ts` computes anew before each stage, and the workflow, gate and inspection readers beside it.
- `executed`: a case whose chain goes on past its fact pays for those stages. The fix-pass chain took 8.1 s to its pull request, 5.3 s to its cleared inspection and 2.9 s to its last round, by the route alone. All three rested.

**What the two changes save.**

| The chain | Processes: base | with the records kept | Time: base | with the records kept |
|---|---|---|---|---|
| a clean round to the pull request | 259 to 330 | 183 to 199 | 3.6 to 5.8 s | 3.1 to 3.2 s |
| a fix pass and a second round to the pull request | 488 to 514 | 276 to 333 | 7.4 to 8.1 s | 4.3 to 4.9 s |
| the same, to the cleared inspection | 392 | 249 | 5.3 s | 2.6 s |
| the same, to the last round | 220 | 161 | 2.9 s | 1.8 s |

- `executed`, by the same probe with a prototype of Scope item 1. The machine was loaded, so the counts are exact and the times show a direction.
- `executed`: a chain that starts from the world `cleared` took 1.1 to 1.3 s for its pull request stage, where the whole chain took 3.2 to 5.8 s.
- `unverified`, answered by the run of `frame/plan.md` phase 4: over the suite, the kept records should save 1,500 to 2,100 s of the 13,355 s, and the lighter cases 350 to 500 s more. Together that is 14 to 19 %. It is past the 10 % the cancelled attempts of `unit (2)` ask for, and may stay short of the 22 % the slowest attempt asks for.

**The runners.**

- `executed`: run 52954191084 cancelled `unit (2)` in attempts 1, 2 and 4 and `unit (4)` in attempt 1, each at 30 minutes. The files each finished took 1.16, 1.06, 1.15 and 1.34 times what they took in run 52478716764. The 162 files `unit (4)` finished took 3,288 s in attempt 1 and 2,374 s in attempt 2.
- `read` of the records: on 3 cores two files run at once, 1.97 over a whole run, and on 5 cores three, 2.96. So 3 cores end about 3,480 s of file time in the 30 minutes, with about 45 s outside the suite. This figure is the orchestrator's, and the records agree with it.
- `executed`: the new deal's branch, `origin/ci/2073-the-deal-reads-a-cancelled-runs-times`, gives no shard more than 2,969 s of the 11,790 s it counts.

**Structural assumptions of the plan.**

- `read`: `apps/desktop/src/daemon/commit-reads.ts` holds the four readers, and 133 lines of `apps/desktop/src` match their names with an open bracket. Most callers give a whole commit id; some give `HEAD`, a branch's name or the index, which move.
- `read`: `apps/desktop/src/daemon/record-at-commit.ts` lists a commit's records with one `git ls-tree -r` and reads texts by their object's id. The new module has a shape in the tree to follow, and the lists of 40 commits of `release/next` held at most 546 files and 16.3 MB (`executed`).
- `read`: `apps/desktop/src/daemon/git-hooks.ts` already keeps readings in memory under a count, so a kept answer is no new kind of thing in the daemon.
- `executed`: the routes `review` and `whole` with the destination `stop` rest a chain as H1 states, on a world whose `routing.md` was committed before the start. `apps/desktop/test/chain-start.test.ts` and `apps/desktop/test/chain-workflow.test.ts` commit such a routing today.
- `read`: under a route that takes no inspection, `apps/desktop/src/daemon/chain/step.ts` owes a round on every fixed finding, whatever the size of the fix. A case whose fact is the small change's count therefore keeps a route with an inspection.
- `executed`: 19 lines in 12 files of `apps/desktop/test` put a stand-in for git before the daemon that matches the words of an `ls-tree` or a `show`. Some match the command Scope item 1 changes.
- `read`: `scripts/file-sizes.mjs` refuses a file past 1,000 lines and aims at 800; `apps/desktop/src/daemon/commit-reads.ts` holds 823.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A longer limit, a fifth shard, a rerun, or files moved out of the release's check | The suite grew by about 1,000 s in one release, so each is used up in one or two. | The rule of *`check` on GitHub* refuses them, and each answers the symptom. What produces the time stands in this repository. |
| The lighter cases alone, with the daemon as it is | A person's chain stays at 260 to 514 git processes, and each new case pays for them. | It treats the suite and leaves the producer. It saves about 350 to 500 s, under the 1,350 s that `unit (2)` asks for. |
| The module's code inside `commit-reads.ts` | The file is past the 800 lines a file aims at, and what is kept in memory is a subject of its own. | A new subject has a module of its own. |
| A memory of each call by commit and path, with no list of the commit | Each first read still starts a process, and so does each question whether a file stands. | It takes away the repeated reads alone, about 105 of the 185. |
| One long-lived `git cat-file --batch` for each repository | The process holds the repository's folder open, outlives a removed worktree and needs its own start, end and limit. | More states than a memory, for the same reads. |
| Keeping what two whole ids say of each other as well: ancestry, commit lists and changed paths | A shallow clone that is deepened changes those answers while the ids stay. | Measured, it takes away 3 to 9 % of the processes that remain after the records are kept. It is the first further cut where the run of phase 4 reads short. |
| Keeping reads by `HEAD` or a branch's name for one turn of the chain | A commit made inside the turn, which the daemon itself makes, is not seen. | A wrong answer there starts the wrong stage. |
| Three files at once on 3 cores | The load at the end of a shard is already 2.4 to 4.2 on 3 cores, and cases lost their waits past the count (#1011, #1030). | `docs/testing.md` fixes the count by measured runs. |
| More of the setup moved into worlds | #1045 did it and the whole suite's time stayed within the spread of two runs; the owner closed #1163 as not worth its cost. | Settled by those two. |
| Splitting the longest files | The deal already balances them, and the sum stays. | It moves no second of the sum. |
| Cutting chains in all 80 files that hold such a case | 52 of them hold about 300 s together, a few seconds each. | Reading and proving those cases costs a phase and saves under 1 % of the sum. |
