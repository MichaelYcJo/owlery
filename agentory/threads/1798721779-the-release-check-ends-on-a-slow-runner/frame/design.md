# Design: a shard of the release's check ends on a slow runner

The tree as read at `ae2677538994053b57f936d803ceeafbc6b9350e`.

## Scope

The four shards of `check` hold the test files of the layers before the built app. A shard's job ends at 30 minutes, and a runner of 3 cores ends about 3,480 s of file time in it (`frame/grounding.md` *Facts*). This work lowers the time those files take in all. It also moves the typecheck out of the first shard into the job `app`. It moves no file out of the check and leaves the job's limit, the count of shards and the count of files at once as they stand.

1. **The daemon keeps what a commit holds of the records.** The daemon and the `owlery` chain command read the files of a commit under `agentory/` once and answer each later read of them from memory, where the commit is given by its whole id. The answers, and when nothing is kept, are rows S1 to S6. This subject is new and lives in `apps/desktop/src/daemon/commit-files.ts`. The four readers of a commit's files in `apps/desktop/src/daemon/commit-reads.ts` ask it and keep their names, arguments and results.
2. **A world's work items can hold a route the case names.** The build of a world in `apps/desktop/test/chain-run.ts` takes the option of H1.
3. **A case runs only the stages of a chain that its facts stand on.** The class is each case that starts a chain and waits until it rests, in the 28 files that `frame/plan.md` phases 2 and 3 name. A case whose facts end with the review rounds takes the route that rests after the last round, and a case whose facts end with the broad gate or the inspection takes the route that rests at the cleared inspection. A case whose facts are the pull request stage's alone starts from the world `cleared`. A case that reads more than one of these keeps the chain it runs. What each lightened case must still show is row S7 and H2.
4. **The figures of a release's run before and after** are read once on GitHub's runners and written into `apps/desktop/measurements/suite-times.md` and the rule of the deal (row S8). The bound they are read against is *What the sum has to fall to* below.
5. **The lists that show a chain's end hold what its stages wrote** (#2281). The daemon reads the work item's records once it has stored a chain that does not run, and then sends the lists (`frame/plan.md` phase 5).

Out of scope:

- The other 52 files of the layers `process` and `daemon` that hold such a case. The 28 hold about 1,700 s of the 1,994 s that such cases took in run 52478716764, and no other file held more than 13 s. The rule of *Rule changes* holds for a case written from now on, in any file.
- The deal of the shards. `apps/desktop/scripts/shards.mjs` takes the times that a run with a cancelled shard kept on another branch of issue #2073, which merges before this work (`frame/plan.md` *Overlap with the release*).
- The built-app files. They run in the job `app`, which ended in 17 minutes beside the cancelled shard, and the issue asks for the layers before them.
- The waits of the suite and the launcher's slots, which issues #2221 and #2223 change.
- Reads of a commit's files outside `agentory/`, and every read by `HEAD`, a branch's name or the index. They stay as they are, a git process each.
- Answers about a branch's history, such as which commits it holds, although two whole ids name them too (`frame/grounding.md` *Alternatives dropped*).

### What the sum has to fall to

One measure serves every figure here: the seconds the files take on the runners of run 52478716764, release 0.22.0's, whose four shards each ran on 3 cores. In that measure the files of release 0.22.0 hold 12,281 s. The deal of run 52954191084 counted 13,355 s, with 54 files that had no time yet at their layers' means.

| The runner of 3 cores | The same files against run 52478716764 | The sum the four shards end within 30 minutes | Against 12,281 s |
|---|---|---|---|
| as fast as that run's | 1.00 | 13,920 s | the sum may grow by 13 % |
| as slow as the three cancelled attempts of `unit (2)` in run 52954191084 | 1.06, 1.15, 1.16 | 12,000 s | has to fall by 2 % |
| the slowest seen, the cancelled attempt of `unit (4)` | 1.34 | 10,390 s | has to fall by 15 % |

So the work aims at 10,390 s, and above 12,000 s it has not answered the issue. The typecheck, which took shard 1 up to about 90 s on 3 cores, runs in `app` from phase 1 on, so the four shards have the same room. The limits outside the repository are GitHub's: its macOS runners have 3 or 5 cores and nobody chooses which, their speed differs by a third between two runs of the same files, five macOS jobs run at once for the repository's plan, and the job's time holds the install.

