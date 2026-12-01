# Phase 6: 1796100364-the-daemon-holds-every-subject-in-one-class

## What this phase found

### The frame held

The frame holds for this phase. Each member, type and comment it names for the reads from outside and the pull request stood at `d5f62f5b` where it says. G5 names the two members this phase keeps under H4, and the cases that read them stood where G5 says: `apps/desktop/test/chain.test.ts` reads `branchReads` through a cast at line 4087, and `apps/desktop/test/daemon-inbox.test.ts` awaits `d["readingCommits"]` at line 1084. G3 names no import of these subjects' units from `daemon.ts`, since none of them was exported. G8's census, run at `d5f62f5b`, found the citations of these units that *Scope* item 6 changes, listed under *Scope items 5 and 6* below. The phase met no keep file, since the frame has none.

No kind of `ClientMessage` belongs to these two subjects, so the phase adds no entry to the table of H1 and removes no arm of the `switch`. Its promise on the real path is that the daemon still reads the commits, a branch and the pull requests, and still opens, watches and merges them, through the moved code, which R2 and R3 hold (*The runs* below).

### Three modules, in the form phase 1 set (H3)

The reads from outside stand in `ReadsSubject`, in `apps/desktop/src/daemon/daemon-reads.ts`: the read of the work items' new commits at an interval while a client is connected, the read of one work item's branch, now or with its repository's other branches, the branch such a read gives a work item with no branch yet, and the reads of a head's inspection, of the commits its records name, of the work it took and of its route. The pull request stands in `PullRequestSubject`, in `apps/desktop/src/daemon/daemon-pull-request.ts`: the chain's stage that opens a pull request or carries the head to the one open, the watch that reads each open pull request again, the merge Owlery makes where the person delegated it, and the environment and the person's `gh` these run with. Each module declares its options (`ReadsOptions`, `PullRequestOptions`) and what it uses (`ReadsUses`, `PullRequestUses`), and its constructor copies each entry into a private field of the same name. Each reads the mark that the daemon closed through a private getter `closed`, as in phases 1 to 5. Neither imports anything from `./daemon`.

A moved body that calls another subject's act as `this.<subject>.<act>` keeps that line, and the subject receives the other subject under the name the root holds it by, typed as a `Pick` of the acts it calls, as phases 3 and 5 did. The reads receive `record`, `repositories` and `word` so, and the pull request receives `workItems`, `word` and `repositories`. A moved body that calls a member of the other of this phase's subjects as `this.<act>` receives it as an arrow the root builds over that subject, typed as the other class's member type, as phases 4 and 5 did: the pull request receives the reads' `inspectionOf` so. A member that stays in the root reaches a subject as an arrow over the root's method (A1): the pull request receives `chainSet` and `broadcastInbox` so, and the reads receive `broadcastInbox` and `queueChange`. Grounds: H3 has a module receive what it uses by name, and A4 has a body move whole. Judged against `frame/design.md` H3 and S6, and `frame/plan.md` A1 and A4.

The branch a chain's stage commits on (`chainBranch`) and the sentence of a work item with none (`NO_BRANCH_FOR_CHAIN`) read no state of the daemon, and three subjects read them: the pull request's stage, which this phase moves, the chain's start (`whyNoChain`), which phase 7 moves, and the chain's run (`runChain`, `chainDirectory`, `placeOf`), which phase 8 moves. They stand in a module of their own, `apps/desktop/src/daemon/daemon-chain-branch.ts`, as the functions several subjects call stand in `daemon-folders.ts` and `daemon-text.ts`, so no later phase moves them again. Each gained `export`, and nothing else in their lines changed. This is a cut the `left to the build` row on where a subject is cut allows, and that row asks this record to name it. Judged against `frame/design.md` *Scope* item 3 and `frame/plan.md` A4 and that row.

### Where the shared state stands

