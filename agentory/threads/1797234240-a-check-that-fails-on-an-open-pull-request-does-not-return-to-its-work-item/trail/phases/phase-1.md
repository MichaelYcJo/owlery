# Phase 1: 1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item

## What this phase found

**The frame holds, with the departures below.** It was judged against the tree at `6b8d274f2`, which holds the merge of the release branch with #919 and #147. `frame/plan.md` *Judgments of the run* holds no correction row. The base does not hold #917's work: `watchedNow` held no condition of #917's, and `docs/architecture.md` held neither sentence of #917's that `## Rule changes` removes.

**Departure: phase 1 changes paths the `screenshots` entry of `Check inputs` selects.** The phase's *Verified by* cell says it changes none. The fact that a stored pull request is read only while a window is connected changed in this phase, so the sentences that stated it changed with it, as contract rule 19 and `skills/core/SKILL.md` *The rule a mechanism is kept against* ask. They stand in four such paths: the `## Rule changes` operation on `docs/design.md` *A pull request that changes the window carries its screenshots* and its `.ko.md` edition, the comment of `PullRequest.pushed` in `apps/desktop/src/shared/protocol-github.ts`, and the opening comment of `apps/desktop/test/screenshots.test.ts`. Each change is prose, and none changes what the window draws. The screenshot run over them is a row of `gaps.md` `## Not verified`, which phase 2's run of the screenshots answers.

**Departure: G12's search did not reach two of the places that stated the fact.** The search `git grep -n -E "while a (client|window) is connected|walk away"` reads as a sample of the fact's words. The comment of `apps/desktop/test/screenshots.test.ts` said "while the window is connected", and the comment of `PullRequest.pushed` said "a work item that owes a merge". The search that found them read every line of `docs`, `apps/desktop/src` and `apps/desktop/test` for "window" or "client" before "is connected" or "are connected", "no window", "no client", "walk away" and "owes a merge", kept to lines about a pull request, the watch, `gh` or a merge. It is still a sample of the fact's spellings.

**The operations of `## Rule changes` this phase wrote**, judged against the frame's *Scope* items 1 and 2: the change of the sentence on the timed read and the look's change, each with its `.ko.md` edition, the removal of the sentence on a merge read whether or not a client is connected and its `.ko.md` edition, and the change of `docs/design.md`'s sentence with its `.ko.md` edition. The removals of #917's sentences found no text to remove, as the opening paragraph says. The change of the sentence of `gh`'s calls and the change that adds the failed-check event are phase 2's, since phase 1 adds no call of `gh` but a list of pull requests, which the sentence already named. The `check:` line of the rule in `docs/architecture.md` and `docs/architecture.ko.md` names `apps/desktop/test/pull-request-find.test.ts` beside the files it named, as `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test* asks.

**Choice from row A12, left to the build.** `pull-request-find.ts#PullRequestFind` keeps the due time of each repository in a map of its own, by the repository's folder, on the system's clock. A look sets it to the look's start and the watch's rest wait (`prRestPollMs`, 5 minutes by default) before it reads anything, so a look that fails waits as long as one that found nothing. A client's hello and the person's refresh make every followed pull request due, and leave the looks' due times as they are, so a repository is listed at most once each 5 minutes, as row P8 states. No reader outside the daemon's code reads the map.

**Gap filled: where the look's calls run.** *Scope* item 2 says the list runs "in a worktree of that repository" and names none. The look runs git and `gh pr list` in the repository's main checkout, `StoredRepository.folder`, which every work item of the repository shares the refs of and which `githubCli` already names for a repository's calls. The read of the found pull request runs in the work item's worktree, as the watch's reads do. Who reads the result: the proofer of round 1.

**Gap filled: how the turn waits for a look.** A client's hello and a `readLists` wait for the watch's next turn (`turnWaits`). Where no pull request is followed and a look is due later, that turn could come 5 minutes later, so `scheduleWatch` settles the waits at once wherever no pull request is followed, as it did where the watch read nothing. Who reads the result: the proofer of round 1.

