# Review round 1: 1797704553-the-daemon-merges-a-cleared-pull-request

```aicd
target: 9fff95a63 against origin/release/v0.12.0
```

This is the round's first record, so it carries no fact from an earlier round. Every verdict below was reached at the target.

## Findings

### 1. A commit that lands on the branch while the watch reads the base again is merged past, since the head is no longer read after the last wait

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:626`, `apps/desktop/src/daemon/daemon-pull-request.ts:629`, `apps/desktop/src/daemon/daemon-pull-request.ts:576`, `apps/desktop/src/daemon/daemon-pull-request.ts:628`, `apps/desktop/src/daemon/daemon-pull-request.ts:668`, `apps/desktop/src/daemon/base-again.ts:1`, `apps/desktop/test/watch-merge.test.ts:228`, `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/design.md:89`, `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/design.md:71`, `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/plan.md:20`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_base_window.test.ts` in `<clone>/apps/desktop` at the target, then again with the base read moved before the head read in the clone (rows of `## Probes`); read `apps/desktop/src/daemon/daemon-pull-request.ts:620-640`, `apps/desktop/src/daemon/daemon-pull-request.ts:660-674`, `apps/desktop/src/daemon/daemon-route.ts:298-321`, `apps/desktop/src/daemon/daemon-chain-start.ts:336-350`
```

Why it matters: the watch's merge path reads the branch's head again and only then reads the base again with `gh pr view`. The base read is a network call that waits on GitHub, up to the `gh` limit. A commit that lands in the worktree during that wait is not seen, and `gh pr merge` goes out at the old head. GitHub does not refuse it, because the new commit is local and GitHub's head is still the old one.

The read of the head again is the guard that covers this. The docstring of `mergeWaits` (`apps/desktop/src/daemon/daemon-pull-request.ts:660-671`) says why it is needed. A person's change of the route clears `routeChange` once its commit lands (`daemon-route.ts#RouteSubject.routeCommitted`). The chain that commit owes starts later, through `queueChange` and `resumeChain` (`daemon-route.ts:317`, `daemon-chain-start.ts:336`). Between those two points neither condition of `mergeWaits` holds, so "`mergeRead` also reads the branch's head again and merges nothing where it moved". Before this change only one local `git` call stood between that head read and the merge. Now a whole `gh` call stands there. A person who takes the merge back from Owlery while the base is being read can still have the pull request merged at the old head. That breaks `docs/aicd.md` *What holds for every workflow* item 7, which allows a merge "only while no change of the work item's route that the person made waits for its commit and no chain of the work item runs, since that commit moves the head".

The probe showed this. Its stand-in `gh` made an empty commit in the worktree while it answered the base read. At the target the watch then called `pr merge .../pull/1 --squash --match-head-commit 3b1ea3e…`, even though the branch's head had moved to `a861e38…`. With the base read moved ahead of the head read in the clone, the same probe asked no merge of pull request 1 after the commit landed.

The frame ordered this sequence. H1 (`frame/design.md:89`) puts the base read "after every other read and check the merge takes and with nothing of `gh` or git between it and `gh pr merge`". A1 (`frame/design.md:71`) says the same. The rejected `MergeReads` row of `frame/plan.md:20` says "the read is the last call, after the head is read again". The phase record says that `mergeWaits` "stays after the base read, since that read's wait is a turn of the daemon's thread in which a person's change of the route can be stored", and that the docstring of `mergeWaits` "still holds". The first part holds. It covers a change that is still stored, and misses one whose commit cleared it during the read. The docstring's last sentence no longer holds: `daemon-pull-request.ts:626-630` reads the head before the wait it is meant to cover. The two possible windows are not equal. Reading the head last leaves one local `git rev-parse` between the base read and the merge. Reading the base last leaves a GitHub round trip between the head read and the merge. The orchestrator corrects H1, A1 and that row with a correction row, and the fix pass changes the code, its comments and the case as below.

