# Phase 3: 1797695879-the-settle-starts-when-a-release-s-work-has-merged

## What this phase found

**The frame holds for this phase, with one departure below.** I read `frame/design.md` *Scope* items 3, 6, 7 and 8, A2, A4, A5, A7 and A9 to A16, and the operations of `## Rule changes` on `docs/architecture.md`, `docs/aicd.md`, `docs/roadmap.md` and their Korean editions, against the tree at `cc097c672`. Each file, unit and sentence the frame names for this phase stands as G1 to G3 and G15 state it, and each `from` of the operations stood once in its section. `frame/plan.md` *Judgments of the run* holds no correction row.

**A departure from A14.** A14 counts a fetch among the calls whose failure says that the settle did not start. The fetch of the release's tip is the close's own: `daemon-release-close.ts#ReleaseCloseSubject.openClose` makes it, with the close's list of the pull requests into the branch, before the settle is read. Row 7 of `frame/plan.md` *Alternatives considered* has the settle add no fetch of its own. So a failure of that fetch, or of that list, keeps the close's sentence, "Owlery could not read the close of release <version>, and reads it again: <words>", and the next read tries again. Each call the settle makes itself keeps the settle's sentence, "Owlery could not start the settle of release <version>, and tries again at the next read: <words>": the find of its pull request, the read of the removal, the push and the opening. The reader of this departure is the round.

**What phase 2 exported, as this phase took it (row 26, left to the build).** The steps call `settle-removal.ts#readRemoval` with `{ name: release.branch, of: "release" }`, `release-settle.ts#settleBranch`, `#settleTitle` and `#settleBody`, and `release-settle-github.ts#findSettlePullRequest`, `#pushSettle` and `#openSettlePullRequest`. Phase 2's record says that `pushSettle` makes and pushes a commit even where `removes` is empty. `daemon-release-settle.ts#startSettle` calls it only where `release-settle.ts#settleStep` answers `start`, and that step answers `nothing` where the removal removes no directory. The body is not cut at `github.ts#BODY_LIMIT`, as phase 2 left it, since no row of the frame asks for a cut.

**Row 28, left to the build: the settle's pull request is told among the open ones by a call of its own.** Where `release-settle.ts#settleRead` holds, each read of the close calls `findSettlePullRequest` with the settle's branch of the tip and the release's branch, and `settleStep` takes the open one it finds out of the pull requests open into the branch. I did not add the head branch to `release-close-github.ts#PULLS_JQ`. The finder already leaves out a fork's pull request of the same name, and the close's list and its cases stay as they stood. The call is made only while each work item of the release has merged and the tip does not read settled. At the close's interval of two minutes that is 30 requests an hour, under row 19's bound of the person's 5,000. The reader of this row is the proofer.

**Decisions taken while writing the code.** Each was judged against `frame/design.md` *Scope* items 3, 6 and 7 and `frame/plan.md` *Alternatives considered* rows 7, 10 and 19.

- The settle is read in `openClose` at the point where the close has read the release's work, its open pull requests and its tip, as row 7 states. A release that reads `closing` reaches that point only in `merge`'s read before Owlery's merge. Where the person kept the release's merge, the close reads no work and no tip of a `closing` release, so no settle starts there. That is the place row 7 chose, and *Scope* item 3 names no other read.
- The settle's find and its read of the removal run together, at each read where `settleRead` holds. The removal is read from git's objects in the repository's folder, which starts git and asks no request of GitHub, so reading it before the find answers would save no request.
- `settleStep` takes the first of these that holds. Another pull request is open into the branch: nothing, so the close names each open one (A5, A13). The tip's own settle pull request is open: it waits (A4, A9). The removal removes nothing: nothing (A7). The pull request was closed without a merge: it stopped (A11). It merged: nothing, since its merge moved the tip and the next read fetches the new one. Otherwise: start. The order puts an open pull request ahead of the removal, so a settle's pull request that a person reopened is named as waiting.
- The setting is read from the store once at each read's start (`daemon-release-close.ts#Reach.settles`). A setting turned off while the settle's pull request is open takes effect at the next read, which then names that pull request among those open into the branch (A16).
- The sentences stand in `release-settle.ts#settleSays`. The one of a settle that waits names the pull request by its number and says that Owlery opened it to settle the release and that it waits for the person's merge into the release's branch (A4). The work that builds part 2 of `frame/design.md` *The parts of the issue* rewrites it, beside the sentence under the box of phase 1.
- `startSettle` catches every error of its calls, the end of a call at the daemon's close among them. `ReleaseCloseSubject.keep` keeps nothing after the daemon's close, so that sentence is never kept.
- The daemon's cases stand in `apps/desktop/test/daemon-release-settle.test.ts`, which the frame's `check:` line names. They start from one world built once in the file, a repository with a bare remote and a worktree, and each case takes a copy, as `docs/testing.md` *One world per file* states. The stand-in for `gh` is the file's own, as `daemon-release-close.test.ts`'s is that file's. It opens a pull request into the list of those open into its base, so the next read lists it as GitHub would.