The state a subject alone writes stands in it, and the root reads it through the subject. The read of the counts under way (`readingCommits`) is the reads' own, since only they set it, and `Daemon` keeps a private getter of the same name that reads it from the reads at each read. That getter keeps `readingCommits` a member the class declares, which H4 asks of it, and leaves the lines of `answerReadLists` and `close` that read it unchanged. The timer of the next read of the commits (`commitTimer`) and when the last one began (`commitsReadAt`) are the reads' too, and `close` clears the timer as `this.reads.commitTimer`. The watch's timer (`watchTimer`), its reads under way (`watching`), the merges it asked (`mergeAsks`) and the `PATH` of the login shell (`gatePath`) are the pull request's, and `close` reads the first two as `this.pullRequest.<member>`, as it reads `this.word.wordTimer` since phase 4.

The state the root writes, or that another subject or the root's close reads as well, stays a root field, built by the root and passed by name. The reads of one branch under way (`branchReads`) are written by the reads and waited for by `close`, so they stay the root's, and H4 holds for them without a getter: the case's cast reads the root's own field. The watch's due times (`pullRequestDue`) and what waits on its next turn (`turnWaits`) are written by the pull request and by `readOutside`, and the count of times `readOutside` made every pull request due (`pullRequestAsks`) is written by `readOutside` alone and read by the watch. `readOutside` serves a client's hello and its `readLists`, which are the clients' connection of phase 9, so these three stay the root's. The pull request reads the count through a private getter `pullRequestAsks` over the arrow `pullRequestAsksNow`, as it reads the mark that the daemon closed, so the lines of `readPullRequest` and `findPullRequest` that read it are unchanged. The person's last look (`lastLook`), which a hello, a `looked` and the watch's `unreadOf` read, is passed by name too. That is state several subjects share, which H3 leaves to the root.

Neither subject had a start-up act in the root's constructor, so H3's rule on such acts moves nothing here. `listen` arranges the watch's first turn as `this.pullRequest.scheduleWatch()`, as it did before as `this.scheduleWatch()`. The root builds the reads and the pull request after the creation, and the table of handlers after them. Neither constructor reads a subject or starts anything, so the order is not observable.

### What moved

Into `ReadsSubject`, each whole:

- the fields `commitTimer`, `commitsReadAt` and `readingCommits`;
- the methods `scheduleCommitRead`, `readCommitsNow`, `readCommits`, `readBranch`, `branchUp`, `inspectionOf`, `marksOf`, `tookOf`, `routeOf` and `readBranchNow`;
- the interface `BranchReadOf`.

Into `PullRequestSubject`, each whole:

- the fields `gatePath`, `watchTimer`, `mergeAsks` and `watching`;
- the methods `runPullRequest`, `commandEnvironment`, `githubCli`, `watchCli`, `pullRequestBodyFile`, `scheduleWatch`, `owesMerge`, `watched`, `watchedNow`, `readPullRequest`, `mergeRead`, `unreadOf` and `findPullRequest`.

Into `daemon-chain-branch.ts`, each whole: the constant `NO_BRANCH_FOR_CHAIN` and the function `chainBranch`.

`commandEnvironment`, with the `gatePath` it fills, serves the broad gate's command (`gateRun`, phase 8), the listing of a crafter's stage (`listing`, phase 8), the creation's `gh` and the pull request's `gh` and push. It went to the pull request, which calls it at three places of its own and is where `githubCli` stands, and phase 5's record named it for this phase. The root's `gateRun` and `listing` reach it as `this.pullRequest.commandEnvironment()`, and the creation's arrow reaches it and `githubCli` on the pull request. `inspectionOf` is read by the reads' `readBranch` and by the pull request's `mergeRead`, and it went to the reads, beside `marksOf`, `tookOf` and `routeOf`, which read the same head. `unreadOf` is the merge's alone. These are the cuts the `left to the build` row on where a subject is cut allows.

A member the root or the other subject calls lost its `private`, and nothing else in its line changed: `readCommitsNow`, `readBranch`, `readBranchNow`, `inspectionOf`, `commitTimer` and `readingCommits` on the reads, and `runPullRequest`, `commandEnvironment`, `githubCli`, `scheduleWatch`, `watchTimer` and `watching` on the pull request.

The root reaches a moved member as `this.reads.<member>` or `this.pullRequest.<member>` in these units: the constructor's arrows of the route and the work items (`readBranchNow`) and of the creation (`readBranch`, `commandEnvironment`, `githubCli`), `listen` (`scheduleWatch`), `close` (`commitTimer`, `watchTimer`, `watching`), `readOutside` (`scheduleWatch`, `readCommitsNow`), `runChain` (`runPullRequest`, `readBranchNow`, `scheduleWatch`), `gateRun` and `listing` (`commandEnvironment`). The imports the moved bodies alone read left the root.

