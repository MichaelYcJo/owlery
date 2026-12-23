# Review round 2: 1798045724-a-build-that-waits-for-archived-work-starts

```aicd
target: a6f500481, fixes d44ef141a..a6f500481
```

The *hold* is the wait of a build on the work it is built after, `apps/desktop/src/daemon/daemon-prerequisites.ts`. Its *turn* reads every chain that rests on it again. The *look* is the daemon's list of a repository's open pull requests, `apps/desktop/src/daemon/pull-request-find.ts`.

The four closes hold and the code has no open defect. The three findings are sentences that are false in some case. The base's merge `35f0b2978` changed nothing by hand, so its text was read as the tree the work stands in and not reviewed.

## Findings

### 1. The rules on the hold and on the watch leave out reads this work adds, and other sentences of theirs do not hold in every case

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:580`, `docs/architecture.md:581`, `docs/architecture.md:493`, `docs/architecture.ko.md:580`, `docs/architecture.ko.md:581`, `docs/architecture.ko.md:493`, `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/frame/design.md`
evidence: executed `git grep -n -F -e 'is read again only when the hold is' -e 'reads each open pull request of a work item again' -e 'the sentence names that pull request too' -e 'as often as an open pull request whose checks have settled' -- docs apps agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts`; read `apps/desktop/src/daemon/daemon-prerequisites.ts:124`, `apps/desktop/src/daemon/take-base.ts:60`, `apps/desktop/src/daemon/prerequisite-hold.ts:156`, `apps/desktop/src/daemon/daemon-pull-request.ts:522`, `apps/desktop/src/daemon/pull-request-watch.ts:66`
```

Why it matters: an agent reads these paragraphs as the rule. Each row below names the sentence and the case that breaks it.

| Sentence | The case |
|---|---|
| "A local base is read again only when the hold is: at a write of the store ..., at the daemon's start and at a person's start of the chain" | Since d84735fcf the hold is also read once the run that rested a chain on it has ended. A start need not be a person's either, as where the hold on a request lifts |
| "Of an archived one that stores an open pull request, the sentence names that pull request too" | An issue can have an archived work item with an open pull request and a newer one that is not archived. The sentence then speaks of the newer one alone, and M6 of `frame/design.md` says so |
| "as often as an open pull request whose checks have settled" | One whose checks have settled is read every 30 seconds while GitHub's head is not the commit pushed, as the paragraph at line 493 says. The archived one is read every five minutes whatever its checks and its head |
| "the base holds its merge commit, which the daemon reads after a fetch where the base is a remote's branch" | The daemon fetches only where the clone's copy of the base does not hold the commit |
| "starts the build with no person's act, a local base's at the next read of the hold" | A fetch that failed leaves the build waiting for the next read of the hold as well, and the chain's own sentence says so |
| Line 493: "reads each open pull request of a work item again on a timer", and the sentences on the look after it | An archived work item is read and looked for only while a resting chain waits for it, and what the look finds for it is not "followed from then on" |

The fourth, the fifth and the last stood before this work. They are named here because the orchestrator asked for every such sentence, and the last one because this work gives an archived work item a read of its own.

The `check:` line under the rule also lacks `prerequisites-turn.test.ts`, which holds when the hold is read again.

The `to` texts of `frame/design.md` `## Rule changes` quote line 580 and line 581, so they have to follow, and each other sentence replaced here owes an item there. The search is a sample on the words of the facts. It printed the two lines of `docs/architecture.md` and the quotes in `frame/design.md`, and the Korean edition was read beside them.