**Decision: `github.ts#ghCall` is exported, and `pull-request-find.ts#listOpen` calls it.** The repository's list has its own arguments and reader in `pull-request-find.ts`. `apps/desktop/src/daemon/github.ts` stood at 807 lines against the guide of 800 (`docs/architecture.md` *Overall layout*, `scripts/file-sizes.mjs`), and it gains no line. `apps/desktop/src/daemon/daemon.ts` loses one line, the `clients` the watch no longer reads, as row A8 asks.

**Decision: a look adopts a pull request only for a work item that is still looked for once `gh` has answered.** The old look's check that the stored pull request had not changed meanwhile is gone: a work item that stored an open pull request meanwhile is no longer looked for, and no read of the daemon stores a closed pull request on a work item that the look reads, so the check held nothing the other did not. The case `stores no pull request the look found for a work item archived while gh read it (P3)` holds the check that stays. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*.

**Decision: three cases of `apps/desktop/test/chain-pull-request.test.ts` whose pane's session opened the pull request now push the branch first.** A branch that was never pushed is not looked for (*Scope* item 2), and a pull request on GitHub needs a pushed branch. The case that read the merge with no remote now reads it with two remotes, neither named `origin`: a clone with no remote holds no pushed branch, and `github.ts#pushTarget` refuses both clones, which is the fact the case holds. Its title says the new clone.

**For phase 2's builder: the daemon reads every followed pull request at its start.** A daemon case whose fact a client's hello would read again reads the store's file in place of a client (`daemon-pull-request.test.ts#watched`'s `inStore`), and sets the stand-in's first answers before the daemon starts (`watched`'s `before`). A daemon's close ends a call of `gh` under way, and a call ended inside the stand-in's lock leaves the lock behind, so a case that starts a second daemon on the same folders first waits until the checks passed and no read is under way (`reads the pull request from the daemon's start … (P1, P2)`).

**Row A13: the cost of a list of 1,000 open pull requests.** On 2026-12-15, with gh 2.92.0, three lists of a public repository of another party that held more than 1,000 open pull requests each printed 1,000. Each was taken between two readings of `gh api rate_limit --jq '.resources.graphql.used'`, which read 79 and 86, 86 and 92, and 92 and 98. Other sessions of the same login could spend meanwhile, so a list of 1,000 costs at most 7 GraphQL points, and the bound of 1,000 in *Scope* item 2 is priced within the ten points the frame took. The command was `gh pr list -R <repository> --state open --limit 1000 --json number,url,headRefName,isCrossRepository`.

The cases seen red against the code before the change, with `agentic red`, run in `apps/desktop`:

```
agentic red --from 6b8d274f2 --tests "node scripts/test-in-electron.mjs test/pull-request-watch.test.ts -t 'follows no work item that stores no pull request'" src/daemon/pull-request-watch.ts
agentic red: red (exit 1 with the paths as 6b8d274f2 holds them, exit 0 at HEAD f88fd9e1d; 0 of 1 paths did not stand at 6b8d274f2, and 0 files of HEAD's were taken out; 2.0s)
```

The P1 and P2 case and the P3 case of `daemon-pull-request.test.ts` seen red, the first waiting for two reads with no client and the second for the pull request the look found:

```
agentic red --from 6b8d274f2 --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t 'P1, P2|P3, P8'" src/daemon/daemon-pull-request.ts src/daemon/pull-request-watch.ts src/daemon/daemon.ts
agentic red: red (exit 1 with the paths as 6b8d274f2 holds them, exit 0 at HEAD f88fd9e1d; 0 of 3 paths did not stand at 6b8d274f2, and 0 files of HEAD's were taken out; 64.9s)
```

The mutation claims of `pull-request-find.ts`, a unit the change adds, and the cases of `test/pull-request-find.test.ts`. The batch broke `lookedFor`'s four conditions, `pushedAs`'s guards and its match of a remote-tracking branch, `listedOpen`'s reads, `belonging`'s fork and count, and `PullRequestFind`'s due time, its skip of a repository with no pushed branch, its answer, its call of `adopt`, `next` and its log. Mutant 6, the removal of `ref.startsWith("refs/heads/")`, survived:

