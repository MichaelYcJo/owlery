# Review round 3: 1798349684-a-frame-not-built-reads-as-it-is

```aicd
target: 297bff78d6bc44f1903c3ca708883f3e16935981, fixes d2ff2176d..297bff78d
```

The range holds no merge of the base. The round ran its probes in a clone of its own.

## Findings

### 1. Two comments say that a squash or a rebase takes none of the branch's commits, and the lines beside them count one that keeps the trailer

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/branch-since-base.ts:237`, `apps/desktop/src/shared/protocol-work-item.ts:251`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_590_trailer.test.ts`; executed `git grep -n -i 'squash or a rebase' -- apps/desktop/src`
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is `buildCommits` and the field it gives, `buildTaken`, both of `7448ab7e9`. H1 and H3 of the frame say that a commit on the base's own line counts where its trailer names the work item, and that the base then took it, and the code does so. The comments the fix wrote add a clause that the frame does not hold. A squash or a rebase can keep the trailer: git's own rebase and cherry-pick keep a commit's message, and so does a squash whose message is the commit's.

The probe let the base take one of two commits by a cherry-pick and then rebased the branch onto it: the count is 2 and `taken` is true. With a squash that keeps the trailer, and the branch rebased onto it, it is 1 and true. The code is right there, since the base did take the work. The sentence before the clause, in each of the two comments, says the same as the code, so the change ships two sentences that disagree, which is what makes this a `must` and not its size. The fix takes both clauses out and changes no code. The search prints other uses of the words, none of them on this count.

```diff
--- a/apps/desktop/src/daemon/branch-since-base.ts
- * base. A squash or a rebase takes none: the base then holds other commits.
+ * base.
--- a/apps/desktop/src/shared/protocol-work-item.ts
-False where the count is 0 or null, and where the base took the work by a squash or a rebase, which hold other commits.
+False where the count is 0 or null.
```