```md
<!-- docs/architecture.md:580, each in place of the sentence or clause it corrects -->
The build starts once the stored pull request of each reads `merged` and the base holds its merge commit, for which the daemon fetches a remote's base where the clone's copy does not hold it;
A local base is read again only when the hold is: at a write of the store that changes what it reads, once a run that rested a chain on the hold has ended, at the daemon's start and at a start of the chain. Its sentence says that the wait lasts until the branch is brought up and that a start of the chain reads it again.
Where the sentence says of a work item that it was archived, and that one stores an open pull request, it names that pull request too.
While a chain rests on this wait, the daemon reads from GitHub the open pull request that each archived work item it waits for stores, at most once each 5 minutes whatever its checks say, and at once when a window connects or a person has the lists read again, so it finds the merge of that one too.
..., in a commit of its own, and starts the build with no person's act, at the next read of the hold where the base is a local one or its fetch failed.

<!-- docs/architecture.md:581, in the `check:` line after apps/desktop/test/daemon-prerequisites.test.ts -->
apps/desktop/test/prerequisites-turn.test.ts

<!-- docs/architecture.md:493 -->
The daemon then reads each open pull request of a work item that is not archived again on a timer
<!-- and after "is followed from then on, and where two are, none is." -->
Of an archived work item, the daemon reads or looks for a pull request only while a resting chain waits for it, as the rule that opens **A work item's build waits until the pull request** states.

<!-- docs/architecture.ko.md:580 -->
base가 remote의 브랜치이고 clone이 가진 그 브랜치가 머지 커밋을 담고 있지 않으면, 데몬은 fetch한 뒤에 다시 읽습니다.
로컬 base는 붙잡음을 다시 읽을 때만 다시 읽습니다. 붙잡음이 읽는 것을 바꾸는 저장소의 쓰기, 체인을 붙잡음에 쉬게 한 실행의 끝, 데몬의 시작, 체인의 시작이 그때입니다. 문장은 그 브랜치가 머지 커밋을 담을 때까지 기다린다는 것과 체인을 시작하면 다시 읽는다는 것을 말합니다.
문장이 어떤 작업을 보관되었다고 적고 그 작업에 열린 PR이 저장되어 있으면, 문장은 그 PR도 적습니다.
검사의 상태와 상관없이 많아야 5분에 한 번 읽고, 창이 연결되거나 사람이 목록을 다시 읽게 하면 바로 읽습니다. 그래서 그 PR의 머지도 알아냅니다.
로컬 base이거나 fetch가 실패했으면 붙잡음을 다음에 읽을 때 시작합니다.

<!-- docs/architecture.ko.md:581, in the `check:` line after apps/desktop/test/daemon-prerequisites.test.ts -->
apps/desktop/test/prerequisites-turn.test.ts

<!-- docs/architecture.ko.md:493 -->
그 뒤로 데몬은 클라이언트가 붙어 있든 없든 데몬이 시작할 때부터 PR이 열려 있는 동안 보관되지 않은 작업마다의 열린 PR을 타이머에 맞춰
<!-- and after "둘이면 어느 것도 지켜보지 않습니다." -->
보관된 작업의 PR은 쉬는 체인이 그 작업을 기다리는 동안에만 읽거나 찾습니다. **작업의 구현은, 설계가 그 작업보다 먼저 머지되어야 한다고 적은 작업마다** 로 시작하는 규칙이 그것을 정합니다.
```

```aicd
verdict: fixed aebaaa8ee
answer: the round's wording was pasted in each place it names, in both editions, with the test in the check lines
```

### 2. The changelog and the pull request's text promise more than the code does in five places

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/changelog.md`, `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/pr.md`
evidence: executed `git grep -n -F -e 'does not hold as open only while' -e 'the build starts' -e 'pull request as open' -e 'no longer missed' -e 'nothing running' -e 'opened by hand from its branch' -- agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/changelog.md agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/pr.md`; read `apps/desktop/src/daemon/pull-request-find.ts:44`, `apps/desktop/src/daemon/prerequisite-hold.ts:63`, `apps/desktop/src/daemon/daemon-clients.ts:414`
regression: round-1#2
```

Why it matters: a person reads both as what the release does. The first item of *What this does not cover* came with e5c4bf34c, whose text is the wording round 1 proposed, and that wording was wrong. The frame has it right in M8.

- **"Owlery looks for a pull request it does not hold as open only while a build waits."** That is so for an archived work item alone. For any other one, Owlery looks about every five minutes with no build waiting.
- **"Once Owlery has read the merge and finds it on the base branch, the build starts"**, in both files. A build that is also built after other work goes on waiting for that.
- **"Where Owlery holds the archived work item's pull request as open, the sentence of the wait says ..."**, and "the waiting work item names it" in `pr.md`. Where the issue has a newer work item that is not archived, the sentence speaks of that one.
- **"A change made while Owlery decides whether a build has to wait is no longer missed."** The two kinds of change the item goes on to name are what the fix covers. A base branch brought up by hand is no write Owlery sees.
- **"With every window closed and nothing running, the daemon ends"**. It stays while a chain rests on an account's usage limit.

