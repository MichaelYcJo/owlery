# Review round 1: 1798349684-a-frame-not-built-reads-as-it-is

```aicd
target: 621ba7871ef899462035e926b7a2839e2520271f against release/next
```

The base is `origin/release/next` at `1af83c526`, which the target holds. The round ran its probes in a clone of its own.

## Findings

### 1. The crafter's place goes back to "Not started" on merged work once one commit of records follows the merge

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/branch-since-base.ts:241`, `apps/desktop/src/daemon/branch-since-base.ts:226`, `apps/desktop/src/shared/protocol-work-item.ts:246`, `apps/desktop/test/branch-since-base.test.ts`, `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/gaps.md:16`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_590_press.test.ts` at the target and with `apps/desktop/src` of `1af83c526`; executed `node scripts/test-in-electron.mjs test/test_tmp_590_git.test.ts test/test_tmp_590_daemon.test.ts`
```

Why it matters: the issue's *Done when* asks that a base that took the branch by a merge commit be held, and the harm it describes is a place that says "Not started" of work that was built. The probe built two commits of code, committed a round, let the base take the branch by a merge commit, and pressed "Mark taken" on a step left for the person. The place said "2 commits" before the merge and after it. After the press it said "Not started", with "1 round" at the proofer's place beside it. At the base of this branch the same press leaves "2 commits".

A merged work item takes such commits in ordinary use. The daemon commits a step marked taken and a decision reversed (`docs/architecture.md`, "The daemon commits a person's word"), and no merge refuses either.

The cause is `buildCommits`. It looks for the base before the merge only where the base holds the head itself. One commit after the merge puts the head ahead of the base, so every commit the base took is left out and the count is 0. `built` is false and `aheadOfBase` is 1, so one of the three parts of `buildReached` is left. The line of `gaps.md` on a base that took a part of the branch says that the number falls, and not that the place reads "Not started".

The fix below was run in the clone. It gives 2 in both histories the target gives 0 in, with the base merged back after the record too. All cases of `apps/desktop/test/branch-since-base.test.ts` and `apps/desktop/test/daemon-reads-build-commits.test.ts` pass with it but the two that count git's processes: a count of a head apart from its base takes one process more, and three more for the probe's work item that went on after the merge, so the pass over its four work items takes 40 in place of 33 where the base moved. It keeps what the replaced lines handle: no base, a base with no distance, a head the base took, a head on the base's own line, and a head apart from the base. The cases it owes are the two histories, in `branch-since-base.test.ts`, and one of the place through the daemon.

The fix stops at one history: a branch brought up to its base by a fast-forward, or a base fast-forwarded to it, and then a commit of records. Nothing there tells the branch's commits, so "Built" (S6) becomes "Not started" at that commit. Read at the same lines and not run. It needs a row of *Cases left out*, or a decision that a merged pull request alone says "Built". H1 of `frame/design.md`, S4, S9, the comment of `buildCommits` and the comment of the field state the count and follow the fix, and the line of `gaps.md` goes.

```ts
  if (base === null) return (await commitsOutside(repo, baseCommit, head, null, directory)).length;
  if (distance === null) throw new Error(`git did not say whether the base's commit ${base} holds ${head}`);
  let count = 0;
  let [at, outside] = [head, distance.ahead === 0 ? await beforeTaken(repo, base, head) : base];
  while (at !== outside) {
    count += (await commitsOutside(repo, baseCommit, at, outside, directory)).length;
    // The branch's own line down to the newest commit of it the base holds: one the base took before the branch went on, or the commit the branch was cut at.
    const own = (await git(repo, ["rev-list", "--first-parent", "--parents", `${baseCommit}..${at}`, `^${outside}`, "--"], BRANCH_OUTPUT_BYTES)).trim().split("\n");
    const held = own.at(-1)!.split(" ")[1];
    if (held === undefined || held === baseCommit) break;
    [at, outside] = [held, await beforeTaken(repo, outside, held)];
  }
  return count;