### What this phase left in the root, and for which phase

- `readOutside`, `greet`, `answerReadLists` and `readAgentNotice` stay. `readOutside` reads the adapter's notice and serves a hello and a `readLists`, which are the clients' connection, in phase 9. It writes the watch's shared state named above and calls the two subjects.
- `chainSet` stays. The pull request reaches it as an arrow. It is the write of a chain's state, the chain's start, in phase 7.
- `listing` stays. It is the chain's run, in phase 8.
- `branchReads`, `pullRequestDue`, `pullRequestAsks`, `turnWaits` and `lastLook` stay root fields, as *Where the shared state stands* above says. Phase 9 meets item 1 with them as state several subjects share, and keeps H4 for `branchReads` with them.

### *Scope* items 5 and 6

Item 5: no file imported a unit this phase moved from `daemon.ts` (G3), so no import outside the daemon's modules changed. The root imports `ReadsSubject`, `PullRequestSubject`, `NO_BRANCH_FOR_CHAIN` and `chainBranch`.

Item 6, the comments that cited a unit this phase moved, each now citing it where it stands:

- `chain.ts` (`Daemon#runPullRequest`, `Daemon#readPullRequest`), `github.ts` (the same two), `daemon-route.ts` (`daemon.ts#Daemon.readBranchNow`), `test/repositories.ts` (`Daemon#readBranchNow`), `test/daemon-work-items.test.ts` (`Daemon#branchUp`) and `test/chain.test.ts` (`Daemon#tookOf`);
- in the root, the bare citations of `branchUp` in the comment of `changing`, `marksOf` and `tookOf` in that of `branches`, `readBranchNow` in that of `branchReads`, `runPullRequest` and `readBranchNow` in `runChain`'s docblock, `readCommitsNow` in `readOutside`'s, and `commandEnvironment` in `listing`'s;
- in the moved bodies, the bare citations of members that stay in the root (`runGate` in `runPullRequest`'s docblock, `close` in `watchCli`'s, `readOutside` in `readPullRequest`'s, `this.changing` in `branchUp`'s and `#chainBase` in `tookOf`'s), and that of `inspectionOf`, which `mergeRead`'s docblock cites and which the reads hold.

A citation of a member H2 keeps stays as it reads, as `test/repositories.ts` still cites `Daemon#close`. A citation of a member of the same class stays bare, as `marksOf`, `tookOf` and `branchUp` in `readBranch`'s docblock, and `owesMerge`, `mergeRead` and `turnWaits` in the pull request's.

### What the next phases need

- `NO_BRANCH_FOR_CHAIN` and `chainBranch` stand in `daemon-chain-branch.ts`. Phase 7's `whyNoChain` and phase 8's `runChain`, `chainDirectory` and `placeOf` import them from there.
- `chainSet` reaches the pull request as an arrow over the root's method. The phase that moves it rewires that arrow.
- Phase 8's `runChain` calls `this.pullRequest.runPullRequest`, `this.reads.readBranchNow` and `this.pullRequest.scheduleWatch`, and its `gateRun` and `listing` call `this.pullRequest.commandEnvironment`. A phase that moves them receives each by name, as an arrow typed `PullRequestSubject["<member>"]` or `ReadsSubject["<member>"]`.
- Phase 9 moves `readOutside`, which writes `pullRequestDue`, `pullRequestAsks` and `turnWaits` and calls `this.pullRequest.scheduleWatch()` and `this.reads.readCommitsNow()`, and `answerReadLists`, which reads `readingCommits` through the root's getter.
- The sizes, executed with `wc -l` at `abb54d57`: `daemon.ts` 2,659 lines, `daemon-reads.ts` 349, `daemon-pull-request.ts` 527 and `daemon-chain-branch.ts` 15.

### The census of what moved, and why no case and no mutation run

The moved units are moves, so they owe no new case and no mutation run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row *Names or places only*). The methods keep their bodies, and the existing cases run each through a daemon a case started (*The runs* below).

