# Phase 2: 1798318088-the-background-work-stays-while-a-check-runs

## What this phase found

**What each wait stands on.** `apps/desktop/src/daemon/stay.ts#Wait` gains two kinds.

- `merge`, with `workItemId`, is said by `apps/desktop/src/daemon/watch-waits.ts#WatchWaits.waits`. A read of the watch tells it how the merge was judged (`judged`): whether the routing at the head and the person's choice give Owlery the merge into the pull request's base, with the inspection cleared at the head and no review that requests changes. The rest of H1's row is read from the store each time the waits are asked: the choice, the chain, the check that failed, `personHold` and the release that holds the base. So a press that changes one of these ends the wait with no read of GitHub.
- `release`, with `releaseId`, is said by `apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.stays`. The name `waits` is taken there, by the method that keeps what holds a close.
- Who ends a release's hold on a base is `ReleaseCloseSubject.holdEnds`: `none`, `goes` or `stops`. The watch's wait for a held merge asks it, so the merge and its release never answer that question differently. The merge itself and the wait find the holding release by one function, `apps/desktop/src/daemon/release-hold.ts#holdingRelease`.

**The frame against the tree of 2026-12-30.** `personHold`, `changesHold`, `releaseHold` and the mark `stops` stand as the row `merge` and the row `release` of H1 read them. `personHold` holds `reversal` since #2171, which ends the wait as every other value of the person's does. Two things had moved:

- H1 has a release wait only where all its work reads merged in the store. A closing release now leaves out the work whose merge its own hold keeps back (`release-hold.ts#heldBack`). By the row's letter, a release that holds a delegated merge back would keep no daemon, and that merge would then keep none either, since its release would be no wait. So the work that `heldBack` leaves out is left out of the wait too, as `waitsForWork` already does for the hour of failed reads. Judged against S6 and the row `merge`, which both ask the daemon to stay there.
- The store leaves out by the stored choice alone, and the close asks the routing at the branch's head as well (`release-left-out.ts#mayLeaveOut`). A work item whose routing keeps its merge with the person is waited for by the close, and the store would not say so. The close's read keeps that answer (`unmerged`), and S7 holds there by a case.

**Choices.**

- The hold `unread`, which #2016 stores once a merge could not be read for an hour, does not end a `merge` wait, though it is a value of `personHold`. It is stored by a read that judged nothing, and S5 has the wait stand as the last read that judged it left it. For a release, the stop `unread` ends the wait, as H1's row says of every stop. The person is told of both.
- `heldForPerson` without `personHold` does not end a `merge` wait. The watch sets it for the first minutes of a check GitHub does not list yet, where a wait that ended would lose the merge. C4 of `frame/plan.md` gives such a hold to the bound.
- A read of the watch that adopts a pull request opened outside Owlery tells the wait nothing. The daemon reads each followed pull request once more before it ends, and that read tells it.
- The last read at the limit reads the closes beside the builds, after the pull requests, since a merge there can be what a close waited for.
- R1: `arm` of `daemon-release-close.ts`, the head of that file, `scheduleWatch` of `daemon-pull-request.ts`, and the heads of `watch-waits.ts` and of `Wait` are rewritten. So are the rule of *Overall layout* that said a merge and a close keep no daemon, and the sentence of *What a session survives* on a daemon that only waits, in both editions. The other places the searches of `frame/design.md` *Statements of a rewritten fact* print stand as they are.

**What the next step decides by, beside what a wait decides by.**

| The wait | It reads | The next step reads | Where they can differ |
|---|---|---|---|
| `merge` | The last judged read, and the store | GitHub and git anew, then the same `holdingRelease` | Until the next read, at most five minutes at rest. The daemon reads each once more before it ends |
| `release` | The store, the stop the close keeps, and the last read that asked for work | GitHub, git and the store anew | Until the next read, two minutes. A merge stored meanwhile has the close read at once |

The waits are read again after each wait of `ClientsSubject.idled`, so none is decided on a value from before the last read.

**What phases 4 and 5 stand on.**