```

```aicd
verdict: fixed 0f7580b43
answer: `branch-since-base.ts#buildCommits` goes down the branch's own line past each merge by which the base took it, as the record's fix does. One line was added to it: where the count of every commit after the base commit equals the count ahead, which the one read of a repository's branches gives, the base holds none of them and the look behind the merge is not made. For one work item a pass takes 9 processes of git where the base moved, as before. Where the branch merged its base it takes 26 at a new head in place of 25, and where the base took the branch 11 in place of 10. The replaced lines handled five inputs, all kept. No base, the base merged in and a head apart from the base: "leaves out the base's own commits and each merge that brought them". A base with no distance: "throws where git cannot give the commits". A head the base took: "keeps the count of a branch its base took by a merge commit". A head on the base's own line: "counts none where the head stands on the base's own first-parent line". The histories of the finding are held by "goes on counting the commits the base took by a merge commit" and, at the place, by "keeps the count at the crafter's place where a commit of records follows the merge", both red with `branch-since-base.ts` and `daemon-reads.ts` of the target. The skip, the end of the walk and what the daemon hands over were broken alone, five mutants, all red. H1, S4 and S9 of `frame/design.md`, both comments, `gaps.md` and `changelog.md` follow. The fast-forward with a commit of records after it is a row of *Cases left out*, deferred to #2006. The first row there now also names a merge commit by hand with a commit of records after it and nothing else known, which still says "Not started". The table of processes in `trail/phases/phase-1.md` states its own commit. Cases that drive another program: `apps/desktop/test/daemon-reads-build-commits.test.ts` "keeps the count at the crafter's place" and "reads the count with no git process where nothing moved": each read stands on the daemon's pass over the branches, shown reached by the answer to `readLists` in `readNow`; none in `apps/desktop/test/branch-since-base.test.ts`, `apps/desktop/test/submodule-pointers.test.ts`: git, run to its end.
```

### 2. The view "took" is drawn otherwise, and no shot of it is committed

```aicd
severity: must
kind: unforeseen defect
location: `docs/design.md:596`, `apps/desktop/test/screenshots-views.ts:479`
evidence: read `docs/design.md:596`, `apps/desktop/test/screenshots-views.ts:479`; executed `git ls-files agentory/threads/1798349684-a-frame-not-built-reads-as-it-is`
```

Why it matters: `docs/design.md` *A pull request that changes the window carries its screenshots* asks for a shot of each view the change draws otherwise, in the dark and the light of Night watch. In the view "took" the crafter's place says "1 commit" where it said "2 commits". The scene's own wait was changed for it, and `frame/grounding.md` F10 names it. The work item's directory holds no `screenshots/`.

No view of the "not finished" mark is owed. The rule asks for the views of the run that changed, no view of the run draws that state, and it adds no shape: the mark is the one "Gate passed" takes, and the note is a number or two words. `apps/desktop/test/view-approval-line.test.ts` holds both.

```text
Commit these two files of a screenshot run at the fixed head, in the work item's folder screenshots/:
night-watch-dark-took.png
night-watch-light-took.png
```

```aicd
verdict: fixed cd22bc48e
answer: `screenshots/` holds the view "took" in the dark and the light of Night watch, from a run at `6bab303cc`, which holds the fixed code. Both were opened: the crafter's place says "1 commit". The one path they show is the scene's own folder.
location: `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/screenshots/night-watch-dark-took.png`, `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/screenshots/night-watch-light-took.png`
```

### 3. Three texts say that the chain reads no build once the base took the work, and it reads one after a squash; two say that no commit of the base counts

```aicd
severity: should
kind: unforeseen defect
location: `docs/design.md:495`, `docs/design.ko.md:495`, `apps/desktop/src/renderer/view/approval-line.ts:56`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_590_git.test.ts`; executed `git grep -n -e "reads none once" -e "구현을 읽지 않으므로" -e "gives none of work" -- docs apps`
```

Why it matters: after a squash into the base, with the branch not brought up to it, the chain still reads a build. The probe gives `built` true there, and false only once the branch merged the base back. That is the most common state of a squash-merged work item. The command printed the three places, and a statement in other words would escape it.

The same row ends its sentence on what counts with "so no commit the base brought counts", in Korean "기준 브랜치에서 들어온 커밋은 세지 않습니다". `changelog.md` and the field's comment say that they count once the base branch is gone. "The branch's own" says the rule already, so both clauses can go.