```
agentic mutate src/daemon/pull-request-find.ts --replace … (19 pairs) --tests "node scripts/test-in-electron.mjs test/pull-request-find.test.ts --bail=1" --out <scratch>/mutants-find
agentic mutate: 19 mutants, 18 red, 1 SURVIVED, 0 with no verdict (19.5s)
```

The case `takes no branch as pushed whose upstream is a local branch or names a remote and no branch of it …` gained the upstream that names a remote and no ref, and the surviving mutant seen red against it after:

```
agentic mutate src/daemon/pull-request-find.ts --replace '&& ref.startsWith("refs/heads/")) return' ') return' --tests "node scripts/test-in-electron.mjs test/pull-request-find.test.ts --bail=1" --out <scratch>/mutants-find-2
red: the cases failed against the mutation (exit 1) (1.7s)
```

The seams of `daemon-pull-request.ts` broken under the P1, P2 and P3 cases of `test/daemon-pull-request.test.ts`: the call `daemon-pull-request.ts#PullRequestSubject.scheduleWatch` makes of `pull-request-find.ts#PullRequestFind.look` taken out, its read of `PullRequestFind.next` turned to none, the narrowing of `daemon-pull-request.ts#PullRequestSubject.watched` to the work items that owe a merge put back, `PullRequestSubject.adopt`'s due time taken out, the look's reads of git (`pull-request-find.ts#branchRefs`) and of `gh` (`pull-request-find.ts#listOpen`) turned to answers of nothing, and `adopt`'s commit pushed emptied. Mutant 8, the removal of `adopt`'s guard on a work item that left the look while `gh` was asked, survived:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace … (8 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts --bail=1 -t 'P1, P2|P3, P8'" --out <scratch>/mutants-dpr
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (168.6s)
```

The case `stores no pull request the look found for a work item archived while gh read it (P3)` was written for that guard, and the guard broken whole and in its `lookedFor` part seen red against it after:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts --bail=1 -t 'archived while gh'" --out <scratch>/mutants-dpr-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.6s)
```

The watch's choice, `pull-request-watch.ts#watches`, broken in its three conditions under `test/pull-request-watch.test.ts`:

```
agentic mutate src/daemon/pull-request-watch.ts --replace … (3 pairs) --tests "node scripts/test-in-electron.mjs test/pull-request-watch.test.ts --bail=1" --out <scratch>/mutants-watch
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.4s)
```

The call `daemon-pull-request.ts#PullRequestSubject.adopt` makes of `PullRequestSubject.mergeRead` taken out, under the case `merges, with no client connected, the cleared pull request a pane's session opened …` of `test/chain-pull-request.test.ts`, and `adopt`'s guard taken out once more under the archive case, after the commit that dropped the other guard:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts test/daemon-pull-request.test.ts --bail=1 -t 'pane.s session opened|archived while gh'" --out <scratch>/mutants-dpr-3
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (18.9s)
```

`<scratch>` is the phase's scratch directory outside the repository.

**The suite commands of the phase**, in `apps/desktop`, over the files `node apps/desktop/scripts/tests-reading.mjs` printed, run from the repository's top, for the 16 paths `git diff --name-only 6b8d274f2 514ac49ea` names. The listing printed 211 files, among them `test/pull-request-find.test.ts`, `test/pull-request-watch.test.ts`, `test/daemon-pull-request.test.ts`, `test/chain-pull-request.test.ts`, the size case `test/file-sizes.test.ts`, the citations case `test/citations.test.ts`, and 52 built-app files:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 211 files>
 Test Files  204 passed | 7 skipped (211)
```

The files of the layer `daemon` the phase changed, slowed:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/chain-pull-request.test.ts
 Test Files  2 passed (2)
```

The project's typecheck, `pnpm run typecheck` in `apps/desktop`, exited 0 at `514ac49ea`. `agentory/config.json` declares no `Fast checks` key, so no such command ran.
