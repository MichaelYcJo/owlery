# Review round 2: 1798349684-a-frame-not-built-reads-as-it-is

```aicd
target: d2ff2176d9f888df7c4467a3fbe4f1f307ef4c1b, fixes 621ba7871..d2ff2176d
```

The range holds two merges of the base, up to `30ce940ec`, neither with a resolution that `git show` prints for the code. The round read the branch's own commits `0f7580b43`, `6bab303cc` and `cd22bc48e`, and held the work item against the merged tree. It ran its probes in a clone of its own.

## Findings

### 1. Merged work goes back to "Not started" or "Your session" after a commit of records where no round, gate's run, verdict or pull request is known, as on a route judged direct

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/approval-line.ts:75`, `apps/desktop/src/daemon/branch-since-base.ts:237`, `apps/desktop/src/daemon/daemon-reads.ts:410`, `apps/desktop/src/shared/protocol-work-item.ts:250`, `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/frame/design.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_590_direct.test.ts` at the target, with `apps/desktop/src` of `1af83c526` and with the fix below; executed `node scripts/test-in-electron.mjs test/test_tmp_590_many.test.ts`
reopens: round-1#1
recurs: round-1#1
```

Why it matters: the close of round 1's finding 1 holds where a round is known, and it leaves the same symptom where nothing is, which its `answer:` says. The first row of *Cases left out* defers that case to #2013 and #2006. The deferral does not stand, by the plugin's `skills/implement/frame-reading.md` *Each case left out is decided before the build*: something that worked at the base no longer does in it, and the harm the issue describes comes in it.

The case is ordinary use. A route the orchestrator judged direct runs no round, no gate and no inspection, so nothing is ever known there, and the judgment itself leaves the person one step, "Look at the work". The probe ran that route to its end with the destination "Stop at the branch", merged the branch by hand with a merge commit, and marked the step taken, which the daemon commits. At the base of this work the crafter's place says "1 commit" throughout. At the target it says "1 commit" until the mark, and then "Your session", whose mark says "Your session builds the work". A routing that names the crafter gives "Not started" in the same history.

The row's ground does not hold for this case. It says that git gives the same answer as for code that was taken back. The daemon's walk already tells the two apart: it counts these commits at a head the base took by a merge commit, and code taken back is held by no base. Only the window does not learn it, since `buildReached` reads "the base took it" from `aheadOfBase` alone, and one commit of records makes that 1.

The fix below was run in a second clone. It takes no process of git more. The place says "1 commit" after the mark, and so does the place of a named crafter in `test_tmp_590_many.test.ts`. The cases of `branch-since-base.test.ts`, `daemon-reads-build-commits.test.ts`, `submodule-pointers.test.ts` and `view-approval-line.test.ts` pass, code taken back (S3) and a branch brought up to its base (S7) among them, once the two callers in the tests read `count`. It replaces no reading: `aheadOfBase` of 0 still says that the base took the work.

It owes a case of the words, one of the count's second answer beside code taken back, and one through the daemon. These statements follow it: the comment of `buildCommits` and of `buildReached`; `docs/design.md` and `docs/design.ko.md`, the row "The approval line", as given below; S4 without "where one of S5's four is known"; the first row of *Cases left out*, "No field is added" in S16, C2 and *Operational impact* of `frame/plan.md`; the first line of `gaps.md` `## Not done`; and the first bullet of "What still reads otherwise" in `changelog.md`. The list is a reading of those files and not one search.