```text
docs/design.md
- The chain reads none once the base took the work, so the place has started too where
+ The chain can read none once the base took the work, so the place has started too where
- and changes a path outside the work item's directory, so no commit the base brought counts.
+ and changes a path outside the work item's directory.

docs/design.ko.md
- 기준 브랜치가 작업을 가져간 뒤에는 체인이 구현을 읽지 않으므로,
+ 기준 브랜치가 작업을 가져간 뒤에는 체인이 구현을 읽지 않을 수 있으므로,
- 작업의 기록 폴더 밖의 경로를 바꾼 커밋이며, 기준 브랜치에서 들어온 커밋은 세지 않습니다.
+ 작업의 기록 폴더 밖의 경로를 바꾼 커밋입니다.

apps/desktop/src/renderer/view/approval-line.ts
- That reading gives none of work the base took, so the place has started too
+ That reading can give none of work the base took, so the place has started too
```

```aicd
verdict: fixed 6bab303cc
answer: The three texts say that the chain can read none once the base took the work, and the two clauses on the base's commits are gone, as the record gives them. The same clause stood in the first row of `## Rule changes` of `frame/design.md` and went in cd22bc48e. The three searches of the evidence line print no place.
```

### 4. The case in the built app can read the place as it was drawn before the merge

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/approval-line.test.ts:327`
evidence: read `apps/desktop/test/approval-line.test.ts:130`, `apps/desktop/test/approval-line.test.ts:323`, `apps/desktop/test/approval-line.test.ts:337`
```

Why it matters: this case is the run on the real path of S1, S2 and S4. `placeOnce` waits until a second client holds the new head, which does not say that the window took the same lists. It then waits for the note, and at the merge of the base ("Not started" again) and at the merge into the base ("1 commit" again) that note already stands from the step before. So a window one message behind passes both steps on the old drawing, and a defect in either would pass with it. The view's fact "Base" carries the count ahead and is drawn from the same lists, so waiting for it ties the read to the state.

```ts
      // The fact "Base" is drawn from the same lists as the place, and each act changes its count, so the note read beside it is the one those lists give.
      await app.until(`document.getElementById("view-fact-list").textContent.includes(${JSON.stringify(`main · ${String(aheadOfBase)} ahead`)}) && document.querySelector('#view-detail section.approval .place[data-role="crafter"] .note')?.textContent === ${JSON.stringify(note)}`, `the crafter's place of Zeta as ${note}`);
```

```aicd
verdict: fixed 6bab303cc
answer: `placeOnce` waits for the count ahead in the view's fact "Base" and for the note in one look, as the record gives it. With the part of `approval-line.ts#buildReached` that reads a head the base holds broken, the case fails at the merge into the base: "the window never showed the crafter's place of Zeta as 1 commit, beside a base it is 0 ahead of". Cases that drive another program: `apps/desktop/test/approval-line.test.ts` "draws the crafter's place Not started, a mark and no button": each read of the place stands on the window's lists after the act, shown reached by the wait for the fact "Base" at the act's count beside the note.
```

### 5. The wait of the view "took" says that the place counts the merge, and it counts it no more

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots-views.ts:479`
evidence: executed `git grep -n -F "read against its first parent, and not" -- apps`
```

Why it matters: the line changed the note it waits for from "2 commits" to "1 commit" and kept the sentence that gives the reason for 2. That sentence is what a person reads when the wait runs out, and it then describes the defect as the rule. The command printed this line alone.

```text
- whose crafter's place counts the commit it took and the merge, read against its first parent, and not its routing's commit
+ whose crafter's place counts the commit it took, and neither the merge nor its routing's commit
```

```aicd
verdict: fixed 6bab303cc
answer: The wait says that the place counts the commit it took, and neither the merge nor its routing's commit. The search of the evidence line prints no place. Cases that drive another program: none in `apps/desktop/test/screenshots-views.ts`: the words of one wait.
```

### 6. No case holds the base that the count of a work item with no branch is read against

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-reads.ts:351`, `apps/desktop/test/daemon-reads-build-commits.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-branch-making.test.ts test/daemon-creation.test.ts test/daemon-creation-panes.test.ts test/daemon-reads-build-commits.test.ts test/daemon-reads-branches.test.ts test/daemon-reads-branches-pane.test.ts` with the base of that line taken as null
```

Why it matters: a work item whose branch Owlery could not make stays on a detached head, and its base comes to the count from this line and not from `readBranches`. With the line handing over no base, all 79 cases of the files that read such a work item pass, and its number would count the base's commits again after a merge of the base. The mark would still be right, since `built` is read apart, so what a person would see is a number too high.

```text
A case in the group "the build's commits": the world's work item stored with `branch: null`, its worktree detached at a commit of code
beside its records, and a branch of its name held by another worktree or a git that refuses the switch, as
test/daemon-branch-making.test.ts makes it, so no branch is made; the base moved and merged in by a merge commit.
The lists then carry `branch: null` and `buildCommits: 1`.
```

```aicd
verdict: fixed 0f7580b43
answer: "counts none of the base's commits for a work item whose branch git refuses to make, once its detached worktree merged the base" holds it, with a git that refuses the switch. The count it expects is 3 and not the record's 1: no routing names the directory of a work item with no branch, so its two commits of records count too, as H1 has it where no directory is found. With the line that reads the base there taken out, it fails. Cases that drive another program: `apps/desktop/test/daemon-reads-build-commits.test.ts` "counts none of the base's commits for a work item whose branch git refuses to make": each read stands on the daemon's pass, shown reached by the answer to `readLists` in `readNow`.
```

## Confirmations

What matched: whether the change does what the issue asks. Yes in these cases, over real git (`## Probes`) or by reading `apps/desktop/src/renderer/view/approval-line.ts:70`: records alone; records and a merge of the base, once and twice; code beside a merge of the base, one resolved by hand among them; a build a merge alone holds; code and its revert; an empty commit; a commit of records and code; a cherry-pick from the base; a rebase; a squash, before and after the base is merged back; a base that took the branch by a merge commit while the head stays; a shallow clone; a detached head. No in the case of finding 1.

