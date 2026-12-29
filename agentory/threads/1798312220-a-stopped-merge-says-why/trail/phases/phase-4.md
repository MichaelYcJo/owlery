# Phase 4: 1798312220-a-stopped-merge-says-why

## What this phase found

### Departures from the frame, and gaps filled

- **The mark `heldForPerson` of a release's close stood before this phase.** #2017 stores it wherever only a person's act ends the wait, and the frame's H3 did not know it. It is wider than the stops: work still to merge, a pull request open into the branch and the person's word on the number carry it and are no stop. H3 now says where the two meet, and no judgment gives a stop without the mark.
- **A stop is a value of the answer, and no sentence is read for it.** `apps/desktop/src/daemon/release-close-stops.ts#CloseWait` holds the sentence, who ends the wait and the stop as `{ is, at }`. Every step of the close gives one. Judged against H3 and the overlap with #2065.
- **A stop `held` of the settle's own pull request stands at the tip.** The frame gave a pull request's head for `held`. A read that finds the settle's pull request closed in GitHub's list names no head, so the head would make one stop into two. The settle's branch is the tip's own, so the tip tells them apart as well. H3 says so.
- **An inspection that is listed and did not pass is `check` at the first read, and one that is not listed is `check` at the second.** The rule is the one of the row `check` of H1, by the same units, `merge-holds.ts#UnlistedChecks` and `Approvals`, with a count of the close's own. Until then the wait carries `heldForPerson` as #2017 gave it.
- **What git could not tell of the default branch's commits is `held`, and what it failed to read is a failed read.** Two histories with no commit in common, more than one newest shared commit and a shallow clone wait for the person. A tip that GitHub does not name, a fetched tip that differs from it and a git that failed do not. The row `held` of H3 says the first.
- **A version file that git failed to read is a failed read and no stop `settle`.** `VersionOwed` of `apps/desktop/src/daemon/version-files.ts` says which of the two it is. The release's number takes no part in it.
- **What a failed read does to a stop that stands.** S13 and the row `unread` ask that it keeps its place, and S14 that it goes once its reason has. So a read that failed takes it away only by what it had learnt: that the close is owed, that the pull request is at another head, that a merge was owed on every condition, or that the pull request merged (`release-close-stops.ts#stopOver`). The hour's stop then takes the place that is free.
- **The hour ends too where the close waits for work again.** S22 has `unread` only while every work item that is not archived reads merged. A work item added in that hour therefore ends the count and the stop. A release whose pull request merged waits for no work.
- **A read of the merge queue that failed neither counts nor clears for a close,** as H7 says for a work item. Nor does it take the hour's stop away.
- **A closed release reads no stop from the store.** An earlier build that closes the release leaves the field in the file.

### What the next phase needs

- `apps/desktop/src/shared/release-stops.ts#RELEASE_STOPS` holds the words of each kind. The notification reads them from there.
- A stop is another where `is` or `at` differs. A close can go from `unread` to another stop and back. The hour's `at` is a time, so a second hour is another stop.
- While a read finds the release's pull request merged, one list can carry the merge commit beside the stop of the read before, until that read ends.
- #2065's stop of a signature the settle's commit lacks is `closeWait(says, "settle", tip)`. One of the tag's is a kind of its own, with a row in `RELEASE_STOPS` and in H3, and `stopOver` then has to keep it over a merge, as it keeps `tag`.

### Where the work meets #2065

The phase changed what three functions return and nothing of how they sign or commit: `apps/desktop/src/daemon/release-close-github.ts#tagRelease`, `apps/desktop/src/daemon/release-settle.ts#settleStep` with `settleMergeOwed`, and `startSettle` with `openSettle`, `judgeSettle` and `mergeSettle` of `apps/desktop/src/daemon/daemon-release-settle.ts`. A step of either that throws counts as a read that failed.

### The files run

The search below finds the cases that name a changed unit. The phase adds no read of git, so no case that counts git's processes was looked for. The search leaves out the files that name the field `heldForPerson` alone, which a work item's pull request carries too.

```
git grep -lE 'base-adds-nothing|daemon-release-close|daemon-release-settle|release-close|release-merge|release-number|release-settle|daemon/releases"|version-files|protocol-release|release-stops|ReleaseClose|delegatedMerge|closeMergeOwed|closeOwed|settleStep|settleMergeOwed|tagRelease|baseChangeSays|versionAt|settling\(' -- apps/desktop/test
```

Its test files ran but for `apps/desktop/test/screenshots.test.ts`, with `citations`, `file-sizes` and `layers` beside them, at `2b97032c3`. No source changed after that. The second run took the files that share the changed stand-in, at `f5a8f9879`, after a flag was added to it. Two cases of the first and one of the second run a real session and are skipped where no such run is asked for: `role-session-settle.test.ts` and `role-session-release-number.test.ts`. `tests-reading.mjs` names 483 files for the changed paths, since every daemon case loads the close, and the broad run takes those.

```
node scripts/test-in-electron.mjs <53 files: 21 of the layer logic, 15 process, 11 daemon, 6 app>
      Tests  935 passed | 2 skipped (937)
node scripts/test-in-electron.mjs <the files that name release-settle-world, daemon-release-close, citations, file-sizes, layers>
      Tests  199 passed | 1 skipped (200)
```

