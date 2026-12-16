# Phase 2: 1797364917-daemon-closes-a-release

## What this phase found

**The frame held for this phase, read against the tree after the merge of the release branch.** The build took #918's work by merging `origin/release/v0.9.0` at `3ed0c3483` into the branch (`432687e84`), with no conflict. The correction row of `frame/plan.md` *Judgments of the run* was read first: H3 writes each title as a code span, and `release-close.ts#pullRequestBody` does so through `codeSpan`. #918's H1 to H5 were read as merged: `merge-method.ts#readMergeMethod`, `pull-request-checks.ts` through `github.ts#viewPullRequest`, `head-runs.ts#readHeadRuns`, `base-tip.ts#readBaseTip` and `merge-turns.ts#MergeTurns`. The close calls each as it stands and changes none of them. `daemon.ts` stood at 995 lines after the merge, not the 994 of G12. No `chosen` row or handover was left unkept, except the departures below.

**The run on the real path changed `closingIssues`.** The probe of the *Verified by* cell read the 14 pull requests merged into `release/v0.8.0` through `release-close-github.ts#readPullRequestsInto`. At `ce1234950` the `Closes` lines of H3 named #73, which `gh pr view 1330 --json closingIssuesReferences` does not list. The description of one merged pull request quoted `` `Closes #73` `` inside a code span, and GitHub reads no keyword inside code (G7). `frame/plan.md` *Alternatives considered* row 13 names this failure and chose the approach with it. The build kept that approach and narrowed the failure: `closingIssues` now reads no keyword inside a fenced code block or a code span (`release-close.ts#outsideCode`). Grounds: H3 reads the keywords "as GitHub's documentation gives them", and the documentation reads none in code. Row 13's failure sentence now holds for an indented code block and an HTML comment alone. The reader is the orchestrator, who writes the correction row of row 13, and the proofer. The run again at `17692e0dc` printed the same six issues as GitHub:

```
Closes lines of H3: #135 #147 #811 #1228 #1276 #1281
gh pr view 1330 closingIssuesReferences: #135 #147 #811 #1228 #1276 #1281
```

The same run read the method of a merge into `main` as `merge`. It read #1330 at its own head `dc8c64943` as merged into `main`, every check passed, `inspection` concluded `SUCCESS`, and every Actions run ended and passed. It did not read `main`'s head, which stood at `a8777687a`. It read the remote's tag `v0.8.0` on `a8777687a`, #1330's merge commit. The probe was a script of the scratch directory, bundled with esbuild, and wrote nothing.

**Choices taken from a `left to the build` row.**

- Row 23, the interval: `RELEASE_CLOSE_EVERY_MS` of `daemon-release-close.ts` is two minutes. A read of an open release asks GitHub once for each page of its pull requests, and a read of a closing release about six times. A release read every two minutes so asks under 200 of the 5,000 requests an hour (G13). No other reader reads the interval.
- Row 24, the root's count: the field of the close shares the comment line of the releases' field in `daemon.ts`, which stands at 1,000 lines, the limit of `scripts/file-sizes.mjs`. The next work item that adds a line to the root moves a subject out of it.
- Row 26, the call: `gh api --paginate repos/{owner}/{repo}/pulls?base=<branch>&state=all&per_page=100 --jq <PULLS_JQ>`. `gh` pages it, and its `--jq` prints one object a line, so no page boundary splits a value. One call gives both the open pull requests (A4) and the merged ones (H3). The case *reads every page gh api prints* lists 120 merged pull requests; a run on the real path with `per_page=3` gave 14 lines across five pages.
- Row 27, the sentences: `release-close.ts#closeMergeOwed` and `closeSays` give the sentences of A5, A8, A9, A11 and A13, and the cases pin each.

**Gaps of the frame filled.**

- The frame names the triggers of a read and no switch. `ReleaseCloseOptions.releaseClose` turns the close on, and `main.ts` sets it, as `draftReleases` is set. A daemon of a case that names no switch runs no close, so the cases of other files that open a release with a stand-in `gh` meet no read of a close. The reader is the proofer. No case runs `main.ts` with the switch; `gaps.md` holds that row.
- The frame names the read after a merge is stored, and not the place that sees the store change. `daemon-clients.ts#ClientsSubject.broadcastInbox`, which every subject calls after a change of the store, calls `ReleaseCloseSubject.storeChanged`. That method reads the store alone, and queues a read only for a release whose set of merged work items changed. The reader is the proofer.
- A10 says a merged pull request is read as merged. `release-close-github.ts#releasePullRequestOf` takes an open pull request from the branch into the base first, then the merged one of the highest number, so a close cut after the merge and before its store takes the merge. A pull request closed without a merge and never stored is not taken, and the close opens another. The reader is the proofer.
- H3 names `<owner>/<repository>` without saying where it is read. It is `base.repo.full_name` of the merged pull requests, the same call's answer.
- A11 names a tag on another commit for the close as a whole. Where the person kept the merge, a remote tag on another commit stops the close with the same sentence, and the daemon tags nothing.

