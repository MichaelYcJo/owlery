# Review round 37: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 4b6338c9512c1cc1a157d7b44af3f1c48011f335, fixes b1c3fdb564f0debaaea65b4208d7e541619d2840..4b6338c9512c1cc1a157d7b44af3f1c48011f335
```

A verifying round over the fixes of round 36 and the join with phase 8 as it merged. Both closes hold. A press never opened the wrong issue, nor another repository's of the same number. Two findings are open, both in the work item's records alone, and no code and no document of `docs/` changes for them: two half sentences of the changelog that say more than holds, and the pull request's first line, which does not close the issue this last part ends. Carried from round 36 and not established again: how the daemon judges a ring and holds a build.

## Findings

### 1. Two half sentences of the changelog, on the ring's title and on the press on its number, are false in rare states

```aicd
severity: must
kind: unforeseen defect
location: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md:14`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/changelog.md:15`
evidence: executed: the random boards and the boards A and B written out (*Probes*), and `git grep -n "opens the issue on GitHub" -- docs agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item`
regression: round-36#1
```

Why it matters: the unit is the changelog's two bullets on the board and on the ring, and `c98f25d5c` wrote both half sentences. The frame has both work items name their ring (S31) and says nothing of the title, the number or the press. The fix added those to the release note, and the defect came with the conditions it gave them. The release note is what a person reads before they press.

1. **Line 15, the press.** "and a press on it on the board opens the issue on GitHub." It has no condition. Where the several work items are of an issue of another milestone, the board knows no address, and the press opens the view of the lane's own work item. `docs/product.md:108` says so: "where the board knows its address, as it does for each issue of the milestone, and else the view of the lane's own work item". The two sentences disagree, which is why this is a `must`. It stands on 7 of 7,184 lanes on a ring.
2. **Line 14, the title.** "with the title in place of the number where Owlery has one open work item of that issue". The line also gives the title where Owlery has a second open work item of that issue that is not on the same ring: one for another branch, or one on a ring beside it. 399 of 7,184 lanes. Round 36's own text for this place had the same fault.

`docs/product.md`, `docs/design.md`, their Korean editions and `user-flow.md` hold in both states.

Line 15, in place of "and a press on it on the board opens the issue on GitHub.":

```text
and a press on it on the board opens the issue on GitHub where the board knows its address.
```

Line 14, in place of "with the title in place of the number where Owlery has one open work item of that issue":

```text
with the title in place of the number where it names one work item of that issue among them
```

```aicd
verdict: fixed 22e6e994a
answer: Both half sentences read as the round wrote them.
```

### 2. The pull request's body says "Part of #1004", and this part is the last one of that issue

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/pr.md:1`
evidence: executed: `gh pr view <n> --json body` of #2246, #2259, #2263, #2266 and #2269, and `gh issue view 1004`; read: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/routing.md` *The later part*, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/plan.md:39`
```

Why it matters: the orchestrator opens the pull request with this text. Phase 8 merged as #2269 with "Part of #1004.", and `325faa1f8` now says in `routing.md` that this part "is the last of the eight". `frame/plan.md:39` has #1004 done once phases 7 and 8 are. The last parts of the two other issues say "Closes #724." (#2259) and "Closes #1005." (#2266). With "Part of" here, no pull request closes #1004, and it stays open in the milestone after the release. Where something of #1004 is meant to stay open, the line is right, and a row of *Judgments of the run* says what.

```text
Closes #1004.
```

```aicd
verdict: fixed 22e6e994a
location: `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/plan.md`
answer: The line stays, and a row of *Judgments of the run* says what of #1004 stays open: the owner's answer to Q2.
```

## Confirmations

```aicd
confirms: round-36#1
```
What holds: each of the five sentences is true now in the state round 36 named, in both editions, the changelog and `user-flow.md`. The two places where the pass claims less than round 36's text are right, since that text was false: an arrow does stand on a ring once the daemon holds the build for a closed issue, and the daemon's hold gives the title of work of another milestone. "One that waits for it in turn" is right too, since a work item on two rings names one. On the 20,000 random boards:

- "Builds after" stands exactly until the build begins or the daemon holds it, where the ring does not name the issue.
- The ring's words stand on every lane the daemon puts on a ring, also where the issue is closed or the work has no lane here.
- No order of two merges is named of a closed issue.
- Every order left out with no lane to name is said by an arrow, by the ring or by the build's own words.

These leave something out and are not false, and need no change:

- "As it does for each issue of the milestone": of a milestone with more issues than one answer of GitHub holds, the board knows those it lists, and says over the lanes that GitHub may hold more.
- `docs/product.md:108` on a plan that names one work for its build and for the order of merges: the lane gives the number once, in the build's words. `docs/design.md:504` says so.
- `gaps.md`, "gives the issue's number, as “Builds after #12”": on a ring the lane gives the title or the number in the ring's words.

```aicd
confirms: round-36#2
```
What holds: no lane names an order by a title and by a number any more. The close's `answer:` names the ways into and out of the unit, and each holds: a build of the same issue and an order with other work are still named, and an arrow to another lane takes nothing out of this one. Each part of the condition is red under `agentic mutate`. What still names one issue twice are the two likenesses round 36 gives, which are two facts of two plans.

What matched: the press. On all 20,000 boards, each holding another repository's work items of the same six numbers, each wait led where its first name says: a title to that work item's view, a number to that issue's own address, and a number the board has no address for to the view of the lane's own work item. The addresses come from the milestone's reading and from the board's own work items, and both are of the picked repository alone. Neither holds a pull request's number: the reading leaves pull requests out (`apps/desktop/src/daemon/milestones.ts`), and a work item starts from no pull request and only where GitHub answers the number asked (`apps/desktop/src/daemon/issues.ts:104`). A cell of the overlap table gives a number to this lane only where it holds `#<n>` and nothing else, so `owner/repository#12` names none.

