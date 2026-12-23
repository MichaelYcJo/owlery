# Review round 1: 1798045724-a-build-that-waits-for-archived-work-starts

```aicd
target: d44ef141a against e3f1529ec
```

The *hold* is the wait of a build on the work it is built after, `apps/desktop/src/daemon/daemon-prerequisites.ts`. The *look* is the daemon's list of a repository's open pull requests, `apps/desktop/src/daemon/pull-request-find.ts`. The *rest wait* is five minutes.

## Findings

### 1. A work item archived while the waiting chain's run still reads the hold is never read, so its merge starts no build

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-chain-run.ts:473`, `apps/desktop/src/daemon/daemon-prerequisites.ts:118`, `apps/desktop/src/daemon/daemon-prerequisites.ts:165`, `apps/desktop/test/daemon-prerequisites.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_race.test.ts` in the clone's `apps/desktop`, the first row of *Probes*; read `apps/desktop/src/daemon/daemon-prerequisites.ts:132`, `apps/desktop/src/daemon/daemon-chain-run.ts:385`
```

Why it matters: the first *Done when* item of #1884 and M1 of `frame/design.md` have the build start once the archived work item's pull request merged. Here it waits until something else happens to change the store, or until the daemon starts again.

The order of events is this. The run of the waiting chain reads #7 as not archived, with its pull request open (`builtAfterAt`), and keeps no archived work item for the chain. The person archives #7 before that run has stored its rest. `changed` then does nothing, because `resting` leaves out a chain that still runs. The run stores the rest while the chain is still listed as running, so `changed` does nothing at that write either. The run's end arranges a turn of the watch and none of the hold. The watch no longer follows #7, `waitedFor` does not name it, and the sentence goes on saying that #7 "has not merged".

In the probe the hold's fetch of a second prerequisite's base kept the read open while #7 was archived. After the chain rested, `gh` was called 0 times in 3 seconds, at a rest wait of 100 milliseconds. A restart of the daemon corrected the sentence, and 15 calls followed in 1.5 seconds. The window is as long as the run's read of the hold, which lasts as long as a fetch of the base where one is needed.

F3 of `frame/grounding.md` says that the hold's turn runs after each change that could begin or end a wait. That does not hold for a change made while the waiting chain's run reads the hold. A pull request that the watch stores as merged inside the same window is missed in the same way, by reading. That part stood before this work, and the fix covers it too.

The fix asks for the hold's turn as the run ends, once the chain is no longer listed as running. It costs one more read of the hold in git for each run that ends while a chain rests on it, since `changed` compares what it saw. With it in the clone, the probe's chain named #7 as archived with its pull request open, 29 calls followed in the 3 seconds, and the 17 cases of `daemon-prerequisites.test.ts` passed. That file took 59 seconds against its layer's budget of 60, so the new case has to be a short one or stand in another file.

```ts
// apps/desktop/src/daemon/daemon-prerequisites.ts, in PrerequisitesSubject, after `changed`
  /**
   * Asks for what the store owes the hold (`changed`) once a chain's run has
   * ended. A write made while the run read the hold, an archive of a work item
   * it waits for among them, and the write of its rest came while the chain
   * still ran, so `resting` left the chain out and neither asked for a turn.
   */
  runEnded(): void {
    this.changed();
  }

// apps/desktop/src/daemon/daemon-chain-run.ts, the member `prerequisites` of ChainRunUses
  /** What the hold of the work a build is built after owes (`daemon-prerequisites.ts#PrerequisitesSubject.builtAfterAt`), and the turn it asks for once a run has ended (`runEnded`). */
  prerequisites: Pick<PrerequisitesSubject, "builtAfterAt" | "runEnded">;

// apps/desktop/src/daemon/daemon-chain-run.ts, in the `finally` of runChain, after `this.pullRequest.scheduleWatch();`
        this.prerequisites.runEnded();