**Departures from the frame.**

- A6 asks for a stand-in `gh` that answers the two heads apart. The stand-in of `daemon-release-close.test.ts` answers the release's pull request at its own head, and the case of A1 asserts that the runs and the comparison were read at that head. No case gives the default branch's head checks of its own. The real-path run read #1330's own head while `main`'s head was another commit.
- A5 lists `inspection` concluded `SUCCESS` among the conditions, and the build holds it (`closeMergeOwed`). A repository whose checks list no `inspection` therefore gets no merge from the close, and its sentence says so. The reader is the orchestrator, for a person who uses the close on a repository without Owlery's check.
- `frame/plan.md` *Alternatives considered* row 13, as the run on the real path above states.

**Runs.** Each ran in `apps/desktop` at `17692e0dc` unless named otherwise.

- `agentory/config.json` holds no `Fast checks` key, so that run was not taken.
- `pnpm run typecheck`, and `node scripts/documents-check.mjs` from the repository's top at `2ad0dd9fe`, which printed that the documents' leg passed.
- `node scripts/test-in-electron.mjs` over the 120 files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's paths at `ce1234950`: 119 passed. `test/daemon-pull-request.test.ts` failed one case on a wait of 30 s, under a run of eight daemon files at once in which two other files passed their budget. Alone at the same commit it passed its 29 cases, so it failed in one run of two. `OWLERY_BACKGROUND=1` over the 54 files of the layer `app`: 47 passed and 7 stayed skipped by their own variables.
- At `17692e0dc`, after the change of `closingIssues`, `tests-reading.mjs` printed 173 files for `release-close.ts` and its test. Of the 119 of the first four layers, 118 passed. `test/chain-pull-request.test.ts` failed one assertion of *keeps the pull request the stage stored while a read of the watch asked gh*, in a run where it took 82.5 s of the layer's 60 s. Alone at the same commit it passed its 24 cases, so it failed in one run of two, as it did in phase 1. `OWLERY_BACKGROUND=1` over the 54 files of the layer `app`: 47 passed and 7 stayed skipped by their own variables. `pnpm run typecheck` exited 0.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/release-close-github.test.ts test/daemon-release-close.test.ts`, the files of the layers `process`, `daemon` and `pty` the phase adds: 21 cases passed.
- No screenshot run: the phase changes no path the `screenshots` entry of `Check inputs` selects. `apps/desktop/src/daemon/main.ts` is not under `apps/desktop/src/main/`.

**Seen red.** The case *reads no keyword inside a code span or a fenced code block* holds `closingIssues`, which stood before the phase. It was shown red against the commit before the fix:

```
agentic red --from HEAD~1 --tests "node apps/desktop/scripts/test-in-electron.mjs test/release-close.test.ts" apps/desktop/src/daemon/release-close.ts
agentic red: red (exit 1 with the paths as ce1234950 holds them, exit 0 at HEAD 5c5665989; 0 of 1 paths did not stand at ce1234950, and 0 files of HEAD's were taken out; 1.5s)
```

The case *writes each title as a code span* holds `pullRequestBody`, which stood before the phase, and was shown red by the first mutant of the batch on `release-close.ts`, which takes `codeSpan` out of it. Every other new case holds a unit this phase adds, and the mutants below show each red.

**Mutation.** Each batch ran in `apps/desktop` with `--timeout 0`; the last line of each is the one it printed.

`codeSpan`, `pullRequestBody` and `closeMergeOwed` of `release-close.ts`: the code span in the body, the fence's length, the space beside a backtick, and each condition of the merge in its order, the base, the draft, a running check, a failed check, `inspection`, the settle at the head, the method, the base's tip and the runs.

```
agentic mutate apps/desktop/src/daemon/release-close.ts --cwd apps/desktop --timeout 0 --replace '${codeSpan(title)}' '${title}' --replace <11 more pairs> --tests "node scripts/test-in-electron.mjs test/release-close.test.ts --bail 1" --out <scratch>/mut-close
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (282.0s)
```

`outsideCode` and its call in `closingIssues`: eight mutants, of which four survived. They were the fence's length, a closing line with text after it, the opening line itself, and a code span of two backticks. The case *reads no keyword inside a code span* gained one assertion for each, and the four ran again, red.

