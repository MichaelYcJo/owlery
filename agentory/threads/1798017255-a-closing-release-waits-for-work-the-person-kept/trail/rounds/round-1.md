# Review round 1: 1798017255-a-closing-release-waits-for-work-the-person-kept

```aicd
target: 166d57741 against origin/release/next
```

This is the work item's first round, so it carries no fact from an earlier round. `origin/release/next` stood at `633f055f8`, which the target merges. The probes ran in a clone at the target.

The first two findings come from one change: the close now takes each pull request's state from the store alone, and the watch now reads a pull request whose worktree is gone. The third is about sentences.

## Findings

### 1. A release waits for ever for a pull request that merged after it was closed and opened again, and its row says the pull request was closed without a merge

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-release-close.ts:368`, `apps/desktop/test/daemon-release-left-out.test.ts`, `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/frame/design.md:44`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_daemon.test.ts -t PROBE1` (at the target and with `apps/desktop/src` of `633f055f8`); read `apps/desktop/src/daemon/daemon-release-close.ts:365-370`, `apps/desktop/src/daemon/pull-request-watch.ts#watches`, `apps/desktop/src/daemon/pull-request-find.ts#lookedFor`, `apps/desktop/src/daemon/pull-request-find.ts:22`
```

Why it matters: this is the wait without an end that the issue's last *Done when* item is about, in a state the base did not have. A person closes the pull request of work whose merge they kept. The watch stores it closed. The person opens it again and merges it before the watch's next look, which comes at most once each five minutes, or while the Mac sleeps or the daemon is stopped.

From then on nothing in the daemon learns of the merge. `watches` follows an open pull request alone. The look that stands in for it lists open ones alone (`LIST_ARGS`, `--state open`), so a merged one is never found. The store keeps `closed`, the close reads the store alone (`:368`), and the release waits at every read. The row says that the pull request was closed without a merge, which is false. The one way on is to archive the work item, and the row does not say so.

The base ended this wait. Its `openClose` read a delegated work item's pull request as merged where GitHub's list of the pull requests into the branch names it merged, and the same read of the close still fetches that list (`pulls.merged`). The probe takes the delegated work item 2 of `addWork` with a routing that keeps the merge, stores its pull request closed, then has GitHub read it merged:

- With the base's sources: the release merged and read `closed`.
- At the target: the release still read `closing` after 30 seconds of reads 200 ms apart, with the sentence that the pull request was closed without a merge.

A14 of `frame/design.md` promises that "work whose pull request merged ends the wait", and the frame's *Scope* item 5 and the second row of `## Removes` have the build take the exception out. Its ground, that the watch stores the merge, holds for a pull request the store holds open and not for one it holds closed. The two A14 rows on a merge go from open to merged alone, so no case holds this state.

The replaced line handled one thing, a merge GitHub lists and the store lacks, for delegated work. The fix keeps that and gives it to each work item of the release, since work the person kept in the window meets the same state. With this fix the probe's release read `closed` at the target.

```ts
// apps/desktop/src/daemon/daemon-release-close.ts, in place of line 368
      // The watch follows an open pull request alone, and its look lists open ones alone, so one stored closed that was opened again and merged between two looks stays stored closed. GitHub's list ends the wait for it.
      const merged = pulls.merged.some(({ number }) => number === item.pullRequest?.number);
      const pullRequest = item.pullRequest === null ? null : { number: item.pullRequest.number, state: merged ? "merged" : item.pullRequest.state };
```

The fix pass also owes a case in `apps/desktop/test/daemon-release-left-out.test.ts` that stores the pull request closed, then has GitHub read it merged, and waits for the release's end. The docstring of `openClose` says the work items are read "as the store holds them" and needs the addition. The orchestrator owes the frame's *Scope* item 5 (its last sentence), A14, and the second row of `## Removes`.