// apps/desktop/test/daemon-prerequisites.test.ts, a case beside those of #1884:
// the second's plan names `#7 #9`; #9 is stored as merged with a commit `origin/main` does not hold;
// `heldOrigin` is set as the second's framer writes its plan, so the hold's fetch waits; #7 is archived
// once that fetch began; the fetch is released. It expects the sentence to name #7 as archived with its
// pull request open, and a further `pr view` of it.
```

The doc comment of `changed` then has to name its second caller. `daemon-chain-run.ts` stands at 991 lines of 1,000 and takes the one added line.

```aicd
verdict: fixed d84735fcf
answer: Fixed at another place than the snippet's. `builtAfterAt` is the one read that rests a chain on the hold, so where the hold waits it asks for the hold's turn once the promise of that run in `chains` settles, which is after the run left the map. `daemon-chain-run.ts` is unchanged. It asks for the turn itself and not through `changed`: where another chain rests meanwhile, the write of the rest is already in `seen`, so `changed` at the run's end asks for nothing. A second gap of the kind stood in `changed`: where the one work item that waits is archived while a turn reads its hold, the turn does nothing for it, and its restore gave the store what `seen` held, so no turn followed. A write that leaves no chain at rest now empties `seen`. The other changes of who waits or of what is archived are a creation, a start, a stop, an archive, a restore and a delete, each a write that `changed` compares, and the daemon's start, which asks for a turn. The race's window is opened in the daemon case of `daemon-prerequisites.test.ts` that names M10, where git's read of the base's commit is held while the first is archived, and in the first case of `prerequisites-turn.test.ts`, where the promise of the run is held; the second case there holds git's read during the archive. Each was red without the fix. One mutant survived the first mutation run, `changed` in place of `turnSoon` at the run's end, and the first case of `prerequisites-turn.test.ts` turns it red since 3d4496afc.
location: `apps/desktop/src/daemon/daemon-prerequisites.ts`, `apps/desktop/test/daemon-prerequisites.test.ts`, `apps/desktop/test/prerequisites-turn.test.ts`
```

### 2. The release note and the pull request say that only a pull request merged between two looks is missed, though no look is made until a build waits

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/changelog.md:18`, `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/pr.md:5`, `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/frame/design.md:36`
evidence: executed `git grep -n -F -e 'between two looks' -e 'never seen open' -- docs apps/desktop/src agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts`; read `apps/desktop/src/daemon/pull-request-find.ts:25`, `apps/desktop/src/daemon/pull-request-find.ts:60`
```

Why it matters: a person reads "between two looks" as a gap of about five minutes, since the changelog gives that wait two items earlier. For an archived work item no look is made at all until a chain waits for it (`archivedLookedFor`), and the look lists open pull requests alone (`LIST_ARGS`). So this case also waits without end. A work item is archived with no pull request in Owlery, or a closed one. A person opens one from its branch, or opens the closed one again, and merges it. Days later a build that is built after it reaches its hold. M8 says that this is "as it does for a work item that is not archived", but that one is looked for every five minutes from the start, so its gap is short.

This is `should` and not `must`, because #1884 describes a work item archived while its pull request is open, and that one is read by its address whenever it merged. If the orchestrator would close the gap rather than state it, the look for an archived work item would have to list merged pull requests too, which is a decision of the frame.

The search printed two more lines, in `daemon-release-close.ts` and `github.ts`, which state other facts and hold. It is a sample on the words of the fact.

```md
<!-- changelog.md, the item under "What this does not cover" -->
- Owlery looks for a pull request it does not hold as open only while a build waits, and only among the open ones. One that was opened and merged before a build waited, or between two looks, is not found, and the build goes on waiting.

<!-- pr.md, the last sentence of the third paragraph -->
It looks only while a build waits, and only among the open ones, so one that was opened and merged before that, or between two looks, is not found, and the build goes on waiting.