What matched: whether what worked before still works. `apps/desktop/src/shared/new-inspection.ts` is the base's file, so no offer changed. A pass with nothing moved takes one process of git as before. A window of an earlier build reads the same fields, with a null count as the count of every commit, as before. A daemon of an earlier build sends no `framed` of the head, and the window then reads its reading of the worktree. No in the case of finding 1.

What matched: whether the tests protect the change. The breaks the phase records claim cover the wiring of the count, of `built` and of the frame at a new head, at a moved base, at a lost directory and at a git that fails, and each names a case that reads that wiring. Finding 1's history has no case, and neither has the seam of finding 6.

What the build chose, judged as code:

- `buildReached` says "Not read" where the build was read as none, the count was not, and the base holds the head or a review or a merge is known. The count alone decides there, so the words are true.
- `buildCommits` tells no count where git gave no distance to a base it named. That is right: the base may hold the head.
- A head with no directory of the work item reads as no frame, and presence goes by the name in the tree. The chain's order reads both so, and the lists are to follow it.

The place beside the chain's step and the button, read through the daemon in the probe:

- A plan with a phase left and a build: "1 commit, not finished", where the chain owes the phase. The button says "First inspection", as at the base.
- A round record written and not committed: "1 commit, not finished" beside "1 round" at the proofer's place. The chain reads the head, where the build is still owed, so the crafter's place agrees with what a press does.
- A plan and no build: "Not started" with "Continue chain". A build whose round is committed: "1 commit", with no phase owed.

