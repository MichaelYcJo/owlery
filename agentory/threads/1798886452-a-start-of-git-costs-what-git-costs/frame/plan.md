# Plan: 1798886452-a-start-of-git-costs-what-git-costs

## What produces it

Measured on 2027-01-02, as #2290 gives it: `worktree-starts.ts#outsideWorktrees` runs at each start of `git` and `gh`, and for each folder of `PATH` and `GIT_EXEC_PATH` and for a `git` and a `gh` in it asks the disk what each part of the way is, one call at a time, and whether a `.git` stands at each. With 48 folders a start costs 6.5 ms of CPU, and 0.9 ms with two. With a short `PATH` the same test cases take what they took before #2287, so nothing else of #2287 adds to it.

## What may not change

- At each start, no file that a role session can write picks the `git`, the `gh` or the `claude` Owlery runs. The head of `worktree-starts.ts` states the rule, and its cases hold it.
- A change of a folder of `PATH`, of a link on the way to one, or of a `git` or a `gh` in one, between two starts, is seen by the second start, as today.
- A folder that does not answer holds the start that asks it, until that start's limit, and never the daemon's thread.
- No answer outlives the daemon, and none is kept on the disk.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A start of `git` with 48 folders on `PATH` costs at most twice the CPU of one with two, and the four points of *What may not change* hold | In `apps/desktop`: `pnpm run typecheck`; the cases of `git-hooks`, `git-programs`, `git-apart`, `worktree-starts` and each file that reads what changed; a new case for each way the change could miss a change between two starts, red with the unit that sees it taken out; the measurement of #2290 before and after, and the seven cases `test/watch-marks.test.ts -t "S1 to S3"` timed before and after, both written in `trail/phases/phase-1.md`. The bound is not met: see *Judgments of the run* | 9f14732d4 |

## Alternatives considered

| Alternative | Verdict | Why |
|---|---|---|
| Run the repository's gate with a short `PATH` | rejected | It answers the test runs alone. The cost stands in the product and a person pays it at each read of git |
| Take the look off a main checkout's starts | rejected | #2201 holds a link in a folder of `PATH` that leads into a worktree at every start, a main checkout's too |
| Keep the answer for a length of time | rejected unless what a session can write can not change it and a change by the person is still seen at the next start | The second point of *What may not change* |
| Keep the answer with what it was read from, and ask the disk again only for what shows a change: the folders of `PATH` themselves and the links and the folders on the way | open, for the build to measure | A folder's own time and number change when an entry of it is made, taken away or renamed, so one look at each folder can stand for the look at each program in it. What such a look does not show has to be named and held |
| Ask less for the same answer: one look for starts that are under way at once, no second look at a part already read, no look for `.git` where a folder can hold none | open, for the build to measure, beside the one above | |
| Read with no turn of the event loop | rejected | 2 ms in place of 6.5, and a folder that does not answer would hold the daemon |

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2027-01-02 | Which of the two open alternatives is built, or both: left to the build, which measures each first | #2290 | *What may not change* |
| 2027-01-02 | Which prefix the pull request's title takes: `perf:`. What Owlery does stays as it is, and each start of `git` costs less | #2290 | the plugin's `skills/commit-pr-convention/SKILL.md` |
| 2027-01-02 | The phase's bound, at most twice the CPU of a start with two folders, is not met, and the bound stays as it is. With 47 folders a start costs 3.1 to 5.2 times one with two where both are measured after the change, and 1.0 to 2.4 times what one with two cost before it, over the pairs of the phase and of the first fix pass. The pull request is a part of #2290, which stays open for this item | `trail/phases/phase-1.md`, and the close of finding 1 in `trail/rounds/round-1.md` | #2290 |
| 2027-01-02 | No thread of its own reads the folders, though it would bring the cost nearer the bound: it takes 13.8 MB of memory for as long as Owlery runs | `trail/phases/phase-1.md`, which gives what it measured | `docs/architecture.md` *Memory design* |
| 2027-01-02 | The phase's *Verified by* names the cases of `git-apart`, which came with #2292 after the phase closed. `git-remote-programs.test.ts` ran in their place for the phase, and `git-apart.test.ts` ran once the base was merged | The `check:` line of the rule on where a `git` starts names `git-remote-programs.test.ts` | `docs/architecture.md` *Agent adapters* |
| 2027-01-02 | A push asks for every folder on a way by a walk of its own, `path-ways.ts#everyFolderOn`, which is kept nowhere. The ways kept for a start of `git` go on giving only the folders that hold something by the name `.git` | #2292 counts each worktree git lists, whatever stands in it, and the kept ways would have left out one whose `.git` is gone. To keep every folder would have made each start hold and go through more, for an ask that the push for a pull request and the asks of the remote before it make | *What may not change*, and `worktree-starts.ts#ledInto` |
