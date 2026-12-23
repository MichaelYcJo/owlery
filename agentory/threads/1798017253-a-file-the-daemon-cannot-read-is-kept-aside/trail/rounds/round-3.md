# Review round 3: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

```aicd
target: 2e1e94ee1, fixes 0d33a5ff1..2e1e94ee1
```

The range holds a merge of `origin/release/next` at `0c25fe594`. The merge changed no line by hand. This round read the branch's own commits, and the merged tree where #1706 meets this work.

## Findings

### 1. After an unread `repositories.json` that states its counts is put back, the ids given meanwhile are given again, with a release and pending comments under them

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/repositories.ts:372`, `apps/desktop/src/daemon/repositories.ts:368`, `apps/desktop/test/repositories-file.test.ts`, `apps/desktop/test/daemon-unsaved-edits.test.ts`, `apps/desktop/test/daemon-repositories.test.ts:128`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/design.md:17`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/plan.md:17`
evidence: executed the probe case Q2 in `## Probes`, at the target and with the snippet; read `apps/desktop/src/daemon/worktree-archive.ts:303`
recurs: round-2#1
```

Why it matters: Owlery reads a release as another repository's, and shows a comment written for one work item on another. Round 2's first finding stood in the same constructor of `RepositoryStore` and called a list that states its counts safe. That holds until the list is put back, and round 2 did not run the put-back.

The probe ran this sequence:

1. The list holds repository 1 and work item 1, and states the next ids 2 and 2. One value of it does not read, as a later build might write one.
2. The person adds a repository and a work item meanwhile. Each takes the id 2. A release of that repository stands in `releases.json`, and a pending comment on that work item in `line-comments.json`.
3. The repaired list is put back in place of the new one. The release then belongs to no repository.
4. The person adds a third repository with a work item. Each takes the id 2 again. The release shows the third repository's folder, and the new work item counts the pending comment.

By the code, an archive of the later work item that removes its folder is refused too where the earlier one was archived so, since a store of that id stands already. A creation drops the times and the pane records of its id, and a start drops the unsaved edit.

The base does the same, so this work does not make it worse. The frame draws only where the unread list states no counts, and *Scope* item 7 promises the ids for that case alone. For `accounts.json` the frame already takes no stated count. With the same rule here, a list that states its counts and one that states none are one case. With the snippet the ids given meanwhile were drawn, the third repository took 2, the release showed no folder and no comment was counted.

This is the second finding of its chain, after round 2's first, and not the third.

```ts
    const drawn = this.file.setAside() !== null || (read === null && this.awaited);
```

The fix pass also owes these:

- Five cases expect the stated counts and fail against the snippet: in `apps/desktop/test/repositories-file.test.ts` the one that opens "starts empty where the file is not a list of repositories", the one that opens "keeps aside a store of a shape this build does not read" and the one that opens "leaves a refused file it cannot move"; in `apps/desktop/test/daemon-unsaved-edits.test.ts` the one that opens "gives no work item made later the id of an edit that waits"; and in `apps/desktop/test/daemon-repositories.test.ts` the one that opens "keeps aside a `repositories.json` it cannot read".
- A new case holds the put-back.
- After the snippet only a group's count of the unread file is still used, so what `storeRead` takes of such a file can go, and with it the comment at line 367.
- The sentences on the stated counts change: the class docstring of `RepositoryStore`, the comment in `apps/desktop/src/daemon/daemon-creation.ts` on the times, *Scope* item 7, *The state files* with its row of `repositories.json`, A25, the row of `plan.md` that opens "Ids of work items start above the edits that wait", and both documents with their items of `## Rule changes`.

