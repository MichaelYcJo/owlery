# Base merge: 1797363381-others-writing-on-the-pull-request

## What this phase found

This pass merged the release branch into the work item's branch after #918 merged there, and repaired what the merge left. The merge is `5c31e8a8b`, a merge commit of `3feaa04a8` and `origin/release/v0.9.0` at `3ed0c3483` (#918), read with `git log`. The repair is `585765caf`. `git merge-base --is-ancestor 3ed0c3483 HEAD` exited 0. In this record `<scratch>` is this pass's scratch directory.

### The conflicts, and how each was resolved

`git merge origin/release/v0.9.0` stopped on the six files round 2 named. Each resolution keeps what both works do and say. Judged against `docs/architecture.md` *Overall layout* and the frame's C11 and C12.

- **`apps/desktop/src/daemon/daemon-pull-request.ts`.** The imports take this work's `comment-events` and `daemon-pull-request-comments` beside #918's `GhRead`. The docstring of `scheduleWatch` names both: the comments reads the turn's reads owe start at the turn's end, and each work item that owes a merge takes a turn of its base. The body of the turn merged without a conflict. It calls `this.comments.readOwed()` after `readOutputs`, and passes each read its merge turn.
- **`apps/desktop/src/daemon/github.ts`.** The file's opening comment names both works' reads of `gh`: #918's reads of a branch's rules, a head's runs and the base's tip, and this work's read of what other logins wrote. The imports take `comment-events` beside #918's `json-values` and `pull-request-checks`. `viewPullRequestUpdated` keeps its answer of `{ viewed, updatedAt }` and reads the checks as #918 reads them, with `checksOf(rollup, events)`. Its docstring takes #918's sentence on `pull-request-checks.ts`. `viewPullRequest` stays the one-line wrapper of this work.
- **`apps/desktop/test/chain-run.ts`.** The stand-in for `gh` keys #918's `rules`, `runs` and `compare` in the `api` line, and keeps this work's next line, which keys the comments read by its query's text.
- **`apps/desktop/test/daemon-merge-pull-request.test.ts`.** The imports take #918's `repoView` beside this work's `COMMENTS_CALL`.
- **`docs/architecture.md` and `docs/architecture.ko.md`.** The paragraph of *Code runs the order, the orchestrator judges* stands as #918 wrote it, with this work's two additions put back: the read of what other logins wrote among the calls of `gh`, and the sentences on the comment events after the failed checks' events. `git diff --word-diff origin/release/v0.9.0` of either file prints those two additions alone.

`apps/desktop/src/daemon/daemon.ts` holds 995 lines after the merge. This branch held 994 and the release branch 995. The merge adds no line of either work to it, so no wiring was moved out.

### What the merge broke, and the repair

The run of the files that read the merged paths (`### Runs` below) failed in one case of #918's `apps/desktop/test/watch-merge.test.ts`: "merges with a squash where the base's rules allow it alone …" (A1). The case lists the calls of `gh` made in the first work item's worktree after its merge, and expects `pr merge` and `pr view` alone at the end. The run listed a third call, this work's comments read. The watch owes one after each first read of a pull request (C11) and starts it at its turn's end (C12). So it comes after the merge's calls, and the case lists it wherever the stand-in notes it before the case reads the list. The file's own stand-in for `gh` answered that read with the read of the draft releases' answer, so the read also failed and was logged.

`585765caf` has the file's stand-in answer the comments read that nothing was written (`chain-run.ts#NO_WRITING`) and note it nowhere, as `chain-run.ts`'s stand-in leaves the comments reads out of its `calls()`. The repair changes no assertion of the file. The case was seen red in the run of the merge commit, `node scripts/test-in-electron.mjs $(cat <scratch>/unit-files.txt)` in `apps/desktop`, which printed:

```
node scripts/test-in-electron.mjs $(cat <scratch>/unit-files.txt)
      Tests  1 failed | 1690 passed (1691)
```

Its failing line was the comparison at `watch-merge.test.ts:190`, with the comments read's `api graphql … reviewThreads …` as the one extra call. After the repair the file passed three runs and one slowed run (`### Runs`).

### #918's stores of the pull request, read against round 1's finding 1