- The bound's end is in `apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.idled`, where `owed.ends` is `wait limit`, before `notices.handOnNow`. The waits that stand there are `this.waitsElsewhere()`: a `merge` names its work item and a `release` its release. H3 needs no further state.
- `changelog.md` still says under *What comes with the second part* that the process does not stay for a merge or a close, and under *What to know* that no notification says where the six hours end. The first is false from this phase on. `user-flow.md` draws no merge and no release. Both are the last phase's.
- For H4, a `merge` wait at rest is read every five minutes and a `release` wait every two, and a merge whose check runs every half minute.
- A probe of the built daemon needs the release's `numberTaken` set, or the daemon starts an orchestrator's session for the number, which is an agent at work and no wait.

**Limits.**

- A merge held by something only the person ends, and that carries no `personHold`, keeps the daemon to the six hours. Among them are a base merge that was tried once at the same head and commit (`daemon-bring-up.ts`) and a file a cut stage left (`daemon-pull-request.ts#mergeRead`). Read in the tree, not run.
- A release that waits for a pull request open into its branch that is no work item's of its own keeps the daemon to the six hours before its close has begun, since the close marks it as the person's and carries no `stops` there.
- A merge that waits for another merge into the same base, whose end GitHub never says, waits with it to the six hours.

**The breaks.** Each row of H1 for the two waits, by `stay.test.ts` and `release-close-stays.test.ts` from values, in `watch-waits.ts#WatchWaits`, `daemon-release-close.ts#ReleaseCloseSubject` and `release-hold.ts`:

```
agentic mutate src/daemon/watch-waits.ts --replace 'if (judged && !given) this.merges.delete(workItemId);' 'if (judged && !given) return;' --replace 'judged || asked || this.merges.has(workItemId)' 'judged || this.merges.has(workItemId)' --replace 'judged || asked || this.merges.has(workItemId)' 'true' --replace '{ unsettled: !judged }' '{ unsettled: false }' --replace '    this.merges.delete(workItemId);
  }' '  }' --replace '    this.sentUnread.delete(workItemId);
    this.readOnce.delete(workItemId);' '    this.readOnce.delete(workItemId);' --replace '    this.sentUnread.delete(workItemId);
    this.readOnce.delete(workItemId);' '    this.sentUnread.delete(workItemId);' --replace ', ...this.mergeWait(held)]' ']' --replace ' || !mergeChosen(item)) return []' ') return []' --replace "item.chain?.state === \"stopped\" || " '' --replace " || item.chain?.state === \"parked\"" '' --replace ' || pullRequest.checks === "failed") return []' ') return []' --replace 'if (pullRequest.personHold !== undefined && pullRequest.personHold !== "unread") return [];' '' --replace ' && pullRequest.personHold !== "unread"' '' --replace 'if (ends === "stops") return [];' '' --replace 'merge.unsettled || pullRequest.failure' 'pullRequest.failure' --replace ' || pullRequest.failure !== null || (' ' || (' --replace ' || (ends === "none" && pullRequest.releaseHold !== undefined)' '' --tests "node scripts/test-in-electron.mjs test/stay.test.ts --bail 1" --out <scratch>/m-waits
agentic mutate: 18 mutants, 18 red, 0 SURVIVED, 0 with no verdict (27.3s)
```

```
agentic mutate src/daemon/daemon-release-close.ts --replace 'if (!this.on) return [];
    return this.closable().flatMap((release) => (this.goesOn' 'return this.closable().flatMap((release) => (this.goesOn' --replace '...(this.unjudged.has(release.id) ? { unsettled: true as const } : {})' '' --replace '[this.queue(wait.releaseId)] : []' '[] : []' --replace 'this.on ? holdingRelease' 'true ? holdingRelease' --replace 'this.goesOn(release) ? "goes" : "stops"' '"goes"' --replace '|| releaseMergeOf(release) !== "owlery" || release.close?.stops' '|| release.close?.stops' --replace ' || release.close?.stops !== undefined) return false;' ') return false;' --replace ' && !this.waitsForWork(release));
  }' ');
  }' --replace 'if (learnt.unjudged === true) this.unjudged.add(id);
    else this.unjudged.delete(id);' '' --tests "node scripts/test-in-electron.mjs test/release-close-stays.test.ts --bail 1" --out <scratch>/m-close
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (22.7s)
```

```
agentic mutate src/daemon/release-hold.ts --replace ' && release.branch === base && holds(release)' ' && holds(release)' --replace 'release.repositoryId === repositoryId && release.branch' 'release.branch' --replace 'release.branch === base && holds(release))' 'release.branch === base)' --replace 'closes ? holdingRelease(releases, into) : undefined' 'holdingRelease(releases, into)' --tests "node scripts/test-in-electron.mjs test/release-close-stays.test.ts test/release-hold.test.ts --bail 1" --out <scratch>/m-hold
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (10.0s)
```