What the fix reaches. The command `git grep -n -i -e "read last" -e "last read" -e "as its last" -e "no call between" -e "after the head is read again" -e "last call before" -e "then the pull request's base on GitHub again" -- <the changed files>` was run at the target. It printed these places that state the order: `apps/desktop/src/daemon/base-again.ts:1`, `apps/desktop/src/daemon/daemon-pull-request.ts:577` and `:628`, `apps/desktop/test/base-again.test.ts:2`, `apps/desktop/test/watch-merge.test.ts:210` and `:228`, `docs/aicd.md:247` ("as its last read before it asks GitHub to merge"), and `frame/design.md:20`, `:89` and `:97`, and `frame/plan.md:17`, `:20` and `:33`. The `docs/aicd.ko.md` sentence "마지막 읽기로 PR의 base를" says the same in Korean. A search on these words is a sample under contract rules 12 and 19, so a statement in other words may escape it. With the fix, the base read is still the last read of GitHub and the last call of `gh`. So the documents can keep "last" if they say "of GitHub" where they now say only "last read". The snippet covers the code. The comment and docstring wording, the case and the frame rows go to the fix pass and the orchestrator as listed.

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts, mergeRead, in place of lines 626-631, the comment at 625 kept
      // `--match-head-commit` pins the head on GitHub and nothing pins the base, so the base is the last read of GitHub before the merge. The branch's head is read after it, since a commit that lands while GitHub answers, as a person's change of the route does, moves the head and owes the inspection again, and `mergeWaits` sees neither its stored change, which the commit cleared, nor the chain it queued. A base that moved or was not read is no merge asked, so the next read judges again.
      const base = await readBaseAgain((args) => ghCall(cli, "pr", "view", args), viewed.url, viewed.base);
      const now = await branchHead(repository.folder, item.branch).catch(() => null);
      if (now !== head || this.mergeWaits(item.id)) return read;
      if (!base.stands) return { ...read, held: base.why };
```

The docstring of `mergeRead` (`:576-580`) then reads: "Where the merge is owed, it reads the pull request's base on GitHub again (`base-again.ts#readBaseAgain`), its last read of GitHub, and then the branch's head again." The case to add stands in `apps/desktop/test/watch-merge.test.ts`. Its stand-in commits in the worktree while it answers the base read, through a flag such as `base-again-commit-<number>`, and the case asserts that no `pr merge` of that pull request follows the commit at that read. The probe's case is that case, and it fails at the target. A1's case at `:228` still holds, since the stand-in notes no `git` call.

```aicd
verdict: fixed e442e0123
answer: `mergeRead` now reads the pull request's base again first, as its last read of GitHub, then the branch's head again and `mergeWaits` in one condition, and then asks `gh pr merge`, so no call of `gh` stands between the head's read and the merge; the comment, the docstring of `mergeRead` and the opening comments of `base-again.ts`, `base-again.test.ts` and `watch-merge.test.ts` say "the last read of GitHub", and the title of the A1/A6 case says "the last call of gh". The fix replaces no mechanism: it keeps the same reads and the same comparisons and moves the base read ahead of the head read. Case of the race: `watch-merge.test.ts` "asks no merge where a commit lands on the branch while GitHub answers the read of the base again, since the branch's head is read after that read (A1)"; the stand-in's flag `base-again-commit-<number>` makes an empty commit in the worktree and notes `landed <number>` while it answers the read of the base, which holds the watch's merge read inside the window between that read and the merge, and the case asserts that no `pr merge` of pull request 1 follows. It ran red against the code before the fix (`OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts -t "a commit lands on the branch"`, exit 1, the received list held `pr merge .../pull/1 --squash --match-head-commit a895329...` after `landed 1`) and green after it. `agentic mutate` over `daemon-pull-request.ts` with `watch-merge.test.ts` and `chain-pull-request.test.ts`: 2 mutants, 2 red, 0 SURVIVED; dropping `now !== head` turned this case and chain-pull-request's #705 Scope item 10 case red, and dropping `this.mergeWaits(item.id)` turned chain-pull-request's case on a stored route change red. The press has no gap of this kind, so its code keeps its order: it reads the head once at the press, and after the base read it calls only `runnable`, which reads the daemon's state with no await before `gh pr merge`; it never read the head again, and item 7 holds the press only to the conditions it reads at the press. Its comment now says "the last read of GitHub in the turn". The evidence command run again at 0ba0f0c55 still prints `frame/design.md:20`, `:89` and `:97`, and `frame/plan.md:17`, `:20` and `:33`, which are the orchestrator's to write under its correction row of *Judgments of the run* (`frame/plan.md:60`, also printed); `trail/phases/phase-1.md:15` and this record, which stand as records of their moment; `apps/desktop/src/daemon/daemon-pull-request.ts:84`, `:88`, `:425` and `:522`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:57`, and `docs/architecture.md:398` and `:525`, where "last read" means something else; and the places this pass and finding 2's rewrote, each now saying "of GitHub". `trail/phases/phase-1.md:11` says the base read "stands after the read of the branch's head again and before `mergeWaits`" and "A head that moved returns before the base is read"; it is false of HEAD and stands as phase 1's record, and HEAD reads the base, then the head and `mergeWaits`, then merges.
location: `apps/desktop/src/daemon/daemon-merge-pull-request.ts:194`, `apps/desktop/test/base-again.test.ts:2`
```

### 2. The policy now says every merge Owlery makes reads its base again, and the release's merge into the default branch does not

```aicd
severity: should
kind: acted-on record
location: `docs/aicd.md:247`, `docs/aicd.ko.md:247`, `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/design.md:97`, `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/design.md:107`, `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/design.md:117`, `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/design.md:122`, `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/changelog.md:5`, `apps/desktop/src/daemon/daemon-release-close.ts:293-330`
evidence: executed `git grep -n -F -e "as its last read before it asks GitHub to merge" -e "as the merges Owlery makes do" -e "마지막 읽기로 PR의 base를" -e "Owlery가 하는 머지처럼" -e "A merge Owlery makes reads" -- docs apps agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request` at the target; read `apps/desktop/src/daemon/daemon-release-close.ts:293-330`, `apps/desktop/src/daemon/release-close.ts:211-214`
```

Why it matters: item 7 of `docs/aicd.md` names two kinds of merge Owlery makes: a work item's pull request into the base the person chose, and the release's pull request into the default branch in the close of a release ("Its one merge into a branch the person merges is a release's pull request into the default branch"). The new sentence follows both and reads "Owlery reads the pull request's base on GitHub once more as its last read before it asks GitHub to merge, and it merges nothing where that base is no longer the base it judged". The press's new sentence ends "as the merges Owlery makes do". The release close's merge (`daemon-release-close.ts#merge`, `:293-330`) does not do this. It checks the base against the default branch once, before its turn (`release-close.ts:214`), and calls `gh pr merge` after its four reads with no base read. The frame keeps that merge out on purpose: *Scope* Out names it as #1107's, and A7 says "the release's merge into the default branch makes the calls it makes today". The policy sentence drops that limit. A reader of the policy, #1107's framer among them since it reads H1 for that merge, would conclude that the release's merge already reads its base again. The changelog heading "A merge Owlery makes reads the pull request's base once more, last" says the same, and its body then limits it to "Where the person gave Owlery a work item's merge".