```diff
--- a/apps/desktop/src/daemon/branch-since-base.ts
-export async function buildCommits(…): Promise<number> {
+export async function buildCommits(…): Promise<{ count: number; taken: boolean }> {
-  if (head === baseCommit) return 0;
-  if (base === null) return (await commitsOutside(repo, baseCommit, head, null, directory)).length;
+  if (head === baseCommit) return { count: 0, taken: false };
+  if (base === null) return { count: (await commitsOutside(repo, baseCommit, head, null, directory)).length, taken: false };
-  if (count === distance.ahead) return (await commitsOutside(repo, baseCommit, head, base, directory)).length;
-  let own = 0;
+  if (count === distance.ahead) return { count: (await commitsOutside(repo, baseCommit, head, base, directory)).length, taken: false };
+  let [own, taken] = [0, false];
-    own += (await commitsOutside(repo, baseCommit, at, outside, directory)).length;
+    const found = (await commitsOutside(repo, baseCommit, at, outside, directory)).length;
+    own += found;
+    // The base holds `at` at every look but one from the base's own tip.
+    taken ||= found > 0 && outside !== base;
-  return own;
+  return { count: own, taken };
--- a/apps/desktop/src/daemon/daemon-reads.ts
     `buildCommitsOf` gives { buildCommits: count, buildTaken: taken }, and { buildCommits: null, buildTaken: false } where git fails;
     both calls spread it into the reading, and a lost directory keeps both of `held`.
--- a/apps/desktop/src/daemon/daemon-work-items.ts, daemon-creation.ts
     `BranchReading.buildTaken: boolean`, sent beside `buildCommits`, and false at a creation.
--- a/apps/desktop/src/shared/protocol-work-item.ts
+  /** Whether the base took a commit `buildCommits` counts by a merge commit, also where the branch then went on. False where the count is null. Absent where `buildCommits` is, and from a daemon of an earlier build. */
+  buildTaken?: boolean;
--- a/apps/desktop/src/renderer/view/approval-line.ts
-  const taken = workItem.aheadOfBase === 0;
+  const taken = workItem.aheadOfBase === 0 || workItem.buildTaken === true;
--- a/docs/design.md
-the base holds the branch's head;
+the base holds the branch's head, or took a commit that counts here by a merge commit;
--- a/docs/design.ko.md
-기준 브랜치에 브랜치의 head 커밋이 있는 것,
+기준 브랜치에 브랜치의 head 커밋이 있거나 여기서 세는 커밋을 기준 브랜치가 머지 커밋으로 가져간 것,
--- a/agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/changelog.md
-It does after a fast-forward, after a squash that the branch then merged back, and after a merge commit that a commit of the records then follows.
+It does after a fast-forward, and after a squash that the branch then merged back.
```

```aicd
verdict: fixed 9eb660112
answer: `buildCommits` says beside the count whether the base took a commit that counts, `WorkItem.buildTaken` carries it, and `buildReached` reads it beside a count ahead of 0, as the record gives it. It takes no process of git more, which "starts one git process for a count" holds. Beside it, a commit that the base's own line holds now counts where its routing trailer names the work item, and then the base took it. That costs one `log` more, in the state where the walk ends on that line and in no other. The class is how a commit reaches the base, with the case that holds each path of the unit. By a merge commit, the branch then going on or taken again: "goes on counting the commits the base took by a merge commit". By a fast-forward either way, with the trailer, without one, with another work item's and with the name in a sentence: "counts, where the branch's line stands on the base's own". By a squash merged back, taken-back code and a branch whose records alone were taken: "says that the base took none of code that was taken back". No base, the base merged in and a head apart: "leaves out the base's own commits and each merge that brought them". A base with no distance: "throws where git cannot give the commits". Through the daemon, over a direct route with the press "Mark taken", after a merge commit and after a fast-forward: "keeps the count at the crafter's place on a direct route". A directory that is gone: "keeps the count its directory was read by". A failed read: "gives a null count and a null build". The words: "keeps the crafter's place started once the base took the work". Thirteen breaks of the new parts were each run and twelve failed a case; the thirteenth, git's option to unfold a trailer, changed no reading and was taken out. Without a trailer the fast-forward stays as it was, and so does the squash merged back: the first two rows of *Cases left out* say why, and that the place showed a number there before this work. The statements the finding lists follow the code. Cases that drive another program: `apps/desktop/test/daemon-reads-build-commits.test.ts` "keeps the count at the crafter's place on a direct route" and "keeps the count its directory was read by": each read stands on the daemon's pass over the branches after the act, shown reached by the answer to `readLists` in `readNow`, and after the press by the commit the daemon makes; none in `apps/desktop/test/branch-since-base.test.ts`, `apps/desktop/test/submodule-pointers.test.ts`: git, run to its end; none in `apps/desktop/test/view-approval-line.test.ts`, `apps/desktop/test/daemon-run.ts`, `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-inbox.test.ts`, `apps/desktop/test/daemon-reads-branches.test.ts`, `apps/desktop/test/daemon-repositories.test.ts`: the words of a value, or a name in a list of fields
```