What matched: the shots. The six shots of `screenshots/` show the board as it is at the target. After `b1c3fdb56` the code changes where a press leads, and takes out the second name of an order where several open work items were made from one issue. The board of the shots has one work item for each issue, and both of its waits name a title. A node was a button before and is one now, so nothing is drawn another way. Two of the six were looked at, one light and one dark: the whole arrow, the broken one, the words at both ends and "waited for by 2" stand, and no lane names a wait twice.

What matched: the merge `eefebac91`. It brought three records of phase 8 and no line of `apps/` or `docs/`. In `gaps.md`, the one file with a resolution, entry 11 is closed as phase 8 merged it, and entries 12 and 13 of phase 7 stand. Nothing is lost or doubled.

Cases that drive another program:

- none in `apps/desktop/test/view-board-waits.test.ts`: calls in the case's own process

`node apps/desktop/scripts/case-candidates.mjs --new c63a0ff6c` prints no line to judge, with the head of `origin/release/next` as the base.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes at the target | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md` `## Not verified`, entry 12 | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| A case written in the clone, `test/test_tmp_ringboard.test.ts`: round 36's 20,000 random boards, with six open work items of another repository on the same numbers in the lists. Each wait's press is held against the first name in its words, and each changed sentence against the lanes | 55,763 open lanes, 7,184 on a ring, 16,193 held by the daemon. Press: 0 wrong of 70,869 waits, 29,071 of them opened an issue. On a ring: 210 numbers, of which 7 open the lane's own view, and 399 titles where the issue has several open work items, 245 of these on two branches. "Builds after" against the daemon's hold and the build's begin: 0 wrong. An order named by title and by number: 0 |
| A case written in the clone, `test/test_tmp_states.test.ts`, four boards | A, a ring with two open work items of #50 of another milestone: "Waits for #50, which waits for this", and the press opens the lane's own view. B, a ring of #1 and #2 with a second open work item of #2 for another branch: "Waits for “Work 2”, which waits for this". C, a plan built after #9 where only another repository's work has that number: "Builds after #9", the lane's own view. D, the same with #9 in the milestone: this repository's #9 on GitHub |
| `agentic mutate src/renderer/view/board.ts` over `test/view-board-waits.test.ts` and `test/view-board.test.ts`: the address unread, the addresses of the work items and of the closed issues left out, and the number of each of the four kinds of wait left out | 7 red |
| `agentic mutate src/shared/path-live.ts` over the same two files: the number of the daemon's hold and of the ring left out | 2 red |
| `agentic mutate src/renderer/view/board-waits.ts` over the same two files: the lane, the issue and the kind of the wait left out of the new condition | 3 red |
| `node_modules/.bin/tsc --noEmit -p .` in `apps/desktop` | exit 0 |
| `git diff --stat` of the merge's two parents' base with the release branch, and `git show eefebac91` | three records of phase 8; no difference in `apps/` or `docs/` |
| `node scripts/file-sizes-notice.mjs --grew c63a0ff6c` | none of the files the range changed |
| `node apps/desktop/scripts/case-candidates.mjs --new c63a0ff6c` | no line |