```aicd
verdict: fixed 715b758be
answer: The close reads a work item's pull request as merged where GitHub's list names its number merged, for each work item of the release, and the store takes that merge for one it held closed, with the merge commit GitHub names. Without the store's step the work item's row and view would go on saying closed, since the window reads the stored pull request, which nothing else reads again. The step stands before the hold is applied, so it reaches delegated work the hold leaves out too, and the window is sent the lists. The replaced line handled one thing, a merge GitHub lists and the store lacks, for delegated work: it is kept, for each work item. The list is read with `--paginate` over every state, so it has no last page that hides a merge. The cases that end in A14 hold work kept in its routing, work kept in the window, delegated work left out, and one the watch still reads open; each failed with the two source files of 2b8efaaa0. The step was first built after the hold (177fe527c), where the mutant that drops the send of the lists survived; the case on delegated work left out closes it, and each of the five mutants of the step at 715b758be failed a case. Two standing cases, one in each of the other two files, had GitHub's list name a pull request merged that the case calls open, and their lists now say what the case says. On the real path, a daemon with the person's own `gh`, held to reads, stored #1886, which it held closed, merged with its commit and named #1852 alone as closed without a merge; the sources of 2b8efaaa0 named both.
location: `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/test/daemon-release-left-out.test.ts`, `apps/desktop/test/daemon-release-close.test.ts`, `apps/desktop/test/daemon-release-settle.test.ts`
```

### 2. Owlery never merges work the person gave it once the worktree is gone, a release ships beside it, and nothing says why

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:659`, `docs/architecture.md:481`, `docs/architecture.ko.md:481`, `apps/desktop/test/daemon-pull-request.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_daemon.test.ts` (PROBE2, at the target and with `apps/desktop/src` of `633f055f8`); read `apps/desktop/src/daemon/daemon-pull-request.ts:650-664`, `apps/desktop/src/renderer/view/facts.ts:300-326`, `docs/architecture.md:481`
```

Why it matters: the closing release leaves delegated work out because Owlery merges it after the tag. Where the worktree's folder is gone, `mergeRead` finds no directory of the work item and returns the pull request as read (`:659`), with no sentence. So Owlery makes no merge at this read or any later one, and the release has already gone.

Before this change the read itself failed there, and the work item's view said so. The change makes the read succeed and takes that sentence away without putting another in its place. The probe gave Owlery the merge of work 2, removed its worktree, let the release close, and read the stored pull request after the hold had ended:

| Sources | `failure` | `held` |
|---|---|---|
| base, worktree gone | `gh pr view did not start: …` | none |
| target, worktree gone | none | none |
| target, worktree stands | none | the sentence of why Owlery does not merge it |

The paragraph the change adds its sentence to says, of the merge: "Where the merge is not owed or does not go through, the pull request carries the sentence that says why, which the work item's view shows under it." That is false for the state the added sentence introduces. The table of `trail/phases/phase-3.md` names that neither the merge nor the rewrite acts there, and says what the person is told of the rewrite alone. The rewrite's sentence is right.

The state of a worktree that stands without a directory of the work item returns as silently, and did so before the change, so the fix leaves it.

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts, in mergeRead, after `if (item.branch === null || viewed.state !== "open") return read;`
    if (mergeChosen(item) && !existsSync(item.worktree)) return { ...read, held: "The folder of the work item's worktree is gone, so Owlery cannot read its records there and does not merge the pull request. Merge it on GitHub yourself." };
```

With this line, the probe's pull request held that sentence. The fix pass also owes the docstring of `mergeRead` a clause on it, and a case in `apps/desktop/test/daemon-pull-request.test.ts` on a work item whose route gives Owlery the merge and whose worktree is gone. That file stands at 978 lines of 1000, so the case may stand better beside the watch's merges in `apps/desktop/test/watch-merge.test.ts`.

```aicd
verdict: fixed 177fe527c
answer: `mergeRead` says that the worktree's folder is gone, why Owlery does not merge the pull request, and that merging it on GitHub is left to the person, before it reads git. The wording departs from the paste-ready text: the sentence stands under a draft and under one no inspection cleared, where "Merge it on GitHub yourself" would ask for a merge that may not be ready. The condition on `mergeChosen` is left out, since the read of the watch enters `mergeRead` only where Owlery owes the merge, by the window or by the routing it last read. The two rows in `watch-merge.test.ts` hold it with the branch standing and with the branch gone, with no merge asked, and fail with the sources of 2b8efaaa0 and with the line taken out. On the real path the daemon stored the sentence under an open pull request and under an open draft, each with its worktree and its branch gone, and the sources of 2b8efaaa0 stored none. `docs/architecture.md:481` and its edition need no change: the sentence they say the pull request carries now stands.
location: `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/test/watch-merge.test.ts`
```

### 3. The documents say that one kind of work the person kept is not waited for, and there are others

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:565`, `docs/architecture.ko.md:565`, `apps/desktop/src/daemon/release-left-out.ts:86`, `apps/desktop/src/daemon/release-left-out.ts:8`, `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/changelog.md:5`, `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/frame/design.md:55`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_unit.test.ts`; executed `git grep -n -F -e "One such work item the close" -e "It may leave out one work item whose" -e "One such state is left" -e "작업이 하나 있습니다. 같은 브랜치" -e "One state stays outside"`
```