### 2. The field's comment and H1 count commits that a merged branch brought up to its base no longer counts

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/shared/protocol-work-item.ts:249`, `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/frame/design.md`
evidence: executed `git grep -n -F 'took by a fast-forward does not count'`; executed `node scripts/test-in-electron.mjs test/test_tmp_590_fuzz.test.ts`; read `apps/desktop/src/daemon/branch-since-base.ts:228`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is the comment of `WorkItem.buildCommits`, which `0f7580b43` rewrote with H1. The frame says "Built" of a merged branch brought up to its base, since no count can be told (S6), and the code gives 0 there. The rewritten sentences say otherwise. A commit counts where the base did not hold it before the merge commit by which it took the branch, "so the count stays as it was", and the one exception they name is a commit the base took by a fast-forward. Here the base took the commits by a merge commit, and the branch was the one fast-forwarded. The text before the fix said that the count is 0 where the head stands on the base's first-parent line, which held. The comment of the function still says it. The same sentence is false of a base whose merge names the branch as its first parent, the history that #2006 holds.

The search prints the two places. One text serves both.

```text
Replace: A commit the base took by a fast-forward does not count, since nothing there tells the branch's commits from the base's.
With: Where a commit of the branch's own line stands on the base branch's first-parent line, as after a fast-forward either way, neither it nor one before it counts, since nothing there tells the branch's commits from the base's.
```

```aicd
verdict: fixed 4b5b85aca
answer: The comment of the field and H1 say that a commit of the branch's own line on the base's first-parent line, and one before it, counts only where a routing trailer names the work item, as after a fast-forward either way. The record's sentence says that none counts there, which held until finding 1's commit, so the text differs from it by the trailer. The code gives 0 of a merged branch brought up to its base with no trailer, "counts none where the head stands on the base's own first-parent line", and counts those a trailer names, the last part of "counts, where the branch's line stands on the base's own". The search of the evidence line prints this record alone.
```

## Confirmations

```aicd
confirms: round-1#2
```
What holds: `git ls-files` prints the two shots, and both were opened. The crafter's place says "1 commit" in the dark and in the light of Night watch, and the only path drawn is the scene's own.

```aicd
confirms: round-1#3
```
What holds: `docs/design.md:495`, `docs/design.ko.md:495` and `apps/desktop/src/renderer/view/approval-line.ts:56` say that the chain can read none. A search for the old words prints round 1's record alone.

```aicd
confirms: round-1#4
```
What holds: `placeOnce` of `apps/desktop/test/approval-line.test.ts` takes the note beside the count ahead of the fact "Base". The merge into the base changes that count from 3 to 0 while the note stays, so a stale look does not satisfy the wait.

```aicd
confirms: round-1#5
```
What holds: `apps/desktop/test/screenshots-views.ts:479` says that the place counts the commit it took, and neither the merge nor the routing's commit.

```aicd
confirms: round-1#6
```
What holds: with the base taken out of what `daemon-reads.ts` reads for a work item with no branch, "counts none of the base's commits for a work item whose branch git refuses to make" fails, alone of the 14 cases of its file.

What matched: the line that skips the look behind the merge. Where the base holds the base commit, the commits after the base commit hold every commit the head is ahead by, so equal counts mean that the base holds none of them. The two sets can differ in members and not in size only once the base was rewritten, and the base then has to take a commit of the branch that does not descend from the base commit. Random histories, with amended and reset bases and rebased branches in half of them, gave no read where the line and the whole walk part, 31 of the equal reads coming after the base had taken the branch. In the other half the count was the model's at each read. No history was found in which the line is wrong.

What matched: whether what worked before still works, over the merged tree. #2130 changes no reading the count or the build stands on, and #2127 changes the inbox's line and the view's words on a chain, and neither the approval line's code nor a sentence of this work. Finding 1 is the exception to this question.

What a pass costs once a commit of records follows the merge, against the target of round 1, with twelve work items of one repository all in that state: 145 processes in place of 97 where the base moves, 337 in place of 289 where all twelve heads moved, and 1 where nothing moved. That is four more for each work item at a move and none between moves. The pass at a moved base took 449 ms in place of 292 ms, one run each. An archived work item takes none.

`changelog.md`, the changed rows and items of both editions of `docs/design.md` and `docs/product.md`, the frame, `gaps.md` and the comments of the diff were read sentence by sentence against the code. Those that do not hold are the statements the two findings name and the nit below.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line for a case of the branch.

One subject: `apps/desktop/src/daemon/commit-reads.ts` every unit of it reads commits and their paths from git; it stands at 826 lines, two of them this work's.

Cases that drive another program:

- `apps/desktop/test/daemon-reads-build-commits.test.ts` "keeps the count at the crafter's place", "counts none of the base's commits for a work item whose branch git refuses to make" and "reads the count with no git process where nothing moved": each read stands on the daemon's pass over the branches after the act, shown reached by the answer to `readLists` in `readNow`
- `apps/desktop/test/approval-line.test.ts` "draws the crafter's place Not started, a mark and no button": each read of the place stands on the window's lists after the act, shown reached by the count ahead of the fact "Base", which each act changes, beside the note
- none in `apps/desktop/test/branch-since-base.test.ts`, `apps/desktop/test/submodule-pointers.test.ts`: git, run to its end; `apps/desktop/test/screenshots-views.ts`: the words of one wait

## Nits

| What differs | Location |
|---|---|
| "After a fast-forward between the branch and its base, a later commit of the records makes the place say "Not started"" is false of a branch brought up to its moved base before its code was committed, which says "1 commit" after such a commit. Text: "Finished work that reads "Built" after a fast-forward between the branch and its base reads "Not started" once a commit of the records follows, whatever Owlery knows of it." | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/changelog.md` *Changelog: the approval line reads a build and a frame from the work item's branch* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the other two histories of the first row, a base fast-forwarded by hand and a squash that the branch merged back, may stay deferred. The place showed a number there at the base, which is the bar finding 1 names. No reading of git tells them, so a stored reading or an answer of the owner's settles it. Round 1 left this unsaid | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/frame/design.md` *Cases left out* | the orchestrator |
| The suite over both phases and the fixes | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

Each ran in `apps/desktop` of a clone in the round's scratch directory, and none is in the tree.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_590_press.test.ts`, round 1's probe: a round known, taken by a merge commit, then `markStepTaken` | "2 commits" before the merge, after it and after the press |
| `node scripts/test-in-electron.mjs test/test_tmp_590_git.test.ts`, round 1's histories | a commit of records after the merge 2, and 2 with the base merged back, where round 1 read 0; each other count as round 1 gave it, and the same with the skipping line passed by |
| `node scripts/test-in-electron.mjs test/test_tmp_590_direct.test.ts`, a route judged direct, merged by hand with a merge commit, then the look marked taken | at the base: "1 commit" at each of the three; at the target: "1 commit", "1 commit", then "Your session", with count 1, 1 ahead, `built` false; with finding 1's fix: "1 commit" at each |
| `node scripts/test-in-electron.mjs test/test_tmp_590_many.test.ts`, twelve work items with a crafter named, taken by merge commits, a record after each, nothing else known | "Not started" with count 1 at the target, "1 commit" once a round is recorded, and "1 commit" without one with finding 1's fix; the processes `## Confirmations` gives, at the target and at `621ba7871` |
| `node scripts/test-in-electron.mjs test/test_tmp_590_fuzz.test.ts`, 80 random histories read after each of 9 steps, `buildCommits` with the true count and with one that never skips | 720 reads, 308 with equal counts, 31 of those after the base took the branch: none apart. 360 reads of the histories with no rewrite against a model of the branch's own commits: none apart |
| `node scripts/test-in-electron.mjs` over `branch-since-base`, `daemon-reads-build-commits`, `submodule-pointers`, `view-approval-line` and three probes, with finding 1's fix | 149 passed, none failed |
| `node scripts/test-in-electron.mjs test/daemon-reads-build-commits.test.ts` with a null `base` where `daemon-reads.ts` reads a work item with no branch | one failed, "counts none of the base's commits for a work item whose branch git refuses to make"; 13 passed |