**Row 30, left to the build.** The head comment of `apps/desktop/src/daemon/settle.ts` said only that a person starts the removal, which G15 found, and now names the daemon's start too. The head comment of `daemon-release-close.ts` and the docstring of its `openClose` now name the settle's start in the close's read. The search was `git grep -n -i 'runs no settle\|settle run by hand\|starts no settle\|a person starts\|no settle of owlery\|손으로 돌리든\|close itself\|settle.*by hand\|settles by hand\|only a person\|person settles' -- apps/desktop/src apps/desktop/role-bundle docs README.md README.ko.md scripts`, and it is a sample. Of what it printed, only the two sentences the operations of `## Rule changes` change and the comment of `settle.ts` said who starts a settle. `docs/architecture.md` *Records are committed to the repository*, the rule that opens "A person settles a repository's records from the window", states the window's settle and holds as it stands. The rows of `docs/roadmap.md` and `docs/roadmap.ko.md` for release 0.11.0 state what that release shipped. The reader of this row is the proofer.

**Row 31, left to the build.** No file passed the guide of 800 lines or the limit of 1000. `apps/desktop/src/daemon/daemon-release-close.ts` grew from 346 to 365 lines, and the new `apps/desktop/test/daemon-release-settle.test.ts` holds 355.

**The closing memo.** Phases 1 and 2 closed without `gaps.md`, which the first phase writes from its template. This phase writes it, in the form `templates/records/sdd-gaps.md` of the plugin gives, with the one row the frame leaves to a person (`frame/questions.md` Q1).

**The runs.** The phase's paths are the twelve paths `git diff --name-only cc097c672 8142c1333` printed. `node apps/desktop/scripts/tests-reading.mjs <those paths>` printed 205 test files: 12 of the layer `logic`, 14 of `process`, 80 of `daemon`, 34 of `pty` and 65 of `app`. `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts` were among them. Each run below was made in `apps/desktop` at `8142c1333`. `<scratch>` is my scratch directory of this phase.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <scratch>/files.txt)
      Tests  1907 passed | 13 skipped (1920)
```

The run printed `Test Files  198 passed | 7 skipped (205)`. The skipped files are built-app files that start the app only where a variable of their own is set, `test/screenshots.test.ts` and `test/launch.test.ts` among them.

The file whose cases the phase added in the layer `daemon` ran slowed once.

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts
      Tests  6 passed (6)
```

```
pnpm run typecheck
> tsc --noEmit
```

The typecheck exited 0. `agentory/config.json` declares no `Fast checks` key, so no run of it was made. The phase changes no path that the `screenshots` entry of `Check inputs` selects.

**The run of the issue's second *Done when* item.** The phase's *Verified by* cell holds the item by the cases of A4 and A12, whose daemon runs on a repository with a bare remote of real git and the stand-in for `gh`, through to the release's pull request. That is the case "pushes the settle's branch and opens its pull request once the release's work merged" of `daemon-release-settle.test.ts`, which passed in both runs above. The run on GitHub is the person's, as `frame/questions.md` Q1 leaves it, and stands as a row of `gaps.md`.

**Seen red: the issue's third *Done when* item.** The case of A9 is "pushes the settle's branch and opens its pull request once the release's work merged, opens no second one at later reads, after a restart or with its releases lost …" of `daemon-release-settle.test.ts`. It was seen red under three breaks of `daemon-release-settle.ts#startSettle` and `release-settle.ts#settleStep` (the find of the settle's pull request taken out, a `say` read as `start`, and the opening's sentence dropped, below). Under the first two it failed at its line `expect(first.latest()?.close?.says).toBe(waits)`, after three further reads, with `expected 'Waits for the pull requests open into…' to be 'Owlery opened the pull request #91 to…'`. Under the third it failed at `expect(first.said()).toEqual([waits])`, which received the close's "Waits for the settle of the release" before the settle's sentence. The case of A2 is "starts no settle with the repository's setting off, and the release says what the close says (A2)". It was seen red under the break that reads the setting on whatever the store holds (`daemon-release-close.ts`, `settles: true`). It failed at `expect(waits.close?.says).toBe(WAITS_FOR_SETTLE)` with `expected 'Owlery opened the pull request #91 to…' to be 'Waits for the settle of the release: …'`.

**Seen red, the mutation claims.** Every new case holds a unit the change adds, so each was shown red with `agentic mutate`, by breaking the unit it names. Each call stood in a script of my scratch directory, run as `sh <scratch>/mut-<name>.sh <scratch>/mut-<name>`, in `apps/desktop`. Each block gives the call its script held, and the last line it printed.

