# Phase 9: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

### Why the frame's filter was kept

The other ways were a rewrite of the session's commits after it ended, a rewrite of the file on the disk before git reads it, and a stop at each such commit. They were judged against S43, by what a person can lose.

- A rewrite of commits gives them other hashes than the session wrote in its answer and in its close blocks, and than a person read meanwhile.
- A rewrite of the disk under a session changes a file between its read and its edit, and a hook that Owlery adds for it would stand in the place of the repository's own.
- A stop alone would hold a chain at each record that names a file, which a crafter writes often.
- The filter changes neither. Its cost is one start of a program at each git command that stores a record, about 0.1 s on the Mac of this build. A command that stores none starts nothing.

### What the phases after this one need

- **The filter is one more setting in the session's environment**, `includeIf.gitdir:<the worktree's git directory>.path`, beside the three that turn signing off. `role-signing.ts#signingOff` takes further settings, and the count of them stands there alone. A launch that adds another git setting hands it to that function. Names that are no git setting, as phase 12 adds, stand beside it.
- The setting names a file of the run folder, which the daemon's own environment does not name. So phase 12's list of the files that git's configuration names does not hold it, and a session's commands read that folder and do not write it.
- **`session-commits-kept.ts#whyCommitsHold` says why Owlery takes nothing of a branch to GitHub.** `cut-stage-files.ts#beforeTaking` asks it for a merge, a press that opens a pull request, the push of the marks and the rewrite of a body. An act that another work adds and that goes through `beforeTaking` waits alike.
- The file in `session-heads/` of the run folder stands from the start of a crafter's session until its commits are read. `holdsHead` is true through every such stage.

### Gaps of the frame, filled

- **The filter holds in the session's worktree alone.** The frame names an environment for the session, which the gits in a clone and in a repository of a test's fixture would read too. `test/record-filter.test.ts` holds that the main checkout and a repository inside the worktree store a file as it is. Judged against S43.
- **A line that the index holds already is stored as it stands.** With every line respelled, git would list a record of an earlier build as changed in a worktree nobody touched, and a commit of `decisions.md` would change lines an inspection stands on. Judged against S43 and against phase 8's rule on a line the head holds.
- **A filter of the repository's own, and one of the person's own attributes, goes before Owlery's for the same file.** The stop of S44 then names the commit. Judged against S43's "the person's own git attributes hold as before".
- **A filter that does not start leaves the commit as it would have been.** A filter that ends before it greets git ends the `git add` with an error, so the command answers in its place that it takes no file, and the stop of S44 names the commit. Judged against what a person can lose.
- **The entry of a record in git's index is written again at the stage's end.** Git keeps the size of the file it stored, and lists a file of another size as changed without reading it. So the disk held the text of the commit and `git status` still listed the record, until the entry was written with no size. Judged against S45.
- **The stop goes before a hold on the usage limit**, whose chain goes on by itself when the limit resets. Judged against S44's "stops before the next stage".
- **A daemon that ends during the session reads its commits at the next start of the chain**, from the head kept in the run folder. Judged against S44.
- **A push that the person asks for in the Changes tab goes out.** It is the person's own act, and the stop has named the commit by then. Judged against S44, whose "before any push" is read as a push of Owlery's.
- **A commit that came with a merge of the base, or that a remote's branch holds, is not read.** It is none of the session's, and it is out already.

### What the tree holds otherwise than the frame

- *Scope* 10 names `session-commits.ts` as the module of this phase. The filter's settings, the read of the commits and the write of the disk stand there. What the run folder keeps and the stop's sentence stand in `session-commits-kept.ts`, git's protocol in `record-filter.ts`, and the program git starts in `record-filter-main.ts`, which the build bundles alone into `dist/record-filter.js`.
- `test/chain-machine-paths.test.ts` of phase 8 has crafters that commit a record with no filter. Its cases over them now end at the stop, with the same texts at the head.

### An addition of the orchestrator's: an agent's words on GitHub

The orchestrator asked, while the phase ran, that a text Owlery writes on GitHub from a role's words follows H5 once, where it leaves. Read against the table of phase 10, *The composers of the texts others can read*, two texts come from no record:

- **The grounds of a release's number**, in the line a renamed milestone's description gains and in the body of the release's pull request.
- **The settler's account**, in the body of the settle's pull request.

Both bodies leave through `release-close-github.ts#openReleasePullRequest`, which now respells the body it writes for `gh`. The milestone's description leaves through the one call of `daemon-release-number.ts#rename`, which respells the line added and keeps what stood there, since a person wrote it. No composer changed.

These texts keep their way, each for its reason:

- A work item's pull request, the chain command's `body`, a person's copy of the ledger, the list of a settle and a release's note are made of committed records, which follow the rule already. A record committed before this work, and a crafter's line that a person let stand, reach them as they are.
- An issue a person opens, and the order of a release that Owlery writes into a milestone when the release opens, are read by the person before the press.
- A milestone that was renamed before this work keeps its line.

### Runs