`changelog.md` was read sentence by sentence against the code, its title too. Each holds at the target, and the bullet on work the base took by hand needs no further history once finding 1 is fixed. "A passed gate" is right: a failed run gives no commit in `recorded.gate`. In `docs/product.md` and `docs/product.ko.md` each sentence of the changed item holds, and the two editions of both documents say one thing.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` printed one file.

One subject: `apps/desktop/src/daemon/commit-reads.ts` every unit of it reads commits and their paths from git, and the two lines it gained are the comments of two such reads.

Cases that drive another program:

- `apps/desktop/test/approval-line.test.ts` "draws the crafter's place Not started, a mark and no button": the press that opens the view stands on the work item's line, shown reached by the wait of `createBranched` and the click's own; the read of the place after the first commit of records and after the commit of code stands on the note, shown reached by the wait at line 327, where the note changes; the read after the merge of the base and after the merge into it stands on the window's new lists, shown reached by nothing: finding 4
- `apps/desktop/test/daemon-reads-build-commits.test.ts` each case that reads after an act: the read stands on the daemon's pass over the branches, shown reached by the answer to `readLists` in `readNow` at line 70; the read of a daemon started again stands on its `ready`, which waits up to 60 s for the first pass
- `apps/desktop/test/daemon-record-reads.test.ts` "says Framed at the framer's place once a commit of the branch holds the frame" and "keeps what the worktree says of the frame where git refuses to list it": each read stands on that pass, shown reached by `listsRead`
- `apps/desktop/test/daemon-record-reads.test.ts` "says Framed where the records of an archived work item hold the frame": the read after the archive stands on the archive, shown reached by its `done`; the read before the branch is read stands on a git held at that read, released only after `ready` was taken
- `apps/desktop/test/daemon-record-reads.test.ts` "reads the rounds and the last block of the gate's record": each read stands on an `inbox` that carries the round, the gate's block or the verdict written after the frame
- `apps/desktop/test/daemon-loose-records.test.ts` "refuses a person's press over an uncommitted `withheld` verdict" and `apps/desktop/test/daemon-new-inspection.test.ts`, the case that presses over an uncommitted frame: the press stands on a pass made after the verdict or the frame was written, shown reached by lists that carry the issue written after it
- `apps/desktop/test/daemon-new-inspection.test.ts` the two cases on a merge of the base: the read stands on lists at the commit just made, shown reached by the wait for `branchHead`
- `apps/desktop/test/daemon-branch-record.test.ts` "are those of the head a commit moved the branch to while the folder is gone" and `apps/desktop/test/daemon-branch-facts.test.ts` "are, once the first pass after a restart ended": the read stands on the daemon's pass, shown reached by the answer to `readLists`
- none in `apps/desktop/test/branch-since-base.test.ts`, `apps/desktop/test/submodule-pointers.test.ts`, `apps/desktop/test/chain-standing.test.ts`: git, run to its end; `apps/desktop/test/view-approval-line.test.ts`: nothing; `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-inbox.test.ts`, `apps/desktop/test/daemon-reads-branches.test.ts`: a comment or an expected count beside waits that stood; `apps/desktop/test/screenshots-views.ts`: one expected note

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite over both phases | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

Each ran in `apps/desktop` of a clone in the round's scratch directory, and none is in the tree.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_590_press.test.ts`, a build of two commits with a round, taken by a merge commit, then `markStepTaken` | at the base: "2 commits" after the press, count 2; at the target: "Not started", count 0, `built` false, 1 ahead |
| `node scripts/test-in-electron.mjs test/test_tmp_590_git.test.ts`, the histories of git at the target | count and `built`: a conflict resolved by hand 1, true, and 1, true after a second merge of the base; a cherry-pick with the base merged back 1, false; an empty commit 0, false; records and code 1, true; its revert 2, false; taken 2, false; a record after it 0, false; the base merged back after that 0, false; a squash 1, true; the base merged back 1, false; detached 1, true; shallow 1, true, and the same once its base moved; a base whose merge names the branch as its first parent 0, false |
| The same file, with each of `log.follow`, `log.showRoot`, `log.diffMerges`, `log.decorate`, `log.abbrevCommit`, `log.date`, `log.showSignature`, `format.pretty`, `color.ui`, `diff.ignoreSubmodules` and `diff.noprefix` set | the count and `built` did not change, with a directory and with none |
| `node scripts/test-in-electron.mjs test/test_tmp_590_daemon.test.ts`, the places and offers of a plan of two phases | at the target as `## Confirmations` gives them; at the base the crafter's place read "1 commit" and finished with a phase left, with the same offers |
| The same file, git's processes of a pass over four work items of one repository | nothing moved: at the base: 1, at the target: 1. The base moved: at the base: 29, at the target: 33. The base took one of the four, and moved again after it: at the base: 29, at the target: 34 |
| `node scripts/test-in-electron.mjs test/test_tmp_590_press.test.ts test/test_tmp_590_git.test.ts test/test_tmp_590_daemon.test.ts test/branch-since-base.test.ts test/daemon-reads-build-commits.test.ts` with the fix of finding 1 | "2 commits" after the press, and 2 in both histories; red alone in "starts one git process for a count" and "reads the count with no git process where nothing moved", which count processes |
| `node scripts/test-in-electron.mjs` over the six files finding 6 names, with `stands = await baseStands(…)` of `daemon-reads.ts` giving a null `base` | no case failed: 79 passed |