The seams from the watch's read into `WatchWaits.judged` and `WatchWaits.drop`, by the cases of `daemon-stay-merge.test.ts`. The second break survived, since the case "ends once each merge waits for a head no inspection has cleared" made that head by an empty commit, which leaves the inspection cleared:

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 1500 --replace 'if (found.given && found.cleared) learnt.given = true;' '' --replace 'if (found.given && found.cleared) learnt.given' 'if (found.given) learnt.given' --replace 'learnt.given === true && read.changesHold === undefined' 'learnt.given === true' --replace 'asked: this.mergeAsks.get(item.id)?.unread !== undefined });' 'asked: false });' --replace '{ judged: came.is === "judged", given' '{ judged: true, given' --replace '    this.waits.drop(workItemId);' '' --tests "node scripts/test-in-electron.mjs test/daemon-stay-merge.test.ts --bail 1" --out <scratch>/m-watch
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (456.4s)
```

The case commits a changed file since `04522d4ce`, and holds the clearance and the review:

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 1500 --replace 'if (found.given && found.cleared) learnt.given' 'if (found.given) learnt.given' --replace 'learnt.given === true && read.changesHold === undefined' 'learnt.given === true' --tests "node scripts/test-in-electron.mjs test/daemon-stay-merge.test.ts -t S4 --bail 1" --out <scratch>/m-cleared
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (102.1s)
```

The seams from `ClientsSubject` to `ReleaseCloseSubject.stays` and `readAll`, by "stays through the settle, the checks of both pull requests" and "reads the close once more at the limit" of `daemon-stay-release.test.ts`:

```
agentic mutate src/daemon/daemon-clients.ts --timeout 1500 --replace '...this.releaseClose.stays(), ' '' --replace ', this.releaseClose.readAll()]' ']' --tests "node scripts/test-in-electron.mjs test/daemon-stay-release.test.ts --bail 1" --out <scratch>/m-clients
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (24.3s)
```

What the close's read learnt of work whose merge the routing keeps with the person, by "ends beside delegated work whose branch keeps its merge" of the same file:

```
agentic mutate src/daemon/daemon-release-close.ts --timeout 1500 --replace '!this.unmerged.has(release.id) && ' '' --replace '    else this.unmerged.delete(asRead.id);' '' --tests "node scripts/test-in-electron.mjs test/daemon-stay-release.test.ts -t S7 --bail 1" --out <scratch>/m-unmerged
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (44.2s)
```

The seam from the watch to `ReleaseCloseSubject.holdEnds`, by "keeps no daemon with no client for the merges it holds back" of `daemon-release-hold.test.ts`:

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --timeout 1500 --replace 'holdEnds: (repositoryId, base) => parts.releaseClose.holdEnds(repositoryId, base)' 'holdEnds: () => "none"' --tests "node scripts/test-in-electron.mjs test/daemon-release-hold.test.ts -t 2049 --bail 1" --out <scratch>/m-wiring
red: the cases failed against the mutation (exit 1) (54.2s)
```

**The real path.** The built `daemon.js` was started through the app's own `ensureDaemon`, with no client, the product's own idle wait of a minute and times between reads, over a real clone and a bare remote each, with the suite's stand-in for `gh`, whose merges move the remote. The first daemon's pull request had every check passed while a workflow run of its head went on, so the merge alone kept it. After 200 seconds its base moved by a commit and the workflow run ended. The second closed a release with a settle, a pull request into `main` and a tag, whose `numberTaken` the run folder held:

```
2026-12-29T16:08:04.086Z S3: the daemon started with no client; every check passed, a workflow run of the head goes on
2026-12-29T16:08:04.359Z S6: the daemon started with no client; a check of the settle's pull request runs
2026-12-29T16:11:24.362Z 200 s later: S3 runs, S6 runs
2026-12-29T16:11:24.488Z the workflow run ended with the base one commit on, and the check of the settle passed
2026-12-29T16:14:38.188Z S3 log: owlery daemon 99248 stopped at 2026-12-29T16:14:37.758Z: idle, panes alive 0, agents working 0
2026-12-29T16:14:38.196Z S3: release/x's tip merges the head and the moved base: true, merged 1
2026-12-29T16:15:05.292Z S6 log: owlery daemon 99634 stopped at 2026-12-29T16:15:05.070Z: idle, panes alive 0, agents working 0
2026-12-29T16:15:05.306Z S6: merged 91, merged 92; the tag stands on main's tip: true; closed
```

That build was made of the code `800158e4b` holds. The commit after it takes one call out, the one that told the wait of a pull request the watch adopts, which neither run reaches. A work item's merge that waits for a check, and not for a workflow run, was run by a case alone, "stays while a workflow run of the head and then a check goes on" of `daemon-stay-merge.test.ts`.

**The files run.** `apps/desktop/scripts/tests-reading.mjs` prints most of the suite for the phase's paths, since most cases import the daemon. Run were the files below the layer `app` that this search finds for the units, options and worlds the phase changed, with `citations.test.ts` and `file-sizes.test.ts`, 66 in all, at `28224b060`:

```
git grep -l -E 'watch-waits|WatchWaits|"\.\./src/daemon/stay"|mergeHold|holdingRelease|release-hold"|ReleaseCloseSubject|daemon-release-close|releaseClose|PullRequestSubject|daemon-pull-request"|ClientsSubject|daemon-clients"|idleExitMs|onIdle|\[.type., .ready|watch-merge-cases|release-settle-world|held-release|bring-up-world|dropTexts|daemon-wiring|readsLast|waits\.waits' -- 'apps/desktop/test/*.test.ts'
      Tests  1072 passed (1072)