`pr.md` also says "Owlery looks for one that a person opened by hand from its branch" without the two conditions the changelog gives, a pushed branch and no other work item with a branch of the name.

```md
<!-- changelog.md, *What changes*, first item, third sentence -->
Once Owlery has read the merge and finds it on the base branch, the build starts and you press nothing, unless it waits for other work too.

<!-- changelog.md, second item, after the bold sentence -->
Where the sentence of the wait says that a work item was archived, and Owlery holds that one's pull request as open, the sentence now names the pull request by its number and says that it is still open, so you can see what is left to merge. Where the issue has a newer work item that is not archived, the sentence speaks of that one.

<!-- changelog.md, fourth item, the bold sentence -->
**An archive or a merge that comes while Owlery reads whether a build has to wait is no longer missed.**

<!-- changelog.md, *What this does not cover*, first item, first sentence -->
Where Owlery holds no open pull request of an archived work item, it looks for one only while a build waits, and only among the open ones.

<!-- changelog.md, *What this does not cover*, last item -->
- With every window closed, nothing running and no work item waiting for an account's usage limit, the daemon ends after about a minute, also while a build waits for other work. It reads the merge once you open Owlery again.

<!-- pr.md, second paragraph, second sentence -->
Once Owlery has read the merge and finds it on the base branch, the build starts by itself, unless it waits for other work too. This also holds where the other work item was archived while the waiting one's run still read whether to wait.

<!-- pr.md, second paragraph, last sentence -->
Where the waiting work item says that the other one was archived, and Owlery holds that one's pull request as open, it names the pull request.

<!-- pr.md, third paragraph, first sentence -->
Where the archived work item has no pull request in Owlery, or a closed one, and its branch was pushed, Owlery looks for an open one that a person opened by hand from that branch, unless another work item of the repository has a branch of the same name.
```

```aicd
verdict: fixed aebaaa8ee
answer: the round's wording was pasted in each place it names
```

### 3. Four comments state when the hold is read or what the watch reads, and leave out a case

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-prerequisites.ts:161`, `apps/desktop/src/daemon/daemon-parts.ts:185`, `apps/desktop/src/daemon/daemon-chain-start.ts:435`, `apps/desktop/src/shared/protocol-github.ts:103`
evidence: executed `git grep -n -F -e 'a chain that rests or stops, and a pull request' -e 'its turn at a write of the store that owes one' -e 'Of an archived work item, "the last read"' -- apps/desktop/src`; read `apps/desktop/src/daemon/daemon-prerequisites.ts:137`, `apps/desktop/src/daemon/daemon-chain-run.ts:385`, `apps/desktop/src/daemon/merged-meanwhile.ts:120`, `apps/desktop/src/daemon/daemon-pull-request.ts:433`
recurs: round-1#1
```

Why it matters: the finding shares the method `PrerequisitesSubject.changed` with finding 1 of round 1, and its comment still holds the belief that finding came from.