<!-- frame/design.md, the row M8, its scenario cell -->
Given a pull request that opened and merged before a chain waited for the work item, or between two looks, then the store does not hold it and the build waits with the sentence of today. For a work item that is not archived the gap is the time between two looks alone
```

```aicd
verdict: fixed e5c4bf34c
answer: The changelog holds the round's wording, and one more item says that the look goes by the branch's name, as the look for a work item that is not archived does. The wording for `pr.md` and for M8 of `frame/design.md` is handed to the orchestrator as a patch, so the command still prints the old sentence in those two. It also prints `daemon-release-close.ts`, which states another fact and stands, and lines on waits between two looks in `daemon.ts`, `github.ts`, `pull-request-find.ts`, `leftover-ends.ts` and `update.ts`, which say nothing of a missed pull request.
location: `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/changelog.md`
```

### 3. The protocol says that a stored pull request holds what the last read gave, which the reads of an archived work item break in four fields

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-github.ts:103`, `apps/desktop/src/shared/protocol-github.ts:110`, `apps/desktop/src/shared/protocol-github.ts:118`, `apps/desktop/src/shared/protocol-github.ts:120`, `apps/desktop/src/shared/protocol-github.ts:136`
evidence: executed `git grep -n -e 'the last read' -- apps/desktop/src/shared/protocol-github.ts`; read `apps/desktop/src/daemon/archived-pull-request.ts:88`, `apps/desktop/src/daemon/archived-pull-request.ts:118`, `apps/desktop/src/daemon/archived-pull-request.ts:135`
```

Why it matters: this interface is what an agent reads to learn what a client may take from a stored pull request. Four of its statements were true of every read before this work.

- `readAt` is "the daemon's clock at the last read that succeeded", and `head` is what GitHub held "at the last read". A read of an archived work item that finds the pull request still open succeeds and stores neither (M9).
- `failure` says "why the last read failed". A failed read of an archived one is logged and leaves `failure` as it was (M7).
- `failedChecks` holds "one event for each check the last read listed failed" and is absent "where no check failed at the head". The store of an archived one adds no event, so `checks` can read `failed` with no event.
- `pushed` names `daemon-pull-request.ts#PullRequestSubject.adopt` as the one place that stores the empty string. `ArchivedPullRequest.adopt` stores it too.

The search also printed the lines of `base`, `draft`, `mergeState`, `inspectionCheck` and `testRunner`, which say "at the last read" in the same sense. The paragraph below covers them all at the interface's head.

```ts
/**
 * A work item's pull request, as the daemon last stored it from a read of
 * GitHub through the person's `gh`. For an archived work item that a resting
 * chain waits for (`daemon/archived-pull-request.ts`), "the last read" below is
 * the last one that stored: a read that finds the pull request still open, or
 * that fails, stores nothing, `failure` among it, and a store there adds no
 * event to `failedChecks`, so a check can stand failed in `list` with none.
 */
export interface PullRequest {

// `pushed`, in place of "(`daemon-pull-request.ts#PullRequestSubject.adopt`)":
(`daemon-pull-request.ts#PullRequestSubject.adopt`, and `archived-pull-request.ts#ArchivedPullRequest.adopt` for an archived one, which keeps the empty string until a restore)
```

```aicd
verdict: fixed e5c4bf34c
answer: The interface's head says what "the last read" is for an archived work item and which fields a read there leaves, and `pushed` names both places that store the empty string. Two wordings differ from the snippet: the head speaks of the stored pull request found still open, since the read of one the look found stores an open one, and `pushed` says that the daemon begins no write of the body for an archived work item. The command still prints the lines of the fields, which the head now covers, and the comments of `InspectionCheck` and `TestRunnerCheck`, which speak of the last read in the sense the head gives it.
location: `apps/desktop/src/shared/protocol-github.ts`
```

### 4. Two comments on the rest wait list what it separates and leave out the read this work adds

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/github.ts:75`, `apps/desktop/src/daemon/daemon.ts:130`
evidence: executed `git grep -n -F -e 'between two looks for' -e 'PR_REST_POLL_MS` of' -- apps/desktop/src docs`; read `apps/desktop/src/daemon/archived-pull-request.ts:60`
```

Why it matters: `PR_REST_POLL_MS` is said to separate two reads of "any other open pull request", one whose checks have settled. For an archived work item it separates every two reads, also while the checks run, where the line above it gives 30 seconds. Whoever changes either value reads these two comments to learn what moves with it.

```ts
// github.ts, PR_REST_POLL_MS
/** How long the watch waits between two reads of any other open pull request, after a read that failed, between two reads of the open pull request of an archived work item that a resting chain waits for, whatever its checks say (`archived-pull-request.ts#ArchivedPullRequest`), and between two looks for the pull requests of a repository's work items (`pull-request-find.ts#PullRequestFind`), where the options name no time. */

// daemon.ts, prRestPollMs
  /** How long the watch waits between two reads of any other open pull request, after a read that failed, between two reads of the open pull request of an archived work item that a resting chain waits for, and between two looks for a repository's pull requests; `PR_REST_POLL_MS` of `github.ts` when absent. */