```

The phase adds no read of git, so no case that counts git's processes was touched. The cases of `daemon-stay-merge.test.ts` and `daemon-stay-release.test.ts` passed once more under `OWLERY_TEST_SLOW=1`. `daemon-release-hold.test.ts` passed under it too. The nine files of the layer `app` the search finds are left to the broad run.

After `28224b060` one case of `daemon-stay-merge.test.ts` and one sentence of `docs/architecture.md` changed, in both editions. That file passed once more, with `citations.test.ts` and `file-sizes.test.ts`.

`apps/desktop/test/daemon-release-hold.test.ts` stands past its layer's 60 seconds a file under load, and the phase lengthens it by two cases. One checks that the merges a release holds keep no daemon where the release waits for the person. The other checks that a release and the merge it holds back keep one daemon through the settle, the tag, the bring-up and that merge. A lighter layer shows each wait from values, and neither the wiring between the watch and the close nor the order of the two ends.

Cases that drive another program:

- `apps/desktop/test/daemon-stay-merge.test.ts`, each case but the one of an id free for a new work item: the client's leave stands on the daemon having judged each merge, shown reached by the wait for the waits it says, in `leaves` or, in the case of a merge whose end is unread, by the wait at its start
- `apps/desktop/test/daemon-stay-merge.test.ts` "stays while a workflow run of the head and then a check goes on": the end of the workflow run stands on a read that saw the check run, shown reached by the wait for the `checks` wait
- `apps/desktop/test/daemon-stay-merge.test.ts` "brings the branch up to the tip its base moved to": the end of the workflow run stands on a read begun after the base moved, shown reached by the wait for two more calls of `pr view`
- `apps/desktop/test/daemon-stay-merge.test.ts` "goes on through reads that GitHub or git did not answer": each answer given back stands on a read that failed, shown reached by the wait for both waits unsettled; the end of the workflow runs stands on a read that judged again, shown reached by the wait for none unsettled
- `apps/desktop/test/daemon-stay-merge.test.ts` "ends once each merge waits for": the change that hands the merge to the person stands on the client having left, shown reached by the wait for the daemon's end of the connection in `leaves`
- `apps/desktop/test/daemon-stay-merge.test.ts` "makes at the last read a merge": the change of GitHub's answers stands on no read being under way, shown reached by the wait for `watching`
- `apps/desktop/test/daemon-stay-release.test.ts`, its three cases: the client's leave stands on the close waiting for the check, or for the work, that the case names, shown reached by the wait for that sentence; the end of the check of #92 stands on the close having read it running, shown reached by the wait for its sentence
- `apps/desktop/test/daemon-release-hold.test.ts`, the two cases of #2049: the client's leave stands on both the release's wait and the held merge, shown reached by the wait for their sentences
- none in `apps/desktop/test/stay.test.ts`, `apps/desktop/test/release-close-stays.test.ts`: values alone