```aicd
verdict: fixed 1fc37460c
answer: The next id of a work item, of a repository and of a request is drawn beside each unread list, one that states its counts among them. `storeRead` now takes nothing of a list it refuses, so the condition on the draw stands as it was and covers both kinds, and the finding's line adds nothing to it. The group's count of such a list goes too: a group's id begins from 1 in each case, since it is read with its repository or its work item alone. The replaced code kept an unread list's stated ids from being given again, and a drawn id does that too, since no count reaches it. Paths into the constructor's draw: a list that is unread and moved, with counts or without (the cases that open "keeps aside" and "starts empty" of `repositories-file.test.ts`); one that is unread and not moved ("leaves a refused file it cannot move"); no list beside one kept aside before ("says that an unread list stands, and where"). Paths out: the put-back (the new case that opens "gives, once an unread list that states its counts is put back"), a release beside the list (A25 of `daemon-releases.test.ts`, now for both kinds), and an edit that waits above the drawn id ("gives no work item made later the id of an edit that waits"). With the stated counts taken again, the cases of these files that hold a list with counts fail, `daemon-repositories.test.ts` among them. The case of the waiting edits holds the ids passed over, and fails with that call taken out. The sentences the finding names changed in 1fc37460c and de7813470, the items in 809ceb480. The rule on the pane records in both documents said that the ids begin again after a refused list that stated none, which no longer held since the draw, and is corrected too. Both nits are taken.
location: `apps/desktop/src/daemon/state-file.ts`, `apps/desktop/src/daemon/daemon-creation.ts`, `apps/desktop/test/daemon-releases.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/changelog.md`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: beside a list that states no counts, the next ids of a repository, a work item and a request are drawn, and the case A25 of `apps/desktop/test/daemon-releases.test.ts:569` holds the release apart until its own list is back. That case ran green beside the probes. Finding 1 is the case the close did not claim.

```aicd
confirms: round-2#2
```
What holds: the text names the unread file at each start. In the probe it named the one just kept aside, the same one at the next start, and the earlier one once that was gone. With the earlier one put back, the text was gone and the edit showed on its work item.

```aicd
confirms: round-2#3
```
What holds: `changelog.md:9` removes at that start only the edits and the ready worktrees of what the list does not hold then.

```aicd
confirms: round-2#4
```
What holds: `protocol.ts`, `endAdd`, both case titles, the frame and the changelog say how the number is counted, and no sentence names the account by its id.

```aicd
confirms: round-2#5
```
What holds: both editions name `panes.json` beside `repositories.json`, and the folder the cut take moved the ready worktree to. The docstring of `ReadyKeeper.start` says when the other folder stays, as `apps/desktop/src/daemon/ready-worktree.ts` does it.

What matched: whether the path to a wrong account that `5da204f62` closes is closed. The path is one that round 2's confirmation of round 1's first finding missed. The probe gave 1,467 accounts over 60 run folders. Each folder met up to twelve unread files or put-backs in a random order, and some of the ids stayed named. No id was given twice. The order of two draws no longer matters: a draw below a named drawn id is raised above it by a second draw, and a draw above it stands alone. A counted list put back goes on far below every drawn id, unless something still names one, which is then passed by a draw. The two losses the documents name together are the one path left.

What matched: whether the same holds for the other lists. A work item's id goes on above the waiting edits by the same function. A repository's and a request's id are told of no named id, and need none: they are drawn anew, and a count from one draw reaches another draw only by the stated chance. Finding 1 is the exception.

What matched: whether the number stays inside what a file and a parser hold. A step adds less than 2^47, so at least 64 steps above a named id pass before a number no longer holds the sum. `idAbove` then goes on by one. The highest id of the probe was near 7.4 times 10^14, below 2^53. The status line's reader, `chain/store.ts` and `releases.ts` take any whole number a double holds exactly.

What matched: whether anything of the mutant stayed. `f234a06f8` changed one line under `apps/`, `77fb075ca` changed that line back, and the file at the target is the one of `5306db062`.

What matched: what a person sees of a release with no repository, by the code. The dialog "Open a release" lists the releases of its repository, so it shows none of it, and the close, the milestone's read and the hold pass it over. The person puts the list back, and the release is there again. Where the list cannot be repaired, the person can open the same version again on the repository added anew, since `standingRefusal` refuses only a tag, a closed milestone and a release Owlery holds there. The changelog says that the release waits.

What matched: whether each sentence of the status line's text holds. An edit of an archived work item goes with the archive, so one waits only where the daemon's end cut that archive. It then goes, and does not show, once the list is back. A daemon that cannot list its folder says so and names no path. That needs a folder it can enter and not list, and the case of `state-file.test.ts` holds it.

What matched: where #1706 and this work meet. `ArchiveSubject.recover` leaves on disk a store whose work item the list does not hold, and owns it again once the list is back. It matches the id, the repository's folder and the worktree. `ReleasesSubject.workItemsOf` asks for a store by a listed work item's id, and a drawn id names no store of an earlier work item.

What matched: each item of `## Rule changes` against the diff of `docs/`. Each `from:` stands in the base and each `to:` at the target, in both editions, the merged sections among them.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the chain command's stages alone, and this range did not touch it. It stands at 996 lines.

The lines `case-candidates.mjs --new` prints are all `paired`, and the ones rounds 1 and 2 judged stand as they said. The group that `daemon-unsaved-edits.test.ts:311` stands in now names other cases beside it. They share the shape of two calls that compare a value, and each holds its own function's answer, so the case stands.

## Nits

| What differs | Location |
|---|---|
| "After some sixty such steps" is the least number of steps, with each draw at its highest; the row reads right as "After sixty-four such steps or more" | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/plan.md:13` |
| "one more than the accounts you have added by then" counts an account removed since, which the code does not; "one more than the accounts you keep beside System default then" holds | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/changelog.md:11` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at one commit | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/gaps.md` *Not verified* | the orchestrator, at the broad run |
| The built app's status line at the target; this round did not start the built app | `apps/desktop/test/role-bundle-app.test.ts` | the orchestrator, at the broad run |

## Probes

The probe was one file, `test_tmp_round3.test.ts`, in a clone at the target, run with `node scripts/test-in-electron.mjs` in `apps/desktop`. The clone is deleted.

| Command | Result |
|---|---|
| Q1, 60 run folders with twelve random steps each: accounts handed over and made, an unread `accounts.json`, or an earlier one put back | 1,467 accounts, no id given twice, the highest 744376282146583 |
| Q2, a list that states its counts, unread and then put back | the ids given meanwhile were 2 and 2; after the put-back the release showed no folder; the repository and the work item added then took 2 and 2, the release showed that repository's folder, and the work item counted one pending comment |
| Q3, an edit beside two kept lists | the text named the newer file at two starts, then the earlier one; with that one put back it said nothing, and the edit showed on work item 1 |
| Q1 to Q3 with `repositories-file.test.ts`, `repositories.test.ts`, `daemon-unsaved-edits.test.ts`, `daemon-repositories.test.ts` and `daemon-releases.test.ts`, with the snippet of finding 1 applied | the ids given meanwhile were drawn, the release showed no folder and no comment was counted; 119 cases passed, and the five that finding 1 names failed |
