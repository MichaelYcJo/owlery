# Review round 5: 1797573803-a-second-pull-request-under-another-branch-name

```iadd
target: cd5dd1485, fixes 0b6401a1b..cd5dd1485
```

This round is a verifying round over a merge of the base. Its range holds the record of round 4 (`71cefdde8`), the orchestrator's deferral of round 4's finding and its correction row (`3f2a9a2b1`), the merge of the release branch (`cd5dd1485`, which brings #1079's commit `620808dd2`) and the closing of the real-path row of `gaps.md` (`829188930`). The branch's own commits since round 4 change records alone. The round followed `skills/code-review/merge-round.md`: it read the merge's resolution with `git show --remerge-diff cd5dd1485`, and held the work item's records and its diff against the merged tree. `<root>` below is the worktree of the branch under review and `<scratch>` is the round's scratch directory.

The resolution touches the paragraph of `docs/architecture.md` and of `docs/architecture.ko.md` that opens "After a cleared inspection the daemon pushes" and "검수가 합격하면 데몬은 브랜치의 head로", their `check:` lines, the two `to:` lines of the check line in `frame/design.md`, and a correction row in `frame/plan.md`. `apps/desktop/src/daemon/github.ts` and `apps/desktop/test/pull-request.test.ts` merged with no conflict and are #1079's text and the branch's, each as its own commit left it.

The round carried from earlier rounds the coordinates of the work's units (`sendHead`, `pushedAs`, `pushTarget`, `branchRefs`, `lookIn`, `followHead`), and re-derived each verdict at the target. It carried round 4's deferral of its one finding: round-4#1, the base handed to `branchRefs`, stands `deferred #1533` and is not written up again. The chain of that finding (round-1#1, round-2#1, round-3#1, round-4#1) is closed by the deferral, and this round opens no finding, so no chain gains a member.

## Findings

No finding. The round opened none, and no finding of an earlier round stands open.

## Confirmations

What holds: the merge's resolution of the English paragraph keeps each side whole. A sentence diff of the resolved paragraph against the branch's own at `829188930` differs only where #1079's text enters: the sentence on what the daemon calls `gh` for, which now names "the annotations GitHub gave a check run it cancelled", and the three sentences on a job GitHub cancelled for want of a runner. A sentence diff against the release's paragraph at `620808dd2` differs only by this work's two sentences on the branch the push goes to, which stand directly after the sentence on the push's commit id, and by this work's narrowing of the look's sentence on a work item whose branch was pushed (executed, `## Probes`). The order is the one the merge's message states.

What holds: the resolution of the Korean edition says what the English says, sentence by sentence. Against the branch's own paragraph it adds the clause on the annotations and the six sentences on the job no runner took, and against the release's it adds this work's four sentences on the push and the narrowed look's sentence (executed, `## Probes`).

What holds: each `to:` of `## Rule changes` stands once in its document, and each `from:` of the work stands once in the release branch's document at `620808dd2`. The six operations gave `1` for the `from:` at the release branch and `1` for the `to:` at the target, and `0` for each `to:` at the release branch (executed, `## Probes`). The two `check:` operations hold the whole check line, the files of this work and of #1079 among them, so a settle that finds the `to:` once finds the line as the document holds it. `from:` of those two is the line's leading part, which the grammar reads as a locator and no precondition (`skills/settle/rule-changes.md` *Rule changes*).

What holds: the `check:` line of each edition names `apps/desktop/test/pull-request-send-head.test.ts` and `apps/desktop/test/unplaced-checks.test.ts`, and both files exist at the target. The seven files of the work's seam that the line names ran: 7 files, 164 cases, exit 0 (executed, `## Probes`).

What holds: the automatic merge of code puts the records proof and #1079's read of jobs no runner took at no odds. `git diff 829188930 cd5dd1485 -- apps` shows #1079's `github.ts` change as the import of `newestRuns` and `readUnplaced`, one call in `viewPullRequestUpdated`, and the argument added to `checksOf`, and no line of `pushBranch`, `pushTarget` or the look. The branch's changes to `github.ts` (`pushBranch`'s `as` parameter, `pushTarget`) lie in other functions. The two subjects meet only at `viewPullRequestUpdated`, which the stage and the watch call with a pull request's URL after the branch is chosen, and the call reads the URL's repository, so the branch's name does not enter `readUnplaced`. The cases of both works ran together at the target and passed (`## Probes`).

What holds: the correction row at `frame/plan.md:66` states what the merge did: the resolution's order, the check line holding both works' files, and the rewrite of the `to:` lines in place. Each statement was read against the merge and holds. The row at `frame/plan.md:65` stands beside it for #1480, and `frame/plan.md:48`, which says that #1079 stood on no remote branch on 2026-12-18, is a dated statement of that day and is not contradicted.

What holds: the closed real-path row of `gaps.md` names its act and party as *Phases* row 1's cell does. It states the run was taken at `3f2a9a2b1` and states what was listed, and the code of this work has not changed since that commit: `git diff 3f2a9a2b1 cd5dd1485 -- apps` lists #1079's six files and no file of this work (executed, `## Probes`).

What matched: whether the change still does what the issue asks after the merge. A branch pushed under another name with the work item's records, and the pull request opened from it, are looked for, pushed to and edited under that name, as the cases of `apps/desktop/test/pull-request-send-head.test.ts`, `apps/desktop/test/pull-request-find.test.ts` and `apps/desktop/test/daemon-pull-request.test.ts` hold, and they ran green at the merged tree (executed, `## Probes`). The real-path run of the orchestrator on probe pull request #1535 names the same outcome.

What matched: whether what worked before still works. #1079's cases of `apps/desktop/test/pull-request.test.ts` and `apps/desktop/test/unplaced-checks.test.ts` ran green beside this work's at the merged tree (executed, `## Probes`).

What matched: the seams the diff touches, for the breaking `skills/code-review/SKILL.md` asks. The resolution holds documents and records only, and the code merged with no conflict into functions neither work shares. The round broke no seam, and the seam of the records proof was broken in round 4, whose runs stand in that record.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` is at 875 lines, past the guide of 800, as at round 4, and this round's range does not change the file; it still holds the watch's subject of a work item's pull request.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to judge.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the suite, the lint and the typecheck at the target. The round ran seven test files and no other. The merge brought code after the last recorded broad run, so the suite stands `unverified` until the orchestrator's broad run at the merged tree. | `agentory/config.json` `Broad gate` | the orchestrator, by its broad run after the rounds |
| Whether the issue accepts the narrowing the frame took (a branch pushed under another name before its records were committed on it keeps the second pull request). The orchestrator asked the owner in `3f2a9a2b1`; the round reads no answer in the records. | `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/design.md` S4 and S8 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff cd5dd1485` at `<root>`, written to `<scratch>/remerge.txt` | 84 lines. It shows the conflict of the two editions, the resolved paragraph of each, the two `to:` lines of the check line and the correction row. |
| A script of the round, `<scratch>/cmp.py`, which takes the paragraph of each edition at `cd5dd1485`, `829188930`, `620808dd2` and `11e63369b`, splits each into sentences and prints the sentences that differ between the resolved paragraph and each side | The English paragraph differs from the branch's by #1079's sentences and the annotations clause alone, and from the release's by this work's two push sentences and the narrowed look sentence alone. The Korean edition differs the same way, by sentences. |
| A script of the round, `<scratch>/chk.py`, which reads each operation of `## Rule changes` of `frame/design.md` and counts its `from:` and `to:` with whitespace collapsed, in its document at `origin/release/v0.10.3` and at `HEAD` | Six operations. Each `from:` stood once at the release branch, each `to:` stood once at the target, and no `to:` stood at the release branch. |
| `node scripts/test-in-electron.mjs test/pull-request.test.ts test/pull-request-send-head.test.ts test/pull-request-find.test.ts test/daemon-pull-request.test.ts test/unplaced-checks.test.ts test/pull-request-checks.test.ts test/chain-pull-request.test.ts` in `<root>/apps/desktop` | Exit 0: 7 files, 164 cases passed. The run reported `test/chain-pull-request.test.ts` past its layer's file budget (95.9 s against 60.0 s), which a run of 8 files at once with other work in the machine's slots can cause and which no case of this round answers. |
| `git diff 829188930 cd5dd1485 -- apps/desktop/src/daemon/github.ts apps/desktop/test/pull-request.test.ts`, `git diff 620808dd2 cd5dd1485 -- apps/desktop/src/daemon/github.ts` and `git diff --stat 3f2a9a2b1 cd5dd1485 -- apps` at `<root>` | The first shows #1079's lines alone; the second shows this work's `pushBranch` change alone; the third lists #1079's six files and none of this work's. |
| `git grep -n -F` of `issues.test.ts`, `unplaced`, `#1079` and `view-line` over the work item's directory outside `trail`, at `<root>` | Lines of `frame/design.md` (the two `from:` and two `to:` of the check line) and `frame/plan.md` (lines 48 and 66), each read; no other record names the check line. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` at `<root>` | Exit 0. It named `apps/desktop/src/daemon/daemon-pull-request.ts`: 875 lines against 870 at the merge base, unchanged by this range. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` at `<root>` | Exit 0, no line printed. |