Why it matters: a release that shipped without such work cannot be taken back, so a person reads this sentence to know when they must look themselves. Each of these places says that exactly one state is left. `mayLeaveOut` answered that the work may be left out in each of these states too, where the stored route gives Owlery the merge and a routing keeps it with the person:

- The routing that keeps the merge stands only in commits the branch in the clone lacks, as ones pushed from another machine. The module reads no remote, and its header says so.
- The worktree's routing keeps the merge and one of its other rows does not read, such as a mistyped `Review` answer, while the branch's head gives Owlery the merge. H1 has such a text count as no routing.
- The work item has no branch yet and its worktree holds the routing. H1 has the close leave it out.
- The routing at the branch's head is a link. `trail/phases/phase-2.md` names it.

The behaviour is what H1 states, and none of these is new with the change. What is wrong is the count. The header of `release-left-out.ts` also says that "where an answer cannot be read, the close waits", which the second state breaks: a text that does not read as a routing is taken as none.

The command above printed the statements in the changelog, the two editions, the module's docstring, H1, and the two `to:` lines of `## Rule changes`. It searches words, so it is a sample. The wording that holds follows. The rule's items in `frame/design.md` take the same text as the documents, and H1's last sentences are the orchestrator's.

```text
docs/architecture.md:565, in place of the sentence that opens "One such work item the close does not wait for":
A work item holds the close only by what these two reads show. So the close does not wait for one that has no branch yet, nor for one whose routing that keeps the merge stands only in commits its branch in the clone lacks, as ones pushed from another machine, or does not read as a routing. Nor does it wait where the release already holds the work item's directory, as after an earlier pull request of the same branch, the branch is then renamed with the new name not committed, and its worktree does not show the routing under that name, since nothing there tells that routing from another work item's.

docs/architecture.ko.md:565, in place of the three sentences from "닫는 일이 기다리지 않는 작업이 하나 있습니다." to the paragraph's end:
작업은 이 두 읽기가 보여 주는 것으로만 닫는 일을 붙잡습니다. 그래서 아직 브랜치가 없는 작업은 기다리지 않습니다. 머지를 사람에게 남긴 라우팅이 다른 컴퓨터에서 올린 커밋처럼 클론의 브랜치에 없는 커밋에만 있거나 라우팅으로 읽히지 않는 작업도 기다리지 않습니다. 같은 브랜치의 앞선 PR이 머지된 뒤처럼 릴리스가 이미 그 작업의 디렉터리를 갖고 있고, 그 뒤에 바꾼 브랜치의 새 이름이 커밋되지 않았으며, 워크트리에도 새 이름을 적은 라우팅이 보이지 않는 작업도 기다리지 않습니다. 그 라우팅을 다른 작업의 라우팅과 가를 것이 거기에 없기 때문입니다.

release-left-out.ts:8-9, in the header, in place of "so where an answer cannot be read, the close waits.":
so where a read fails, the close waits. A text that does not read as a routing is no failed read: it is no routing.

release-left-out.ts:86, in the docstring, in place of the paragraph's first clause up to "in a routing:":
It may leave out work whose merge the person kept in a routing that neither
read shows: one of a work item with no branch, one that stands only in
commits the clone's branch lacks, and one that does not read as a routing.
It may also leave out this work:

changelog.md:5, in place of "One such state is left: where the release already holds":
The release still ships without work whose kept merge stands only in commits you pushed from another machine and Owlery's clone does not hold. Also, where the release already holds
```

