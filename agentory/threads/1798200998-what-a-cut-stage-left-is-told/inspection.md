# Inspection: 1798200998-what-a-cut-stage-left-is-told

Each run was made in a clone of its own at the audited commit, in `apps/desktop`, by `node scripts/test-in-electron.mjs <files>`, written "launcher" below.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| the suite passes at the audited commit | `trail/gate.md` | the broad run's record read, then launcher over `test/citations.test.ts test/merge-ask.test.ts` | does not hold: the broad run failed in both files, and again in its second run of the two; the rerun gave the same two failures. The next two rows name them |
| the citations of the test files resolve | `apps/desktop/test/cut-stage-files.test.ts:368` | the same run | does not hold: `daemon-word.ts#personWrote` names a method without its class, and `citations.test.ts` says that no file at `daemon-word.ts` declares it |
| #705's case still holds over the new act before a merge | `apps/desktop/test/merge-ask.test.ts:139` | the same run | does not hold: `beforeMerge` holds the merge while the chain runs, so the last look no longer reads the base, and the case expects that read. No merge is asked, so the behaviour stands and the case's expectation is stale |
| a merge waits until the person has read the heavy decision | `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/changelog.md:6`; `docs/architecture.md:511` | launcher over a probe: a delegated merge whose read of GitHub's comparison was held, the chain started and rested meanwhile, and a hook that refused the decision's commit | does not hold: the decision stood heavy and unread in the lists, the head had not moved, and `gh pr merge` was called and merged. The same probe with the count of unread decisions read again at the last look asked no merge |
| where the files that run could not be compared, the decision says that | `changelog.md:10` | a probe over the helpers of `test/cut-stage-files.test.ts`: a cut stage, nothing kept, no file it was allowed to write | does not hold: nothing was told and the merge was let through. `cut-stage-files.test.ts`'s T6 case pins that silence |
| an unsigned commit of a cut stage is told where git's settings sign | `changelog.md:7` | the same, with an unsigned commit: once a kept read that does not read, once a kept head git does not hold | does not hold: the first told the files alone and the second told nothing; the merge after each was let through |
| round 3's breaks of `untold`, of the chain that began in the turn and of the wait in `finishCut` each turn a case red | `trail/rounds/round-4.md` *Probes* | launcher over `test/cut-stage-files.test.ts test/cut-commit.test.ts test/cut-files-merge.test.ts` with the three breaks and the one below in place | holds: T11's two cases and T15's, T12's, and the case of `cut-commit.test.ts` failed |
| T7 is red with the watch's call of the act removed | `trail/phases/phase-1.md` *Seen red* | the same run | holds: T7 and T9 of the watch failed |
| the runs with real sessions, and the screenshots | `gaps.md` rows 1, 2 and 4 | not run again, as the spawn prompt has it | read in the closed rows alone |
| no case the work added acts before its state or ends by a short deadline | the added and changed cases | read; `chain-cut-files`, `cut-stage-files`, `cut-files-merge` and `chain-role-signing` | holds: each waits for its state with the suite's own waits, and `Daemon.close` waits for the chain's run, so the head a session left is kept before a case commits as the person |
| the rows of `## Removes` | `frame/design.md` | `git grep` for the field, its words, and "next stage that writes" outside `agentory/threads/`, a sample | holds: the field stands only where the store drops it and in the cases of that |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The names a cut stage left stay on the line over a stage that writes nothing, until a heavy decision tells them | `apps/desktop/src/daemon/daemon-chain-run.ts#runChain`, `apps/desktop/src/daemon/cut-stage-files.ts#beforeStage` | holds: they are told before any stage is listed, and the names go only then |
| No merge Owlery makes goes out while such names stand untold, held by a case over the person taking the work over in a pane | `cut-stage-files.ts#beforeMerge`, `apps/desktop/test/cut-files-merge.test.ts` | holds for names that stand in no record. A delegated merge can still go out over the decision that names them before the person read it, as the fourth row of *Claims re-run* has it |

## The findings, with what to paste

### 1. The broad run failed

Findings 2 and 3 are its two failures. It owes a new run once they are fixed.

### 2. A citation that names nothing

`apps/desktop/test/cut-stage-files.test.ts:368`: write `daemon-word.ts#WordSubject.personWrote`. `citations.test.ts` passed with it.

### 3. The case of #705 expects a read that is no longer made

`apps/desktop/test/merge-ask.test.ts:132` and `:139`. The file passed with this:

```ts
    // The chain runs until the case lets go its read of the stored pull request, so the act before the look (`cut-stage-files.ts#CutStageFilesSubject.beforeMerge`) holds the merge and the look reads no base.