```aicd
verdict: fixed 36bf2fc1b
answer: Both clauses are out. The sentence of the design's row is the record's too, in both editions.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: on a route judged direct, merged by hand with a merge commit, the place says "1 commit" before the merge, after it and after the look is marked taken. A named crafter's place does too. The class the close lists was read against the unit, and each path into and out of it has the case the close names.

```aicd
confirms: round-2#2
```
What holds: H1 and the comment of `WorkItem.buildCommits` say what the code gives of a merged branch brought up to its base, with a trailer and without one.

What matched: whose commit a trailer names. On a base that holds them all, a branch with no commit of its own counts none of these: a commit that names the work item in a sentence, one whose trailer names another work item, one whose name is longer or shorter by its end, one that names the directory by its path, one under another key, a squash whose message quotes the trailer in its middle, and a commit of the records alone that carries the trailer. A commit with two trailers counts for each work item it names. A revert carries no trailer and does not lower the count, as after a merge commit. No ordinary commit was found that counts for a work item it is not of.

What matched: the count and `taken` over random histories, half of them with the trailer on every commit of the branch and another work item's name on the base's. The line that skips the look and the whole walk never parted. The count was the model's at each read of the histories with no rewrite, a fast-forward either way among them. `taken` was what `git for-each-ref --contains` gives of the commits that count.

What matched: a shallow clone. A fast-forward there counts by the trailer, and a branch brought up to a tip fetched with a depth of 1 counts none and fails nothing.

The one `log` more, with twelve work items rebased onto a base that had moved by 200 commits, against round 2's target: 325 processes in place of 313 where the twelve heads moved, 133 in place of 121 where the base moved again, and 1 where nothing moved. That `log` took 20 ms over 20 commits of this repository's base and 40 ms over 900.

A folded trailer whose value goes on over the next line, `1-idle` and then ` and more`, is read as `1-idle`. Nobody writes one.

`changelog.md`, the changed row of both editions of `docs/design.md`, the frame, `gaps.md` and the comments of the diff were read sentence by sentence against the code. Finding 1 holds those that do not hold. One sentence of the row reads two ways: "After a fast-forward between the branch and its base, only a routing trailer that names the work item tells a commit there as the branch's own", since a commit made after the fast-forward counts with no trailer. A text with one reading is "Of the commits up to a fast-forward between the branch and its base, only those whose routing trailer names the work item count.", and in Korean "브랜치와 기준 브랜치 사이에 fast-forward가 있었으면, 그때까지의 커밋 가운데 라우팅 트레일러가 그 작업을 가리키는 것만 셉니다."

The chains, as `CLAUDE.md` *Review* counts them: finding 1 stands at a chain's third finding, through round 2's finding 1 to round 1's finding 1, and it is located outside the records. So each fix pass from this round on takes the open `must` findings alone. This round has one open finding, a `must`, and no `should`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line for a case of the branch.

One subject: `apps/desktop/src/daemon/commit-reads.ts` every unit of it reads commits and their paths from git; it stands at 830 lines, six of them this work's.

Cases that drive another program:

- `apps/desktop/test/daemon-reads-build-commits.test.ts` "keeps the count at the crafter's place on a direct route" and "keeps the count its directory was read by": each read stands on the daemon's pass over the branches after the act, shown reached by the answer to `readLists` in `readNow`, and after the press by the wait for the head the daemon's commit moves
- `apps/desktop/test/daemon-reads-build-commits.test.ts` "gives a null count and a null build": one more field of a read that stood
- none in `apps/desktop/test/branch-since-base.test.ts`, `apps/desktop/test/submodule-pointers.test.ts`: git, run to its end; `apps/desktop/test/view-approval-line.test.ts`: nothing; `apps/desktop/test/daemon-run.ts`, `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-inbox.test.ts`, `apps/desktop/test/daemon-reads-branches.test.ts`, `apps/desktop/test/daemon-repositories.test.ts`: a name in a list of fields

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a fast-forward with no trailer and a squash merged back may stay deferred. The orchestrator decided that they do, and both rows now say that the place showed a number there before this work. The plugin's `skills/implement/frame-reading.md` *Each case left out is decided before the build* leaves a case that worked at the base to an answer of the owner's, and `frame/questions.md` holds none | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/frame/design.md` *Cases left out* | the orchestrator, with the owner |
| The suite over both phases and the fixes | `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

Each ran in `apps/desktop` of a clone in the round's scratch directory, and none is in the tree.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_590_direct.test.ts`, a route judged direct, merged by hand with a merge commit, then the look marked taken | "1 commit" at each of the three |
| `node scripts/test-in-electron.mjs test/test_tmp_590_press.test.ts test/test_tmp_590_many.test.ts`, the same with a round known, and twelve work items with a crafter named and nothing known | the count kept after the commit of records in each; 145 processes where the base moved, as at round 2's target |
| `node scripts/test-in-electron.mjs test/test_tmp_590_trailer.test.ts`, whose trailer a commit on the base's line carries | count and `taken`: quoted, another's, longer, shorter, a path, another key, and its records alone 0, false; two trailers 1, true; picked onto the base with the base merged back 1, false; one of two taken by a rebase 2, false, and 2, true once the branch was rebased; a squash that keeps the trailer 1, false, and 1, true once the branch was rebased, also after a commit of records; taken by a fast-forward and reverted on the base 1, true; brought up first and then code with no trailer 1, false; shallow 1, true after a fast-forward, 0, false at a cut tip. A first run failed in the probe's own shallow fixture and gave no reading |
| The same file, with each of `log.showSignature`, `log.follow`, `log.showRoot`, `color.ui`, `trailer.separators` and `diff.ignoreSubmodules` set | the reading did not change. `core.commentChar` set to `A`, or a key of git's own that renames the trailer, gives 0 |
| `node scripts/test-in-electron.mjs test/test_tmp_590_fuzz.test.ts`, 80 random histories read after each of 9 steps | 720 reads, none apart between the skipping line and the whole walk; 360 counts against the model, none apart; `taken` apart from git's answer in 5 reads, each of a branch with no trailer whose earlier commits the base holds and the count leaves out, where false is right |
| `node scripts/test-in-electron.mjs test/test_tmp_590_rebased.test.ts` at the target and at `d2ff2176d` | the processes `## Confirmations` gives |