Round 1's finding 1 was a press of "Merge" that stored a copy of the pull request read before an `await`, which undid the comment events a comments read, a set aside or a hand stored meanwhile. Round 2's `## Not judged` asked that each store #918 adds be read against that class. The list was made by the command `git grep -n -E "setWorkItem\(.*pullRequest" HEAD -- apps/desktop/src/daemon`, at the merge and at `3feaa04a8`, which prints the same stores at both. `git diff a8777687a origin/release/v0.9.0 -- apps/desktop/src` holds no line that adds a `setWorkItem` or a store of `pullRequest`. So #918 adds no write of the stored pull request. It adds awaits inside three writers that stood before it, and each was read:

- **The press, `daemon-merge-pull-request.ts#MergePullRequestSubject.press`.** #918 adds `readMergeMethod` and a wait for the base's turn (`turn.ready`) between the press's read and its merge. Both of the press's stores go through `MergePullRequestSubject.store`, which takes the comment events the store holds at the write (`daemon-merge-pull-request.ts:254-258`). So a set aside that lands during either new wait stands. The case "keeps the person's set aside that lands while the press asks gh …" holds the store after the merge, and `daemon-merge-pull-request.test.ts` passed five runs alone and one slowed run.
- **The watch's read, `daemon-pull-request.ts#PullRequestSubject.readPullRequest`.** #918's `mergeRead` now waits for the base's turn and reads the rules, the runs and the base's tip before the merge. `mergeRead` stores nothing and gives a pull request. The one store, `daemon-pull-request.ts:464`, reads the stored pull request after every await (`:459`) and writes the read with the comment events stored then (`:463`, C11). The case that holds that carry is "stores a read of the watch whose call of gh spans a set aside" (`daemon-pull-request-comments.test.ts:214`).
- **The look's adoption, `daemon-pull-request.ts#PullRequestSubject.adopt`.** #918's `mergeRead` stands in it as it does in the watch's read. The store at `:660` writes the pull request the look found, read from GitHub, and no copy of a stored one.

No path needed a change, so this pass adds no case for one.

One write outside #918's class was found in that read, and this pass leaves it unchanged. `adopt` stores the pull request it found with no comment events. The look adopts a pull request where the work item stores none or a closed one (`pull-request-find.ts#lookedFor`). Where the person reopens on GitHub the closed pull request the work item stores, the look finds it at the same address, and the store drops that pull request's comment events and their set asides. The comments read owed at the adoption reads the events again, with no set aside. The stage carries the events of the same address (`comment-events.ts#commentsCarried`, `daemon-pull-request.ts:278`), and `adopt` does not. This is not the merge's, no run reached it, and it is named in the hand-back for the orchestrator.

### Seams the merge touches, broken

Each seam the resolutions join was broken with `agentic mutate`, each call from the worktree's top with `--cwd apps/desktop`. Where a quoted `--replace` text holds `\n`, the call's text held a line end there. The first two calls each broke two seams. In `github.ts#viewPullRequestUpdated`, the `updatedAt` was given as null, and the checks were read with no run events. The first broke "reads the comments again where the view's updatedAt moved …" and others of `daemon-pull-request-comments.test.ts`. The second broke "reads the newest run of each check GitHub lists …" and "reads the events of the head's workflow runs …" of `pull-request.test.ts`.

```
agentic mutate apps/desktop/src/daemon/github.ts --replace 'return { viewed, updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : null };' 'return { viewed, updatedAt: null };' (1 more pair) --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts test/pull-request.test.ts" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-github
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (120.9s)
```