```

and in the assertion `toEqual([[], false, "running", at])` in place of `toEqual([[], true, "running", at])`.

### 4. A delegated merge goes out over a heavy decision nobody read

`apps/desktop/src/daemon/daemon-pull-request.ts#mergeRead` counts the unread heavy decisions once, before it waits for its turn of the base and for GitHub. `beforeMerge` and the last look read the store again after that wait, and neither reads that count. Where the chain runs and rests within the wait and git or a hook refuses the commit of what it told, as while the person's signing key is out of reach, nothing is owed any more, the chain does not run and the head did not move, so the merge is asked. Where the commit stands, the moved head holds the merge. A press of "Merge" on the same work item that told it in a refused commit, while the watch waited for the base, ends the same way; that was read and not run.

In `mergeRead`, beside `let owed`:

```ts
    let unreadNow = (): boolean => false;
```

after `const unread = unreadBeforeMerge(…)`:

```ts
      // Read again at the last look: a decision told while this read waited, in a commit git or a hook refused, moves no head.
      unreadNow = () => {
        const now = unreadBeforeMerge({ workItemId: item.id, read: this.recordsRead.get(item.id), look: this.lastLook.get(), committed, text: this.word.recordText({ repository, item }) });
        return now.heavy + now.steps > 0;
      };
```

and in the call of `askMerge`:

```ts
inTheWay: () => (this.chains.has(item.id) || (this.store.workItem(item.id)?.item.routeChange ?? null) !== null || unreadNow() ? "waits" : null)
```

The case, in the first `describe` of `apps/desktop/test/cut-files-merge.test.ts`. `watched` takes `before: (item: Item, gh: Awaited<ReturnType<typeof delegated>>["gh"]) => void` and calls `before(item, stood.gh)`. The case failed without the change, where the pull request merged, and passed with it, as did the rest of that file, `watch-merge.test.ts` and `watch-merge-end.test.ts`:

```ts
  it("asks no merge where the chain told it while GitHub answered the merge's reads, in a decision whose commit a hook refused, so the head did not move, and the person has not read it", async () => {
    const w = await watched(({ worktree }, gh) => {
      gh.set("compare-held");
      standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "commit-msg"), 'echo "the hook refuses" >&2; exit 1');
    });
    await w.c.until(() => (w.gh.calls().some((call) => call.includes("/compare/")) ? true : undefined));
    expect(await w.c.startChain(w.item.id)).toBe("done");
    await w.c.until(() => (w.c.workItem(w.item.id)?.decisions?.some(({ says, heavy }) => says === TASKS && heavy !== null) ? true : undefined));
    await w.c.chain(w.item.id, "rested");
    w.gh.set("compare-released");
    // The answer comes once the read of every pull request under way has ended.
    await w.c.asked({ type: "readLists", requestId: 9 });
    await w.says("Owlery holds the merge until you have read the work item's heavy decisions and taken its steps. It does not wait for a step that files follow-up issues.");
    expect([w.merges(), told(w.item, w.from)]).toEqual([[], { decided: [TASKS], commits: [] }]);
  });
```

### 5. The release note says that every failed comparison is told

`changelog.md:10`. Where git could give neither read before the stage, or the run folder refused the file, nothing is kept. The decision then comes only where the stage was allowed to write such a file. After the bullet's first sentence, add:

> Where Owlery kept nothing at all from before the stage, for instance because git could not read the worktree then or the disk was full, it says so only where the stage was allowed to write such a file, and otherwise says nothing.

`docs/architecture.md:153` says the same without the exception. After "and before Owlery asks a merge of the work item's pull request." add:

> Where the daemon could keep no read, such a decision comes only where the stage was allowed to write a file of the list, and says that the files were not read.

`docs/architecture.ko.md:153`, after the sentence that ends "그런 결정으로 밝힙니다.":

> 데몬이 읽은 것을 남기지 못했으면, 그 단계가 위 목록의 파일을 쓰도록 허락받았을 때만 그런 결정이 오고, 그 결정은 파일을 읽지 못했다고 말합니다.

### 6. The release notes say that an unsigned commit of a cut stage is always told

`changelog.md:7`. The read of the commits starts at the head the daemon kept and ends at the head the session left. Where the kept file is missing or does not read, or git no longer holds one of the two, nothing is told and what was kept is let go of. At the end of the bullet, add:

> Where what Owlery kept from before the stage is missing or does not read, or git can no longer list the stage's commits, it says nothing of signatures then, and the decision comes only with a later stage that leaves an unsigned commit.

`agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/changelog.md:6`, after "the decision does not come.":

> Nor does it come for a stage that Owlery's end cut where what Owlery kept from before the stage is missing or does not read, or git can no longer list its commits, unless a later stage leaves an unsigned commit.

`docs/architecture.md:511`, after "up to the head the session left, where the daemon kept it.":

> Where no read from before that stage is kept, it does not read, or git cannot list those commits, nothing is said of them.

`docs/architecture.ko.md:511`, after "그 head까지만 읽습니다.":

> 단계 앞에서 읽은 것이 남아 있지 않거나 읽히지 않거나, git이 그 커밋들을 나열하지 못하면 그 커밋에 대해서는 아무 말도 하지 않습니다.

## Notes