- `changed` says that "a chain that rests" owes a turn at its write. A run writes its rest while the chain still stands in `chains`, so where no other chain rests, that write owes nothing. The end of the run asks for the turn.
- The member `prerequisites` of `DaemonParts` names the turn "at a write of the store that owes one" alone. The turn also comes at the daemon's start and at the end of a run that rested.
- `startBringUp` says that "the watch reads no archived work item". The watch's turn now reads some. What its argument needs is that the watch merges none.
- The head of `PullRequest` gives "the last read" its sense for an archived work item alone. The read of a running chain that finds the pull request still open (#1892) succeeds and stores nothing too, so `readAt` stays there as well.

```ts
// daemon-prerequisites.ts, in the comment of `changed`, in place of "So a creation, ... writes again owes none."
   * request's number, state and merge commit. So a creation, an archive, a
   * restore, a removal, a chain that stops, and a pull request stored in
   * another state each owe one while a chain rests on it, and a sentence the
   * turn writes again owes none. A run writes its chain's rest before it has
   * ended, so that write owes one only for another chain at rest, and the
   * run's end asks for this chain's (`builtAfterAt`).

// daemon-parts.ts, the member `prerequisites`
  /** The hold of a build on the work it is built after: its read at the step `build`, its turn at the daemon's start, at a write of the store that owes one and at the end of a run that rested a chain on it, and which archived work items the resting chains wait for. */

// daemon-chain-start.ts, in the comment of `startBringUp`, in place of "The watch reads no archived work item, and"
   * The watch merges the pull request of no archived work item, and

// protocol-github.ts, the head of `PullRequest`, in place of its second and third sentences
 * "The last read" below is the last one that stored. The read a running chain
 * makes stores a merge alone (`daemon/merged-meanwhile.ts`). While a resting
 * chain waits for an archived work item (`daemon/archived-pull-request.ts`), a
 * read that finds its stored pull request still open, or that fails, stores
 * nothing, so `readAt` and `failure` stay as they were, and one that stores
 * adds no event to `failedChecks`, so a check can stand failed in `list` with
 * none.
```

```aicd
verdict: fixed aebaaa8ee
answer: the round's wording was pasted in each place it names
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `builtAfterAt` asks for the turn once the promise of the run settles, and that promise is `runChain`'s own, which takes the chain out of `chains` in its `finally` (`daemon-chain-start.ts:286`, `daemon-chain-run.ts:473`). The probe of round 1, run again at this target, now has the chain name #7 as archived with its pull request open, and 39 reads of it followed where none did. The paths into and out of the unit were read:

- A run that ends by a throw settles through the `catch`, and the turn passes over a chain that stopped.
- A daemon that closes meanwhile runs no further step of the queue (`daemon.ts:445`), and the next daemon's start asks for a turn.
- Each run of one work item reads the hold itself, so a second run and a second rest each ask again.
- A turn under way cleared `queued` as it began, so an ask during it queues another. One queued and not begun reads the store after the ask.
- An archive of the waiting work item empties `seen` where it alone rested, and changes what `seen` compares where another rests, so its restore owes a turn in both.

The turns end. The turn and the run read the hold with the same function, plan and head, so a turn that starts a run finds the hold passed there too. A read that throws starts a run that stops with the reason. In the probe no further fetch of the hold came in the 2 seconds after the turn that followed the rest.

```aicd
confirms: round-1#2
```
What holds: the changelog, `pr.md` and M8 now say that a pull request merged before a build waited is not found. The new sentence's own defect is finding 2.

```aicd
confirms: round-1#3
```
What holds: the head of `PullRequest` and the comment of `pushed` name the archived reads and both places that store the empty string (`protocol-github.ts:103`). Finding 3 widens one sentence of it to a read of #1892.

```aicd
confirms: round-1#4
```
What holds: both comments name the read of an archived work item's pull request (`github.ts:75`, `daemon.ts:130`).

What matched: with #1878 and #1877 in the tree, an archived work item whose folder was removed and whose branch was deleted is found as a prerequisite by the issue its store gives, also after a restart. A waiting work item archived with its folder removed, whose prerequisite merged meanwhile, costs no call while both are archived. Its restore puts the folder back before the store says that it is not archived, and the build then started (*Probes*).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. The two cases of `prerequisites-turn.test.ts` hold two different windows, the run's read and the turn's read, and the daemon case holds the first of them with a daemon.

What matched: the seams the fixes touch are the end of a run and the reset of `seen`. The close names a red run for each and the one mutant that survived with the commit that turned it red, so this round broke none again.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` stands at 989 lines, as in round 1, and the fixes did not touch it.

The look by a reused branch name is left as it is, by the orchestrator's decision, and the changelog names it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the lint and the typecheck | the whole tree | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_race.test.ts test/prerequisites-turn.test.ts` in the clone's `apps/desktop`, the first case: that of round 1, which then notes when the hold's stand-in remote was last asked | the chain named #7 as archived with pull request #1 open, 39 calls of `gh` followed the rest in about 4 seconds, and no fetch came in the last 2 of them |
| the same run, its second case: the first archived with its folder removed and its branch deleted, the second at rest on it and then archived with its folder removed, the first merged on the base, the daemon started again, 500 milliseconds waited, the second restored | 0 calls of `gh` while both were archived. After the restore the first's pull request was stored merged and the second's chain reached its build |
| the same run, `prerequisites-turn.test.ts` | its 2 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `daemon-pull-request.ts`: 989 lines, 978 at the merge base |