The run on the real path is the first two cases of `apps/desktop/test/daemon-release-close-stops.test.ts`: a daemon closes a release over a real clone and a bare remote, stops as `settle` at a tip whose version does not read as older, and as `tag` where the remote holds the tag on another commit, and goes on once each is mended. GitHub's side is a stand-in for `gh` there.

The new daemon cases and those of `daemon-release-close.test.ts` passed with each list of pull requests answered two seconds late, which is once or twice in every read of the close.

### The cases shown able to fail

Each was broken one place at a time in a clone of the branch, by `agentic mutate`, `R` being `node apps/desktop/scripts/test-in-electron.mjs --bail 1`:

```
agentic mutate apps/desktop/src/shared/release-stops.ts --tests "R test/release-close-stops.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
agentic mutate apps/desktop/src/daemon/release-close-stops.ts --tests "R test/release-close-stops.test.ts" <9 --replace pairs>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (9.0s)
agentic mutate apps/desktop/src/daemon/releases.ts --tests "R test/releases.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.7s)
agentic mutate apps/desktop/src/daemon/release-close.ts --tests "R test/release-close.test.ts" <17 --replace pairs>
agentic mutate: 17 mutants, 17 red, 0 SURVIVED, 0 with no verdict (23.0s)
agentic mutate apps/desktop/src/daemon/release-settle.ts --tests "R test/release-settle.test.ts" <15 --replace pairs>
agentic mutate: 15 mutants, 15 red, 0 SURVIVED, 0 with no verdict (18.5s)
agentic mutate apps/desktop/src/daemon/release-close-github.ts --tests "R test/release-close-github.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (258.2s)
agentic mutate apps/desktop/src/daemon/version-files-git.ts --tests "R test/version-files-git.test.ts" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (23.1s)
agentic mutate apps/desktop/src/daemon/version-files.ts --tests "R test/version-files-git.test.ts" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (9.2s)
agentic mutate apps/desktop/src/daemon/base-adds-nothing.ts --tests "R test/base-adds-nothing.test.ts" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (25.7s)
agentic mutate apps/desktop/src/daemon/release-merge.ts --tests "R test/release-merge.test.ts" <8 --replace pairs>
agentic mutate: 8 mutants, 7 red, 0 SURVIVED, 1 with no verdict (2085.3s)
agentic mutate apps/desktop/src/daemon/release-merge.ts --tests "R test/release-merge.test.ts" <the one that waited for the machine past its limit>
red: the cases failed against the mutation (exit 1) (6.8s)
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --tests "R test/daemon-release-close-stops.test.ts" <10 --replace pairs>
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (1091.9s)
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --tests "R test/daemon-release-close-stops.test.ts" <the survivor>
red: the cases failed against the mutation (exit 1) (1900.4s)
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --tests "R test/daemon-release-close-stops.test.ts" <1 --replace pair, a queue that does not read>
red: the cases failed against the mutation (exit 1) (222.5s)
agentic mutate apps/desktop/src/daemon/daemon-release-settle.ts --tests "R test/daemon-release-close-stops.test.ts" <3 --replace pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (2486.0s)
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --tests "R test/daemon-release-close.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (152.2s)
```

The survivor was the end of the count at a read that came through. Its case took any later time for the second hour, and now asks for one after that read.

No case of this phase asks for the stop at four places of `apps/desktop/src/daemon/daemon-release-settle.ts`: a branch of the settle's name at another commit, a settler's judgment that ended with no answer and a version file that refuses at the judgment's commit (`settle`), and the read that opens a pull request a settler wrote into (`held`), whose next read a case of `release-settle.test.ts` holds. They were read in the code.

Cases that drive another program:

- `apps/desktop/test/daemon-release-close-stops.test.ts`, each of its cases: each read of the lists stands on what the daemon's read of the close found, shown reached by `close`, which polls the newest lists within the suite's own bound; each count of further reads by `readsMore`, one read a wait; the `git push` and `git tag` of a case end before the next line; the merge commit a person makes on the remote stands before `merged-92` says so, and the wait is for that commit in the lists
- `apps/desktop/test/daemon-release-close.test.ts` "leaves a check inspection GitHub does not list": each stop and sentence stands on a read of the close, shown reached by `release`, which polls the lists; the flags `unlisted-80` and `runs` are files the next call of `gh` reads
- `apps/desktop/test/daemon-release-close.test.ts` "stops after its merge where the remote holds the release's tag" and "holds the merge where the reviews do not read": only the close expected at the end of a wait that stood
- `apps/desktop/test/release-merge.test.ts`, the cases of `delegatedMerge`: each reads what the call returned, once it returned
- `apps/desktop/test/base-adds-nothing.test.ts`, `apps/desktop/test/release-close-github.test.ts` and `apps/desktop/test/version-files-git.test.ts`: each reads what a function returned, once its git ended
- `apps/desktop/test/release-settle-world.ts`: the stand-in for `gh` gained the flag `closes-<number>`, and holds no wait
- none in `apps/desktop/test/release-close-stops.test.ts`, `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/release-settle.test.ts`, `apps/desktop/test/releases.test.ts`: values alone