In `apps/desktop`, at most two files a run, these files of `test/` passed: `record-filter`, `session-folders`, `chain-machine-paths`, `claude-role-launch`, `daemon-files`, `daemon-files-starts`, `daemon-files-app`, `daemon-client`, `package`, `run-app`, `citations`, `file-sizes`, `layers`, `tests-reading`, `reader-rows`, `repository-gate`, `reach-guard`, `session-commits`, `role-signing`, `session-record`, `session-left`, `cut-stage-files`, `cut-files-merge`, `cut-commit`, `cut-session-records`, `chain-session-commits`, `chain-planted-gitlinks`, `daemon-merge-pass`, `daemon-merge-pass-left`, `chain-role-signing`, `machine-paths-commit`, `machine-paths`, `chain-cut-files`, `chain-start-beside`, `chain-start-stopped`, `merge-ask`, `pull-request-left`, `build-stages`, `respelled-records`, `unruled-questions`, `chain-workflow`, `daemon-budgets`, `chain-handover`, `daemon-role-sessions`, `release-close-github`, `daemon-release-number`, `release-settle-github`, `daemon-release-settle-judgment`, `daemon-release-settle`, `daemon-release-close`. `role-session-records`, the case that starts Claude Code, was skipped there, since its variable was not set.

`daemon-merge-pass-left` failed once: the stage's end waited for the worktree's turn that a delete held, though its session had committed nothing. The stage now reads the commits only where the branch moved, and the file passed.

On the real path, `test/record-filter.test.ts` commits with the system's `git` in a linked worktree under the settings a launch gives, by `git add`, by `git commit -a` and by a path, in a repository with a `pre-commit` hook, attributes and a filter of its own, and once inside `/usr/bin/sandbox-exec` with the run folder refused.

`session-folders` also passed with `OWLERY_TEST_SLOW=1`. `test/role-session-records.test.ts` is typed and was never run: row 16 of `gaps.md` gives its run to the orchestrator.

Each case named below was seen red with its part taken out. The commands, `<break>` being each pair of `--replace`, and the last line of each:

```
agentic mutate apps/desktop/src/daemon/record-filter.ts <3 breaks> --tests "pnpm --dir apps/desktop run test test/record-filter.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (33.5s)

agentic mutate apps/desktop/src/daemon/session-commits.ts <8 breaks> --tests "pnpm --dir apps/desktop run test test/record-filter.test.ts --bail 1"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (78.7s)

agentic mutate apps/desktop/src/daemon/session-commits.ts <6 breaks> --tests "pnpm --dir apps/desktop run test test/session-folders.test.ts --bail 1 -t 'the commits a stage.s end reads'"
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (74.1s)
the 1, `--remotes` taken out, after one case more:
red: the cases failed against the mutation (exit 1) (23.2s)

agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts <2 breaks> --tests "pnpm --dir apps/desktop run test test/session-folders.test.ts --bail 1 -t 'a fix pass whose session'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (88.9s)

agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts <1 break> --tests "pnpm --dir apps/desktop run test test/session-folders.test.ts --bail 1 -t 'where the daemon ended during the session'"
red: the cases failed against the mutation (exit 1) (71.1s)

agentic mutate apps/desktop/src/daemon/cut-stage-files.ts <2 breaks> --tests "pnpm --dir apps/desktop run test test/session-folders.test.ts --bail 1 -t 'outside the chain'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (27.4s)

agentic mutate apps/desktop/src/daemon/adapters/claude.ts <3 breaks> --tests "pnpm --dir apps/desktop run test test/claude-role-launch.test.ts --bail 1 -t 'the filter of its records'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (14.8s)

agentic mutate apps/desktop/src/daemon/release-close-github.ts <1 break> --tests "pnpm --dir apps/desktop run test test/release-close-github.test.ts --bail 1 -t 'names in its body no folder'"
red: the cases failed against the mutation (exit 1) (8.7s)

agentic mutate apps/desktop/src/daemon/daemon-release-number.ts <2 breaks> --tests "pnpm --dir apps/desktop run test test/daemon-release-number.test.ts --bail 1 -t 'names in the line it adds no folder'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (25.0s)
```

Cases that drive another program:

- `apps/desktop/test/session-folders.test.ts` "leaves the record on the disk as its commit holds it": the reads at lines 84 to 87 stand on the chain at rest, shown reached by `ended` at line 83
- `apps/desktop/test/session-folders.test.ts` "stops the chain before its next stage with the commit": the reads at lines 95 and 97 stand on the chain stopped, shown reached by `ended` at line 94; the reads at line 101 stand on the chain at rest after a stage more, shown reached by the count of stages at line 99 and `ended` at line 100
- `apps/desktop/test/session-folders.test.ts` "stops over such a commit also where the usage limit": the read at line 110 stands on the chain stopped, shown reached by `ended` at line 109
- `apps/desktop/test/session-folders.test.ts` "is read at the next daemon's start of the chain": the read at line 120 stands on the first daemon closed, shown reached by its `close()` awaited at line 119; the read at line 126 stands on the next daemon's sentence, shown reached by the wait at lines 122 to 125; the read at line 128 stands on the chain at rest, shown reached by `ended` in it
- `apps/desktop/test/chain-machine-paths.test.ts` "name no folder of the machine once the stage $is is committed": the reads at lines 112 to 116 stand on the chain that runs no more, shown reached by `ended` at line 111
- `apps/desktop/test/role-session-records.test.ts` "holds the home as `~`": the reads at its end stand on the session that works no more, shown reached by the wait for its `headless` message
- none in `apps/desktop/test/record-filter.test.ts`, `apps/desktop/test/record-filter-program.ts`: git commands that end before the case reads on; `apps/desktop/test/claude-role-launch.test.ts`: a stand-in for the CLI whose exit the case awaits; `apps/desktop/test/daemon-files.test.ts`, `apps/desktop/test/daemon-files-starts.test.ts`, `apps/desktop/test/run-app.test.ts`: one file more in a list; `apps/desktop/test/release-close-github.test.ts`, `apps/desktop/test/daemon-release-number.test.ts`: a stand-in for `gh` whose answer the call awaits