### Cases left out

The frame leaves out no case that the issue's words cover. Whether the sum reaches 10,390 s is a measurement and not a case left out: it is Q1 of `frame/questions.md`.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A chain reads each commit's records once | Given a chain of a round, a fix pass, a second round, the gate, the inspection and the pull request on the fake adapter. When it has rested. Then git listed the records of each whole commit id at most once and read each of their texts at most once in that daemon, for each folder it was asked in, and the chain's stages, commits and sentences are those of the base. | a new case of the layer `daemon` that counts by `apps/desktop/test/repositories.ts#traced`; at the base one such chain started 185 such reads for 77 to 83 different ones |
| S2 The answer is the commit's | Given a commit that holds under `agentory/` a plain file, an executable, a link, a folder, a submodule, a name with a space or a line break in it, and no file at a path asked for. When each of the four readers asks by the whole id, a first and a second time. Then each gives what it gives at the base, `null`, the order of a listing and the refusal of a folder among them. | a new case of the layer `process` that compares each reader with git's own print over one such commit |
| S3 A name that can move is read again | Given a read by `HEAD`, by a branch's name, by a shortened id or of the index. When the name moves between two reads. Then the second read gives the new commit's file. | a case of the layer `process` |
| S4 A failed read is not kept | Given a read that git fails, ends at its limit or cannot make because the repository does not hold the commit. When the same read is asked again after git can answer. Then the first gives what that reader gives at the base for a failure, git's words where it throws, and the second gives the file. Where the git of the memory fails by itself, at the listing or at a text, the reader runs its own command of the base and gives what that gives, the file where git can read it; where that git was ended at its limit or by the daemon's close, the reader is given that end, and no second git starts. | a case of the layer `process` with a stand-in for git that fails once |
| S5 Simultaneous reads | Given several reads of one commit asked at once. When git answers. Then git ran one listing and every asker has its answer; where that git was ended at its limit or by the daemon's close, each asker is given that end as its own, where it fails by itself each asker runs its own command of the base, and none of it is kept. | a case of the layer `process` |
| S6 What is kept is bounded and ends with the process | Given reads of more records than the bound of 8 MB holds. When the next one comes. Then what was asked for longest ago leaves and is read from git again at its next read. Nothing is written to disk, so a daemon that restarts, and an older or newer build, starts with nothing kept. | a case of the layer `logic` or `process` over the bound |
| S7 A lightened case still fails on its fact | Given a case Scope item 3 changed. When the behaviour its title names is broken. Then the case fails, as at the base; and each assertion the change took out of it is held by another case, which H2 names. | H2's table, and one run of `agentic mutate` for each row that took an assertion out |
| S8 A shard ends on a slow runner | Given the tree with this work, on a draft pull request into `main`. When its four `unit` jobs have run. Then each ends before its 30 minutes, and all the files the four shards hold sum to at most 10,390 s in the measure of *What the sum has to fall to*. | the run of `frame/plan.md` phase 4, whose figures `apps/desktop/measurements/suite-times.md` holds beside run 52478716764's and run 52954191084's |

## User flow