The decisions, `release-settle.ts#settleRead`, `#settleStep` and `#settleSays`, ran at `7c77a7a73`, whose `release-settle.ts` and `release-settle.test.ts` `8142c1333` holds unchanged. The mutants counted archived work, let no work through, dropped the merge and the tip's directories, took the tip's own pull request into the open ones, dropped each step of `settleStep`, and changed the words of a failed call and of a branch that holds another commit. The cases of `release-settle.test.ts` failed under each.

```
agentic mutate src/daemon/release-settle.ts --replace 'const live = workItems.filter((item) => !item.archived);' 'const live = workItems;' --replace 'return live.length > 0 && live.every(' 'return live.every(' --replace 'live.every((item) => item.pullRequest?.state === "merged") && unsettled' 'unsettled' --replace ' && unsettled.length > 0;' ';' --replace 'const settling = found?.state === "open" ? found.number : null;' 'const settling = null;' --replace 'if (openPullRequests.some(({ number }) => number !== settling)) return { does: "nothing" };' '' --replace 'if (found?.state === "open") return { does: "say", says: settleSays.waits(found.number, branch) };' '' --replace 'if (removes.length === 0) return { does: "nothing" };' '' --replace 'if (found?.state === "closed") return' 'if (false) return' --replace 'if (found?.state === "merged") return { does: "nothing" };' '' --replace '${words.replace(/\.+$/u, "")}.' '${words}.' --replace 'at ${commit.slice(0, 7)}, which' 'at ${commit}, which' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle.test.ts" --out <scratch>/mut-settle
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (15.6s)
```

The steps, `daemon-release-settle.ts#startSettle`, ran at `ac8572d2d`. The mutants dropped the read of `settleRead`, the find, the release's branch as the branch whose own work is kept, the open pull requests, the directories removed, the step that does nothing, the step that says, the stop at another commit, the directories the push removes, the kept directories of the body, the opening's sentence and the catch of a failed call. The cases of `daemon-release-settle.test.ts` failed under 11 of them.

```
agentic mutate src/daemon/daemon-release-settle.ts --replace 'if (!settleRead(facts)) return null;' '' --replace 'findSettlePullRequest(reach.cli, branch, release.branch), readRemoval' 'Promise.resolve(null), readRemoval' --replace '{ name: release.branch, of: "release" }' 'null' --replace 'openPullRequests: facts.openPullRequests, found' 'openPullRequests: [], found' --replace 'found, removes: removal.removes });' 'found, removes: ["x"] });' --replace 'if (step.does === "nothing") return null;' '' --replace 'if (step.does === "say") return step.says;' '' --replace 'if (pushed.stands === "other") return settleSays.other(branch, release.remote, pushed.commit, facts.tip);' '' --replace 'tip: facts.tip, removes: removal.removes });' 'tip: facts.tip, removes: [] });' --replace 'settleBody(release, removal.removes, removal.keeps)' 'settleBody(release, removal.removes, [])' --replace 'return settleSays.waits(opened.number, release.branch);' 'return null;' --replace 'return settleSays.failed(release.version, error instanceof Error ? error.message : String(error));' 'throw error;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts --bail 1" --timeout 400 --out <scratch>/mut-start
agentic mutate: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (186.2s)
```

The mutant that survived returned no sentence after the opening. The read that opened the pull request then kept the close's sentence, "Waits for the settle of the release", and the next read found the pull request open and kept the settle's sentence, so the case's wait for that sentence passed one read late. The case of A9 now asserts that no sentence but the settle's came (`8142c1333`), and it failed on that mutant at `8142c1333`, at the line named above.

```
agentic mutate src/daemon/daemon-release-settle.ts --replace 'return settleSays.waits(opened.number, release.branch);' 'return null;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts -t 'pushes the settle'" --out <scratch>/mut-waits
red: the cases failed against the mutation (exit 1) (7.2s)
```

**Seams broken.** The change touches one seam, the close's call of the settle in `daemon-release-close.ts#ReleaseCloseSubject.openClose`, with the setting it reads in `#read`. Its breaks read the setting on, read it off, skip the call, hand the settle no unsettled directory, drop the sentence it keeps, and drop the return after it, so the close's own sentence follows. The cases of `daemon-release-settle.test.ts` failed under each, run at `8142c1333`. No break survived, so no case was kept or written for one. The cases of `daemon-release-close.test.ts` passed at `8142c1333` in the run of the 205 files above, so the close with the setting off holds what it held.

```
agentic mutate src/daemon/daemon-release-close.ts --replace 'settles: repository.settlesReleases === true };' 'settles: true };' --replace 'settles: repository.settlesReleases === true };' 'settles: false };' --replace '    if (settles) {' '    if (false) {' --replace '<the call of startSettle>' '<the same call with unsettled: []>' --replace '<the keep of the sentence and the return>' '<the return alone>' --replace '<the keep of the sentence and the return>' '<the keep alone>' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts --bail 1" --timeout 400 --out <scratch>/mut-close
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (144.5s)
```

In that block each pair in angle brackets stands for the lines the script held as typed.