```

```aicd
verdict: fixed e5c4bf34c
answer: Both comments name the read of an archived work item's open pull request, whatever its checks say, and the one in `daemon.ts` also names the look, which it had left out. The command prints these two lines alone.
location: `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/daemon.ts`
```

## Confirmations

What matched: apart from finding 1, a build that waits for an archived work item starts once its stored open pull request merged. The read goes by the address, `store` writes the state, and that write owes the hold's turn, which fetches the base before it asks whether the base holds the merge (`archived-pull-request.ts:84`, `daemon-prerequisites.ts:165`, `take-base.ts:60`). Where that fetch fails, or the merge went into another base, the hold is read again only at the next change of the store or at a start of the chain, as for a work item that is not archived, and the sentence says so.

What matched: an archived work item no resting chain waits for costs no call of `gh`, and the wait ends with the archive, the delete or the start of the chain that waited (`daemon-prerequisites.ts:142`, `archived-pull-request.ts:48`, `pull-request-find.ts:60`). A read that fails rests as long as one that succeeds, since the wait is set before the call (`archived-pull-request.ts:114`).

What matched: what worked before still works. A work item that is not archived takes the paths it took (`daemon-pull-request.ts:214`). The read before each turn of a chain (#1892) still refuses an archived work item, and the archived read reaches no merge, so it takes and frees no base's turn (#1894). A restore during a read has the read store nothing, and the watch reads the pull request again.

What matched: the tests protect the seams the diff touches, but for the end of a chain's run in finding 1. The phase record holds a break of each other seam, with the modules on both sides run, so this round ran none again.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case owes a judgment.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` grew from 978 to 989 lines by the construction of the new module, two calls into it and comments. The reads, the due times and the store stand in `archived-pull-request.ts`, so nothing added there belongs in the new module, and the file still holds the pull request's stage, watch and merge alone.

What matched: the three gaps the crafter filled hold as code. The due times in the module of their own delay no read after a restore. The empty `pushed` has the watch judge the body after a restore, as its own adoption does. An open read that stores nothing keeps the frame's M9, and finding 3 gives the text it owes.

The work on archives that remove the folder (#1878, #1877) merged into the base as `94078d63a` during this round. `git merge-tree` of the target and that base gave no conflict. Both change `daemon-parts.ts`, `daemon-prerequisites.ts` in one comment of `PrerequisitesUses.recordsRead`, `daemon-wiring-pull-request.ts` in two separate lines, and other paragraphs of both editions of `docs/architecture.md`. The rule that a branch name another work item holds answers for none now stands twice, in `pull-request-find.ts#archivedLookedFor` and in that work's `branch-issue.ts#branchToAsk`. The two agree.

## Nits

| What differs | Location |
|---|---|
| F3 says that the turn runs after each change that could begin or end a wait, which finding 1 shows false for a change made while the waiting chain's run reads the hold | `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/frame/grounding.md` *Facts* |
| The overlap row of #1878 with #1877 says that whichever is cleared first merges first, and that work has merged | `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the look should refuse a pull request whose head is not the archived work's. Once the archive's branch is deleted, a branch of the same name made outside Owlery, or by a work item since deleted, can hold an open pull request, which the look would store and whose merge would start the build. The frame guards against another listed work item alone | `apps/desktop/src/daemon/pull-request-find.ts:60` | the orchestrator |
| The behaviour on the merge with `94078d63a`, which was compared as text and not run | `apps/desktop/src/daemon/daemon-prerequisites.ts` | the broad run, after the base is merged in |
| The desktop suite, the lint and the typecheck | the whole tree | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_race.test.ts` in the clone's `apps/desktop`. The case uses the helpers of `daemon-prerequisites.test.ts`: #9 stored merged with a commit the base does not hold, the second's plan naming `#7 #9`, the hold's fetch held by `heldOrigin`, #7 archived during it, then the fetch released | #7 stood archived, the chain rested with "#7 (First work) has not merged into `origin/main`", and 0 calls of `gh` followed in 3 seconds. After a restart the sentence named #7 as archived with pull request #1 open, and 15 calls followed in 1.5 seconds. Two earlier runs failed on the probe's own plan, which wrote `#7, #9` |
| `node scripts/test-in-electron.mjs test/test_tmp_race.test.ts test/daemon-prerequisites.test.ts` in the clone, with the source lines of finding 1's snippet | the sentence named #7 as archived with pull request #1 open and 29 calls followed in 3 seconds; 18 cases passed, 59.2 seconds of them in `daemon-prerequisites.test.ts` |
| `git merge-tree --write-tree HEAD origin/release/next`, the base at `94078d63a` | one tree, no conflict |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `daemon-pull-request.ts`: 989 lines, 978 at the merge base |