The work changes no flow a user follows. A chain's stages, sentences and commits stay as they are, and each stage begins sooner. What a stage decided, asked or left for the person shows with the chain's end, and no longer up to about three seconds after it (#2281).

## What the daemon could do beyond the issue

The daemon outlives the window and starts every git of a chain itself, so it can see what the suite sees only on a slow runner.

1. **It could answer from memory what two whole commit ids say of each other**: which paths changed between them, whether one holds the other. Measured in the probe, it takes away 3 to 9 % of the git processes a chain still starts after Scope item 1. Cost: a second kind of kept answer, with a rule for shallow clones. Not taken here.
2. **It could count the git processes of each chain and show them with the stage's time.** A chain's count went from 148 to about 260 in a month and nobody was told. Cost: a counter in the one place that starts git, and a line where the stage's time stands.
3. **The deal could say that a shard is too full before it runs.** `changes` prints each shard's sum and compares it with nothing. Cost: one line in `apps/desktop/scripts/shards.mjs` and a bound with a reason. It belongs to the checks of the repository and not to the daemon.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `BuildOptions` of `apps/desktop/test/chain-run.ts` takes `route`, of the type `RouteAnswer` of `apps/desktop/src/daemon/chain/routing.ts`. Where it is given, `standingWorld` commits in each work item's worktree the `routing.md` that `routingText` writes for that answer, with the subject and trailer of the commit the chain's own start makes, so a chain that starts there makes no such commit and the branch holds the same count of commits. Where it is not given, the world is as at the base. A case that takes a copy of a world gives no `route`, as it gives no other option of the build. `{ route: "review", destination: "stop" }` rests after the last review round, with no gate, inspection or pull request. `{ route: "whole", destination: "stop" }` rests at the cleared inspection. | phase 3 |
| H2 | `trail/phases/phase-N.md` of phases 2 and 3 holds under `## What this phase found` a table `Case \| Its facts end with \| What it runs now \| Assertion taken out \| Held by`, one row for each case of the class in the files of that phase, a case left as it stands among them with `as before`. `Held by` names the file and the title of a case that asserts the same, and the unit whose break `agentic mutate` showed red in it, or reads `none taken out`. | the proofer, the inspector and phase 3 |

## Rule changes

| Rule | Document |
|---|---|
| The readers of a commit's files in `commit-reads.ts` keep in memory what a commit, named by its whole id, holds of the records, up to 8 MB, and ask git for every other name at each read. | `docs/architecture.md` and `docs/architecture.ko.md`, *Memory design* |
| A chain's case also ends at the last stage its facts stand on, by the route its world holds, beside starting from the world of its own stage. | `docs/testing.md` and `docs/testing.ko.md`, *One world per file* |
| The deal's rule gives the sum the four shards end within 30 minutes on the slowest runner seen, and the figures of the run after this work. | `docs/testing.md` and `docs/testing.ko.md`, *`check` on GitHub* |

## Statements of a rewritten fact

### R1 where a chain's case starts and ends

The second row of *Rule changes* changes it.

```
git grep -n "stageWorld" -- docs apps/desktop/measurements
```

| Statement | The build |
|---|---|
| `docs/testing.md`, *One world per file*, "A chain's case starts from the world of its own stage." | `rewritten` |
| `docs/testing.ko.md`, the same section, "체인의 테스트는 자기 단계의 월드에서 출발합니다." | `rewritten` |

### R2 that each read of a commit's record starts git

Scope item 1 changes it.

```
git grep -n -F '`git show`' -- apps/desktop/src/daemon apps/desktop/test
git grep -n -F '(`filesAt`)' -- apps/desktop/src/daemon apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/commit-reads.ts`, "The text of the file at a path, from the worktree's top, as a commit holds it" | `rewritten` |
| `apps/desktop/src/daemon/hotfix-prefix.ts`, "does not parse, as the check's `git show` prints such an object as text" | `stands`, since it speaks of the pull request check's own git |
| `apps/desktop/test/decisions-and-questions.test.ts`, "that inspection, the `git show` of its `inspection.md` in the fourth's worktree, waits" | `rewritten`, with the stand-in that waits on that command |
| `apps/desktop/test/decisions-and-questions.test.ts`, "The app's daemon runs git from the path the app inherits" | `rewritten`, with the same stand-in |
| `apps/desktop/test/inspection-state.test.ts`, "How many more times the read of a head starts git for each further round record it holds" | `rewritten` |
| `apps/desktop/test/daemon-repositories-records-place.test.ts`, "Git's words for the broken link differ between git's versions" | `rewritten` where the command differs |

### R3 what the four shards hold

The third row of *Rule changes* changes it.

```
git grep -n -F "a suite that does less" -- docs apps/desktop CLAUDE.md .github
```

| Statement | The build |
|---|---|
| `docs/testing.md`, *`check` on GitHub*, "The `changes` job deals the shards' files by each file's time" | `rewritten`, at the figures of its last sentences, with its `.ko.md` edition; the text to change is the one the other branch of issue #2073 leaves |

## Removes

- nothing
  why: The work adds one module and shortens cases. No file, rule or case goes: an assertion a lightened case loses is held by the case H2 names.

Framed 2026-12-31 by framer, before the build.