```
agentic mutate apps/desktop/src/daemon/release-close.ts --cwd apps/desktop --timeout 0 --replace 'for (const match of outsideCode(description).matchAll(' 'for (const match of description.matchAll(' --replace <7 more pairs> --tests "node scripts/test-in-electron.mjs test/release-close.test.ts --bail 1" --out <scratch>/mut-code
agentic mutate: 8 mutants, 4 red, 4 SURVIVED, 0 with no verdict (7.1s)
agentic mutate apps/desktop/src/daemon/release-close.ts --cwd apps/desktop --timeout 0 --replace 'run.length >= fence.length && ' '' --replace <3 more pairs> --tests "node scripts/test-in-electron.mjs test/release-close.test.ts --bail 1" --out <scratch>/mut-code-b
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (3.8s)
```

`release-close-github.ts`: the paging, the order of the open and of the merged pull requests, a body read as null, a merge time that does not read, the repository, the release's pull request taken open first and merged by the highest number, an address of no pull request, and each step of `tagRelease` and `remoteTagCommit`: the remote's tag taken, the remote's and the clone's tag on another commit, the peeled commit of an annotated tag, the tag made only where none stands, the push, the fetch of the default branch, and the peeled commit read from the remote.

```
agentic mutate apps/desktop/src/daemon/release-close-github.ts --cwd apps/desktop --timeout 0 --replace '["--paginate", "--jq", PULLS_JQ]' '["--jq", PULLS_JQ]' --replace <19 more pairs> --tests "node scripts/test-in-electron.mjs test/release-close-github.test.ts --bail 1" --out <scratch>/mut-gh
agentic mutate: 20 mutants, 20 red, 0 SURVIVED, 0 with no verdict (32.7s)
```

`daemon-release-close.ts`: the read at the start, the read after a stored merge and the key of the merges, an archived work item, a work item's pull request, the pull request taken before one is opened, the move to `closing`, the stop at a closed pull request, the person's merge, the read of what a merge takes only once it is owed on every other condition, the wait for the turn, the refusal's sentence, the send of the lists, the timed read, the tag's stop, the remote's tag read for the person, the read of an open release, and a read the daemon's close cut. The tag's stop survived, and the case *stops after its merge where the remote holds the release's tag on another commit* was written, shown red after by the same mutant.

```
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --cwd apps/desktop --timeout 0 --replace <18 pairs> --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts --bail 1" --out <scratch>/mut-subject
agentic mutate: 18 mutants, 17 red, 1 SURVIVED, 0 with no verdict (398.1s)
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --cwd apps/desktop --timeout 0 --replace 'says = end.tagged ? null : end.says;' 'says = null;' --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts --bail 1" --out <scratch>/mut-subject-b
red: the cases failed against the mutation (exit 1) (43.5s)
```

**Seams broken.** The diff touches three seams: the call of `ReleaseCloseSubject.start` by `daemon.ts#Daemon.listen`, the call of `ReleaseCloseSubject.close` by `daemon.ts#Daemon.close`, and the call of `ReleaseCloseSubject.storeChanged` by `daemon-clients.ts#ClientsSubject.broadcastInbox`. The break of `start` was red by *opens the release's pull request once its work merged* of `test/daemon-release-close.test.ts`. The break of `close` was red by *ends the call of gh under way at the daemon's close*, a case written for this seam before its run. The break of `storeChanged` was red by *reads a release's close once the watch stores the merge*. The seam of the merge turns, shared with the watch and the press of "Merge" through `daemon-pull-request.ts#PullRequestSubject.mergeTurns`, is the eleventh mutant of the subject's batch, red by *merges into main only in its turn*.

```
agentic mutate apps/desktop/src/daemon/daemon.ts --cwd apps/desktop --timeout 0 --replace '        this.releaseClose.start();
' '' --replace 'this.releases.close(), this.releaseClose.close()]);' 'this.releases.close()]);' --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts --bail 1" --out <scratch>/mut-root
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (322.1s)
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --cwd apps/desktop --timeout 0 --replace '    this.releaseClose.storeChanged();
' '' --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts --bail 1" --out <scratch>/mut-clients
red: the cases failed against the mutation (exit 1) (42.2s)
```

**What phase 3 needs.** A release's `close.says` holds the sentences of `closeOwed`, `closeMergeOwed` and `closeSays`. A release that reads `closing` holds `close.pullRequest`, and one that reads `closed` holds `close.mergeCommit` and `close.tagged` true. The window still reads `closing` and `closed` as states a later build kept.