The `git grep` printed the places above. It is a sample under contract rules 12 and 19. The fix limits each to a work item's pull request. The fix pass rewrites `docs/aicd.md`, `docs/aicd.ko.md` and `changelog.md`. The orchestrator writes the new `to` texts of `## Rule changes` (`frame/design.md:97`, `:107`, `:117`, `:122`) as a correction row. Where finding 1's fix changes "as its last read", the two edits fall on one sentence.

```text
docs/aicd.md item 7, in place of the sentence after "A pull request whose head lacks the base's tip waits, since GitHub runs no check again when a base moves.":
Owlery reads a work item's pull request's base on GitHub once more, as its last read of GitHub before it asks GitHub to merge, and it merges nothing where that base is no longer the base it judged or that read fails, since GitHub holds a merge to the head Owlery names and to no base, and a pull request can be given another base while its merge waits for its turn. The close of a release does not read the release's pull request's base again before its merge.

docs/aicd.md item 7, the press's sentence:
In its turn of the base it reads the pull request's base on GitHub once more, last, and merges nothing where that base is no longer the one it read at the press or that read fails, as Owlery's merge of a work item's pull request does.

docs/aicd.ko.md item 7, the matching sentences:
Owlery는 작업의 PR을 GitHub에 머지해 달라고 요청하기 바로 전에, GitHub에서 하는 마지막 읽기로 그 PR의 base를 한 번 더 읽습니다. 그 base가 Owlery가 판단한 base가 아니거나 그 읽기가 실패하면 아무것도 머지하지 않습니다. GitHub은 머지를 Owlery가 가리킨 head에만 묶고 base에는 묶지 않으며, 머지가 차례를 기다리는 동안 PR의 base가 바뀔 수 있기 때문입니다. 릴리스를 닫는 일은 릴리스의 PR을 머지하기 전에 그 base를 다시 읽지 않습니다.
... 그 base가 누르는 순간 읽은 base가 아니거나 그 읽기가 실패하면 Owlery가 작업의 PR을 머지할 때처럼 아무것도 머지하지 않습니다.

changelog.md, the first bullet's heading:
**A merge Owlery makes of a work item's pull request reads the pull request's base once more, last.**
```