The diff shows them as moves. `git show --color-moved=plain --color-moved-ws=allow-indentation-change abb54d57` marked 260 of the 349 added lines of `daemon-reads.ts`, 402 of the 527 of `daemon-pull-request.ts` and 7 of the 15 of `daemon-chain-branch.ts` as moved, and 653 of the 705 lines removed from `daemon.ts`. The added lines it did not mark in the bodies of the classes are the moved lines that lost `private`, the two that gained `export`, and the six comment lines that now cite a unit in the file form. The others are each module's header comment and imports, the interfaces of its options and uses, the fields and constructor lines of those uses, the getters `closed` and `pullRequestAsks`, and blank lines.

The census of the old spellings, run from the repository's top:

- `git grep -nP "(daemon\.ts#|Daemon[#.])(<the names this phase moved>|readingCommits|branchReads|pullRequestDue|pullRequestAsks|turnWaits)\b" abb54d57 -- . ':!agentory/threads'`, with each name of *What moved* above in the group, printed no line and exited 1. At `d5f62f5b` the same search printed eight lines, those of `chain.ts`, `github.ts`, `daemon-route.ts`, `test/repositories.ts`, `test/daemon-work-items.test.ts` and `test/chain.test.ts` named in item 6 above, so the pattern finds what stands.
- `grep -nP` over `daemon.ts` for a backticked moved name printed, after the edits, only `NO_BRANCH_FOR_CHAIN` in `whyNoChain`'s docblock, a name the root imports, which stays bare as the root's other imported names do.
- G9's search is under *The runs* below.

### The runs

Each run below was taken at the tree of `abb54d57`, the build's commit, from `apps/desktop` unless it says otherwise. The records of this phase were not yet committed, and no run reads them.

- R2: `node apps/desktop/scripts/tests-reading.mjs` over the ten paths that commit changed, from the repository's top, printed 53 test files, 19 of them of the layer `app`. The other 34, of which 2 are `logic`, 18 `process` and 14 `pty`, ran as `node scripts/test-in-electron.mjs <the 34 files>`: 34 files and 1,755 cases passed, exit 0. The phase added no test file, so `test/layers.test.ts` was not owed. The layers' report named eight files past their budget, `chain.test.ts` the longest at 125.8 s. The report gives the run's times and does not fail it.
- H4 for the two members: R2's files hold `test/daemon-inbox.test.ts`, whose case "reads no count while no client is connected, and reads them at the next hello, so its `ready` carries the commits made meanwhile" awaits `d["readingCommits"]`, and `test/chain.test.ts`, whose case that opens "starts the chain again after the change at no turn of the queue that comes after the daemon's close" reads `branchReads.size` through its cast. Both passed in the run above. The typecheck holds the bracket of the first to a member `Daemon` declares, which the root's getter is.
- R1: `pnpm run typecheck` exited 0.
- R3: `OWLERY_BACKGROUND=1 pnpm run test:app` ran the 20 built-app files, the 19 of R2's listing among them. 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. The skipped cases are those whose own variable the run does not set, in `role-session.test.ts` and `pane-session.test.ts` (`docs/testing.md` *The layers*). Those two files launch the person's `claude`, the phase's *Verified by* cell does not name them, and this phase did not take them.
- G9: `git grep --no-color --no-line-number -P 'from "\./daemon"' abb54d57 -- apps/desktop/src ':!apps/desktop/src/daemon/main.ts'`, from the repository's top, printed no line and exited 1.
- The real path of the phase's promise is R2's `pty` files and R3, whose cases start a daemon and reach these subjects through it with no stand-in for them. The reads of the commits and of a branch run at each hello of a case, and at each `readLists` of `test/daemon-inbox.test.ts`. The pull request's stage, its watch and the merge run in `test/chain-pull-request.test.ts`, which sets the watch's waits (`prPollMs`, `prRestPollMs`) and answers `gh pr create`, `gh pr view` and `gh pr merge` from its stand-in `gh`, as `test/daemon-word.test.ts` sets those waits too. Both are among R2's 34 files.
- The whole suite, the repository-wide typecheck and the documents' leg belong to the broad gate. They are `unverified` here, in the row of `gaps.md` `## Not verified`.