No note.

```aicd
target: a0d250d8d7ed849b08948d6f3ba44395e2a4c202 against e48f916388d32a2716ef117586fc134ecea7df11
Verdict: withheld reason: no broad run at HEAD, since the run at a0d250d8d failed twice in citations.test.ts and merge-ask.test.ts; the crafter's citation at apps/desktop/test/cut-stage-files.test.ts:368 names nothing; the case at apps/desktop/test/merge-ask.test.ts:139 expects a read that beforeMerge now holds back; daemon-pull-request.ts#mergeRead asks a delegated merge over a heavy decision told in a refused commit while it waited, which agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/changelog.md:6 and docs/architecture.md:511 say waits to be read; changelog.md:10 and docs/architecture.md:153 say a failed comparison is told, and with nothing kept and no file allowed none is; changelog.md:7, that other changelog:6 and docs/architecture.md:511 say a cut stage's unsigned commit is told, and with a kept read that does not read or a head git no longer holds none is
```

## The run at 07ba3ce16: the reasons of the block above

The runs were made in the same clone, moved to `07ba3ce16`.

| Claim | Source | Command | Result |
|---|---|---|---|
| reason 1: the suite passes at the audited commit | `trail/gate.md`, its last block | read, once the broad run beside this inspection had ended | holds: the run at `07ba3ce16` against `dd8f45a04` passed, with exit 0 |
| reasons 2 and 3: the citation resolves, and #705's case holds what the act before the look does | `apps/desktop/test/cut-stage-files.test.ts:368`, `apps/desktop/test/merge-ask.test.ts` | the diff of `7f2cfb977` read; the broad run ran both files | holds |
| reason 4: a delegated merge waits until the person has read a decision told in a refused commit | `apps/desktop/src/daemon/daemon-pull-request.ts#mergeStands` | launcher over the probe of the first inspection, with a look of the person after it | holds: no merge was asked and the pull request named the heavy decisions; once the person had looked, the next read asked one merge and the pull request merged |
| the same where a press tells it while the watch waits for the base | the finding 4 above, which had read it and not run it | launcher over a second probe: the press held in the hook, a read of the watch judged and waiting for the base, then the refusal | holds: the press said what it wrote and that git refused it, the watch asked no merge and named the heavy decision, and one merge went out after the look |
| reason 5: the states in which nothing is said of the files | `changelog.md:11`, `docs/architecture.md`, `docs/architecture.ko.md` | launcher over a probe with nothing kept, with and without a file the stage was allowed to write | holds: told with one, silent without, as the texts say |
| reason 6: the states in which nothing is said of an unsigned commit | `changelog.md:7`, the changelog of `1798183522-a-role-session-commits-where-commits-are-signed`, both editions | launcher over a probe with a kept read that does not read, a start git does not hold and an end git does not hold | holds: none of the three said anything of signatures |
| each part of the last judgement has a case | `apps/desktop/test/merge-ask.test.ts` | launcher over `test/merge-ask.test.ts test/cut-files-merge.test.ts` with the last judgement, `whyNoRun` and the press's last offer taken out | holds: 4 of 24 failed, one for each value they name |
| the merge of the base lost no sentence | `2baa83ea3` | each sentence of both editions of `docs/architecture.md` compared with both parents and their merge base | holds: none lost and none new |
| each sentence of both changelogs | the two files | read against the code and the probes above | holds, but for the note below |
| no merge is held with no way on | `daemon-pull-request.ts#mergeWaits`, `#mergeRead`, `daemon-merge-pull-request.ts#press` | read, and the two probes with a look after them | holds: the hold notes no merge as asked, so the next read of the watch judges it anew |

## The change against the issue at 07ba3ce16

| Item of the issue | Read against | Result |
|---|---|---|
| The names stay on the line until a heavy decision tells them | `daemon-chain-run.ts#runChain`, unchanged by the repair | holds |
| No merge Owlery makes goes out while such names stand untold | `cut-stage-files.ts#beforeMerge`, `daemon-pull-request.ts#mergeStands`, `cut-files-merge.test.ts` | holds, and a delegated merge now waits for the read of the decision too |

## Notes at 07ba3ce16

| Record | What HEAD or the issue gives |
|---|---|
| the changelog of `1798183522-a-role-session-commits-where-commits-are-signed`, line 6, "where Owlery cannot read what it kept from before the stage" | It holds as well where Owlery could keep nothing, as `changelog.md:7` of this work says with "cannot read the start". A later edit may write "where Owlery kept nothing it can read from before the stage" |
| `docs/architecture.md`, "A change of one of these moves no head", and its Korean twin | It is so of the change itself. The commit of a decision or of a change of the route, made after it, does move the head, and the look holds the merge there too. "Need not move the head" would say both |

```aicd
target: 07ba3ce16164acb771df27ce4304a175dd34e6ed against dd8f45a047091e42c3b7e1c07eda85f66d8c9d5a
Verdict: cleared
```