```aicd
verdict: fixed 177fe527c
answer: Both editions, the two items of `## Rule changes`, the module's header and docstring and the changelog say by which routings the close waits, and count no states. The text departs from the paste-ready one in two ways. That one says the close does not wait for a work item with no branch yet, which is false of work whose merge the person kept in the window, so each sentence is on work the person gave Owlery in the window. It also ties the last state to a routing of the same work, and the read leaves out each routing that names another branch in a directory that already held one, so the text states that rule and gives the earlier pull request as its example. The ten items of `## Rule changes`, applied to the text of `origin/release/next`, give both editions byte for byte. The finding's `git grep`, run again, prints this record alone: its own `evidence:` line and its paste-ready text, which quote the old sentences. The link at the branch's head, which the finding lists fourth, reads as no routing, so "does not read as a routing" covers it.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/src/daemon/release-left-out.ts`, `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/changelog.md`, `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/frame/design.md`
```

## Confirmations

What matched: the change does what the issues ask, but for finding 1. A1 to A5 hold the rename whose commit a hook refused, with the daemon's own rename and a real hook. A9, A10 and A12 hold that a failed read lifts no hold. `git grep -n '#1837' -- docs/architecture.md docs/architecture.ko.md` prints nothing, and the pull request of work whose worktree is gone reads closed. For #1838, the moved cases stand in a file of their own with its header and layer.

What matched: what worked before still works, but for findings 1 and 2. Read: each place that lifts a hold. `keep` with `holdsSince: null` is reached from the release's own pull request viewed as closed, from every counted work item archived, and from `liftsHold`. A read that fails in `mayLeaveOut` keeps the work item counted, so it does not reach the second of these.

What matched: the tests protect the change, but for the cases findings 1 and 2 name. The seams the diff touches are the close's call of `mayLeaveOut`, its calls of `liftsHold` and of the reads behind it, and each call that takes `ghFolder`. The phase records claim a break of each with a failing case on both sides, and reading the replaced texts against the diff shows that each is the seam, so this round broke none again.

What matched: no state was found in which the hold lifts early. A second pull request of the same branch is not the stored number, so the list of open pull requests still holds the close. A pull request stored closed counts as not merged. A worktree in a rebase, detached or on another branch is read beside the branch's head and never in its place.

What matched: a wait names its work item and has a way on. The row names the work and its pull request, the held work item's own sentence offers the person's merge, and archiving ends the wait. The row does not say that a routing could not be read, or that a worktree on another commit is why, as before the change.

What matched: `gh` in the repository's folder reaches no wrong repository. The view, the comments and a check's output go by the stored pull request's address, and both folders share one clone's settings. Where the repository's folder is gone too, the call does not start and the stored pull request keeps its state with that failure.

What matched: the gaps in the table of `trail/phases/phase-3.md` are filled as the table says and break no other reader, but for the fourth, which is finding 2.

What matched: the paragraph on the read of a pull request's checks, where the merge met a conflict, holds the words of both work items in both editions. The base's text with the ten items of `## Rule changes` applied is each edition at the target, byte for byte.

What matched: the one line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, `paired`, names the two tables of `apps/desktop/test/release-left-out.test.ts` at `:59` and `:67`. They share a body and hold opposite answers over different states, so both stand.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch of a work item's pull request, its read, its body and its merge, and the three added lines name the folder those reads run in, so nothing is to split.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds what the daemon stores of a pull request it reads, and the added case is one more state of that read.

## Nits

| What differs | Location |
|---|---|
| The row on #1542 says that the two works change the architecture document in different sections, far apart, and the merge met a conflict in one paragraph both add to. | `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a release that GitHub itself merges and tags waits for renamed work (Q2, a person's) | `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/frame/questions.md` | a person |
| Whether a kept merge that stands only in commits pushed from another machine should hold the close, as by comparing the stored pull request's head with the branch's | `apps/desktop/src/daemon/release-left-out.ts` | the orchestrator, as an issue of its own |
| The build's run on the real path for A14 and its mutation runs, read as claims and not run again | `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/trail/phases/phase-3.md` | the broad run for the cases; the orchestrator for the real path |

## Probes

Each command ran in `apps/desktop` of the round's clone. The probe files copied the harness of `daemon-release-left-out.test.ts` and `release-left-out.test.ts`. The clone is removed.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_daemon.test.ts -t PROBE1`: delegated work 2 with a kept routing, `closed-1002` set, the row awaited, then `closed-1002` dropped, `merged-1002` set and `closePull(1002, true)`, then a wait for the release to read `closed` | At the target: exit 1, still `closing` after 30 seconds. With the base's `src`: exit 0. At the target with finding 1's fix: the release read `closed` |
| `node scripts/test-in-electron.mjs test/test_tmp_daemon.test.ts`, PROBE2: work 2 with a routing that gives Owlery the merge, its worktree removed or not, the stored pull request read four seconds after the release closed | The table of finding 2. With finding 2's fix, `held` holds its sentence |
| `node scripts/test-in-electron.mjs test/test_tmp_unit.test.ts`: `mayLeaveOut` in the four states finding 3 lists | `true` in each |