In `daemon-pull-request.ts#PullRequestSubject.scheduleWatch`, the turn's call of `this.comments.readOwed()` was taken out, and each read was given no merge turn. The first broke seven cases of `daemon-pull-request-comments.test.ts`, "stores a read of the watch whose call of gh spans a set aside" among them. The second broke nine cases of `watch-merge.test.ts`, "asks the merge of the work item made first first …" among them.

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace '        this.readOutputs();\n        this.comments.readOwed();' '        this.readOutputs();' (1 more pair) --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts test/watch-merge.test.ts" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-watch
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (790.4s)
```

In `apps/desktop/test/chain-run.ts`'s stand-in, the line that keys the comments read was taken out. That broke eleven cases of `daemon-pull-request-comments.test.ts`, "reads at most 4 pull requests' comments at once …" among them.

```
agentic mutate apps/desktop/test/chain-run.ts --replace '      `if [ "$1 $2" = "api graphql" ]; then case "$*" in *reviewThreads*) k=${COMMENTS_CALL} ;; esac; fi`,\n' '' --tests "node scripts/test-in-electron.mjs test/daemon-pull-request-comments.test.ts" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-standin-comments
red: the cases failed against the mutation (exit 1) (193.9s)
```

In the same stand-in, #918's key `compare` was taken out. That broke four cases of `chain-pull-request.test.ts`, "keeps on the pull request the hold of a merge GitHub refused …" among them.

```
agentic mutate apps/desktop/test/chain-run.ts --replace ' */compare/*) k=compare ;;' '' --tests "node scripts/test-in-electron.mjs test/chain-pull-request.test.ts -t scenario" --cwd apps/desktop --timeout 600 --out <scratch>/mutants-standin-compare
red: the cases failed against the mutation (exit 1) (194.2s)
```

### Runs

The paths the merge changed are the 141 that `git diff --name-only 3feaa04a8 5c31e8a8b` prints, and `node apps/desktop/scripts/tests-reading.mjs` names 528 test files for them. Most of those paths changed on one side alone, so the merge's result there is the side's own. The run was therefore given the paths that both sides changed since their merge base `a8777687a`, where the merge's result is new. They are `daemon-merge-pull-request.ts`, `daemon-pull-request.ts`, `daemon.ts`, `github.ts`, `renderer/index.html`, `protocol-github.ts` and `protocol.ts` under `apps/desktop/src`, `chain-pull-request.test.ts`, `chain-run.ts`, `daemon-merge-pull-request.test.ts` and `screenshots-views.ts` under `apps/desktop/test`, and `architecture`, `design`, `iadd` and `product` under `docs`, each in both editions. The listing named 218 test files for them, 163 of the layers `logic`, `process`, `daemon` and `pty` and 55 of the layer `app`. Each command ran in `apps/desktop`.

| Command | At | Last line, or what it printed |
|---|---|---|
| `pnpm install --frozen-lockfile`, from the worktree's top, under the install lock | `5c31e8a8b` | `Done in 1.2s using pnpm v10.33.0` |
| `pnpm run typecheck` | `5c31e8a8b`, and again at `585765caf` | exit 0 at each |
| `node scripts/test-in-electron.mjs $(cat <scratch>/unit-files.txt)`, the 163 files | `5c31e8a8b` | `Tests  1 failed \| 1690 passed (1691)`, the case of A1 above |
| `OWLERY_BACKGROUND=1 pnpm run test:app`, the 55 files | `585765caf` | `Test Files  48 passed \| 7 skipped (55)`, `Tests  358 passed \| 13 skipped (371)` |
| `node scripts/test-in-electron.mjs test/watch-merge.test.ts`, three times | `585765caf` | `Tests  9 passed (9)` at each |
| `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts`, the other files the listing names for `watch-merge.test.ts` | `585765caf` | `Tests  24 passed (24)` |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts` | `585765caf` | `Tests  9 passed (9)` |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/chain-pull-request.test.ts` | `585765caf` | `Tests  41 passed (41)` |
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts`, the one built-app file whose cases the merge changed | `585765caf` | `Tests  12 passed (12)` |
| `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts`, alone, five times, for scenario 8 (#1335) | `585765caf` | `Tests  16 passed (16)` at each |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, from the worktree's top | `585765caf` | named `index.html` (1908 lines), `renderer.ts` (890), `chain-pull-request.test.ts` (836) and `screenshots-views.ts` (862) |

The five runs of `daemon-merge-pull-request.test.ts` ran with no other run of this pass beside them. #1335 names the flake of scenario 8 under the machine's load, so these runs show nothing of that load.

The 163 files were not run again after `585765caf`. That commit changes `watch-merge.test.ts` alone, and the listing for it names `watch-merge.test.ts`, `citations.test.ts` and `file-sizes.test.ts`, each run after it.

The notice names the four files that round 2 judged, and no longer names `github.ts`, which the merge leaves at 785 lines. The merge changed `index.html` and `chain-pull-request.test.ts` only by #918's own lines. It did not change `renderer.ts` or `screenshots-views.ts` beyond what round 2 read.

The screenshot run was not taken. The merge's diff touches paths of the `screenshots` entry of `Check inputs`: `apps/desktop/src/renderer/index.html`, by #1332's rules of the Machine dialog's `.worktrees-left` list, and `apps/desktop/src/shared/`. It is a row of `gaps.md` `## Not verified`.