```aicd
verdict: fixed ff2e5f363
answer: `docs/aicd.md` item 7 now says "Before it asks GitHub to merge a work item's pull request, Owlery reads that pull request's base on GitHub once more, as its last read of GitHub, ...", and adds "The close of a release does not read the release's pull request's base again before its merge."; the press's sentence says "once more, as its last read of GitHub, ... as Owlery's merge of a work item's pull request does"; `docs/aicd.ko.md` item 7 matches both sentences and the added one. In `changelog.md` the first bullet's heading is "A merge Owlery makes of a work item's pull request reads the pull request's base once more, as its last read of GitHub", its body says "no other call of GitHub between" and that the head is read after it, and ends with the release close's sentence (moved there in 0ba0f0c55 so "that base" keeps its referent); the third bullet names a work item's pull request and the press. The architecture sentences of the press (`docs/architecture.md:516`, `docs/architecture.ko.md:516`) name the press alone and claim no other merge, and the watch's (`docs/architecture.md:462`) states no base read, so neither changed. The evidence command run again at 0ba0f0c55 prints `frame/design.md:97`, `:107`, `:117` and `:122`, the `## Rule changes` texts the orchestrator writes under its correction row; `trail/phases/phase-1.md:9` and this record, which stand as records of their moment; and `docs/aicd.ko.md:247`, whose match is the new press sentence "GitHub에서 하는 마지막 읽기로 PR의 base를", which is narrowed.
```

## Confirmations

What matched: whether the change does what the issue asks, for the part this work takes. The issue's second *Done when* item asks that the daemon merge "never into the default branch". Before this change the watch read the base once, before its turn and its reads. Now both the watch and the press refuse a base that moved, the default branch among them (`apps/desktop/src/daemon/daemon-pull-request.ts:629-631`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:195-198`). The new cases of `apps/desktop/test/watch-merge.test.ts:239-291` hold this, read. The issue's other two items, and the runs it stays open on, stand outside this work, as `gh issue view 918 --comments` and `routing.md` give them.

What matched: whether what worked before still works, apart from finding 1. Each existing case that merged still lists the same method and `--match-head-commit`, with the new `pr view` before `pr merge` (`apps/desktop/test/chain-pull-request.test.ts:501`, `apps/desktop/test/daemon-merge-pull-request.test.ts:93`), read. The press still checks `runnable` last, with no await between it and `gh pr merge` (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:195-200`), read. `readBaseAgain` never throws, so the watch and the press keep their turn's `finally` (`apps/desktop/src/daemon/base-again.ts:38-52`), read.

What matched: whether the tests protect the change. The diff touches two seams, the watch's call of `readBaseAgain` and the press's call. The phase record's `agentic mutate` runs break each seam, and each break names the case that failed (`trail/phases/phase-1.md`). This round read those claims and did not run the breaks again. Each replaced text is the seam's own line, and each tests command runs the modules on both sides. The one break this round ran (`## Probes`) is the order of the head read and the base read, which no case holds. That is finding 1.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The file holds the pull request subject of the watch, and the change adds one call into `base-again.ts` and its hold, while the read and its judgment stand in their own module as *Scope* item 1 placed them.

Case stands: `apps/desktop/test/base-again.test.ts:51` and `apps/desktop/test/base-tip.test.ts:49`, printed `paired` by `case-candidates.mjs`. The two share a title, but each covers the failure path of a different function, `readBaseAgain` and `readBaseTip`, and neither case reaches the other's unit.

Case stands: `apps/desktop/test/base-again.test.ts:51` and `apps/desktop/test/head-runs.test.ts:86`, printed `paired` by the same command, on the same ground: `readBaseAgain` against `readHeadRuns`.

## Nits

| What differs | Location |
|---|---|
| *Operational impact* says the daemon makes one more call of the person's `gh` "for each merge the watch asks". The press makes one too, since the correction row took it into the work, and that row does not name this section. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is `unverified` at the target. Phase 1 ran six test files, and `gaps.md` gives every other file that `tests-reading.mjs` prints, the built-app files among them, to the broad gate. The label is honest. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/gaps.md` *Not verified*, first row | the orchestrator, at the broad gate (`node scripts/gate.mjs`) |
| Whether a daemon of this build reads the base again and then merges a delegated pull request on GitHub. The merge leaves the machine. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/frame/questions.md` Q1 | a person, as Q1 gives it |
| Whether a press of "Merge" reads the base again and merges on GitHub, on the real path. | `agentory/threads/1797704553-the-daemon-merges-a-cleared-pull-request/gaps.md` *Not verified*, third row | the orchestrator, who takes the run or gives it to a person |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0`, at the repository's top | Exit 0. It named `apps/desktop/src/daemon/daemon-pull-request.ts`: 889 lines, past the guide of 800, and 880 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0`, at the repository's top | Exit 0. It printed two `paired` lines, `base-again.test.ts:51` with `base-tip.test.ts:49` and with `head-runs.test.ts:86`, by title. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_base_window.test.ts` in `<clone>/apps/desktop`, where `<clone>` is a `git clone --no-local` at the target in the round's scratch folder. The probe is `watch-merge.test.ts` copied, with a stand-in flag that makes an empty commit in the worktree while the base read is answered, and one case that asserts no `pr merge` after that commit. | Exit 1. The stand-in noted `pr view .../pull/1 --json baseRefName`, then `landed 1`, then `pr merge .../pull/1 --squash --match-head-commit 3b1ea3e…`. The branch's head was then `a861e38…`. |
| The same command, with `daemon-pull-request.ts` in the clone edited so that `readBaseAgain` runs before `branchHead`, and restored afterwards with `git checkout` | Exit 1, on pull request 2's merge alone, which the probe's assertion also counts and which is legitimate. No `pr merge` of pull request 1 followed `landed 1`. |
